import { describe, expect, it } from 'vitest';

import { N } from '../black-scholes/maths';
import {
  bothDefault,
  correlation,
  givenFactor,
  normalQuantile,
  overNormal,
  pairs,
  poolAbove,
  safestWeight,
  sliceLoss,
  twoAssetVol,
} from './maths';

describe('the maths of part 3', () => {
  it('inverts the normal curve', () => {
    for (const p of [0.001, 0.05, 0.5, 0.9, 0.9999]) expect(N(normalQuantile(p))).toBeCloseTo(p, 8);
    expect(normalQuantile(0.95)).toBeCloseTo(1.64485, 4);
  });

  it('draws pairs with the correlation asked for, and the slices the text describes', () => {
    const xy = pairs(0.6, 200_000, 4);
    expect(correlation(xy)).toBeCloseTo(0.6, 2);
    const near = xy.filter(([x]) => Math.abs(x - 1) < 0.1);
    expect(near.filter(([, y]) => y > 0).length / near.length).toBeCloseTo(N(0.75), 1);
    const both = pairs(0.5, 200_000, 5).filter(([x, y]) => x > 0 && y > 0).length / 200_000;
    expect(both).toBeCloseTo(1 / 3, 2);
  });

  it('finds the calmest mix of two shares', () => {
    const w = safestWeight(0.2, 0.3, 0.3);
    const least = twoAssetVol(w, 0.2, 0.3, 0.3);
    expect(twoAssetVol(w + 0.01, 0.2, 0.3, 0.3)).toBeGreaterThan(least);
    expect(twoAssetVol(w - 0.01, 0.2, 0.3, 0.3)).toBeGreaterThan(least);
  });

  it('keeps the average loss of a pool when correlation changes', () => {
    for (const rho of [0.05, 0.3, 0.6]) {
      expect(overNormal((m) => givenFactor(0.05, rho, m))).toBeCloseTo(0.05, 6);
      const slices = 0.03 * sliceLoss(0.05, rho, 0, 0.03) + 0.97 * sliceLoss(0.05, rho, 0.03, 1);
      expect(slices).toBeCloseTo(0.05, 6);
    }
    expect(bothDefault(0.05, 1e-9)).toBeCloseTo(0.0025, 6);
  });

  it('agrees with a simulated economy on the chance of a flood', () => {
    const m = pairs(0, 200_000, 9).map(([x]) => x);
    const flood = m.filter((x) => givenFactor(0.05, 0.3, x) > 0.15).length / m.length;
    expect(flood).toBeCloseTo(poolAbove(0.05, 0.3, 0.15), 2);
  });

  it('gives the numbers written by hand in the text', () => {
    expect(givenFactor(0.01, 0.15, -3.0902)).toBeCloseTo(0.11, 2);
    expect(100 * givenFactor(0.02, 0.2, -2)).toBeCloseTo(9.7, 1);
    const w = [0.5, 0.3, 0.2];
    const c = [
      [100, 100, 0],
      [100, 400, 120],
      [0, 120, 900],
    ];
    const v = c.reduce(
      (s, row, i) => s + (w[i] ?? 0) * row.reduce((r, x, j) => r + x * (w[j] ?? 0), 0),
      0,
    );
    expect(v).toBeCloseTo(141.4, 9);
  });
});
