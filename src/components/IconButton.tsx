import { Pressable } from 'react-native';

import { useTheme, type ColorName } from '../theme';
import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  /** Read by screen readers (the button has no visible text). */
  accessibilityLabel: string;
  onPress: () => void;
  color?: ColorName;
  background?: ColorName;
};

/** Round 44 px icon button. */
export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  color = 'text',
  background,
}: Props) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={theme.spacing.xs}
      style={({ pressed }) => ({
        width: theme.sizes.minTouch,
        height: theme.sizes.minTouch,
        borderRadius: theme.radii.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: background ? theme.colors[background] : 'transparent',
        opacity: pressed ? theme.opacity.pressed : 1,
      })}
    >
      <Icon name={icon} color={color} />
    </Pressable>
  );
}
