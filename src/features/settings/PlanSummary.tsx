import { View } from 'react-native';

import { Text } from '../../components';
import { dailyCap } from '../../core/quota';
import type { StoredPlan } from '../../storage/types';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import { formatDateTime, formatMb, formatNumber } from '../../utils/format';

/** Dates, lots and daily cap of a plan. */
export function PlanSummary({ plan }: { plan: StoredPlan }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text>{strings.settings.period(formatDateTime(plan.start), formatDateTime(plan.end))}</Text>
      <Text tone="textMuted">
        {`${strings.lots.lot1Short} : ${formatMb(plan.lot1Initial)} · ${strings.lots.lot2Short} : ${formatMb(plan.lot2Initial)}`}
      </Text>
      <Text tone="textMuted">
        {`${strings.home.cap} : ${formatNumber(dailyCap(plan), 2)} ${strings.units.mbPerDay}`}
      </Text>
    </View>
  );
}
