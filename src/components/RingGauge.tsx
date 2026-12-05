import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { useTheme, type ColorName } from '../theme';

export type RingSegment = {
  /** Share of the full ring, between 0 and 1. */
  ratio: number;
  color: ColorName;
};

type Props = {
  segments: RingSegment[];
  /** Optional tick position on the ring, between 0 and 1. */
  marker?: number;
  accessibilityLabel: string;
  /** Rendered in the center of the ring. */
  children?: ReactNode;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Circular gauge: consecutive colored arcs starting at the top, clockwise. */
export function RingGauge({ segments, marker, accessibilityLabel, children }: Props) {
  const theme = useTheme();
  const size = theme.sizes.ringSize;
  const stroke = theme.sizes.ringStroke;
  const radius = (size - stroke) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  // Each arc starts where the previous one ends (negative dash offset = rotation).
  const arcs = segments.reduce<{ color: ColorName; length: number; offset: number }[]>(
    (acc, segment) => {
      const previous = acc[acc.length - 1];
      const startAt = previous ? previous.length - previous.offset : 0;
      return [
        ...acc,
        { color: segment.color, length: clamp(segment.ratio) * circumference, offset: -startAt },
      ];
    },
    [],
  );

  const angle = marker !== undefined ? clamp(marker) * 2 * Math.PI - Math.PI / 2 : 0;
  const inner = radius - stroke / 2 - theme.spacing.xs;
  const outer = radius + stroke / 2 + theme.spacing.xs;

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={theme.colors.border}
          strokeWidth={stroke}
          fill="none"
        />
        {arcs.map((arc, index) =>
          arc.length > 0 ? (
            <Circle
              key={index}
              cx={center}
              cy={center}
              r={radius}
              stroke={theme.colors[arc.color]}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${arc.length} ${circumference}`}
              strokeDashoffset={arc.offset}
              transform={`rotate(-90 ${center} ${center})`}
            />
          ) : null,
        )}
        {marker !== undefined ? (
          <Line
            x1={center + inner * Math.cos(angle)}
            y1={center + inner * Math.sin(angle)}
            x2={center + outer * Math.cos(angle)}
            y2={center + outer * Math.sin(angle)}
            stroke={theme.colors.text}
            strokeWidth={theme.sizes.markerWidth}
            strokeLinecap="round"
          />
        ) : null}
      </Svg>
      {children}
    </View>
  );
}
