import { render, screen } from '@testing-library/react-native';

import { HomeScreen } from './home-screen';

describe('HomeScreen', () => {
  it('renders the title and the three MVP games', async () => {
    await render(<HomeScreen />);
    expect(screen.getByText('Trading Arena')).toBeOnTheScreen();
    expect(screen.getByText(/Mental Math Blitz/)).toBeOnTheScreen();
    expect(screen.getByText(/Probability Arena/)).toBeOnTheScreen();
    expect(screen.getByText(/Make Me a Market/)).toBeOnTheScreen();
    expect(screen.getByText(/ETF Arbitrage/)).toBeOnTheScreen();
  });
});
