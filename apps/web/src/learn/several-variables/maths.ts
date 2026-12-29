/** The numbers behind part 3: pairs that move together, and pools of loans that share a factor. */
import { seeded } from '@/journeys/maths';

import { N } from '../black-scholes/maths';
import { phi } from '../random-variables/maths';

export { N, phi };

/** The inverse of the normal CDF: bisection, then Newton steps. */
export function normalQuantile(p: number): number {
  let [lo, hi] = [-9, 9];
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (N(mid) < p) lo = mid;
    else hi = mid;
  }
  let z = (lo + hi) / 2;
  for (let i = 0; i < 3; i++) z -= (N(z) - p) / phi(z);
  return z;
}

/** Pairs of standard normals with correlation rho. */
export function pairs(
  rho: number,
  n: number,
  seed: number,
): readonly (readonly [number, number])[] {
  const u = seeded(seed);
  return Array.from({ length: n }, () => {
    const r = Math.sqrt(-2 * Math.log(1 - u()));
    const a = 2 * Math.PI * u();
    const [x, e] = [r * Math.cos(a), r * Math.sin(a)];
    return [x, rho * x + Math.sqrt(1 - rho * rho) * e] as const;
  });
}

export function correlation(xy: readonly (readonly [number, number])[]): number {
  const n = xy.length;
  const mx = xy.reduce((s, [x]) => s + x, 0) / n;
  const my = xy.reduce((s, [, y]) => s + y, 0) / n;
  let [sxy, sxx, syy] = [0, 0, 0];
  for (const [x, y] of xy) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

export const twoAssetVol = (w: number, s1: number, s2: number, rho: number) =>
  Math.sqrt(w ** 2 * s1 ** 2 + (1 - w) ** 2 * s2 ** 2 + 2 * w * (1 - w) * rho * s1 * s2);

/** The weight on asset 1 that gives the least risk. */
export const safestWeight = (s1: number, s2: number, rho: number) =>
  (s2 ** 2 - rho * s1 * s2) / (s1 ** 2 + s2 ** 2 - 2 * rho * s1 * s2);

/** One-factor Gaussian copula: a loan's default chance once the shared factor m is known. */
export const givenFactor = (p: number, rho: number, m: number) =>
  N((normalQuantile(p) - Math.sqrt(rho) * m) / Math.sqrt(1 - rho));

/** Average of g over a standard normal, by adding up thin slices. */
export function overNormal(g: (m: number) => number, slices = 800): number {
  const h = 16 / slices;
  let s = 0;
  for (let i = 0; i < slices; i++) {
    const m = -8 + (i + 0.5) * h;
    s += g(m) * phi(m) * h;
  }
  return s;
}

/** The chance that both of two loans default. */
export const bothDefault = (p: number, rho: number) =>
  overNormal((m) => givenFactor(p, rho, m) ** 2);

/** In a very large pool: the chance that more than the share x defaults. */
export const poolAbove = (p: number, rho: number, x: number) =>
  N((normalQuantile(p) - Math.sqrt(1 - rho) * normalQuantile(x)) / Math.sqrt(rho));

/** Expected share of a slice, from a to d of the pool, that is lost. Nothing is recovered. */
export const sliceLoss = (p: number, rho: number, a: number, d: number) =>
  overNormal((m) => Math.min(Math.max(givenFactor(p, rho, m) - a, 0), d - a) / (d - a));
