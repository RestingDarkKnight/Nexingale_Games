/** The numbers behind part 4: tails, long runs, and how fast limits arrive. */
import { seeded } from '@/journeys/maths';

import { N } from '../black-scholes/maths';
import { add, binomial, phi } from '../random-variables/maths';
import { normalQuantile } from '../several-variables/maths';

export { N, add, binomial, normalQuantile, phi };

/** The chance that a normal variable is more than k deviations from its mean, either way. */
export function normalBeyond(k: number): number {
  if (k < 4) return 2 * N(-k);
  /** Far out N loses its digits, so use the continued fraction for the tail. */
  let c = k;
  for (let i = 40; i > 0; i--) c = k + i / c;
  return (2 * phi(k)) / c;
}

/** The same for Student's t with three degrees of freedom, scaled to a deviation of one. */
export const studentBeyond = (k: number) => 1 - (2 / Math.PI) * (k / (1 + k * k) + Math.atan(k));

/** Chance to be ahead after n independent bets with this edge and spread each. */
export const ahead = (edge: number, sd: number, n: number) => N((edge / sd) * Math.sqrt(n));

/** How many independent bets n equally correlated ones are worth. */
export const worth = (n: number, rho: number) => n / (1 + (n - 1) * rho);

/** Hoeffding: the most that an average of n results in [0, 1] can miss by e, on one side. */
export const hoeffding = (n: number, e: number) => Math.exp(-2 * n * e * e);

/** Chance of at least `from` heads in n tosses. */
export const atLeast = (n: number, p: number, from: number) =>
  add(n - from, (i) => binomial(n, p, from + i));

/** Win 1 with chance 0.99, lose 99 with chance 0.01. Chance that n of them lose more than k deviations. */
export function insurerBeyond(n: number, k: number): number {
  const limit = k * Math.sqrt(99 * n);
  const from = Math.floor((limit + n) / 100 + 1e-9) + 1;
  return 1 - add(from - 1, (i) => binomial(n, 0.01, i));
}

/** Pareto from 1 upwards with tail index a. */
export const paretoAbove = (x: number, a: number) => (x <= 1 ? 1 : x ** -a);

/** Share of the total held by the top p, for a Pareto with a > 1. */
export const topShare = (p: number, a: number) => p ** (1 - 1 / a);

/** Hill's estimate of the tail index from the k largest of some positive numbers. */
export function hill(sorted: readonly number[], k: number): number {
  const u = Math.log(sorted[k] ?? 1);
  let s = 0;
  for (let i = 0; i < k; i++) s += Math.log(sorted[i] ?? 1) - u;
  return k / s;
}

/** Student's t with three degrees of freedom, scaled to a deviation of one. */
export function studentDraws(n: number, seed: number): readonly number[] {
  const u = seeded(seed);
  const z = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  return Array.from({ length: n }, () => z() / Math.sqrt(z() ** 2 + z() ** 2 + z() ** 2));
}

export function normalDraws(n: number, seed: number): readonly number[] {
  const u = seeded(seed);
  return Array.from(
    { length: n },
    () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()),
  );
}
