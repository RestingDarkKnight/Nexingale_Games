import { describe, expect, it } from 'vitest';

import {
  bothDefault,
  cdsLegs,
  coveredExposure,
  cva,
  hazardFrom,
  hiddenFirm,
  merton,
  poolAbove,
  poolPdf,
  slice,
  sliceSpread,
  survival,
  swapExposure,
  worstShare,
} from './credit';
import {
  bestOf,
  betGrowth,
  covariance,
  curveCov,
  dot,
  drawdown,
  eigen,
  everFall,
  frontier,
  kelly,
  lossChance,
  record,
  ruinByDoubling,
  spiral,
  stockGrowth,
  tangency,
  times,
} from './portfolio';
import {
  bend,
  deltaGammaMoments,
  deltaGammaVar,
  fatEs,
  fatVar,
  fromHistory,
  kupiec,
  lossYears,
  missChance,
  normalEs,
  normalVar,
  paretoEs,
  paretoVar,
  tCdf,
} from './tails';

const show = (xs: readonly number[], d = 1) => xs.map((x) => (100 * x).toFixed(d));

describe('portfolios', () => {
  it('finds the best mix of the worked example and puts it on the line', () => {
    const cov = covariance([0.15, 0.25], 0.3);
    const best = tangency([0.1, 0.14], cov, 0.06);
    expect(show([...best.weights, best.mean, best.vol])).toEqual(['54.2', '45.8', '11.8', '15.9']);
    expect(best.sharpe).toBeCloseTo(0.367, 3);
    const beta = (times(cov, best.weights)[0] ?? 0) / best.vol ** 2;
    expect(beta).toBeCloseTo(0.686, 3);
    expect(0.06 + beta * (best.mean - 0.06)).toBeCloseTo(0.1, 10);
    expect(tangency([0.11, 0.14], cov, 0.06).weights[0]).toBeCloseTo(0.643, 3);
  });
  it('keeps both conditions on the frontier, and nothing nearby is calmer', () => {
    const cov = covariance([0.12, 0.2, 0.3], 0.2);
    const mu = [0.08, 0.11, 0.14];
    const line = frontier(mu, cov);
    const w = line.weights(0.11);
    expect(dot(w, [1, 1, 1])).toBeCloseTo(1, 10);
    expect(dot(w, mu)).toBeCloseTo(0.11, 10);
    const vol = (v: readonly number[]) => Math.sqrt(dot(v, times(cov, v)));
    expect(vol(w)).toBeCloseTo(line.vol(0.11), 10);
    // Moving along (1, −2, 1) keeps the sum and the mean.
    for (const e of [0.05, -0.05])
      expect(vol(w.map((x, i) => x + e * (i === 1 ? -2 : 1)))).toBeGreaterThan(vol(w));
  });
  it('splits a yield curve into level, slope and bend', () => {
    const cov = curveCov(0.1);
    const parts = eigen(cov);
    expect(show(parts.slice(0, 3).map((p) => p.value / 360))).toEqual(['85.2', '8.2', '2.8']);
    const [level, slope, bow] = parts.map((p) => p.vector);
    const turns = (v: readonly number[] = []) =>
      v.filter((x, i) => i > 0 && x * (v[i - 1] ?? 0) < 0).length;
    expect([turns(level), turns(slope), turns(bow)]).toEqual([0, 1, 2]);
    const back = times(cov, level ?? []);
    expect(back[3]).toBeCloseTo((parts[0]?.value ?? 0) * (level?.[3] ?? 0), 8);
  });
  it('lets forced selling die out or feed itself', () => {
    const end = (l: number, k: number) => spiral(l, 0.03, k, 40).at(-1)?.own ?? 0;
    expect(end(5, 0.1)).toBeGreaterThan(0.7);
    expect(end(15, 0.1)).toBeLessThan(0.1);
  });
});

