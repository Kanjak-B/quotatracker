import { render, screen } from '@testing-library/react-native';

import { StatusBadge } from '../StatusBadge';

describe('StatusBadge', () => {
  it('shows an icon and a text, not only a color', async () => {
    await render(<StatusBadge status="ahead" detail="de 1 045 Mo (0,8 jour)" size="lg" />);
    expect(screen.getByText('▲')).toBeOnTheScreen();
    expect(screen.getByText('En avance de 1 045 Mo (0,8 jour)')).toBeOnTheScreen();
    expect(screen.getByLabelText('En avance de 1 045 Mo (0,8 jour)')).toBeOnTheScreen();
  });

  it.each([
    ['onTrack', '●', 'Dans les clous'],
    ['behind', '▼', 'En retard'],
  ] as const)('renders %s', async (status, icon, label) => {
    await render(<StatusBadge status={status} />);
    expect(screen.getByText(icon)).toBeOnTheScreen();
    expect(screen.getByText(label)).toBeOnTheScreen();
  });
});
