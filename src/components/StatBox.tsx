import { View } from 'react-native';

import { useTheme } from '../theme';
import { Text } from './Text';

type Props = {
  label: string;
  value: string;
  unit?: string;
};

export function StatBox({ label, value, unit }: Props) {
  const theme = useTheme();
  return (
    <View style={{ flex: 1, gap: theme.spacing.xs }} accessible>
      <Text variant="caption" tone="textMuted">
        {label}
      </Text>
      <Text variant="subtitle">{value}</Text>
      {unit ? (
        <Text variant="caption" tone="textMuted">
          {unit}
        </Text>
      ) : null}
    </View>
  );
}
