import { ActivityIndicator, View } from 'react-native';

import { useTheme } from '../theme';

export function LoadingState() {
  const theme = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={theme.colors.primary} />
    </View>
  );
}
