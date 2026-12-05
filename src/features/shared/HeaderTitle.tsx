import { View } from 'react-native';

import { Logo, Text } from '../../components';
import { useTheme } from '../../theme';

/** Header title: QT logo + screen title. */
export function HeaderTitle({ title }: { title: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
      <Logo />
      <Text variant="subtitle" accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
}
