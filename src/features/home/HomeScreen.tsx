import { router } from 'expo-router';
import { View } from 'react-native';

import {
  Button,
  Card,
  EmptyState,
  LegendItem,
  LineChart,
  ProgressBar,
  ScreenContainer,
  StatBox,
  StatusBadge,
  Text,
} from '../../components';
import type { StoredPlan } from '../../storage/types';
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

const s = strings.home;
const CHART_HEIGHT = 180;

export function HomeScreen() {
  return <PlanGate>{(plan) => <HomeContent plan={plan} />}</PlanGate>;
}

function HomeContent({ plan }: { plan: StoredPlan }) {
  const theme = useTheme();
  const now = useNow();
  const summary = buildHomeSummary(plan, now);
  const { actual, theoretical, initialTotal } = summary;
  const shown = actual ?? theoretical;
  const goToReading = () => router.navigate('/reading');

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

      <StatusSection summary={summary} />

      <Card>
        <Text variant="subtitle">{s.gauge}</Text>
        <ProgressBar
          accessibilityLabel={s.gaugeA11y(formatMb(shown.total), formatMb(theoretical.total))}
          segments={[
            { ratio: shown.lot1 / initialTotal, color: 'lot1' },
            { ratio: shown.lot2 / initialTotal, color: 'lot2' },
          ]}
          marker={theoretical.total / initialTotal}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
          <LegendItem color="lot1" label={`${strings.lots.lot1Short} : ${formatMb(shown.lot1)}`} />
          <LegendItem color="lot2" label={`${strings.lots.lot2Short} : ${formatMb(shown.lot2)}`} />
        </View>
        <Text variant="caption" tone="textMuted">
          {`${s.theoreticalMarker} (${formatMb(theoretical.total)})`}
        </Text>
      </Card>

      <Card style={{ flexDirection: 'row' }}>
        <StatBox
          label={s.remainingTotal}
          value={formatNumber(shown.total)}
          unit={strings.units.mb}
        />
        <StatBox label={s.cap} value={formatNumber(summary.cap, 2)} unit={strings.units.mbPerDay} />
        <StatBox
          label={s.daysLeft}
          value={formatNumber(summary.daysLeft, 1)}
          unit={strings.units.days}
        />
      </Card>

      <Card>
        <Text variant="subtitle">{s.chartTitle}</Text>
        <LineChart
          accessibilityLabel={s.chartA11y}
          height={CHART_HEIGHT}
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
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
          <LegendItem color="textMuted" label={s.chartTheoretical} />
          <LegendItem color="primary" label={s.chartActual} />
          <LegendItem color="textMuted" label={s.chartNow} dashed />
        </View>
      </Card>

      <ProjectionText summary={summary} />

      {summary.latest ? (
        <Text variant="caption" tone="textMuted">
          {s.lastReading(
            formatRelative(summary.latest.at, now),
            strings.sources[summary.latest.source],
          )}
        </Text>
      ) : null}
      <Button label={s.newReading} onPress={goToReading} />
    </ScreenContainer>
  );
}

function StatusSection({ summary }: { summary: HomeSummary }) {
  if (!summary.status || !summary.gap) {
    return (
      <Card>
        <Text variant="subtitle">{s.noReadingTitle}</Text>
        <Text tone="textMuted">{s.noReadingMessage}</Text>
      </Card>
    );
  }
  const detail =
    summary.status === 'onTrack'
      ? undefined
      : s.gapDetail(formatMb(Math.abs(summary.gap.mb)), formatDays(Math.abs(summary.gap.days)));
  return <StatusBadge status={summary.status} detail={detail} size="lg" />;
}

function ProjectionText({ summary }: { summary: HomeSummary }) {
  const { projection } = summary;
  if (!projection || summary.phase === 'ended') return null;
  if (projection.runsOutBeforeEnd && projection.exhaustionAt !== null) {
    return (
      <Text tone="danger">
        {s.projectionShort(
          formatShortDate(projection.exhaustionAt),
          formatTime(projection.exhaustionAt),
        )}
      </Text>
    );
  }
  return <Text>{s.projectionEnough(formatMb(projection.remainingAtEnd))}</Text>;
}
