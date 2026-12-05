import { Pressable } from 'react-native';

import { Icon, type IconName } from './Icon';

import { useTheme } from '../theme';
import { Text, type TextTone } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  icon?: IconName;
  /** `large`: prominent call to action. */
  size?: 'normal' | 'large';
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  size = 'normal',
}: Props) {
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
        minHeight: size === 'large' ? theme.sizes.heroButtonHeight : theme.sizes.minTouch,
        paddingHorizontal: theme.spacing.lg,
        borderRadius: size === 'large' ? theme.radii.lg : theme.radii.md,
        flexDirection: 'row',
        gap: theme.spacing.sm,
        borderWidth: theme.sizes.borderWidth,
        borderColor,
        backgroundColor,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? theme.opacity.disabled : pressed ? theme.opacity.pressed : 1,
      })}
    >
      {icon ? <Icon name={icon} color={tone} /> : null}
      <Text
        variant={size === 'large' ? 'subtitle' : 'body'}
        tone={tone}
        style={{ fontWeight: theme.typography.subtitle.fontWeight }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
