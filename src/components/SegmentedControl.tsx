import { Pressable, View } from 'react-native';

import { useTheme } from '../theme';
import { Text } from './Text';

type Props<T extends string> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** Row of mutually exclusive options; the selected one is filled and bold. */
export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        padding: theme.spacing.xs,
        gap: theme.spacing.xs,
        borderRadius: theme.radii.md,
        borderWidth: theme.sizes.borderWidth,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={{
              flex: 1,
              minHeight: theme.sizes.minTouch,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radii.sm,
              backgroundColor: selected ? colors.primary : 'transparent',
            }}
          >
            <Text
              tone={selected ? 'onPrimary' : 'text'}
              style={{ fontWeight: selected ? theme.fontWeights.bold : theme.fontWeights.regular }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
