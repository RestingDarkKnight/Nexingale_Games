import { describe, expect, it } from 'vitest';

import {
  N,
  ahead,
  atLeast,
  hill,
  hoeffding,
  insurerBeyond,
  normalBeyond,
  normalDraws,
  studentBeyond,
  studentDraws,
  topShare,
  worth,
} from './maths';

describe('the maths of part 4', () => {
  it('has tails that match known values', () => {
    expect(normalBeyond(5)).toBeCloseTo(5.733e-7, 9);
    expect(normalBeyond(7) / 2.56e-12).toBeCloseTo(1, 2);
    expect(normalBeyond(10) / 1.524e-23).toBeCloseTo(1, 2);
    expect(studentBeyond(0)).toBeCloseTo(1, 12);
    const draws = studentDraws(200_000, 3);
    const far = draws.filter((x) => Math.abs(x) > 3).length / draws.length;
    expect(far).toBeCloseTo(studentBeyond(3), 2);
  });

  it('never breaks a bound', () => {
    for (const k of [1, 2, 3, 5]) {
      expect(normalBeyond(k)).toBeLessThan(1 / k ** 2);
      expect(studentBeyond(k)).toBeLessThan(1 / k ** 2);
    }
    expect(1 - atLeast(100, 0.55, 51)).toBeLessThan(hoeffding(100, 0.05));
  });

  it('gives the numbers written by hand in the text', () => {
    expect(100 * atLeast(100, 0.5, 60)).toBeCloseTo(2.84, 2);
    expect(100 * insurerBeyond(50, 3)).toBeCloseTo(1.38, 1);
    expect(insurerBeyond(50, 0)).toBeCloseTo(1 - 0.99 ** 50, 10);
    expect(ahead(1, 20, 1000)).toBeCloseTo(N(1.581), 3);
    expect(worth(1000, 0.01)).toBeCloseTo(91, 0);
    expect(topShare(0.2, 1.1609)).toBeCloseTo(0.8, 3);
    /** A 10σ day with index 3 comes about once in a decade. */
    const years = 1 / (252 * studentBeyond(10));
    expect(years).toBeGreaterThan(7);
    expect(years).toBeLessThan(13);
  });

  it('measures a tail that it was given', () => {
    const top = [...studentDraws(100_000, 8).map(Math.abs)].sort((a, b) => b - a);
    expect(Math.abs(hill(top, 500) - 3)).toBeLessThan(0.4);
  });

  it('measures a volatility with the error of the delta method', () => {
    const found = Array.from({ length: 2000 }, (_, i) => {
      const z = normalDraws(50, i + 1);
      return Math.sqrt(z.reduce((s, x) => s + x * x, 0) / 50);
    });
    const se = Math.sqrt(found.reduce((s, v) => s + (v - 1) ** 2, 0) / found.length);
    expect(se).toBeCloseTo(0.1, 2);
  });
});
