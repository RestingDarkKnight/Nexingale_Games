/** The numbers behind part 1, so text, widgets and tests share them. */

/** What P(A and B) can be, given only P(A) and P(B). */
export const overlapRange = (a: number, b: number): readonly [number, number] => [
  Math.max(a + b - 1, 0),
  Math.min(a, b),
];

/** Players take turns; each try works with chance p. The chance that player i (from 0) wins. */
export const winsInTurn = (p: number, players: number, i: number) =>
  ((1 - p) ** i * p) / (1 - (1 - p) ** players);

/** Two arrivals spread over one hour, each waiting the fraction w: the chance they meet. */
export const meet = (w: number) => 1 - (1 - w) ** 2;

/** n choose k, by Pascal-style multiplying so it stays exact for small n. */
export function choose(n: number, k: number): number {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
}

/** The chance that k people do not all have different days, out of `days`. */
export function birthday(days: number, k: number): number {
  let different = 1;
  for (let i = 1; i < k; i++) different *= Math.max(1 - i / days, 0);
  return 1 - different;
}

/** Up-down paths from 0 with u ups and d downs that never go below 0. */
export const neverBelow = (u: number, d: number) =>
  d > u ? 0 : choose(u + d, d) - (d > 0 ? choose(u + d, d - 1) : 0);
