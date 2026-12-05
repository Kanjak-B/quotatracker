import { View, type ViewProps } from 'react-native';

import { useTheme } from '../theme';

export function Card({ style, ...rest }: ViewProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: theme.sizes.borderWidth,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.lg,
          gap: theme.spacing.md,
        },
        theme.shadows.card,
        style,
      ]}
      {...rest}
    />
  );
}
