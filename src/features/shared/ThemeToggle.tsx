import { IconButton } from '../../components';
import { useQuotaData } from '../../storage/QuotaDataProvider';
import { strings } from '../../strings';
import { useTheme } from '../../theme';
import { reportFailure } from '../../utils/notify';

/** Switches between light and dark mode; the choice is saved in the settings. */
export function ThemeToggle() {
  const { scheme } = useTheme();
  const { updateSettings } = useQuotaData();
  const dark = scheme === 'dark';
  return (
    <IconButton
      icon={dark ? 'sunny-outline' : 'moon-outline'}
      accessibilityLabel={dark ? strings.theme.toLight : strings.theme.toDark}
      onPress={() => reportFailure(updateSettings({ themeMode: dark ? 'light' : 'dark' }))}
      background="primarySoft"
      color="primary"
    />
  );
}
