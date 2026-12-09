import { market, ms, startSession, submitAction } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { signed } from './format';
import { MarketGame } from './market-game';

const SEED = '7a'.repeat(32);

function setup(level: market.MarketLevel) {
  let t = 2_000_000;
  const clock = { now: () => t, advance: (d: number) => (t += d) };
  return { clock, config: market.defaultMarketConfig(level) };
}

describe('MarketGame', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('plays a whole game at level 1 and settles to the same P&L as the engine', async () => {
    const { clock, config } = setup(1);
    const start = clock.now();
    await render(
      <MarketGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    expect(screen.getAllByText('?')).toHaveLength(5);
    expect(screen.getByTestId('hints')).toBeOnTheScreen();
    expect(screen.getByTestId('bid')).toHaveTextContent('32');
    expect(screen.getByTestId('ask')).toHaveTextContent('38');

    // the same actions straight through the engine
    const def = market.makeMeAMarket;
    let s = startSession(def, config, SEED, ms(start));
    const step = (action: market.MarketAction) => {
      const out = submitAction(
        def,
        config,
        SEED,
        s,
        { seq: s.lastSeq + 1, action },
        ms(clock.now()),
      );
      if (!out.ok) throw new Error(out.error.code);
      s = out.session;
    };

    for (let round = 0; round < config.cards; round++) {
      clock.advance(1000);
      await act(async () => fireEvent.press(screen.getByText(/^Lock /)));
      step({ type: 'quote', round, bid: 32, ask: 38 });
      step({ type: 'lock', round });
      expect(screen.getByTestId('reveal')).toBeOnTheScreen();
      expect(screen.getByTestId('coach')).toBeOnTheScreen();
      expect(screen.getAllByText(/^Customer \d/)).toHaveLength(config.arrivals);
      clock.advance(1000);
      await act(async () =>
        fireEvent.press(
          screen.getByText(round + 1 === config.cards ? 'Settle and see results' : 'Next round'),
        ),
      );
      step({ type: 'next', round });
    }
    const res = def.score(config, s.state, s.log);
    expect(screen.getByTestId('pnl')).toHaveTextContent(`P&L ${signed(res.pnl)}`);
    expect(screen.getByText(`Settled at ${res.value}`)).toBeOnTheScreen();
    expect(screen.getByTestId('skill')).toBeOnTheScreen();
  });

  it('moves and widens the quote, blocks invalid quotes, and lets the timer lock the last quote', async () => {
    const { clock, config } = setup(2);
    await render(
      <MarketGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    expect(screen.queryByTestId('hints')).toBeNull();
    await act(async () => fireEvent.press(screen.getAllByLabelText('+1')[2] as never)); // move both
    expect(screen.getByTestId('bid')).toHaveTextContent('33');
    expect(screen.getByTestId('ask')).toHaveTextContent('39');
    await act(async () => fireEvent.press(screen.getByText('Wider')));
    expect(screen.getByText(/Width 7/)).toBeOnTheScreen();
    // push the bid through the ask: crossed
    for (let i = 0; i < 7; i++)
      await act(async () => fireEvent.press(screen.getAllByLabelText('+1')[0] as never));
    expect(screen.getByText('Your bid must be below your ask.')).toBeOnTheScreen();
    for (let i = 0; i < 7; i++)
      await act(async () => fireEvent.press(screen.getAllByLabelText('−1')[0] as never));
    // let the debounce sync the pending quote, then run the clock out
    await act(() => {
      jest.advanceTimersByTime(300);
      return Promise.resolve();
    });
    clock.advance(config.quoteMs + config.graceMs + 10);
    await act(() => {
      jest.advanceTimersByTime(300);
      return Promise.resolve();
    });
    expect(screen.getByTestId('reveal')).toBeOnTheScreen();
    expect(screen.getByText('Your market 32.5 / 39.5')).toBeOnTheScreen();
  });
});
