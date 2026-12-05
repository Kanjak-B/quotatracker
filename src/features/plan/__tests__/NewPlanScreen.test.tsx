import { fireEvent, render, screen, userEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { createQuotaRepository } from '../../../storage/repository';
import { QuotaDataProvider } from '../../../storage/QuotaDataProvider';
import type { KeyValueStore } from '../../../storage/types';
import { NewPlanScreen } from '../NewPlanScreen';

jest.mock('expo-router', () => ({
  router: { back: jest.fn(), canGoBack: jest.fn(() => true), replace: jest.fn() },
}));
jest.mock('@react-native-community/datetimepicker', () => ({
  DateTimePickerAndroid: { open: jest.fn() },
}));
jest.mock('../../../storage/kvStore', () => ({ kvStore: {} }));

function memoryStore(): KeyValueStore {
  const items = new Map<string, string>();
  return {
    getItem: async (key) => items.get(key) ?? null,
    setItem: async (key, value) => {
      items.set(key, value);
    },
  };
}

describe('NewPlanScreen', () => {
  it('validates the fields, previews the cap and creates the plan', async () => {
    const repository = createQuotaRepository(memoryStore());
    const user = userEvent.setup();
    await render(
      <QuotaDataProvider repository={repository}>
        <NewPlanScreen />
      </QuotaDataProvider>,
    );

    const submit = screen.getByRole('button', { name: 'Créer la période' });
    await user.press(submit);
    expect(screen.getAllByText('Champ obligatoire.')).toHaveLength(2);
    expect(router.back).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Lot 1 — Internet (mois)'), '20510');
    await fireEvent.changeText(screen.getByLabelText('Lot 2 — Internet (bonus RDV)'), '20 510');
    expect(screen.getByText('1 367,33')).toBeOnTheScreen();
    expect(screen.getByText('30 jours')).toBeOnTheScreen();
    expect(screen.queryByText('Champ obligatoire.')).toBeNull();

    await user.press(submit);
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    const { currentPlan } = await repository.load();
    expect(currentPlan).toMatchObject({ lot1Initial: 20510, lot2Initial: 20510 });
    expect(currentPlan && currentPlan.end - currentPlan.start).toBe(30 * 24 * 60 * 60 * 1000);
  });
});
