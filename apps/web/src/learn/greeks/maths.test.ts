import { describe, expect, it } from 'vitest';

import {
  EX,
  afterHedge,
  books,
  callAt,
  extraShares,
  freeRange,
  incomes,
  jumpLoss,
  lelandVol,
  meanSd,
  meanSquaredMiss,
  minVariance,
  rho,
  roughError,
  sellAhead,
  solve,
  superHedge,
  transport,
  zone,
} from './maths';

const slope = (f: (x: number) => number, x: number, h = 1e-4) => (f(x + h) - f(x - h)) / (2 * h);

describe('the maths of part 11', () => {
  it('has greeks that are the slopes of the price', () => {
    const g = solve(EX);
    expect(g.delta).toBeCloseTo(
      slope((s) => callAt({ ...EX, s }), 100),
      6,
    );
    expect(g.gamma).toBeCloseTo(
      slope((s) => solve({ ...EX, s }).delta, 100),
      6,
    );
    expect(g.vega).toBeCloseTo(
      slope((vol) => callAt({ ...EX, vol }), 0.2),
      4,
    );
    expect(g.theta).toBeCloseTo(-slope((x) => callAt({ ...EX, t: x }), 1), 5);
    expect(rho(EX)).toBeCloseTo(
      slope((r) => callAt({ ...EX, r }), 0.05),
      4,
    );
    expect(g.theta + 200 * g.gamma + 5 * g.delta).toBeCloseTo(0.05 * g.call, 8);
    expect(g.vega).toBeCloseTo(0.2 * 10_000 * g.gamma, 8);
  });

  it('finds the ratio with the least variance', () => {
    const { ratio, left } = minVariance(0.9, 5, 6);
    expect(ratio).toBeCloseTo(0.75, 12);
    expect(afterHedge(ratio, 0.9, 5, 6) / 5).toBeCloseTo(left, 12);
    expect(slope((h) => afterHedge(h, 0.9, 5, 6), ratio)).toBeCloseTo(0, 6);
  });

  it('hedges as the text says', () => {
    const run = { steps: 52, charged: 0.2, real: 0.2, cost: 0 };
    const weekly = meanSd(books(run, 600, 3));
    expect(weekly.sd).toBeCloseTo(0.91, 1);
    expect(roughError(EX, 52)).toBeCloseTo(0.92, 2);
    expect(meanSd(books({ ...run, real: 0.25 }, 600, 3)).mean).toBeCloseTo(-1.94, 1);
    expect(callAt({ ...EX, vol: lelandVol(0.2, 0.002, 1 / 52) })).toBeCloseTo(10.87, 2);
    expect(callAt({ ...EX, vol: lelandVol(0.2, 0.002, 1 / 252) })).toBeCloseTo(11.35, 2);
    expect(jumpLoss(EX, -0.1)).toBeCloseTo(-1.01, 2);
    expect(jumpLoss({ ...EX, t: 1 / 12 }, -0.1)).toBeCloseTo(-2.98, 2);
  });

  it('finds the best zone', () => {
    const [c, d, w] = [0.2, 0.375, 20];
    const b = zone(c, d, w);
    expect(b).toBeCloseTo(0.102, 3);
    expect(slope((x) => (c * d * d) / (2 * x) + (w * x * x) / 3, b, 1e-6)).toBeCloseTo(0, 5);
  });

  it('plans for a doubtful drift', () => {
    const [naive, careful] = [extraShares(10, 8, 20), extraShares(10, 3, 20)];
    const miss = [8, 3].flatMap((m) => [naive, careful].map((x) => meanSquaredMiss(x, 10, m, 20)));
    expect(miss.map((v) => v.toFixed(1))).toEqual(['86.2', '90.8', '101.8', '97.8']);
    expect(extraShares(10, -1, 20)).toBe(0);
  });

  it('bounds the lookback and never fails to pay', () => {
    const [lo, hi] = freeRange(0.3);
    expect(transport(0.3, lo)).toBeCloseTo(8, 12);
    expect(transport(0.3, hi)).toBeCloseTo(8.5, 12);
    expect(superHedge()).toEqual([0, 0, 0, 10, 0, 0]);
  });

  it('sells the right part of the crop', () => {
    const sell = (aversion: number, living: number, future = 100) =>
      sellAhead({ aversion, living, future });
    expect(sell(1, 1.5)).toBeCloseTo(1, 12);
    expect(sell(4, 1)).toBeCloseTo(1, 12);
    expect(sell(1e9, 1.5)).toBeCloseTo(0, 6);
    expect(sell(4, 1.5)).toBeCloseTo(0.25, 2);
    expect(sell(4, 0.8)).toBeCloseTo(1.42, 2);
    expect(sell(4, 1, 98)).toBeCloseTo(0.88, 2);
    expect(sell(1, 1, 98)).toBeCloseTo(0.5, 1);
    const n = sell(4, 1.3, 97);
    const u = (y: number, l: number) => (y / l) ** -3 / -3;
    const mean = (m: number) => {
      const { high, low } = incomes(m, 97);
      return u(high, 1.3) + u(low, 1);
    };
    expect(slope(mean, n) / mean(n)).toBeCloseTo(0, 6);
  });
});
