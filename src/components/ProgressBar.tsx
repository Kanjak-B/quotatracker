import { View } from 'react-native';

import { useTheme, type ColorName } from '../theme';

export type ProgressSegment = {
  /** Share of the full bar, between 0 and 1. */
  ratio: number;
  color: ColorName;
};

type Props = {
  segments: ProgressSegment[];
  /** Optional marker position, between 0 and 1. */
  marker?: number;
  accessibilityLabel: string;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const percent = (value: number) => `${clamp(value) * 100}%` as const;

/** Horizontal (optionally stacked) bar with an optional marker. */
export function ProgressBar({ segments, marker, accessibilityLabel }: Props) {
  const theme = useTheme();
  const height = theme.sizes.progressHeight;
  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={{ justifyContent: 'center' }}>
      <View
        style={{
          flexDirection: 'row',
          height,
          borderRadius: theme.radii.pill,
          backgroundColor: theme.colors.border,
          overflow: 'hidden',
        }}
      >
        {segments.map((segment, index) => (
          <View
            key={index}
            style={{ width: percent(segment.ratio), backgroundColor: theme.colors[segment.color] }}
          />
        ))}
      </View>
      {marker !== undefined ? (
        <View
          style={{
            position: 'absolute',
            left: percent(marker),
            width: theme.sizes.markerWidth,
            height: height + theme.spacing.sm,
            marginLeft: -theme.sizes.markerWidth / 2,
            backgroundColor: theme.colors.text,
            borderRadius: theme.radii.sm,
          }}
        />
      ) : null}
    </View>
  );
}
