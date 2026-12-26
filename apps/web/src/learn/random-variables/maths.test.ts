import { describe, expect, it } from 'vitest';

import { seeded } from '@/journeys/maths';

import { add, averageCall, binomial, endsAbove, gammaFn, meanPrice, poisson } from './maths';

const average = (f: (u: () => number) => number, seed: number, n = 200_000) => {
  const u = seeded(seed);
  let s = 0;
  for (let i = 0; i < n; i++) s += f(u);
  return s / n;
};
const normal = (u: () => number) => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());

describe('the maths of part 2', () => {
  it('has distributions that add to one, with the means the text gives', () => {
    expect(add(20, (k) => binomial(20, 0.3, k))).toBeCloseTo(1, 12);
    expect(add(20, (k) => k * binomial(20, 0.3, k))).toBeCloseTo(6, 12);
    expect(add(60, (k) => poisson(3, k))).toBeCloseTo(1, 12);
    expect(add(60, (k) => k ** 2 * poisson(3, k)) - 9).toBeCloseTo(3, 10);
    expect([1, 2, 5, 0.5].map(gammaFn)).toEqual([
      expect.closeTo(1, 10),
      expect.closeTo(1, 10),
      expect.closeTo(24, 8),
      expect.closeTo(Math.sqrt(Math.PI), 10),
    ]);
  });

  it('prices a payoff at maturity as a simulation does', () => {
    const a = { s: 100, mu: 0.08, vol: 0.25, t: 2 };
    const end = (u: () => number) =>
      a.s * Math.exp((a.mu - a.vol ** 2 / 2) * a.t + a.vol * Math.sqrt(a.t) * normal(u));
    expect(average(end, 1) / meanPrice(a)).toBeCloseTo(1, 1);
    expect(average((u) => (end(u) > 110 ? 1 : 0), 2)).toBeCloseTo(endsAbove(a, 110), 2);
    expect(average((u) => Math.max(end(u) - 110, 0), 3) / averageCall(a, 110)).toBeCloseTo(1, 1);
  });
});

describe('answers printed in part 2', () => {
  it('2.1 and 2.2', () => {
    // Two trades that together lose.
    const trade = [
      [2, 0.5],
      [0, 0.2],
      [-1, 0.3],
    ] as const;
    let lose = 0;
    for (const [x, p] of trade) for (const [y, q] of trade) if (x + y < 0) lose += p * q;
    expect(lose).toBeCloseTo(0.21, 12);
    expect(add(6, (j) => 6 / j, 1)).toBeCloseTo(14.7, 12);
    const keep = (next: number) => add(6, (k) => Math.max(k, next) / 6, 1);
    expect(keep(3.5)).toBeCloseTo(4.25, 12);
    expect(keep(4.25)).toBeCloseTo(4.667, 3);
  });

  it('2.3: waits', () => {
    const until = (pattern: string) =>
      average((u) => {
        let s = '';
        let n = 0;
        while (!s.endsWith(pattern)) {
          s = (s + (u() < 0.5 ? 'H' : 'T')).slice(-2);
          n++;
        }
        return n;
      }, 4);
    expect(until('HH')).toBeCloseTo(6, 1);
    expect(until('HT')).toBeCloseTo(4, 1);
    expect(Math.ceil(Math.log(0.5) / Math.log(0.95))).toBe(14);
    expect(Math.exp(-2) * 250).toBeCloseTo(33.8, 1);
  });
});
