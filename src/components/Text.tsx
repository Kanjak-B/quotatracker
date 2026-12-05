import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme, type ColorName, type TypographyVariant } from '../theme';

export type TextTone = Extract<
  ColorName,
  'text' | 'textMuted' | 'primary' | 'onPrimary' | 'success' | 'warning' | 'danger'
>;

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  tone?: TextTone;
};

export function Text({ variant = 'body', tone = 'text', style, ...rest }: TextProps) {
  const theme = useTheme();
  return (
    <RNText style={[theme.typography[variant], { color: theme.colors[tone] }, style]} {...rest} />
  );
}
