import { balloon, ms, startSession } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { BalloonGame } from './balloon-game';

const SEED = '5c'.repeat(32);

describe('BalloonGame', () => {
  it('pumps, banks and finishes a short session', async () => {
    const t = 3_000_000;
    const config = { ...balloon.defaultBalloonConfig(2), balloons: 2 };
    const pops = startSession(balloon.balloonPop, config, SEED, ms(t)).state.popPoints;
    await render(
      <BalloonGame
        config={config}
        seed={SEED}
        now={() => t}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    expect(screen.getByText('Balloon 1/2')).toBeOnTheScreen();
    const safePumps = Math.min(3, (pops[0] ?? 1) - 1);
    for (let i = 0; i < safePumps; i++)
      await act(async () => fireEvent.press(screen.getByText('Pump +10')));
    await act(async () => fireEvent.press(screen.getByText(`Bank ${safePumps * 10}`)));
    expect(screen.getByTestId('banked')).toHaveTextContent(`Banked ${safePumps * 10}`);
    expect(screen.getByText('Balloon 2/2')).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByText('Bank 0')));
    expect(screen.getByText('Session complete')).toBeOnTheScreen();
    expect(screen.getByText(/^Skill -?\d/)).toBeOnTheScreen();
  });
});
