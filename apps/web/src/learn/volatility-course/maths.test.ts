import { describe, expect, it } from 'vitest';

import {
  MOODS,
  PLAIN,
  SMILE,
  averageAhead,
  between,
  callAt,
  density,
  digital,
  fading,
  fbm,
  forecast,
  garchPath,
  impliedFrom,
  impliedOf,
  kurtosis,
  listen,
  localLine,
  longRun,
  mixture,
  moodPath,
  newton,
  nextStep,
  safeStart,
  scaling,
  share,
  signature,
  squareLink,
  stripVariance,
  volOf,
  windowed,
  wing,
  yearly,
} from './maths';

const Q = { s: 100, k: 110, r: 0, t: 0.25 };
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('the maths of part 12', () => {
  it('knows the long run of GARCH', () => {
    expect(longRun(PLAIN)).toBeCloseTo(1e-4, 12);
    expect(kurtosis(PLAIN)).toBeCloseTo(4.43, 2);
    expect(100 * Math.sqrt(forecast(PLAIN, 4e-4, 10))).toBeCloseTo(1.86, 2);
    expect(yearly(averageAhead(PLAIN, 4e-4, 20))).toBeCloseTo(0.297, 3);
    const days = Array.from({ length: 20 }, (_, i) => forecast(PLAIN, 4e-4, i));
    expect(averageAhead(PLAIN, 4e-4, 20)).toBeCloseTo(mean(days), 12);
    const { r } = garchPath(PLAIN, 200_000, 5);
    const v = mean(r.map((x) => x * x));
    expect(v / 1e-4).toBeCloseTo(1, 1);
    const square = (k: number) =>
      mean(r.slice(k).map((x, i) => (x * x - v) * ((r[i] ?? 0) ** 2 - v))) /
      mean(r.map((x) => (x * x - v) ** 2));
    expect(Math.abs(square(1) - squareLink(PLAIN, 1))).toBeLessThan(0.05);
  });

  it('forgets as the text says', () => {
    const quiet = Array.from({ length: 100 }, () => 1);
    expect(windowed([...quiet, 4, 0], 100)[101]).toBeCloseTo(1.15, 12);
    expect(fading([4, 0], 0.94, 1)[1]).toBeCloseTo(1.9, 12);
  });

  it('finds the implied volatility, and shows where Newton fails', () => {
    const good = newton(2, Q, safeStart(Q));
    expect(good.map((v) => (100 * v).toFixed(1)).slice(0, 4)).toEqual([
      '87.3',
      '29.3',
      '27.0',
      '27.0',
    ]);
    expect(good.at(-1)).toBeCloseTo(impliedOf(2, Q), 9);
    expect(newton(2, Q, 0.05)[1]).toBeCloseTo(137, 0);
    expect(callAt({ ...Q, k: 100, vol: 0.25083 })).toBeCloseTo(5, 3);
    for (const k of [60, 90, 130, 200]) {
      const price = callAt({ ...Q, k, vol: 0.4 });
      expect(newton(price, { ...Q, k }, safeStart({ ...Q, k }), 20).at(-1)).toBeCloseTo(0.4, 5);
    }
  });

  it('has a smile that is a true distribution', () => {
    const table = [80, 90, 100, 110, 120];
    expect(table.map((k) => (100 * volOf(SMILE, Math.log(k / 100), 0.25)).toFixed(1))).toEqual([
      '30.3',
      '24.8',
      '20.2',
      '18.5',
      '18.9',
    ]);
    expect(table.map((k) => wing(SMILE, k).toFixed(2))).toEqual([
      '0.42',
      '1.29',
      '4.03',
      '0.76',
      '0.10',
    ]);
    let [all, forward, above] = [0, 0, 0];
    for (let k = -2; k < 2; k += 0.0005) {
      const p = density(SMILE, k) * 0.0005;
      all += p;
      forward += p * Math.exp(k);
      if (k > Math.log(0.95)) above += p;
    }
    expect(all).toBeCloseTo(1, 4);
    expect(forward).toBeCloseTo(1, 4);
    expect(digital(SMILE, Math.log(0.95)).smile).toBeCloseTo(above, 2);
    expect(digital(SMILE, Math.log(0.95)).smile).toBeCloseTo(0.74, 2);
    expect(digital(SMILE, Math.log(0.95)).plain).toBeCloseTo(0.657, 3);
  });

  it('turns local into implied volatility, halving the slope', () => {
    const [low = 0, high = 0] = impliedFrom(localLine(0.2, -0.4), 0.25, [90, 110]);
    expect(low).toBeCloseTo(0.219, 3);
    expect(high).toBeCloseTo(0.179, 3);
    expect(impliedFrom(() => 0.2, 0.25, [90, 100, 110]).map((v) => v.toFixed(2))).toEqual([
      '0.20',
      '0.20',
      '0.20',
    ]);
  });

  it('builds the variance swap from options', () => {
    const flat = { a: 0.01, b: 0, tilt: 0, shift: 0, round: 1 };
    expect(Math.sqrt(stripVariance(flat, 0.25, 20, 300, 0.5))).toBeCloseTo(0.2, 3);
    expect(Math.sqrt(stripVariance(SMILE, 0.25, 80, 120, 10))).toBeCloseTo(0.236, 3);
    // Minus twice the mean of the logarithm, over the time.
    let log = 0;
    for (let k = -3; k < 3; k += 0.0005) log += k * density(SMILE, k) * 0.0005;
    const fair = Math.sqrt((-2 * log) / 0.25);
    expect(Math.sqrt(stripVariance(SMILE, 0.25, 5, 400, 0.5))).toBeCloseTo(fair, 3);
    expect(fair).toBeCloseTo(0.2295, 3);
    expect(between(0.16, 1, 0.2, 3)).toBeCloseTo(0.217, 3);
  });

  it('listens for the storm', () => {
    expect(share(MOODS)).toBeCloseTo(1 / 6, 12);
    expect(mixture(MOODS).sd).toBeCloseTo(1.53, 2);
    expect(mixture(MOODS).kurtosis).toBeCloseTo(7.9, 1);
    const bad = listen(MOODS, 0.1, -3);
    expect(bad.after).toBeCloseTo(0.69, 2);
    expect(listen(MOODS, bad.after, 0.5).after).toBeCloseTo(0.38, 2);
    const path = moodPath(MOODS, 50_000, 3);
    expect(path.filter((d) => d.storm).length / 50_000).toBeCloseTo(1 / 6, 1);
    // On the days with a belief near 60%, there is a storm about 60% of the time.
    const some = path.filter((d) => d.belief > 0.5 && d.belief < 0.7);
    const hit = some.filter((d) => d.storm).length / some.length;
    expect(Math.abs(hit - mean(some.map((d) => d.belief)))).toBeLessThan(0.05);
  });

  it('measures roughness and order', () => {
    expect(nextStep(0.1)).toBeCloseTo(-0.43, 2);
    expect(scaling(fbm(4096, 0.1, 3)).h).toBeCloseTo(0.1, 1);
    expect(scaling(fbm(4096, 0.5, 3)).h).toBeCloseTo(0.5, 1);
    const { rise, under, over } = signature([0, 1, 3, 2]);
    expect(under + over).toBeCloseTo(rise, 12);
  });
});
