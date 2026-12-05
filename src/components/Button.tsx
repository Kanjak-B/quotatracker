import { Pressable } from 'react-native';

import { useTheme } from '../theme';
import { Text, type TextTone } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', disabled = false }: Props) {
  const theme = useTheme();
  const { colors } = theme;

  const backgroundColor = variant === 'primary' ? colors.primary : 'transparent';
  const borderColor = variant === 'secondary' ? colors.primary : 'transparent';
  const tone: TextTone = variant === 'primary' ? 'onPrimary' : 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: theme.sizes.minTouch,
        paddingHorizontal: theme.spacing.lg,
        borderRadius: theme.radii.md,
        borderWidth: theme.sizes.borderWidth,
        borderColor,
        backgroundColor,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? theme.opacity.disabled : pressed ? theme.opacity.pressed : 1,
      })}
    >
      <Text tone={tone} style={{ fontWeight: theme.typography.subtitle.fontWeight }}>
        {label}
      </Text>
    </Pressable>
  );
}