describe('strategies and bets', () => {
  it('gives the chances to lose and the best of many', () => {
    expect(
      show(
        [1 / 252, 1 / 12, 1].map((y) => lossChance(1, y)),
        0,
      ),
    ).toEqual(['47', '39', '16']);
    expect([20, 100, 1000].map((n) => bestOf(n).toFixed(2))).toEqual(['1.87', '2.51', '3.24']);
  });
  it('has the drawdowns quoted in the text', () => {
    const middle = (s: number) =>
      Array.from({ length: 3000 }, (_, i) => drawdown(record(s, 756, i + 1))).sort(
        (a, b) => a - b,
      )[1500] ?? 0;
    expect(show([middle(0), middle(1)].map((x) => x / 10))).toEqual(['19.0', '11.5']);
  });
  it('sizes bets', () => {
    expect(kelly(0.55, 1)).toBeCloseTo(0.1, 10);
    expect(kelly(0.95, 0.1)).toBeCloseTo(0.45, 10);
    expect(
      show(
        [0.1, 0.2, 0.25].map((f) => betGrowth(0.55, 1, f)),
        2,
      ),
    ).toEqual(['0.50', '-0.01', '-0.67']);
    expect(0.91 * Math.log(1.045) + 0.09 * Math.log(0.55)).toBeCloseTo(-0.0138, 3);
    expect(stockGrowth(0.06, 0.2, 1.5)).toBeCloseTo(0.045, 10);
    expect([1, 0.5, 1.5].map((c) => everFall(0.5, c).toFixed(3))).toEqual([
      '0.500',
      '0.125',
      '0.794',
    ]);
    const all = [
      [10, 250],
      [10, 1000],
      [10, 2000],
      [7, 250],
    ] as const;
    expect(
      show(
        all.map(([k, n]) => ruinByDoubling(0.5, k, n)),
        0,
      ),
    ).toEqual(['11', '39', '62', '63']);
  });
});

describe('value at risk', () => {
  it('matches the tables for normal and Student losses', () => {
    expect(
      [normalVar(0.99, 1), normalEs(0.99, 1), normalEs(0.975, 1)].map((x) => x.toFixed(2)),
    ).toEqual(['2.33', '2.67', '2.34']);
    expect(tCdf(2, 5)).toBeCloseTo(0.94903, 4);
    expect(
      [fatVar(0.95, 1, 4), fatVar(0.99, 1, 4), fatEs(0.99, 1, 4)].map((x) => x.toFixed(2)),
    ).toEqual(['1.51', '2.65', '3.69']);
  });
  it('reads history and counts misses', () => {
    const past = Array.from({ length: 500 }, (_, i) => i + 1);
    expect(fromHistory(past, 0.99)).toEqual({ value: 496, shortfall: 498 });
    expect(missChance(250, 0.01, 5)).toBeCloseTo(0.108, 3);
    expect(missChance(250, 0.01, 10)).toBeCloseTo(0.00025, 5);
    expect(missChance(250, 0.03, 5)).toBeCloseTo(0.87, 2);
    expect([6, 7].map((k) => kupiec(250, 0.01, k).toFixed(2))).toEqual(['3.56', '5.50']);
  });
  it('bends for gamma', () => {
    expect(deltaGammaVar(50, -4, 2, 0.99)).toBeCloseTo(276, 0);
    expect(deltaGammaVar(50, 4, 2, 0.99)).toBeCloseTo(189, 0);
    expect(deltaGammaVar(0, -1, 2, 0.99)).toBeCloseTo(13.27, 1);
    const m = deltaGammaMoments(50, -4, 2);
    expect(-(m.mean + m.sd * bend(-2.3263, m.skew))).toBeCloseTo(277, 0);
  });
  it('reads the far tail', () => {
    const far = [0.99, 0.999].map((l) => paretoVar(l, 2, 0.05, 0.3, 0.8));
    expect(far.map((v) => v.toFixed(2))).toEqual(['3.66', '7.96']);
    expect(far.map((v) => paretoEs(v, 2, 0.3, 0.8).toFixed(2))).toEqual(['5.51', '11.65']);
    expect(paretoVar(0.9975, 3, 0.04, 0.25, 1)).toBeCloseTo(7, 8);
  });
  it('makes years of accidents with one large loss in the worst', () => {
    const years = lossYears(10, 0.1, 2, 20000, 5).sort((a, b) => a - b);
    expect(years.reduce((a, b) => a + b, 0) / 20000).toBeCloseTo(7.4, 0);
    expect(years[10000]).toBeCloseTo(4, 0);
    expect(Math.abs((years[19980] ?? 0) - 177)).toBeLessThan(3);
  });
});

