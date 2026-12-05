import { router } from 'expo-router';
import { View } from 'react-native';

import {
  Card,
  EmptyState,
  Icon,
  LegendItem,
  LineChart,
  RingGauge,
  ScreenContainer,
  StatTile,
  StatusBadge,
  Text,
} from '../../components';
import type { StoredData, StoredPlan } from '../../storage/types';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import {
  formatDateTime,
  formatDays,
  formatMb,
  formatNumber,
  formatRelative,
  formatShortDate,
  formatTime,
} from '../../utils/format';
import { PlanGate } from '../shared/PlanGate';
import { useNow } from '../shared/useNow';
import { buildHomeSummary, type HomeSummary } from './homeSummary';
import { QuickListen } from './QuickListen';

const s = strings.home;
const PERCENT = 100;

export function HomeScreen() {
  return <PlanGate>{(plan, data) => <HomeContent plan={plan} data={data} />}</PlanGate>;
}

function HomeContent({ plan, data }: { plan: StoredPlan; data: StoredData }) {
  const theme = useTheme();
  const now = useNow();
  const summary = buildHomeSummary(plan, now);
  const { actual, theoretical, initialTotal } = summary;
  const shown = actual ?? theoretical;
  const row = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: theme.spacing.md };

  return (
    <ScreenContainer>
      {summary.phase === 'ended' ? (
        <Card>
          <EmptyState
            title={s.ended}
            message={s.endedMessage}
            actionLabel={strings.noPlan.action}
            onAction={() => router.push('/plan/new')}
          />
        </Card>
      ) : null}
      {summary.phase === 'notStarted' ? (
        <Text tone="textMuted">{s.notStarted(formatDateTime(plan.start))}</Text>
      ) : null}

      <Card style={{ alignItems: 'center', gap: theme.spacing.lg }}>
        <RingGauge
          accessibilityLabel={s.gaugeA11y(formatMb(shown.total), formatMb(theoretical.total))}
          segments={[
            { ratio: shown.lot1 / initialTotal, color: 'lot1' },
            { ratio: shown.lot2 / initialTotal, color: 'lot2' },
          ]}
          marker={theoretical.total / initialTotal}
        >
          <Text variant="display">{formatNumber(shown.total)}</Text>
          <Text variant="caption" tone="textMuted">
            {s.remainingLabel}
          </Text>
          <Text variant="caption" tone="textMuted">
            {s.remainingPercent(formatNumber((shown.total / initialTotal) * PERCENT))}
          </Text>
        </RingGauge>
        <StatusSection summary={summary} />
        <View style={[row, { justifyContent: 'center' }]}>
          <LegendItem color="lot1" label={`${strings.lots.lot1Short} : ${formatMb(shown.lot1)}`} />
          <LegendItem color="lot2" label={`${strings.lots.lot2Short} : ${formatMb(shown.lot2)}`} />
        </View>
        <Text variant="caption" tone="textMuted">
          {`${s.theoreticalMarker} (${formatMb(theoretical.total)})`}
        </Text>
      </Card>

      {summary.phase !== 'ended' ? (
        <QuickListen plan={plan} labels={data.settings.smsLabels} />
      ) : null}

      <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
        <StatTile
          icon="speedometer-outline"
          label={s.cap}
          value={formatNumber(summary.cap)}
          unit={strings.units.mbPerDay}
        />
        <StatTile
          icon="hourglass-outline"
          label={s.daysLeft}
          value={formatNumber(summary.daysLeft, 1)}
          tone="lot2"
        />
        <StatTile
          icon="analytics-outline"
          label={s.theoreticalNow}
          value={formatNumber(theoretical.total)}
          unit={strings.units.mb}
          tone="warning"
        />
      </View>

      <ProjectionCard summary={summary} />

      <Card>
        <Text variant="subtitle">{s.chartTitle}</Text>
        <LineChart
          accessibilityLabel={s.chartA11y}
          height={theme.sizes.chartHeight}
          xDomain={[plan.start, plan.end]}
          yDomain={[0, initialTotal]}
          markerX={Math.min(Math.max(now, plan.start), plan.end)}
          series={[
            { points: summary.chart.theoretical, color: 'textMuted' },
            { points: summary.chart.actual, color: 'primary', showDots: true },
          ]}
          xLabels={[formatShortDate(plan.start), formatShortDate(plan.end)]}
          yMaxLabel={formatMb(initialTotal)}
        />
        <View style={row}>
          <LegendItem color="textMuted" label={s.chartTheoretical} />
          <LegendItem color="primary" label={s.chartActual} />
          <LegendItem color="textMuted" label={s.chartNow} dashed />
        </View>
      </Card>

      {summary.latest ? (
        <Text variant="caption" tone="textMuted" style={{ textAlign: 'center' }}>
          {s.lastReading(
            formatRelative(summary.latest.at, now),
            strings.sources[summary.latest.source],
          )}
        </Text>
      ) : null}
    </ScreenContainer>
  );
}

function StatusSection({ summary }: { summary: HomeSummary }) {
  const theme = useTheme();
  if (!summary.status || !summary.gap) {
    return (
      <View style={{ alignItems: 'center', gap: theme.spacing.xs }}>
        <Text variant="subtitle">{s.noReadingTitle}</Text>
        <Text tone="textMuted" style={{ textAlign: 'center' }}>
          {s.noReadingMessage}
        </Text>
      </View>
    );
  }
  const detail =
    summary.status === 'onTrack'
      ? undefined
      : s.gapDetail(formatMb(Math.abs(summary.gap.mb)), formatDays(Math.abs(summary.gap.days)));
  return <StatusBadge status={summary.status} detail={detail} />;
}

function ProjectionCard({ summary }: { summary: HomeSummary }) {
  const theme = useTheme();
  const { projection } = summary;
  if (!projection || summary.phase === 'ended') return null;
  const short = projection.runsOutBeforeEnd && projection.exhaustionAt !== null;
  const text =
    short && projection.exhaustionAt !== null
      ? s.projectionShort(
          formatShortDate(projection.exhaustionAt),
          formatTime(projection.exhaustionAt),
        )
      : s.projectionEnough(formatMb(projection.remainingAtEnd));
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
      <View
        style={{
          width: theme.sizes.iconBadge,
          height: theme.sizes.iconBadge,
          borderRadius: theme.radii.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: short ? theme.colors.dangerSoft : theme.colors.successSoft,
        }}
      >
        <Icon
          name={short ? 'trending-down-outline' : 'checkmark-circle-outline'}
          color={short ? 'danger' : 'success'}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="caption" tone="textMuted">
          {s.projectionTitle}
        </Text>
        <Text tone={short ? 'danger' : 'text'}>{text}</Text>
      </View>
    </Card>
  );
}
