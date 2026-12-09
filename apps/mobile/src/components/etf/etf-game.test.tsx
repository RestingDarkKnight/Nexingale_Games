import { etf, ms, startSession } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { EtfGame } from './etf-game';
import { money, px } from './format';

const SEED = '9a'.repeat(32);

function setup(level: etf.EtfLevel = 1) {
  let t = 2_000_000;
  const clock = { now: () => t, advance: (d: number) => (t += d) };
  const config = etf.defaultEtfConfig(level);
  const first = startSession(etf.etfArbitrage, config, SEED, ms(t)).state;
  return { clock, config, first };
}

describe('EtfGame', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows tick-0 quotes and NAV, and buying moves the position and P&L', async () => {
    const { clock, config, first } = setup();
    await render(
      <EtfGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    const v = etf.etfArbitrage.view(config, first);
    expect(screen.getByText(/Tick 1 of 30/)).toBeOnTheScreen();
    expect(screen.getByTestId('nav')).toHaveTextContent(new RegExp(`NAV ${px(v.nav ?? 0)}`));
    await act(async () => fireEvent.press(screen.getByText('10')));
    await act(async () =>
      fireEvent.press(screen.getByLabelText(`Buy 10 A at ${px(v.components[0]?.ask ?? 0)}`)),
    );
    expect(screen.getByTestId('pos-A')).toHaveTextContent('+10');
    // Bought 10 at the ask, marked at mid: −10 × half-spread.
    expect(screen.getByTestId('pnl')).toHaveTextContent(
      `P&L ${money(-10 * config.compHalfSpread)}`,
    );
  });

  it('explains a rejected order and changes nothing', async () => {
    const { clock, config } = setup();
    await render(
      <EtfGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    await act(async () => fireEvent.press(screen.getByText('Create ×1')));
    expect(screen.getByTestId('error')).toHaveTextContent(/whole basket/);
    expect(screen.getByTestId('pos-ETF')).toHaveTextContent('0');
  });

  it('advances ticks on the lazy clock and shows results after the last tick', async () => {
    const { clock, config } = setup();
    await render(
      <EtfGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    clock.advance(config.tickMs);
    await act(() => {
      jest.advanceTimersByTime(300);
      return Promise.resolve();
    });
    expect(screen.getByText(/Tick 2 of 30/)).toBeOnTheScreen();
    for (let i = 1; i < config.ticks; i++) {
      await act(async () =>
        fireEvent.press(screen.getByText(i + 1 === config.ticks ? 'Finish' : 'Next tick')),
      );
    }
    expect(screen.getByText('Session complete')).toBeOnTheScreen();
    expect(screen.getByTestId('final-score')).toHaveTextContent('0.00');
  });

  it('hides the band and package buttons at Hard', async () => {
    const { clock, config } = setup(3);
    await render(
      <EtfGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    expect(screen.queryByTestId('band')).toBeNull();
    expect(screen.queryByText(/Create-arb/)).toBeNull();
  });
});
