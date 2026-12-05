import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { buildTheme, type Theme, type ThemeMode } from './tokens';

const ThemeContext = createContext<Theme>(buildTheme('light'));

type Props = {
  children: ReactNode;
  /** `system` follows the phone setting; `light` / `dark` force a scheme. */
  mode?: ThemeMode;
};

export function ThemeProvider({ children, mode = 'system' }: Props) {
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const scheme = mode === 'system' ? system : mode;
  const theme = useMemo(() => buildTheme(scheme), [scheme]);
  return <ThemeContext value={theme}>{children}</ThemeContext>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
