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

/** Bayes for a yes-or-no claim: prior, chance of the evidence if true, and if false. */
export const posterior = (prior: number, ifTrue: number, ifFalse: number) =>
  (prior * ifTrue) / (prior * ifTrue + (1 - prior) * ifFalse);

/** Gambler's ruin: from i, the chance to reach n before 0, winning each unit bet with chance p. */
export function reachTop(p: number, i: number, n: number): number {
  const r = (1 - p) / p;
  if (Math.abs(r - 1) < 1e-12) return i / n;
  // For r > 1, divide through by r^n so the powers stay finite.
  return r < 1 ? (1 - r ** i) / (1 - r ** n) : (r ** (i - n) - r ** -n) / (1 - r ** -n);
}

/** Lists of n wins and losses with no run of `run` losses. */
export function noRun(n: number, run: number): number {
  const a = [1];
  for (let k = 1; k <= n; k++) {
    let s = k < run ? 1 : 0;
    // The list ends in j losses after a win.
    for (let j = 0; j < Math.min(run, k); j++) s += a[k - 1 - j] ?? 0;
    a.push(s);
  }
  return a[n] ?? 0;
}

/** Which pattern shows first? The chance for `a` over `b` with a fair coin (Conway's rule). */
export function firstPattern(a: string, b: string): number {
  // Overlaps of the end of x with the start of y, read as a number in base 2.
  const lead = (x: string, y: string) => {
    let s = 0;
    for (let k = 1; k <= Math.min(x.length, y.length); k++)
      if (x.slice(-k) === y.slice(0, k)) s += 2 ** (k - 1);
    return s;
  };
  const forA = lead(b, b) - lead(b, a);
  const forB = lead(a, a) - lead(a, b);
  return forA / (forA + forB);
}
