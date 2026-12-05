import { FlatList } from 'react-native';

import { ScreenContainer, TableRow, statusColor, type TableCell } from '../../components';
import type { StoredPlan } from '../../storage/types';
import { strings } from '../../strings';
import { formatMb, formatNumber, formatShortDateTime } from '../../utils/format';
import { sizes } from '../../theme';
import { PlanGate } from '../shared/PlanGate';
import { useNow } from '../shared/useNow';
import { buildForecastLines, type ForecastLine } from './forecastLines';

const s = strings.forecast;
const DATE_FLEX = sizes.dateColumnFlex;

const headerCells: TableCell[] = [
  { text: s.columns.end, flex: DATE_FLEX, align: 'left' },
  { text: s.columns.consumption },
  { text: s.columns.lot1 },
  { text: s.columns.lot2 },
  { text: s.columns.actual },
];

function lineCells(line: ForecastLine): TableCell[] {
  return [
    { text: formatShortDateTime(line.at), flex: DATE_FLEX, align: 'left' },
    { text: formatNumber(line.consumption, 2) },
    { text: formatNumber(line.lot1) },
    { text: formatNumber(line.lot2) },
    line.actual
      ? {
          text: `${strings.statusIcon[line.actual.status]} ${formatNumber(line.actual.total)}`,
          tone: statusColor[line.actual.status],
        }
      : { text: strings.common.none, tone: 'textMuted' },
  ];
}

function lineA11y(line: ForecastLine): string {
  const label = s.rowA11y(
    formatShortDateTime(line.at),
    formatMb(line.consumption),
    formatMb(line.lot1),
    formatMb(line.lot2),
    line.actual ? `${formatMb(line.actual.total)}, ${strings.status[line.actual.status]}` : '',
  );
  return line.current ? `${s.current}. ${label}` : label;
}

export function ForecastScreen() {
  return <PlanGate>{(plan) => <ForecastContent plan={plan} />}</PlanGate>;
}

function ForecastContent({ plan }: { plan: StoredPlan }) {
  const now = useNow();
  const lines = buildForecastLines(plan, now);
  return (
    <ScreenContainer scroll={false}>
      <FlatList
        data={lines}
        keyExtractor={(line) => String(line.index)}
        ListHeaderComponent={<TableRow cells={headerCells} header />}
        stickyHeaderIndices={[0]}
        renderItem={({ item }) => (
          <TableRow
            cells={lineCells(item)}
            highlighted={item.current}
            accessibilityLabel={lineA11y(item)}
          />
        )}
      />
    </ScreenContainer>
  );
}
