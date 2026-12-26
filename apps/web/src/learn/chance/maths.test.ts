import { describe, expect, it } from 'vitest';

import { seeded } from '@/journeys/maths';

import {
  birthday,
  choose,
  firstPattern,
  meet,
  neverBelow,
  noRun,
  posterior,
  reachTop,
  winsInTurn,
} from './maths';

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

  it('1.4 and 1.5: conditioning and Bayes', () => {
    const five = rolls(2).filter((r) => r.includes(5));
    expect([five.length, five.filter(([a = 0, b = 0]) => a + b >= 8).length]).toEqual([11, 7]);
    expect(1 - (35 / 36) ** 24).toBeCloseTo(0.491, 3);
    expect(posterior(0.01, 0.9, 0.05)).toBeCloseTo(90 / 585, 12);
    // Two alarms: 324 to 99.
    expect(posterior(posterior(0.01, 0.9, 0.05), 0.9, 0.05)).toBeCloseTo(0.766, 3);
  });

  it('1.4: the lost boarding pass', () => {
    const last = simulate(
      (u) => {
        const seats = 20;
        const taken = new Set<number>([Math.floor(u() * seats)]);
        for (let i = 1; i < seats - 1; i++) {
          if (!taken.has(i)) taken.add(i);
          else {
            const free = Array.from({ length: seats }, (_, s) => s).filter((s) => !taken.has(s));
            taken.add(free[Math.floor(u() * free.length)] ?? 0);
          }
        }
        return !taken.has(seats - 1);
      },
      6,
      20_000,
    );
    expect(last).toBeCloseTo(0.5, 1);
  });

  it('1.6: races between patterns match simulation', () => {
    const race = (a: string, b: string) =>
      simulate(
        (u) => {
          let s = '';
          for (;;) {
            s = (s + (u() < 0.5 ? 'H' : 'T')).slice(-a.length);
            if (s === a) return true;
            if (s === b) return false;
          }
        },
        7,
        40_000,
      );
    for (const [a, b, p] of [
      ['HH', 'TH', 1 / 4],
      ['HHT', 'HTH', 2 / 3],
      ['THH', 'HHH', 7 / 8],
    ] as const) {
      expect(firstPattern(a, b)).toBeCloseTo(p, 12);
      expect(race(a, b)).toBeCloseTo(p, 1);
    }
  });

  it('1.6: runs and ruin', () => {
    expect([1, 2, 3, 10].map((n) => noRun(n, 2))).toEqual([2, 3, 5, 144]);
    expect(noRun(10, 2) / 2 ** 10).toBeCloseTo(1.171 * 0.809 ** 10, 3);
    expect(noRun(6, 3)).toBe(44);
    expect(reachTop(0.5, 3, 10)).toBeCloseTo(0.3, 12);
    expect(reachTop(0.6, 2, 4)).toBeCloseTo(9 / 13, 12);
    expect((0.48 / 0.52) ** 10).toBeCloseTo(0.449, 3);
    expect((0.48 / 0.52) ** 50).toBeCloseTo(0.018, 3);
    for (const p of [0.45, 0.486, 0.55])
      for (const i of [1, 30, 99])
        expect(reachTop(p, i, 100)).toBeCloseTo(
          p * reachTop(p, i + 1, 100) + (1 - p) * reachTop(p, i - 1, 100),
          12,
        );
  });
});
