import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { useTheme, type ColorName } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

type Props = {
  name: IconName;
  color?: ColorName;
  size?: number;
};

/** Ionicons glyph colored from the theme. Decorative: the meaning is carried by a label. */
export function Icon({ name, color = 'text', size }: Props) {
  const theme = useTheme();
  return (
    <Ionicons
      name={name}
      size={size ?? theme.sizes.icon}
      color={theme.colors[color]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
