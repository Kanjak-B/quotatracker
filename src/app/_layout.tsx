import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { QuotaDataProvider, useQuotaData } from '../storage/QuotaDataProvider';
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
        <Stack.Screen name="about" options={{ title: strings.about.title }} />
      </Stack>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
    </>
  );
}

/** The theme preference lives in the stored settings. */
function ThemedApp() {
  const { data } = useQuotaData();
  return (
    <ThemeProvider mode={data?.settings.themeMode ?? 'system'}>
      <RootStack />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <QuotaDataProvider>
      <ThemedApp />
    </QuotaDataProvider>
  );
}
