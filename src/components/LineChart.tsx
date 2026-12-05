import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { useTheme, type ColorName } from '../theme';
import { Text } from './Text';

export type ChartPoint = { x: number; y: number };

export type ChartSeries = {
  points: ChartPoint[];
  color: ColorName;
  dashed?: boolean;
  showDots?: boolean;
};

type Props = {
  series: ChartSeries[];
  xDomain: [number, number];
  yDomain: [number, number];
  /** Vertical marker (e.g. "now"). */
  markerX?: number;
  height: number;
  accessibilityLabel: string;
  /** Labels under the chart: start and end of the x axis. */
  xLabels?: [string, string];
  /** Label of the top of the y axis. */
  yMaxLabel?: string;
};

/** Minimal line chart (react-native-svg); width follows the container. */
export function LineChart({
  series,
  xDomain,
  yDomain,
  markerX,
  height,
  accessibilityLabel,
  xLabels,
  yMaxLabel,
}: Props) {
  const theme = useTheme();
  const { chartDotRadius: dotRadius, chartStroke: stroke, chartDash: dash } = theme.sizes;
  const [width, setWidth] = useState(0);
  const pad = dotRadius + stroke;

  const [x0, x1] = xDomain;
  const [y0, y1] = yDomain;
  const sx = (x: number) => pad + ((x - x0) / (x1 - x0 || 1)) * (width - 2 * pad);
  const sy = (y: number) => pad + (1 - (y - y0) / (y1 - y0 || 1)) * (height - 2 * pad);

  return (
    <View accessible accessibilityLabel={accessibilityLabel} style={{ gap: theme.spacing.xs }}>
      {yMaxLabel ? (
        <Text variant="caption" tone="textMuted">
          {yMaxLabel}
        </Text>
      ) : null}
      <View style={{ height }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 ? (
          <Svg width={width} height={height}>
            <Line
              x1={pad}
              y1={height - pad}
              x2={width - pad}
              y2={height - pad}
              stroke={theme.colors.border}
              strokeWidth={stroke}
            />
            {markerX !== undefined ? (
              <Line
                x1={sx(markerX)}
                y1={pad}
                x2={sx(markerX)}
                y2={height - pad}
                stroke={theme.colors.textMuted}
                strokeWidth={stroke / 2}
                strokeDasharray={dash}
              />
            ) : null}
            {series.map((s, i) => (
              <Polyline
                key={`line-${i}`}
                points={s.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')}
                fill="none"
                stroke={theme.colors[s.color]}
                strokeWidth={stroke}
                strokeDasharray={s.dashed ? dash : undefined}
              />
            ))}
            {series.map((s, i) =>
              s.showDots
                ? s.points.map((p, j) => (
                    <Circle
                      key={`dot-${i}-${j}`}
                      cx={sx(p.x)}
                      cy={sy(p.y)}
                      r={dotRadius}
                      fill={theme.colors[s.color]}
                    />
                  ))
                : null,
            )}
          </Svg>
        ) : null}
      </View>
      {xLabels ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text variant="caption" tone="textMuted">
            {xLabels[0]}
          </Text>
          <Text variant="caption" tone="textMuted">
            {xLabels[1]}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
