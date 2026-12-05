import { render, screen, userEvent } from '@testing-library/react-native';
import { Alert, type AlertButton } from 'react-native';

import { ReadingConfirmation } from '../ReadingConfirmation';

const planEnd = new Date(2027, 0, 3, 22, 0).getTime();
const expiration = new Date(2027, 0, 3, 21, 36, 24).getTime();
const parsed = { lot1Remaining: 18360, lot2Remaining: 20510, expiration };

function setup(overrides: Partial<Parameters<typeof ReadingConfirmation>[0]> = {}) {
  const props = {
    parsed,
    at: new Date(2026, 11, 6, 21, 0).getTime(),
    planStart: new Date(2026, 11, 4, 22, 0).getTime(),
    planEnd,
    onConfirm: jest.fn(),
    onCancel: jest.fn(),
    onUpdateEnd: jest.fn(),
    ...overrides,
  };
  return { props, user: userEvent.setup() };
}

describe('ReadingConfirmation', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shows the parsed amounts and confirms or cancels', async () => {
    const { props, user } = setup({ parsed: { ...parsed, expiration: planEnd } });
    await render(<ReadingConfirmation {...props} />);

    expect(screen.getByText('18 360')).toBeOnTheScreen();
    expect(screen.getByText('20 510')).toBeOnTheScreen();
    expect(screen.queryByText('Mettre à jour la fin de période')).toBeNull();

    await user.press(screen.getByRole('button', { name: 'Confirmer' }));
    expect(props.onConfirm).toHaveBeenCalledTimes(1);
    await user.press(screen.getByRole('button', { name: 'Annuler' }));
    expect(props.onCancel).toHaveBeenCalledTimes(1);
  });

  it('proposes to update the plan end, only after confirmation', async () => {
    const alert = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_title, _message, buttons?: AlertButton[]) => buttons?.[1]?.onPress?.());
    const { props, user } = setup();
    await render(<ReadingConfirmation {...props} />);

    expect(screen.getByText(/diffère de la fin de période/)).toBeOnTheScreen();
    expect(props.onUpdateEnd).not.toHaveBeenCalled();

    await user.press(screen.getByRole('button', { name: 'Mettre à jour la fin de période' }));
    expect(alert).toHaveBeenCalledTimes(1);
    expect(props.onUpdateEnd).toHaveBeenCalledWith(expiration);
    expect(props.onConfirm).not.toHaveBeenCalled();
  });

  it('never proposes an end before the plan start', async () => {
    const { props } = setup({ planStart: expiration + 1 });
    await render(<ReadingConfirmation {...props} />);
    expect(screen.queryByText('Mettre à jour la fin de période')).toBeNull();
  });
});
