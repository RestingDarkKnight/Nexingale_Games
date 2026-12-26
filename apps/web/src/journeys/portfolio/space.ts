/** Where things sit in the portfolio journey, shared by the scene and the labels pinned to it. */
import { clamp, gaussian, seeded } from '../maths';

import {
  CASH,
  COUNT,
  HOLDINGS,
  averageDensity,
  everFalls,
  frontier,
  growth,
  guessed,
  manyRisk,
  meanOf,
  pairDensity,
  riskOf,
  twoRisk,
} from './maths';

export interface FolioParams {
  /** The average yearly return of one holding, by years held. */
  readonly one: number;
  readonly years: number;
  /** Two holdings at once. */
  readonly pair: number;
  readonly rho: number;
  /** Risk of two holdings, by weight and correlation. */
  readonly mix: number;
  readonly weight: number;
  /** Risk of many holdings, by number and correlation. */
  readonly many: number;
  readonly count: number;
  /** Variance of three holdings, by two of the weights. */
  readonly bowl: number;
  readonly roll: number;
  /** Every mix, by risk and return. `deep` spreads them out by their share of bonds. */
  readonly plane: number;
  readonly deep: number;
  readonly target: number;
  readonly cash: number;
  readonly lever: number;
  readonly guess: number;
  /** Growth by size of bet and quality of bet. */
  readonly kelly: number;
  readonly bet: number;
  /** Chance of ever falling this far. */
  readonly fall: number;
  readonly depth: number;
  readonly matrix: number;
  readonly panic: number;
}

export const FOLIO_REST: FolioParams = {
  one: 0,
  years: 1,
  pair: 0,
  rho: 0,
  mix: 0,
  weight: 0.5,
  many: 0,
  count: 1,
  bowl: 0,
  roll: 1,
  plane: 0,
  deep: 0,
  target: 0.1,
  cash: 0,
  lever: 1,
  guess: 0,
  kelly: 0,
  bet: 1,
  fall: 0,
  depth: 0.5,
  matrix: 0,
  panic: 0,
};

type Point = readonly [number, number, number];
const lazy = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};
const first = (i: number) => {
  const h = HOLDINGS[i];
  if (!h) throw new Error('no such holding');
  return h;
};
export const [BIG, , , BONDS, GOLD] = [first(0), first(1), first(2), first(3), first(4)];

/* ---------- one and two holdings ---------- */

export const YEARS_MAX = 20;
export const RETURNS = { lo: -0.4, hi: 0.64 };
export const onOne = (r: number, years: number): Point => [
  ((r - RETURNS.lo) / (RETURNS.hi - RETURNS.lo) - 0.5) * 5.6,
  averageDensity(r, years) * 0.2,
  (0.5 - (years - 1) / (YEARS_MAX - 1)) * 3.8,
];
export const PAIR_MAX = 3.2;
export const onPair = (x: number, y: number, height: number): Point => [
  (x / PAIR_MAX) * 2.6,
  height,
  -(y / PAIR_MAX) * 2.1,
];
export const pairHeight = (x: number, y: number, rho: number) => 5.2 * pairDensity(x, y, rho);
export const PAIR_DOTS = lazy(() => {
  const u = seeded(6);
  return Array.from({ length: 260 }, () => [gaussian(u), gaussian(u)] as const);
});
/** Turns two unlinked draws into two with this correlation. */
export const linked = ([a, b]: readonly [number, number], rho: number) =>
  [a, rho * a + Math.sqrt(1 - rho * rho) * b] as const;

export const mixRisk = (w: number, rho: number) => twoRisk(w, BIG.sd, GOLD.sd, rho);
export const onMix = (w: number, rho: number): Point => [
  (w - 0.5) * 5.2,
  mixRisk(w, rho) * 11,
  (-rho / 2) * 3.8,
];
export const COUNT_MAX = 30;
export const onMany = (n: number, rho: number): Point => [
  ((n - 1) / (COUNT_MAX - 1) - 0.5) * 5.4,
  manyRisk(n, rho) * 2.1,
  (0.5 - rho) * 3.8,
];

/* ---------- the bowl ---------- */

