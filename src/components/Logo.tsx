import { Text as RNText, View } from 'react-native';

import { strings } from '../strings';
import { useTheme } from '../theme';

type Props = {
  size?: 'small' | 'large';
};

// Proportions relative to the logo side.
const LETTER_RATIO = 0.42;
const CORNER_RATIO = 0.3;
const LETTER_SPACING = -0.5;

/** "QT" monogram on a rounded square, in the primary color. */
export function Logo({ size = 'small' }: Props) {
  const theme = useTheme();
  const side = size === 'large' ? theme.sizes.logoLarge : theme.sizes.logoSmall;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={strings.appName}
      style={{
        width: side,
        height: side,
        borderRadius: side * CORNER_RATIO,
        backgroundColor: theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <RNText
        allowFontScaling={false}
        style={{
          color: theme.colors.onPrimary,
          fontSize: side * LETTER_RATIO,
          fontWeight: theme.fontWeights.bold,
          letterSpacing: LETTER_SPACING,
        }}
      >
        {strings.logo}
      </RNText>
    </View>
  );
}
