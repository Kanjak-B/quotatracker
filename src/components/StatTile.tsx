import { View } from 'react-native';

import { useTheme, type ColorName } from '../theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Props = {
  icon: IconName;
  label: string;
  value: string;
  unit?: string;
  /** Icon color; its soft variant is used as the badge background. */
  tone?: Extract<ColorName, 'primary' | 'lot2' | 'success' | 'warning' | 'danger'>;
};

const softOf = {
  primary: 'primarySoft',
  lot2: 'lot2Soft',
  success: 'successSoft',
  warning: 'warningSoft',
  danger: 'dangerSoft',
} as const;

/** Small card: icon badge, value and label. */
export function StatTile({ icon, label, value, unit, tone = 'primary' }: Props) {
  const theme = useTheme();
  const badge = theme.sizes.iconBadge;
  return (
    <View
      accessible
      accessibilityLabel={`${label} : ${value}${unit ? ` ${unit}` : ''}`}
      style={[
        {
          flex: 1,
          gap: theme.spacing.sm,
          padding: theme.spacing.md,
          borderRadius: theme.radii.lg,
          backgroundColor: theme.colors.surface,
          borderWidth: theme.sizes.borderWidth,
          borderColor: theme.colors.border,
        },
        theme.shadows.card,
      ]}
    >
      <View
        style={{
          width: badge,
          height: badge,
          borderRadius: theme.radii.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors[softOf[tone]],
        }}
      >
        <Icon name={icon} color={tone} />
      </View>
      <Text variant="number" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text variant="caption" tone="textMuted" numberOfLines={2}>
        {unit ? `${label} (${unit})` : label}
      </Text>
    </View>
  );
}
