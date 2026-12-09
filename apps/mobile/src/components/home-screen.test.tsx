import { render, screen } from '@testing-library/react-native';

import { HomeScreen } from './home-screen';

describe('HomeScreen', () => {
  it('lists every game and marks the playable ones', async () => {
    await render(<HomeScreen />);
    expect(screen.getByText('Trading Arena')).toBeOnTheScreen();
    expect(screen.getByText('Probability Arena · play')).toBeOnTheScreen();
    expect(screen.getByText('Mental Math Blitz · play')).toBeOnTheScreen();
    expect(screen.getByText('ETF Arbitrage · play')).toBeOnTheScreen();
    expect(screen.getByText(/Make Me a Market/)).toBeOnTheScreen();
    expect(screen.getByText(/Beat the Odds/)).toBeOnTheScreen();
  });
});
