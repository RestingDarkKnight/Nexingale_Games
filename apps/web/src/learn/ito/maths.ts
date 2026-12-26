/** The numbers behind part 8. */
import { N, normalDraws, phi } from '../limits/maths';

export { N, normalDraws, phi };

/** A Brownian path at n + 1 even times on [0, T]. */
export function brownian(n: number, T: number, seed: number): readonly number[] {
  const h = Math.sqrt(T / n);
  const out = [0];
  let w = 0;
  for (const z of normalDraws(n, seed)) out.push((w += h * z));
  return out;
}

/** Every k-th point of a path. */
export const every = (path: readonly number[], k: number) => path.filter((_, i) => i % k === 0);

export function sumSquares(path: readonly number[]): number {
  let s = 0;
  for (let i = 1; i < path.length; i++) s += ((path[i] ?? 0) - (path[i - 1] ?? 0)) ** 2;
  return s;
}

/** The sum of W times its next move, with W taken at the left, middle or right of each step. */
export function selfSum(path: readonly number[], where: 0 | 0.5 | 1): number {
  let s = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1] ?? 0, path[i] ?? 0];
    s += (a + where * (b - a)) * (b - a);
  }
  return s;
}

/** Chance that mu t + sigma W reaches a > 0 by time T. */
export function touch(a: number, T: number, mu = 0, sigma = 1): number {
  const s = sigma * Math.sqrt(T);
  return N((mu * T - a) / s) + Math.exp((2 * mu * a) / sigma ** 2) * N((-a - mu * T) / s);
}

export const ouMean = (x: number, k: number, theta: number, t: number) =>
  theta + (x - theta) * Math.exp(-k * t);
export const ouVar = (k: number, sigma: number, t: number) =>
  k === 0 ? sigma ** 2 * t : (sigma ** 2 * (1 - Math.exp(-2 * k * t))) / (2 * k);

export type Kind = 'gbm' | 'ou' | 'cir';

/** One path by small steps from x: the noise is s x, s, or s times the root of x. */
export function solvePath(
  kind: Kind,
  { x, k, theta, s, T }: { x: number; k: number; theta: number; s: number; T: number },
  n: number,
  seed: number,
): readonly number[] {
  const h = T / n;
  const out = [x];
  let v = x;
  for (const z of normalDraws(n, seed)) {
    const up = Math.max(v, 0);
    const noise = kind === 'gbm' ? s * v : kind === 'ou' ? s : s * Math.sqrt(up);
    v += (kind === 'gbm' ? k * v : k * (theta - v)) * h + noise * Math.sqrt(h) * z;
    if (kind === 'cir') v = Math.max(v, 0);
    out.push(v);
  }
  return out;
}

/** The simple scheme for u_t = u_xx / 2 with fixed ends: lambda = dt / (2 dx^2). */
export function heatSteps(start: readonly number[], lambda: number, steps: number) {
  let u = start;
  for (let j = 0; j < steps; j++)
    u = u.map((v, i, a) => {
      const [l, r] = [a[i - 1], a[i + 1]];
      return l === undefined || r === undefined ? v : v + lambda * (l - 2 * v + r);
    });
  return u;
}

/** Where 'runs' walkers of an Ornstein-Uhlenbeck process are at time t: exact draws. */
export function cloud(
  x: number,
  k: number,
  sigma: number,
  t: number,
  runs: number,
  seed: number,
): readonly number[] {
  const [m, s] = [ouMean(x, k, 0, t), Math.sqrt(ouVar(k, sigma, t))];
  return normalDraws(runs, seed).map((z) => m + s * z);
}

/** Drifting paths W + theta t at time 1, each with its Girsanov weight. */
export function weighted(theta: number, runs: number, seed: number) {
  return normalDraws(runs, seed).map((w) => ({
    x: w + theta,
    z: Math.exp(-theta * w - theta ** 2 / 2),
  }));
}

/** Running estimates of E g(x + W) after 10, 20, ... draws. */
export function averages(g: (x: number) => number, x: number, runs: number, seed: number) {
  const out: (readonly [number, number])[] = [];
  let s = 0;
  for (const [i, z] of normalDraws(runs, seed).entries()) {
    s += g(x + z);
    if ((i + 1) % 10 === 0) out.push([i + 1, s / (i + 1)]);
  }
  return out;
}

/** Local volatility from five call prices: strikes K - h, K, K + h, and K at two expiries. */
export const dupire = (
  k: number,
  h: number,
  [low, mid, high]: readonly [number, number, number],
  later: number,
  dT: number,
) => Math.sqrt((2 * (later - mid)) / dT / ((k ** 2 * (low - 2 * mid + high)) / h ** 2));
