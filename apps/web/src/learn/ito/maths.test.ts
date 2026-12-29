import { describe, expect, it } from 'vitest';

import { callAt } from '../black-scholes/maths';
import {
  N,
  averages,
  brownian,
  cloud,
  dupire,
  every,
  heatSteps,
  normalDraws,
  ouMean,
  ouVar,
  selfSum,
  solvePath,
  sumSquares,
  touch,
  weighted,
} from './maths';

const mean = (x: readonly number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const variance = (x: readonly number[]) => {
  const m = mean(x);
  return mean(x.map((v) => (v - m) ** 2));
};

describe('the maths of part 8', () => {
  it('has squares that add up to the time', () => {
    const w = brownian(65_536, 2, 3);
    expect(sumSquares(w)).toBeCloseTo(2, 1);
    expect(every(w, 256)).toHaveLength(257);
  });

  it('gives three different integrals for three places to look', () => {
    const w = brownian(65_536, 1, 4);
    const half = (w.at(-1) ?? 0) ** 2 / 2;
    expect(selfSum(w, 0)).toBeCloseTo(half - 0.5, 1);
    expect(selfSum(w, 0.5)).toBeCloseTo(half, 8);
    expect(selfSum(w, 1)).toBeCloseTo(half + 0.5, 1);
  });

  it('knows how often a level is touched, with and without drift', () => {
    expect(touch(1, 1)).toBeCloseTo(2 * (1 - N(1)), 10);
    expect(touch(0.105, 0.25, 0, 0.2)).toBeCloseTo(0.29, 2);
    expect(touch(0.2, 1e6, -0.1, 0.1)).toBeCloseTo(Math.exp(-4), 6);
    let hit = 0;
    for (let s = 0; s < 1500; s++) {
      const w = brownian(800, 1, 100 + s);
      if (w.some((v, i) => v + (0.5 * i) / 800 >= 1)) hit++;
    }
    expect(Math.abs(hit / 1500 - touch(1, 1, 0.5))).toBeLessThan(0.045);
  });

  it('solves the spring exactly as small steps do', () => {
    const p = { x: 2, k: 1, theta: 0, s: 0.5, T: 1 };
    const ends = Array.from({ length: 3000 }, (_, i) => solvePath('ou', p, 100, i + 1).at(-1) ?? 0);
    expect(mean(ends)).toBeCloseTo(ouMean(2, 1, 0, 1), 1);
    expect(variance(ends)).toBeCloseTo(ouVar(1, 0.5, 1), 1);
    const exact = cloud(2, 1, 0.5, 1, 20_000, 1);
    expect(mean(exact)).toBeCloseTo(ouMean(2, 1, 0, 1), 1);
    expect(ouMean(5, Math.log(2) / 10, 0, 20)).toBeCloseTo(1.25, 10);
    expect(Math.sqrt(ouVar(Math.log(2) / 10, 1, 20))).toBeCloseTo(2.6, 2);
  });

  it('keeps CIR paths at zero or above', () => {
    const v = solvePath('cir', { x: 0.04, k: 2, theta: 0.04, s: 0.6, T: 5 }, 2000, 2);
    expect(Math.min(...v)).toBeGreaterThanOrEqual(0);
  });

  it('removes a drift by weighting', () => {
    const d = weighted(0.8, 100_000, 6);
    expect(mean(d.map((v) => v.z))).toBeCloseTo(1, 1);
    expect(mean(d.map((v) => v.z * v.x))).toBeCloseTo(0, 1);
    expect(mean(d.map((v) => v.z * v.x ** 2))).toBeCloseTo(1, 1);
  });

  it('solves the heat equation on a grid, as the average does', () => {
    const [dx, n] = [0.1, 101];
    const start = Array.from({ length: n }, (_, i) => Math.max((i - 50) * dx, 0));
    const u = heatSteps(start, 0.25, 200);
    expect(u[50]).toBeCloseTo(1 / Math.sqrt(2 * Math.PI), 2);
    expect(averages((x) => Math.max(x, 0), 0, 200_000, 3).at(-1)?.[1]).toBeCloseTo(0.4, 2);
    expect(Math.max(...heatSteps(start, 0.55, 200))).toBeGreaterThan(100);
  });

  it('gives the examples in the text', () => {
    const at = (k: number, T = 1) => callAt({ s: 100, k, r: 0, vol: 0.2, t: T });
    expect([at(95), at(100), at(105), at(100, 1.1)].map((v) => v.toFixed(2))).toEqual([
      '10.52',
      '7.97',
      '5.91',
      '8.35',
    ]);
    expect(dupire(100, 5, [10.52, 7.97, 5.91], 8.35, 0.1)).toBeCloseTo(0.197, 3);
    expect(mean(normalDraws(100_000, 8).map(Math.cos))).toBeCloseTo(Math.exp(-0.5), 2);
  });
});
