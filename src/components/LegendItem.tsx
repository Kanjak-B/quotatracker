import { View } from 'react-native';

import { useTheme, type ColorName } from '../theme';
import { Text } from './Text';

type Props = {
  color: ColorName;
  label: string;
  /** Dashed swatch for dashed series. */
  dashed?: boolean;
};

/** Color swatch + label (the label carries the meaning, not the color alone). */
export function LegendItem({ color, label, dashed = false }: Props) {
  const theme = useTheme();
  const size = theme.spacing.md;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.xs }}>
      <View
        style={{
          width: size,
          height: dashed ? theme.sizes.markerWidth : size,
          borderRadius: theme.radii.sm,
          backgroundColor: theme.colors[color],
        }}
      />
      <Text variant="caption" tone="textMuted">
        {label}
      </Text>
    </View>
  );
}
