import { View } from 'react-native';

import { useTheme } from '../theme';
import { Text, type TextTone } from './Text';

export type TableCell = {
  text: string;
  tone?: TextTone;
  /** Relative column width. */
  flex?: number;
  align?: 'left' | 'right';
};

type Props = {
  cells: TableCell[];
  header?: boolean;
  highlighted?: boolean;
  accessibilityLabel?: string;
};

/** Compact table row; header rows use muted captions, highlighted rows a bold primary border. */
export function TableRow({
  cells,
  header = false,
  highlighted = false,
  accessibilityLabel,
}: Props) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
        minHeight: theme.sizes.minTouch,
        paddingHorizontal: theme.spacing.sm,
        borderBottomWidth: theme.sizes.borderWidth,
        borderBottomColor: colors.border,
        borderLeftWidth: theme.sizes.markerWidth,
        borderLeftColor: highlighted ? colors.primary : 'transparent',
        backgroundColor: header ? colors.background : colors.surface,
      }}
    >
      {cells.map((cell, index) => (
        <Text
          key={index}
          variant="caption"
          tone={cell.tone ?? (header ? 'textMuted' : 'text')}
          style={{
            flex: cell.flex ?? 1,
            textAlign: cell.align ?? 'right',
            fontWeight: highlighted || header ? theme.fontWeights.bold : theme.fontWeights.regular,
            fontVariant: ['tabular-nums'],
          }}
        >
          {cell.text}
        </Text>
      ))}
    </View>
  );
}
