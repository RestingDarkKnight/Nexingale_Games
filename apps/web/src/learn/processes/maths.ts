/** The numbers behind part 6: walks, chains, queues and simulated prices. */
import { seeded } from '@/journeys/maths';

import { N, normalDraws } from '../limits/maths';

export { N, normalDraws };

/** n choose k over 2^n, without overflow. */
export function coins(n: number, k: number): number {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  let log = -n * Math.LN2;
  for (let i = 1; i <= k; i++) log += Math.log((n - k + i) / i);
  return Math.exp(log);
}

/** Chance that a fair walk of n steps ends at b. */
export const endsAt = (n: number, b: number) => coins(n, (n + b) / 2);

/** Chance that it has touched a (above zero) by step n: the reflection principle. */
export function touches(n: number, a: number): number {
  let s = endsAt(n, a);
  for (let b = a + 1; b <= n; b++) s += 2 * endsAt(n, b);
  return s;
}

/** Chance that it first touches a at step n. */
export const firstAt = (n: number, a: number) => (n < a ? 0 : (a / n) * endsAt(n, a));

export function walk(n: number, seed: number, up = 0.5): readonly number[] {
  const u = seeded(seed);
  const out = [0];
  for (let i = 0; i < n; i++) out.push((out[i] ?? 0) + (u() < up ? 1 : -1));
  return out;
}

/** Chance to reach b before -a, stepping up with chance p. */
export function reaches(a: number, b: number, p: number): number {
  if (p === 0.5) return a / (a + b);
  const r = (1 - p) / p;
  return (1 - r ** a) / (1 - r ** (a + b));
}

export type Matrix = readonly (readonly number[])[];

export const times = (a: Matrix, b: Matrix): Matrix =>
  a.map((row) => (b[0] ?? []).map((_, j) => row.reduce((s, v, k) => s + v * (b[k]?.[j] ?? 0), 0)));

export function powerOf(p: Matrix, n: number): Matrix {
  let out: Matrix = p.map((_, i) => p.map((__, j) => (i === j ? 1 : 0)));
  for (let i = 0; i < n; i++) out = times(out, p);
  return out;
}

/** exp(tG), by scaling down, a short series, and squaring back up. */
export function flow(g: Matrix, t: number): Matrix {
  const h = t / 1024;
  const eye: Matrix = g.map((_, i) => g.map((__, j) => (i === j ? 1 : 0)));
  const a = g.map((row) => row.map((v) => v * h));
  const a2 = times(a, a);
  let p: Matrix = eye.map((row, i) =>
    row.map((v, j) => v + (a[i]?.[j] ?? 0) + (a2[i]?.[j] ?? 0) / 2),
  );
  for (let i = 0; i < 10; i++) p = times(p, p);
  return p;
}

/** A yearly table of rating moves, made up for the text: good, weak, default. */
export const RATINGS: Matrix = [
  [0.95, 0.04, 0.01],
  [0.1, 0.8, 0.1],
  [0, 0, 1],
];

/** Mean wait of the order at place k in a queue served at rate mu, where each order ahead leaves at rate theta. */
export function queueWait(k: number, mu: number, theta: number): number {
  let s = 0;
  for (let j = 0; j < k; j++) s += 1 / (mu + j * theta);
  return s;
}

/** A linear congruential generator, giving numbers in [0, 1). */
export function congruential(a: number, c: number, m: number, seed: number, n: number) {
  let x = seed;
  return Array.from({ length: n }, () => {
    x = (a * x + c) % m;
    return x / m;
  });
}

/** Payoffs of a call at the end of simulated paths, discounted, and the share price that made each. */
export function callDraws(
  { s, k, r, vol, t }: { s: number; k: number; r: number; vol: number; t: number },
  z: readonly number[],
) {
  const [drift, sd, d] = [(r - vol ** 2 / 2) * t, vol * Math.sqrt(t), Math.exp(-r * t)];
  return z.map((x) => {
    const end = s * Math.exp(drift + sd * x);
    return { pay: d * Math.max(end - k, 0), end: d * end };
  });
}
