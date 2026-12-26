import { describe, expect, it } from 'vitest';

import { localBoards } from './boards';
import { EMPTY_PROGRESS, HISTORY_CAP, recordSession, type Progress } from './progress';

const at = (iso: string) => new Date(`${iso}T12:00:00`);

function play(p: Progress, gameId: string, score: number, day: string, daily = false): Progress {
  return recordSession(p, { gameId, score, quality: score / 100, at: at(day), daily });
}

describe('personal boards', () => {
  it('ranks your rounds by score for today, this week and all time', () => {
    let p = EMPTY_PROGRESS;
    p = play(p, 'price_guess', 400, '2026-12-01');
    p = play(p, 'price_guess', 520, '2026-12-08');
    p = play(p, 'price_guess', 610, '2026-12-10', true);
    p = play(p, 'price_guess', 300, '2026-12-10');
    p = play(p, 'higher_lower', 999, '2026-12-10');
    const b = localBoards(p);
    const now = at('2026-12-10');
    expect(b.top('price_guess', 'today', now).map((r) => r.score)).toEqual([610, 300]);
    expect(b.top('price_guess', 'week', now).map((r) => r.score)).toEqual([610, 520, 300]);
    expect(b.top('price_guess', 'all', now).map((r) => [r.rank, r.score])).toEqual([
      [1, 610],
      [2, 520],
      [3, 400],
      [4, 300],
    ]);
    expect(b.top('price_guess', 'today', now)[0]).toMatchObject({ daily: true, who: 'You' });
    expect(b.top('price_guess', 'all', now, 2)).toHaveLength(2);
  });

  it('keeps at most HISTORY_CAP rounds', () => {
    let p = EMPTY_PROGRESS;
    for (let i = 0; i < HISTORY_CAP + 5; i++) p = play(p, 'x', i, '2026-12-10');
    expect(p.history).toHaveLength(HISTORY_CAP);
    expect(p.history?.[0]?.score).toBe(5);
  });
});
