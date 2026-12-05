import { Pressable, View } from 'react-native';

import { useTheme } from '../theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Props = {
  icon: IconName;
  label: string;
  value?: string;
  /** When set, the row is a button with a chevron. */
  onPress?: () => void;
  accessibilityHint?: string;
};

/** Settings-style row: icon badge, label, optional value and chevron. */
export function ListRow({ icon, label, value, onPress, accessibilityHint }: Props) {
  const theme = useTheme();
  const badge = theme.sizes.iconBadge;
  const content = (
    <>
      <View
        style={{
          width: badge,
          height: badge,
          borderRadius: theme.radii.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.primarySoft,
        }}
      >
        <Icon name={icon} color="primary" />
      </View>
      <View style={{ flex: 1 }}>
        <Text>{label}</Text>
        {value ? (
          <Text variant="caption" tone="textMuted">
            {value}
          </Text>
        ) : null}
      </View>
      {onPress ? <Icon name="chevron-forward" color="textMuted" /> : null}
    </>
  );
  const rowStyle = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: theme.spacing.md,
    minHeight: theme.sizes.minTouch,
  };

  if (!onPress) {
    return (
      <View accessible style={rowStyle}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [rowStyle, { opacity: pressed ? theme.opacity.pressed : 1 }]}
    >
      {content}
    </Pressable>
  );
}
