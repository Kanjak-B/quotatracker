import { View } from 'react-native';

import { Button, Card, Divider, Text } from '../../components';
import { RECENT_READINGS_COUNT } from '../../config';
import type { StoredReading } from '../../storage/types';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import { formatDateTime, formatMb } from '../../utils/format';
import { confirmAction } from '../../utils/notify';

const s = strings.reading;

type Props = {
  readings: StoredReading[];
  onDelete: (id: string) => void;
};

/** Latest readings first, each deletable after confirmation. */
export function RecentReadings({ readings, onDelete }: Props) {
  const theme = useTheme();
  const recent = readings.slice(-RECENT_READINGS_COUNT).reverse();
  return (
    <Card>
      <Text variant="subtitle">{s.recent}</Text>
      {recent.length === 0 ? <Text tone="textMuted">{s.recentEmpty}</Text> : null}
      {recent.map((reading, index) => (
        <View key={reading.id} style={{ gap: theme.spacing.xs }}>
          {index > 0 ? <Divider /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
            <View style={{ flex: 1 }}>
              <Text>
                {s.readingLine(formatDateTime(reading.at), strings.sources[reading.source])}
              </Text>
              <Text variant="caption" tone="textMuted">
                {`${strings.lots.lot1Short} : ${formatMb(reading.lot1Remaining)} · ${strings.lots.lot2Short} : ${formatMb(reading.lot2Remaining)}`}
              </Text>
            </View>
            <Button
              label={strings.common.delete}
              variant="ghost"
              onPress={() =>
                confirmAction(
                  s.deleteTitle,
                  s.readingLine(formatDateTime(reading.at), strings.sources[reading.source]),
                  strings.common.delete,
                  () => onDelete(reading.id),
                  true,
                )
              }
            />
          </View>
        </View>
      ))}
    </Card>
  );
}
