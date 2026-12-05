import type { TextStyle } from 'react-native';

export type ColorScheme = 'light' | 'dark';

export type Colors = {
  background: string;
  surface: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  lot1: string;
  lot2: string;
  success: string;
  warning: string;
  danger: string;
};

export type ColorName = keyof Colors;

// success/warning are darkened in light mode (vs prompt 0 palette) to reach 4.5:1 on white.
export const palettes: Record<ColorScheme, Colors> = {
  light: {
    background: '#F7F8FA',
    surface: '#FFFFFF',
    border: '#E5E7EB',
    text: '#111827',
    textMuted: '#6B7280',
    primary: '#2563EB',
    onPrimary: '#FFFFFF',
    lot1: '#2563EB',
    lot2: '#7C3AED',
    success: '#15803D',
    warning: '#B45309',
    danger: '#DC2626',
  },
  dark: {
    background: '#0F1115',
    surface: '#181B21',
    border: '#2A2E37',
    text: '#F3F4F6',
    textMuted: '#9CA3AF',
    primary: '#60A5FA',
    onPrimary: '#0F1115',
    lot1: '#60A5FA',
    lot2: '#A78BFA',
    success: '#4ADE80',
    warning: '#FBBF24',
    danger: '#F87171',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
  subtitle: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  number: { fontSize: 28, lineHeight: 34, fontWeight: '700', fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export const fontWeights = {
  regular: '400',
  bold: '700',
} as const satisfies Record<string, TextStyle['fontWeight']>;

export const sizes = {
  minTouch: 44,
  borderWidth: 1,
  progressHeight: 12,
  markerWidth: 3,
  chartHeight: 180,
  chartStroke: 2,
  chartDotRadius: 4,
  chartDash: '6 6',
  /** Relative width of the date column in tables. */
  dateColumnFlex: 1.7,
} as const;

export const opacity = {
  pressed: 0.7,
  disabled: 0.5,
} as const;

export type Theme = {
  scheme: ColorScheme;
  colors: Colors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  fontWeights: typeof fontWeights;
  sizes: typeof sizes;
  opacity: typeof opacity;
};

export function buildTheme(scheme: ColorScheme): Theme {
  return {
    scheme,
    colors: palettes[scheme],
    spacing,
    radii,
    typography,
    fontWeights,
    sizes,
    opacity,
  };
}
