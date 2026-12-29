import { describe, expect, it } from 'vitest';

import { solve, EX } from '../black-scholes/maths';
import { normalDraws } from '../limits/maths';
import { N, PAYS, alarms, byLayers, cantor, edge, forecastAt, tValues } from './maths';

describe('the maths of part 7', () => {
  it('leaves a set of length zero after cutting out thirds', () => {
    const parts = cantor(5);
    expect(parts).toHaveLength(32);
    expect(parts.reduce((s, [a, b]) => s + b - a, 0)).toBeCloseTo((2 / 3) ** 5, 12);
  });

  it('reaches the integral from below as the layers get thinner', () => {
    const f = (x: number) => x * x;
    expect(byLayers(f, 0.25)).toBeLessThan(byLayers(f, 0.05));
    expect(byLayers(f, 0.001)).toBeCloseTo(1 / 3, 2);
  });

  it('averages over what is not yet known, and keeps the mean', () => {
    expect(forecastAt(0)[0]).toBe(8);
    expect(forecastAt(1).slice(3, 5)).toEqual([12, 4]);
    expect(forecastAt(3)).toEqual(PAYS);
    for (const n of [0, 1, 2, 3]) expect(forecastAt(n).reduce((a, b) => a + b, 0) / 8).toBe(8);
  });

  it('finds delta by moving the derivative inside the mean', () => {
    const z = normalDraws(200_000, 5);
    let s = 0;
    for (const x of z) {
      const g = Math.exp(EX.r - EX.vol ** 2 / 2 + EX.vol * x);
      if (EX.s * g > EX.k) s += g;
    }
    expect((Math.exp(-EX.r) * s) / z.length).toBeCloseTo(N(solve(EX).d1), 2);
  });

  it('gives the numbers in the text', () => {
    expect(edge(1e6)).toBeCloseTo(2292, -1);
    const share = alarms(1.96, 1000, 1, 4000).length / 4000;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.55);
    expect(tValues(1000, 1).at(-1)?.[0]).toBeGreaterThan(900);
  });
});