describe('credit', () => {
  it('prices a firm and finds the hidden one', () => {
    const f = hiddenFirm(40, 0.6, 80, 0.06, 1);
    expect([f.assets.toFixed(1), (100 * f.vol).toFixed(1), f.distance.toFixed(1)]).toEqual([
      '115.2',
      '21.2',
      '1.9',
    ]);
    expect(show([f.chance, f.spread, f.recovery])).toEqual(['2.9', '0.2', '92.4']);
    const m = merton({ assets: 100, debt: 70, vol: 0.2, r: 0.05, t: 1 });
    // What lenders are owed, less what they fear to lose, is what they own.
    const expected = 70 * Math.exp(-0.05) * (1 - m.chance * (1 - m.recovery));
    expect(m.bond).toBeCloseTo(expected, 8);
  });
  it('finds the bad year of a pool', () => {
    expect(show([worstShare(0.02, 0.2, 0.999), worstShare(0.02, 0.05, 0.999)])).toEqual([
      '22.6',
      '8.1',
    ]);
    expect(poolAbove(0.02, 0.2, worstShare(0.02, 0.2, 0.999))).toBeCloseTo(0.001, 6);
    let [mass, mean] = [0, 0];
    for (let x = 0.00005; x < 1; x += 0.0001) {
      mass += poolPdf(0.02, 0.2, x) * 1e-4;
      mean += x * poolPdf(0.02, 0.2, x) * 1e-4;
    }
    expect(mass).toBeCloseTo(1, 2);
    expect(mean).toBeCloseTo(0.02, 3);
    expect(show([bothDefault(0.02, 0.2)], 2)).toEqual(['0.11']);
  });
  it('prices default swaps', () => {
    const legs = cdsLegs(0.02, 0.4, 0.05, 5);
    expect([legs.premium.toFixed(2), ...show([legs.payout, legs.spread], 2)]).toEqual([
      '4.19',
      '5.06',
      '1.21',
    ]);
    expect(cdsLegs(hazardFrom(0.03, 0.4, 0.05, 5), 0.4, 0.05, 5).spread).toBeCloseTo(0.03, 8);
    expect(cdsLegs(hazardFrom(0.03, 0.4, 0.05, 5), 0.4, 0.05, 5).premium).toBeCloseTo(3.91, 2);
  });
  it('moves loss between slices but never changes the whole', () => {
    const cuts = [
      [0, 0.03],
      [0.03, 0.07],
      [0.07, 0.15],
      [0.15, 1],
    ] as const;
    const p = 1 - survival(0.02, 5);
    for (const rho of [0.05, 0.3])
      expect(cuts.reduce((s, [a, d]) => s + (d - a) * slice(p, rho, 0.6, a, d), 0)).toBeCloseTo(
        0.6 * p,
        4,
      );
    const spreads = (rho: number) =>
      show(cuts.map(([a, d]) => sliceSpread(0.02, rho, 0.6, a, d, 0.05, 5)));
    expect(spreads(0.05)).toEqual(['62.7', '13.7', '1.1', '0.0']);
    expect(spreads(0.3)).toEqual(['29.5', '9.9', '3.5', '0.1']);
  });
  it('charges for the other side', () => {
    const open = (t: number) => swapExposure(t, 5, 0.01, 100);
    const covered = (t: number) => coveredExposure(t, 5, 0.01, 100, 10 / 252);
    expect(open(5 / 3)).toBeCloseTo(1.72, 2);
    expect(open(5 / 3)).toBeGreaterThan(Math.max(open(1.5), open(1.9)));
    expect(show([open, covered].map((e) => cva(e, 0.03, 0.4, 0.06, 5)))).toEqual(['8.9', '1.5']);
    expect(cva(() => 10, 0.025, 0.4, 0, 3)).toBeCloseTo(0.4335, 4);
  });
});
