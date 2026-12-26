import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../test/fixtures';
import { eloDelta, expectedScore, itemInitialRating, playerK } from './elo';

interface SharedFixture {
  elo: {
    examples: [
      { player: number; opponent: number; expected: number },
      { player: number; opponent: number; s: number; k: number; delta: number },
    ];
    grid: {
      player: number;
      opponent: number;
      s: number;
      k: number;
      expected: number;
      delta: number;
    }[];
  };
}
const fx = loadOracleFixture<SharedFixture>('shared.json');

describe('Elo (GDD 00 §7.3)', () => {
  it('reproduces the worked examples', () => {
    const [e1, e2] = fx.elo.examples;
    expect(expectedScore(e1.player, e1.opponent)).toBeCloseTo(e1.expected, 9);
    expect(expectedScore(e1.player, e1.opponent).toFixed(4)).toBe('0.7597');
    expect(eloDelta(e2.player, e2.opponent, e2.s, e2.k)).toBeCloseTo(e2.delta, 9);
    expect(eloDelta(e2.player, e2.opponent, e2.s, e2.k).toFixed(2)).toBe('18.23');
  });

  it('matches the oracle grid and is zero-sum with equal K', () => {
    for (const g of fx.elo.grid) {
      expect(Math.abs(expectedScore(g.player, g.opponent) - g.expected)).toBeLessThan(1e-9);
      const da = eloDelta(g.player, g.opponent, g.s, g.k);
      expect(Math.abs(da - g.delta)).toBeLessThan(1e-9);
      expect(Math.abs(da + eloDelta(g.opponent, g.player, 1 - g.s, g.k))).toBeLessThan(1e-9);
    }
  });

  it('uses the GDD K schedule and item starting ratings', () => {
    expect(playerK(0)).toBe(32);
    expect(playerK(29)).toBe(32);
    expect(playerK(30)).toBe(24);
    expect([1, 2, 3, 4].map(itemInitialRating)).toEqual([1000, 1200, 1400, 1600]);
    expect(() => eloDelta(1500, 1500, 1.5, 24)).toThrow();
  });
});
