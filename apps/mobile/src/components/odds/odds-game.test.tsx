import { odds } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { OddsGame } from './odds-game';

const SEED = '6d'.repeat(32);

describe('OddsGame', () => {
  it('stakes, shows the Kelly comparison, and finishes', async () => {
    const t = 1_000_000;
    const config = { ...odds.defaultOddsConfig(1), rounds: 2 };
    await render(
      <OddsGame
        config={config}
        seed={SEED}
        now={() => t}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    expect(screen.getByText('Round 1/2')).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByText('10%')));
    await act(async () => fireEvent.press(screen.getByText('Stake 10%')));
    expect(screen.getByTestId('resolved')).toBeOnTheScreen();
    expect(screen.getByText(/Kelly stake/)).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByText('Next round')));
    await act(async () => fireEvent.press(screen.getByText('Pass this round')));
    expect(screen.getByText(/Session complete|Bankroll gone/)).toBeOnTheScreen();
    expect(screen.getByTestId('skill')).toBeOnTheScreen();
  });
});
