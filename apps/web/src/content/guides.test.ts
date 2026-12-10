import { describe, expect, it } from 'vitest';

import { DAILY_GAMES } from '@/lib/daily';
import { GAMES } from '@/lib/games';

import { GUIDES, guideFor } from './guides';

/** Every game a player can open, including the daily puzzles. */
const PLAYABLE = [
  ...GAMES.filter((g) => g.playable).map((g) => g.id),
  ...DAILY_GAMES.map((d) => d.guideId),
];

describe('game guides', () => {
  it.each(PLAYABLE)('%s has instructions and a tutorial', (id) => {
    const g = guideFor(id);
    expect(g, `${id} needs a guide in src/content/guides.ts`).toBeDefined();
    if (!g) return;
    expect(g.version).toBeGreaterThanOrEqual(1);
    expect(g.rules.length).toBeGreaterThanOrEqual(1);
    expect(g.rules.length).toBeLessThanOrEqual(3);
    expect(g.tutorial.length).toBeGreaterThanOrEqual(2);
    // A tutorial is a trial round: the player has to do something, not just read.
    expect(g.tutorial.some((s) => s.kind !== 'show')).toBe(true);
  });

  it('has no guides for games that no longer exist', () => {
    expect(Object.keys(GUIDES).sort()).toEqual([...new Set(PLAYABLE)].sort());
  });

  it('keeps the words short', () => {
    for (const [id, g] of Object.entries(GUIDES)) {
      for (const r of g?.rules ?? []) expect(r.length, `${id}: "${r}"`).toBeLessThanOrEqual(60);
      for (const s of g?.tutorial ?? [])
        expect(s.text.length, `${id}: "${s.text}"`).toBeLessThanOrEqual(80);
    }
  });

  it('pick answers point at an option; number steps have a sane tolerance', () => {
    for (const g of Object.values(GUIDES)) {
      for (const s of g?.tutorial ?? []) {
        if (s.kind === 'pick') {
          expect(s.answer).toBeGreaterThanOrEqual(0);
          expect(s.answer).toBeLessThan(s.options.length);
        }
        if (s.kind === 'number') expect(s.tolerance).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
