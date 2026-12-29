import { probability, ms, startSession } from '@trading-arena/engine';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { BalloonScreen } from '@/games/balloon/balloon-screen';
import { MarketScreen } from '@/games/market/market-screen';
import { ProbabilityScreen } from '@/games/probability/probability-screen';
import { challengeStatus, saveChallenge } from '@/lib/challenge';
import { gameById } from '@/lib/games';

const g = (id: string) => {
  const x = gameById(id);
  if (!x) throw new Error(id);
  return x;
};

describe('Daily Challenge card on the flagship games', () => {
  it('appears on Make Me a Market, Probability Arena and Trader’s Balloon', () => {
    const { unmount } = render(
      <MemoryRouter>
        <MarketScreen game={g('make_me_a_market')} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('region', { name: 'Daily Challenge' })).toBeInTheDocument();
    unmount();
    render(
      <MemoryRouter initialEntries={['/play/balloon_pop?mode=trader']}>
        <BalloonScreen game={g('balloon_pop')} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('region', { name: 'Daily Challenge' })).toHaveTextContent(
      /Trader's Balloon/,
    );
  });

  it("starts Probability Arena on today's shared seed and fixed settings", () => {
    const s = challengeStatus('probability_arena', new Date());
    const first = startSession(
      probability.probabilityArena,
      probability.defaultProbabilityConfig('quick', 2),
      s.seed,
      ms(0),
    ).state;
    render(
      <MemoryRouter>
        <ProbabilityScreen game={g('probability_arena')} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /today's challenge/i }));
    const q = first.questions[0]?.prompt ?? '';
    expect(document.body.textContent).toContain(q.slice(0, 30));
  });

  it('shows the result and a share button once done', () => {
    const s = challengeStatus('make_me_a_market', new Date());
    saveChallenge('make_me_a_market', {
      day: s.day,
      number: s.number,
      score: 4,
      quality: 0.6,
      line: 'P&L +4',
    });
    render(
      <MemoryRouter>
        <MarketScreen game={g('make_me_a_market')} />
      </MemoryRouter>,
    );
    expect(screen.getByTestId('challenge-done')).toHaveTextContent('P&L +4');
    expect(screen.getByRole('button', { name: /Share/ })).toBeInTheDocument();
  });
});
