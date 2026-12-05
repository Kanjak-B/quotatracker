import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import * as ReactNative from 'react-native';

import { ThemeProvider, useTheme } from '..';

function Scheme() {
  return <Text>{useTheme().scheme}</Text>;
}

describe('ThemeProvider', () => {
  afterEach(() => jest.restoreAllMocks());

  it('follows the phone setting in system mode', async () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
    await render(
      <ThemeProvider mode="system">
        <Scheme />
      </ThemeProvider>,
    );
    expect(screen.getByText('dark')).toBeOnTheScreen();
  });

  it('forces the chosen scheme', async () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
    await render(
      <ThemeProvider mode="light">
        <Scheme />
      </ThemeProvider>,
    );
    expect(screen.getByText('light')).toBeOnTheScreen();
  });
});
