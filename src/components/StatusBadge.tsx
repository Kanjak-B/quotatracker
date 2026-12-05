import { View } from 'react-native';

import type { QuotaStatus } from '../core/types';
import { strings } from '../strings';
import { useTheme, type ColorName } from '../theme';
import { Text } from './Text';

export const statusColor: Record<
  QuotaStatus,
  Extract<ColorName, 'success' | 'primary' | 'danger'>
> = {
  ahead: 'success',
  onTrack: 'primary',
  behind: 'danger',
};

const statusBackground = {
  ahead: 'successSoft',
  onTrack: 'primarySoft',
  behind: 'dangerSoft',
} as const satisfies Record<QuotaStatus, ColorName>;

type Props = {
  status: QuotaStatus;
  /** Optional detail appended to the status label, e.g. "de 1 045 Mo (0,8 jour)". */
  detail?: string;
  size?: 'md' | 'lg';
};

/** Status shown with icon + text + color (never color alone). */
export function StatusBadge({ status, detail, size = 'md' }: Props) {
  const theme = useTheme();
  const tone = statusColor[status];
  const label = detail ? `${strings.status[status]} ${detail}` : strings.status[status];
  const large = size === 'lg';
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: large ? 'stretch' : 'center',
        justifyContent: 'center',
        gap: theme.spacing.sm,
        minHeight: theme.sizes.minTouch,
        paddingHorizontal: large ? theme.spacing.lg : theme.spacing.md,
        paddingVertical: large ? theme.spacing.md : theme.spacing.xs,
        borderRadius: theme.radii.pill,
        backgroundColor: theme.colors[statusBackground[status]],
      }}
    >
      <Text variant={large ? 'subtitle' : 'body'} tone={tone}>
        {strings.statusIcon[status]}
      </Text>
      <Text
        variant={large ? 'subtitle' : 'body'}
        tone={tone}
        style={{ flexShrink: 1, fontWeight: theme.fontWeights.semibold }}
      >
        {label}
      </Text>
    </View>
  );
}
