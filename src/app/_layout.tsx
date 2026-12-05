import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { QuotaDataProvider } from '../storage/QuotaDataProvider';
import { strings } from '../strings';
import { ThemeProvider, useTheme } from '../theme';

function RootStack() {
  const { colors, scheme } = useTheme();
  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="plan/new" options={{ title: strings.planForm.title }} />
      </Stack>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <QuotaDataProvider>
        <RootStack />
      </QuotaDataProvider>
    </ThemeProvider>
  );
}
