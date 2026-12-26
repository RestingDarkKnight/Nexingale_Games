import { describe, expect, it } from 'vitest';

import {
  ar1,
  autocorrelation,
  bestOf,
  betaPdf,
  dickeyFuller,
  ewmaLikelihood,
  forecastError,
  halfLife,
  line,
  mean,
  normalDraws,
  power,
  squares,
  update,
} from './maths';

describe('the maths of part 5', () => {
  it('fits the line of the text by hand', () => {
    const fit = line([-2, -1, 0, 1, 2], [-3, -1, 0, 2, 2]);
    expect(fit.slope).toBeCloseTo(1.3, 12);
    expect(fit.left).toBeCloseTo(1.1, 12);
    expect(fit.r2).toBeCloseTo(0.939, 3);
    expect(fit.se).toBeCloseTo(0.19, 2);
  });

  it('knows how good the best of many looks', () => {
    expect(bestOf(1)).toBeCloseTo(0, 6);
    expect(bestOf(2)).toBeCloseTo(1 / Math.sqrt(Math.PI), 5);
    expect(bestOf(10)).toBeCloseTo(1.5388, 3);
    expect(bestOf(50)).toBeCloseTo(2.249, 2);
    expect(bestOf(100)).toBeCloseTo(2.5076, 3);
  });

  it('has the power that a count of simulated tests shows', () => {
    const z = normalDraws(50_000, 6).filter((e) => e + 2 > 1.6449).length / 50_000;
    expect(z).toBeCloseTo(power(2), 2);
  });

  it('updates beliefs', () => {
    expect(update(100, 10, 120, 20)).toEqual([expect.closeTo(104, 10), expect.closeTo(8.944, 3)]);
    let area = 0;
    for (let i = 0; i < 1000; i++) area += betaPdf((i + 0.5) / 1000, 8, 5) / 1000;
    expect(area).toBeCloseTo(1, 4);
    expect(betaPdf(0.3, 1, 1)).toBeCloseTo(1, 12);
  });

  it('makes series with the memory asked for', () => {
    const x = ar1(0.8, 100_000, 3);
    expect(autocorrelation(x, 1)).toBeCloseTo(0.8, 1);
    expect(autocorrelation(x, 3)).toBeCloseTo(0.512, 1);
    expect(Math.sqrt(squares(x) / x.length)).toBeCloseTo(1 / 0.6, 1);
    expect(halfLife(0.9)).toBeCloseTo(6.58, 2);
    expect(forecastError(0.8, 5)).toBeCloseTo(1.57, 2);
  });

  it('rejects random walks about as often as the 5% limit promises', () => {
    let k = 0;
    for (let i = 0; i < 1000; i++) if (dickeyFuller(ar1(1, 250, i + 1)) < -2.86) k++;
    expect(k / 1000).toBeGreaterThan(0.03);
    expect(k / 1000).toBeLessThan(0.075);
  });

  it('scores the right memory higher than a wrong one', () => {
    const r = normalDraws(2000, 12);
    expect(ewmaLikelihood(r, 0.99)).toBeGreaterThan(ewmaLikelihood(r, 0.7));
    expect(mean(r)).toBeCloseTo(0, 1);
  });
});
