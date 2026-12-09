import { market, ms, startSession, submitAction } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { signed } from './format';
import { MarketGame } from './market-game';

const SEED = '7a'.repeat(32);

function setup(level: market.MarketLevel) {
  let t = 2_000_000;
  const clock = { now: () => t, advance: (d: number) => (t += d) };
  return { clock, config: market.defaultMarketConfig(level) };
}

describe('MarketGame (web)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('plays a whole level-1 game and settles to the same P&L as the engine', () => {
    const { clock, config } = setup(1);
    const onFinish = vi.fn();
    const start = clock.now();
    render(
      <MarketGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
        onFinish={onFinish}
      />,
    );
    expect(screen.getAllByLabelText('Hidden card')).toHaveLength(5);
    expect(screen.getByTestId('hints')).toBeInTheDocument();
    expect(screen.getByTestId('bid')).toHaveTextContent('32');
    expect(screen.getByTestId('ask')).toHaveTextContent('38');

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
      fireEvent.click(screen.getByRole('button', { name: /^Lock / }));
      step({ type: 'quote', round, bid: 32, ask: 38 });
      step({ type: 'lock', round });
      expect(screen.getByTestId('reveal')).toBeInTheDocument();
      expect(screen.getByTestId('coach')).toBeInTheDocument();
      expect(screen.getAllByTestId('arrival')).toHaveLength(config.arrivals);
      clock.advance(1000);
      fireEvent.click(
        screen.getByRole('button', {
          name: round + 1 === config.cards ? /Settle and see results/ : /Next round/,
        }),
      );
      step({ type: 'next', round });
    }
    const res = def.score(config, s.state, s.log);
    expect(screen.getByTestId('pnl')).toHaveTextContent(signed(res.pnl));
    expect(screen.getByRole('heading', { name: `Settled at ${res.value}` })).toBeInTheDocument();
    expect(screen.getByTestId('skill')).toBeInTheDocument();
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish).toHaveBeenCalledWith(res);
  });

  it('moves and widens the quote, blocks crossed quotes, and the timer locks the last quote', () => {
    const { clock, config } = setup(2);
    render(
      <MarketGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );
    expect(screen.queryByTestId('hints')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Shift market up 1' }));
    expect(screen.getByTestId('bid')).toHaveTextContent('33');
    expect(screen.getByTestId('ask')).toHaveTextContent('39');
    fireEvent.click(screen.getByRole('button', { name: 'Wider' }));
    expect(screen.getByTestId('width')).toHaveTextContent('7');
    for (let i = 0; i < 14; i++) fireEvent.click(screen.getByRole('button', { name: 'Raise bid' }));
    expect(screen.getByText('Your bid must be below your ask.')).toBeInTheDocument();
    for (let i = 0; i < 14; i++) fireEvent.click(screen.getByRole('button', { name: 'Lower bid' }));
    act(() => {
      vi.advanceTimersByTime(300);
    });
    clock.advance(config.quoteMs + config.graceMs + 10);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByTestId('reveal')).toBeInTheDocument();
    expect(screen.getByText('Your market 32.5 / 39.5')).toBeInTheDocument();
  });

  it('takes keyboard shortcuts: arrows move, W/S widen and tighten, Enter locks', () => {
    const { clock, config } = setup(2);
    render(
      <MarketGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(screen.getByTestId('bid')).toHaveTextContent('32.5');
    fireEvent.keyDown(window, { key: 's' });
    expect(screen.getByTestId('width')).toHaveTextContent('5');
    fireEvent.keyDown(window, { key: 'w' });
    expect(screen.getByTestId('width')).toHaveTextContent('6');
    clock.advance(500);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.getByTestId('reveal')).toBeInTheDocument();
  });
});
