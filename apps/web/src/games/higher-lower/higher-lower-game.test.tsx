import { higherLower, ms, startSession, submitAction } from '@trading-arena/engine';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { gameById } from '@/lib/games';

import { cardLabel, HigherLowerGame } from './higher-lower-game';

const SEED = '4c'.repeat(32);
const game = gameById('higher_lower');
if (!game) throw new Error('missing game');

/** The engine's own result for "always call higher" on the same seed. */
function expected(cfg: higherLower.HigherLowerConfig, t0: number) {
  let s = startSession(higherLower.higherLower, cfg, SEED, ms(t0));
  for (let i = 0; s.status === 'ACTIVE'; i++)
    s = submitAction(
      higherLower.higherLower,
      cfg,
      SEED,
      s,
      { seq: i + 1, action: { type: 'call', i, dir: 'higher' } },
      ms(t0),
    ).session;
  return { first: s.state.deck[0] ?? 0, score: higherLower.higherLower.score(cfg, s.state, s.log) };
}

describe('HigherLowerGame (web)', () => {
  it('plays a full Easy round and shows the engine score and call skill', () => {
    const cfg = higherLower.defaultHigherLowerConfig('easy');
    const t = 1_000_000;
    const exp = expected(cfg, t);
    const onFinish = vi.fn();
    render(
      <MemoryRouter>
        <HigherLowerGame
          game={game}
          config={cfg}
          seed={SEED}
          now={() => t}
          onExit={vi.fn()}
          onPlayAgain={vi.fn()}
          onFinish={onFinish}
        />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('current-card')).toHaveTextContent(cardLabel(exp.first));
    expect(screen.getByTestId('counts')).toHaveTextContent('Cards left');
    for (let i = 0; i < cfg.calls; i++)
      fireEvent.click(screen.getByRole('button', { name: /Higher/ }));
    expect(screen.getByTestId('final-points')).toBeInTheDocument();
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toEqual(exp.score);
    expect(screen.getByTestId('skill')).toHaveTextContent(`${Math.round(100 * exp.score.skill)}%`);
    expect(screen.getByRole('link', { name: /Probability Arena/ })).toHaveAttribute(
      'href',
      '/play/probability_arena',
    );
  });

  it('takes arrow keys and hides counts above Easy', () => {
    const cfg = higherLower.defaultHigherLowerConfig('counter');
    render(
      <MemoryRouter>
        <HigherLowerGame
          game={game}
          config={cfg}
          seed={SEED}
          now={() => 5}
          onExit={vi.fn()}
          onPlayAgain={vi.fn()}
          onFinish={vi.fn()}
        />
      </MemoryRouter>,
    );
    expect(screen.queryByTestId('counts')).toBeNull();
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(screen.getByText(/Call 2 of 12/)).toBeInTheDocument();
  });
});
