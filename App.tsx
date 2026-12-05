import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ComponentGallery } from './src/features/demo/ComponentGallery';
import { QuotaDataProvider } from './src/storage/QuotaDataProvider';
import { ThemeProvider } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QuotaDataProvider>
          <ComponentGallery />
        </QuotaDataProvider>
        <StatusBar style="auto" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