/** Weights in big shares and bonds; gold takes the rest. */
export const BOWL = { lo: -0.3, hi: 1.3 };
export const three = (shares: number, bonds: number): readonly number[] => [
  shares,
  0,
  0,
  bonds,
  1 - shares - bonds,
  0,
];
export const onBowl = (shares: number, bonds: number): Point => [
  (shares - 0.5) * 3.3,
  Math.min(2.6, riskOf(three(shares, bonds)) ** 2 * 19),
  (0.5 - bonds) * 2.5,
];
/** The safest mix of the three, by steps downhill from an all-share start. */
export const ROLL = lazy(() => {
  const at: [number, number][] = [[1.1, -0.1]];
  const variance = (s: number, b: number) => riskOf(three(s, b)) ** 2;
  let [s, b] = [1.1, -0.1];
  const h = 1e-4;
  for (let i = 0; i < 400; i++) {
    const ds = (variance(s + h, b) - variance(s - h, b)) / (2 * h);
    const db = (variance(s, b + h) - variance(s, b - h)) / (2 * h);
    [s, b] = [s - 0.9 * ds, b - 0.9 * db];
    at.push([s, b]);
  }
  return at;
});
export function rollAt(roll: number): readonly [number, number] {
  // Early steps are long and late ones short, so spend the scroll on the early ones.
  const path = ROLL();
  return path[Math.round(clamp(roll, 0, 1) ** 2 * (path.length - 1))] ?? [0, 1];
}

/* ---------- every mix ---------- */

export const PLANE = { risk: 0.27, lo: 0.05, hi: 0.15 };
export const onPlane = (risk: number, mean: number, z = 0): Point => [
  (risk / PLANE.risk - 0.5) * 5.4,
  ((mean - PLANE.lo) / (PLANE.hi - PLANE.lo)) * 2.4,
  z,
];
/** Mixes with more bonds sit nearer the back. */
export const bondDepth = (w: readonly number[], deep: number) =>
  (1 - 2.6 * (w[3] ?? 0)) * 1.5 * deep;
export const onMixOf = (w: readonly number[], deep: number): Point =>
  onPlane(riskOf(w), meanOf(w), bondDepth(w, deep));
export const CLOUD = lazy(() => {
  const u = seeded(14);
  return Array.from({ length: 700 }, (_, k) => {
    // Sharper draws near the edges for some, so that lopsided mixes show up too.
    const power = 1 + (k % 4);
    const raw = Array.from({ length: COUNT }, () => (-Math.log(1 - u() * 0.999999)) ** power);
    const sum = raw.reduce((a, b) => a + b, 0);
    return raw.map((x) => x / sum);
  });
});
export const EDGE = lazy(() =>
  Array.from({ length: 81 }, (_, i) => frontier(0.066 + (i / 80) * 0.074)),
);
/** Cash and the best mix: `lever` is the share in the mix, above 1 with borrowed money. */
export const onCashLine = (lever: number, risk: number, mean: number): Point =>
  onPlane(lever * risk, CASH + lever * (mean - CASH));

/* ---------- guesses ---------- */

export const WINDOWS = [5, 10, 20, 50, 100, 250] as const;
export const RATIOS = { lo: -0.52, hi: 0.52, bins: 26 };
export const GUESSES = lazy(() => WINDOWS.map((y) => guessed(y)));
export function binned(xs: readonly number[]): readonly number[] {
  const out = new Array<number>(RATIOS.bins).fill(0);
  for (const x of xs) {
    const i = Math.floor(((x - RATIOS.lo) / (RATIOS.hi - RATIOS.lo)) * RATIOS.bins);
    const k = clamp(i, 0, RATIOS.bins - 1);
    out[k] = (out[k] ?? 0) + 1 / xs.length;
  }
  return out;
}
export const middle = (xs: readonly number[]) =>
  [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
export const onGuess = (ratio: number, row: number, share: number): Point => [
  ((ratio - RATIOS.lo) / (RATIOS.hi - RATIOS.lo) - 0.5) * 5.6,
  share * 2.3,
  (0.5 - row / (WINDOWS.length - 1)) * 3.4,
];

/* ---------- bets, falls, panics ---------- */

export const BET_MAX = 2.4;
export const RATIO = { lo: 0.15, hi: 0.6 };
/** Growth of the example: about the reward for risk of the best mix. */
export const EXAMPLE = 0.48;
export const onKelly = (c: number, ratio: number): Point => [
  (c / BET_MAX - 0.5) * 5.4,
  0.9 + growth(c, ratio) * 6.5,
  (0.5 - (ratio - RATIO.lo) / (RATIO.hi - RATIO.lo)) * 3.6,
];
export const onFall = (c: number, b: number): Point => [
  (c / 2 - 0.5) * 5.4,
  everFalls(b, Math.max(c, 0.02)) * 2.1,
  (0.5 - b) * 3.8,
];
export const onMatrix = (i: number, j: number, rho: number): Point => [
  (i - (COUNT - 1) / 2) * 0.78,
  Math.max(0.02, Math.abs(rho) * 1.7),
  (j - (COUNT - 1) / 2) * 0.6,
];
