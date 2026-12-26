/** The numbers behind part 14, middle: value at risk, expected shortfall, tails and capital. */
import { gaussian, seeded } from '@/journeys/maths';

import { N, normalQuantile, phi } from '../several-variables/maths';

export const normalVar = (level: number, sd: number) => sd * normalQuantile(level);
export const normalEs = (level: number, sd: number) =>
  (sd * phi(normalQuantile(level))) / (1 - level);

/** Student's t with nu degrees of freedom: density. */
export function tPdf(x: number, nu: number): number {
  let c = nu % 2 === 0 ? 1 / (2 * Math.sqrt(2)) : 1 / (Math.PI * 1);
  for (let k = nu % 2 === 0 ? 2 : 1; k < nu; k += 2) c *= ((k + 1) / k) * Math.sqrt(k / (k + 2));
  return c * (1 + (x * x) / nu) ** (-(nu + 1) / 2);
}

export function tCdf(x: number, nu: number): number {
  const n = 400;
  const h = x / n;
  let s = tPdf(0, nu) + tPdf(x, nu);
  for (let i = 1; i < n; i++) s += (i % 2 === 0 ? 2 : 4) * tPdf(i * h, nu);
  return 0.5 + (s * h) / 3;
}

export function tQuantile(level: number, nu: number): number {
  let [lo, hi] = [-80, 80];
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (tCdf(mid, nu) < level) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** A fat-tailed loss scaled to a given standard deviation. */
export const fatVar = (level: number, sd: number, nu: number) =>
  sd * Math.sqrt((nu - 2) / nu) * tQuantile(level, nu);
export function fatEs(level: number, sd: number, nu: number): number {
  const q = tQuantile(level, nu);
  return (sd * Math.sqrt((nu - 2) / nu) * tPdf(q, nu) * (nu + q * q)) / ((1 - level) * (nu - 1));
}

/** From past losses: the k-th largest and the mean of those beyond it. */
export function fromHistory(losses: readonly number[], level: number) {
  const sorted = [...losses].sort((a, b) => b - a);
  const k = Math.max(1, Math.round(losses.length * (1 - level)));
  const worst = sorted.slice(0, k);
  return { value: sorted[k - 1] ?? 0, shortfall: worst.reduce((a, b) => a + b, 0) / k };
}

/** Chance of `from` or more misses in n days when each has chance p. */
export function missChance(n: number, p: number, from: number): number {
  let [term, below] = [(1 - p) ** n, 0];
  for (let k = 0; k < from; k++) {
    below += term;
    term *= ((n - k) / (k + 1)) * (p / (1 - p));
  }
  return 1 - below;
}

/** Kupiec's statistic: how much better the seen miss rate fits than the promised one. */
export function kupiec(n: number, p: number, misses: number): number {
  const log = (q: number) =>
    (misses > 0 ? misses * Math.log(q) : 0) + (n - misses) * Math.log(1 - q);
  return 2 * (log(misses / n) - log(p));
}

/** Loss quantile of −(delta·x + ½·gamma·x²) for x normal with sd s, by thin slices. */
export function deltaGammaVar(delta: number, gamma: number, s: number, level: number): number {
  const losses = Array.from({ length: 8001 }, (_, i): readonly [number, number] => {
    const z = -8 + i / 500;
    const x = s * z;
    return [-(delta * x + 0.5 * gamma * x * x), phi(z) / 500];
  }).sort((a, b) => b[0] - a[0]);
  let mass = 0;
  for (const [loss, w] of losses) {
    mass += w;
    if (mass >= 1 - level) return loss;
  }
  return 0;
}

/** Mean, sd and skew of delta·x + ½·gamma·x². */
export function deltaGammaMoments(delta: number, gamma: number, s: number) {
  const [a, b] = [delta * s, 0.5 * gamma * s * s];
  const sd = Math.sqrt(a * a + 2 * b * b);
  return { mean: b, sd, skew: (6 * a * a * b + 8 * b ** 3) / sd ** 3 };
}
/** Cornish–Fisher: bend the normal quantile z by the skew. */
export const bend = (z: number, skew: number) => z + ((z * z - 1) * skew) / 6;

/** VaR beyond a threshold u by the generalised Pareto law. `share` is the part of days beyond u. */
export const paretoVar = (level: number, u: number, share: number, shape: number, size: number) =>
  Math.abs(shape) < 1e-6
    ? u + size * Math.log(share / (1 - level))
    : u + (size / shape) * ((share / (1 - level)) ** shape - 1);
export const paretoEs = (value: number, u: number, shape: number, size: number) =>
  (value + size - shape * u) / (1 - shape);

/** A year of losses: a Poisson number of them, each lognormal with median m. In crores. */
export function lossYears(rate: number, median: number, spread: number, n: number, seed: number) {
  const u = seeded(seed);
  const g = seeded(seed + 1000);
  return Array.from({ length: n }, () => {
    let [year, clock] = [0, -Math.log(1 - u()) / rate];
    while (clock < 1) {
      year += median * Math.exp(spread * gaussian(g));
      clock -= Math.log(1 - u()) / rate;
    }
    return year;
  });
}

/** The money at risk of a borrower: normal loss chance beyond a level. */
export const beyond = (z: number) => N(-z);
