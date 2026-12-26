import { describe, expect, it } from 'vitest';

import { seeded } from '@/journeys/maths';

import { birthday, choose, meet, neverBelow, winsInTurn } from './maths';

/** Every roll of n dice. */
const rolls = (n: number): readonly (readonly number[])[] =>
  n === 0 ? [[]] : rolls(n - 1).flatMap((r) => [1, 2, 3, 4, 5, 6].map((x) => [...r, x]));
const share = (n: number, f: (r: readonly number[]) => boolean) =>
  rolls(n).filter(f).length / 6 ** n;
const simulate = (f: (u: () => number) => boolean, seed: number, n = 200_000) => {
  const u = seeded(seed);
  let hits = 0;
  for (let i = 0; i < n; i++) if (f(u)) hits++;
  return hits / n;
};

describe('answers printed in part 1', () => {
  it('1.1: counts by divisibility', () => {
    const upTo = (f: (k: number) => boolean) =>
      Array.from({ length: 1000 }, (_, i) => i + 1).filter(f).length;
    expect(upTo((k) => k % 2 === 0 || k % 5 === 0)).toBe(600);
    expect(upTo((k) => k % 2 > 0 && k % 3 > 0 && k % 5 > 0)).toBe(266);
  });

  it('1.2: dice', () => {
    expect(share(2, (r) => Math.max(...r) === 4)).toBeCloseTo(7 / 36, 12);
    expect(share(3, (r) => Math.max(...r) === 5)).toBeCloseTo(61 / 216, 12);
    expect(share(2, ([a = 0, b = 0]) => a + b >= 10)).toBeCloseTo(1 / 6, 12);
  });

  it('1.2: taking turns', () => {
    expect(winsInTurn(0.5, 2, 0)).toBeCloseTo(2 / 3, 12);
    expect([0, 1, 2].map((i) => winsInTurn(0.5, 3, i) * 7)).toEqual([4, 2, 1]);
  });

  it('1.2: areas', () => {
    expect(meet(0.25)).toBeCloseTo(7 / 16, 12);
    expect(meet(1 - Math.SQRT1_2)).toBeCloseTo(0.5, 12);
    const stick = simulate((u) => {
      const [x = 0, y = 0] = [u(), u()].sort((a, b) => a - b);
      return Math.max(x, y - x, 1 - y) < 0.5;
    }, 3);
    expect(stick).toBeCloseTo(0.25, 2);
    expect(simulate((u) => 1 + 2 * u() < 2 + 2 * u(), 4)).toBeCloseTo(7 / 8, 2);
    expect(
      simulate((u) => {
        const [x, y] = [u(), u()];
        return Math.max(x, y) > 2 * Math.min(x, y);
      }, 5),
    ).toBeCloseTo(0.5, 2);
  });

  it('1.3: choices', () => {
    expect(birthday(365, 22)).toBeLessThan(0.5);
    expect(birthday(365, 23)).toBeGreaterThan(0.5);
    expect(choose(52, 5)).toBe(2598960);
    expect(Math.round(choose(52, 5) / (4 * choose(13, 5)))).toBe(505);
    expect(choose(11, 4) - choose(6, 4) - choose(5, 4)).toBe(310);
    const total = (s: number) => share(3, (r) => r.reduce((a, b) => a + b, 0) === s) * 216;
    expect([total(9), total(10)].map(Math.round)).toEqual([25, 27]);
  });

  it('1.3: paths, counted one by one', () => {
    const count = (u: number, d: number, y = 0): number =>
      y < 0
        ? 0
        : u + d === 0
          ? 1
          : (u ? count(u - 1, d, y + 1) : 0) + (d ? count(u, d - 1, y - 1) : 0);
    for (const [u, d] of [
      [5, 3],
      [5, 5],
      [4, 0],
      [2, 3],
    ] as const)
      expect(neverBelow(u, d)).toBe(count(u, d));
    expect([neverBelow(5, 3), neverBelow(5, 5)]).toEqual([28, 42]);
  });
});
