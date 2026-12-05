import type { TextStyle, ViewStyle } from 'react-native';

export type ColorScheme = 'light' | 'dark';

/** User preference: follow the system, or force a scheme. */
export type ThemeMode = 'system' | ColorScheme;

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
  /** Solid tinted backgrounds (no gradients) for icons, pills and highlights. */
  primarySoft: string;
  lot2Soft: string;
  successSoft: string;
  warningSoft: string;
  dangerSoft: string;
  shadow: string;
};

export type ColorName = keyof Colors;

// success/warning are darkened in light mode (vs prompt 0 palette) to reach 4.5:1 on white.
export const palettes: Record<ColorScheme, Colors> = {
  light: {
    background: '#F3F5F9',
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
    primarySoft: '#DBEAFE',
    lot2Soft: '#EDE9FE',
    successSoft: '#DCFCE7',
    warningSoft: '#FEF3C7',
    dangerSoft: '#FEE2E2',
    shadow: '#0F172A',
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
    primarySoft: '#1E3A5F',
    lot2Soft: '#2E2650',
    successSoft: '#14352A',
    warningSoft: '#3B2F12',
    dangerSoft: '#3F1D1D',
    shadow: '#000000',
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
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '800', fontVariant: ['tabular-nums'] },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
  subtitle: { fontSize: 18, lineHeight: 24, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  number: { fontSize: 22, lineHeight: 28, fontWeight: '700', fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export const fontWeights = {
  regular: '400',
  semibold: '600',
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
  icon: 22,
  iconLarge: 28,
  iconBadge: 40,
  ringSize: 200,
  ringStroke: 16,
  logoSmall: 32,
  logoLarge: 88,
  tabBarHeight: 64,
  tabPillWidth: 56,
  tabPillHeight: 32,
  heroButtonHeight: 56,
} as const;

export const opacity = {
  pressed: 0.7,
  disabled: 0.5,
} as const;

/** Card elevation: soft shadow in light mode, border only in dark mode. */
function cardShadow(colors: Colors, scheme: ColorScheme): ViewStyle {
  if (scheme === 'dark') return {};
  return {
    shadowColor: colors.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  };
}

export type Theme = {
  scheme: ColorScheme;
  colors: Colors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  fontWeights: typeof fontWeights;
  sizes: typeof sizes;
  opacity: typeof opacity;
  shadows: { card: ViewStyle };
};

export function buildTheme(scheme: ColorScheme): Theme {
  const colors = palettes[scheme];
  return {
    scheme,
    colors,
    spacing,
    radii,
    typography,
    fontWeights,
    sizes,
    opacity,
    shadows: { card: cardShadow(colors, scheme) },
  };
}
