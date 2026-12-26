/**
 * The numbers behind "Building a portfolio": mean-variance portfolios (Markowitz, 1952), what
 * estimation error does to them, and bet sizing (Kelly, as in Thorp, 2006). The six holdings are
 * made up. Pure functions; no scene code.
 */
import { clamp, gaussian, normPdf, seeded } from '../maths';

type Vector = readonly number[];
type Matrix = readonly Vector[];

/* ---------- the holdings ---------- */

export interface Holding {
  readonly name: string;
  /** Average return and its deviation, per year. */
  readonly mean: number;
  readonly sd: number;
}
export const HOLDINGS: readonly Holding[] = [
  { name: 'Big shares', mean: 0.12, sd: 0.17 },
  { name: 'Small shares', mean: 0.14, sd: 0.25 },
  { name: 'Foreign shares', mean: 0.11, sd: 0.18 },
  { name: 'Bonds', mean: 0.072, sd: 0.05 },
  { name: 'Gold', mean: 0.09, sd: 0.15 },
  { name: 'Property', mean: 0.1, sd: 0.16 },
];
export const COUNT = HOLDINGS.length;
/** What cash in the bank earns. */
export const CASH = 0.06;
export const CALM: Matrix = [
  [1, 0.8, 0.45, 0.1, 0, 0.5],
  [0.8, 1, 0.4, 0.05, 0, 0.5],
  [0.45, 0.4, 1, 0.05, -0.1, 0.3],
  [0.1, 0.05, 0.05, 1, 0.1, 0.1],
  [0, 0, -0.1, 0.1, 1, 0],
  [0.5, 0.5, 0.3, 0.1, 0, 1],
];
const RISKY = [0, 1, 2, 5];
/** In a panic, shares and property move almost as one. `panic` runs from 0 (calm) to 1. */
export const PANIC_PULL = 0.8;
export const correlations = (panic: number): Matrix =>
  CALM.map((row, i) =>
    row.map((x, j) => {
      const herd = i === j || (RISKY.includes(i) && RISKY.includes(j)) ? 1 : 0;
      return x + (herd - x) * PANIC_PULL * panic;
    }),
  );
/** Shares and property also swing twice as much. */
export const sdIn = (i: number, panic: number) =>
  (HOLDINGS[i]?.sd ?? 0) * (RISKY.includes(i) ? 1 + panic : 1);
export function covariance(panic = 0): Matrix {
  return correlations(panic).map((row, i) =>
    row.map((x, j) => x * sdIn(i, panic) * sdIn(j, panic)),
  );
}

const COV = covariance();
const MEANS = HOLDINGS.map((h) => h.mean);
const dot = (a: Vector, b: Vector) => a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);
const times = (m: Matrix, v: Vector) => m.map((row) => dot(row, v));

/** Solves m·x = b by elimination with pivoting. */
export function solve(m: Matrix, b: Vector): Vector {
  const n = b.length;
  const a = m.map((row, i) => [...row, b[i] ?? 0]);
  const cell = (i: number, j: number) => a[i]?.[j] ?? 0;
  for (let i = 0; i < n; i++) {
    let top = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(cell(k, i)) > Math.abs(cell(top, i))) top = k;
    [a[i], a[top]] = [a[top] ?? [], a[i] ?? []];
    for (let k = 0; k < n; k++) {
      if (k === i) continue;
      const f = cell(k, i) / cell(i, i);
      a[k] = (a[k] ?? []).map((x, j) => x - f * cell(i, j));
    }
  }
  return a.map((row, i) => (row[n] ?? 0) / (row[i] ?? 1));
}
const toOne = (w: Vector) => {
  const s = w.reduce((x, y) => x + y, 0);
  return w.map((x) => x / s);
};

export const meanOf = (w: Vector) => dot(w, MEANS);
export const riskOf = (w: Vector, panic = 0) =>
  Math.sqrt(dot(w, times(panic ? covariance(panic) : COV, w)));
/** Reward for risk: return above cash, per unit of deviation. */
export const sharpe = (w: Vector) => (meanOf(w) - CASH * w.reduce((s, x) => s + x, 0)) / riskOf(w);
/** Each holding's part of the total risk. The parts add up to 1. */
export function riskShares(w: Vector): Vector {
  const pull = times(COV, w);
  const all = dot(w, pull);
  return w.map((x, i) => (all === 0 ? 0 : (x * (pull[i] ?? 0)) / all));
}

const INV_ONE = solve(
  COV,
  MEANS.map(() => 1),
);
const INV_MEAN = solve(COV, MEANS);
export const SAFEST = toOne(INV_ONE);
export const EQUAL: Vector = HOLDINGS.map(() => 1 / COUNT);
export const BEST = toOne(
  solve(
    COV,
    MEANS.map((m) => m - CASH),
  ),
);
/** The least risky mix with this average return. Selling short is allowed. */
export function frontier(target: number): Vector {
  const [a, b, c] = [
    dot(MEANS, INV_ONE),
    dot(MEANS, INV_MEAN),
    dot(
      INV_ONE,
      MEANS.map(() => 1),
    ),
  ];
  const d = b * c - a * a;
  const [one, two] = [(b - a * target) / d, (c * target - a) / d];
  return INV_ONE.map((x, i) => one * x + two * (INV_MEAN[i] ?? 0));
}

/* ---------- small cases ---------- */

/** Density of the average yearly return over `years` years. */
export function averageDensity(r: number, years: number, h: Holding = HOLDINGS[0] as Holding) {
  const s = h.sd / Math.sqrt(years);
  return normPdf((r - h.mean) / s) / s;
}
/** Joint density of two standardised returns. */
export function pairDensity(x: number, y: number, rho: number): number {
  const k = 1 - rho * rho;
  return Math.exp(-(x * x - 2 * rho * x * y + y * y) / (2 * k)) / (2 * Math.PI * Math.sqrt(k));
}
export const twoRisk = (w: number, a: number, b: number, rho: number) =>
  Math.sqrt(Math.max(0, (w * a) ** 2 + ((1 - w) * b) ** 2 + 2 * w * (1 - w) * a * b * rho));
/** Weight of the first holding that makes two of them safest. */
export const safestWeight = (a: number, b: number, rho: number) => {
  const d = a * a + b * b - 2 * a * b * rho;
  return d < 1e-12 ? 0.5 : clamp((b * b - a * b * rho) / d, 0, 1);
};
/** Risk of `n` equal holdings, as a share of the risk of one. */
export const manyRisk = (n: number, rho: number) => Math.sqrt(1 / n + (1 - 1 / n) * rho);

/* ---------- guessing the averages ---------- */

export const SAMPLES = 400;
/**
 * Reward for risk of the "best" mix when the averages are estimated from `years` of data. The risks
 * are taken as known, so this is kinder than life.
 */
export function guessed(years: number, seed = 9): readonly number[] {
  const u = seeded(seed);
  const low = cholesky(COV);
  return Array.from({ length: SAMPLES }, () => {
    const z = HOLDINGS.map(() => gaussian(u) / Math.sqrt(years));
    const seen = MEANS.map((m, i) => m - CASH + dot(low[i] ?? [], z));
    return sharpe(solve(COV, seen));
  });
}
function cholesky(m: Matrix): Matrix {
  const l: number[][] = [];
  m.forEach((row, i) => {
    const made: number[] = [];
    for (let j = 0; j <= i; j++) {
      const lj = j === i ? made : (l[j] ?? []);
      const s = (row[j] ?? 0) - dot(made.slice(0, j), lj.slice(0, j));
      made.push(j === i ? Math.sqrt(s) : s / (lj[j] ?? 1));
    }
    l.push(made);
  });
  return l;
}

/* ---------- how much to bet ---------- */

/** Growth per year above cash when betting `c` times Kelly on something with this Sharpe ratio. */
export const growth = (c: number, ratio: number) => ratio ** 2 * (c - (c * c) / 2);
/** Kelly's share of your money in a holding: excess return over variance. */
export const kellyShare = (excess: number, sd: number) => excess / sd ** 2;
/** Chance that your money ever falls to a share `b` of its start, at `c` times Kelly. */
export const everFalls = (b: number, c: number) => (c >= 2 ? 1 : b ** (2 / c - 1));

/** A bet that wins `pays` times the stake with chance `win`, and loses the stake otherwise. */
export interface Bet {
  readonly win: number;
  readonly pays: number;
}
export const bestBet = (b: Bet) => clamp(b.win - (1 - b.win) / b.pays, 0, 1);
/** Average growth of log wealth per bet. */
export const betGrowth = (b: Bet, f: number) =>
  f >= 1 && b.win < 1
    ? -Infinity
    : b.win * Math.log(1 + f * b.pays) + (1 - b.win) * Math.log(1 - f);

export const ROUNDS = 8;
/** Eight bets: small edges, big edges, long shots, and two that are not worth taking. */
export function bets(seed: number): readonly Bet[] {
  const u = seeded(seed);
  const pick = (xs: readonly Bet[]) => xs[Math.floor(u() * xs.length)] as Bet;
  const all = [
    pick([
      { win: 0.55, pays: 1 },
      { win: 0.6, pays: 1 },
    ]),
    pick([
      { win: 0.7, pays: 1 },
      { win: 0.75, pays: 1 },
    ]),
    pick([
      { win: 0.5, pays: 1.5 },
      { win: 0.5, pays: 2 },
    ]),
    pick([
      { win: 0.4, pays: 2 },
      { win: 0.4, pays: 3 },
    ]),
    pick([
      { win: 0.2, pays: 6 },
      { win: 0.25, pays: 5 },
    ]),
    pick([
      { win: 0.8, pays: 0.5 },
      { win: 0.9, pays: 0.25 },
    ]),
    pick([
      { win: 0.45, pays: 1 },
      { win: 0.1, pays: 8 },
    ]),
    pick([
      { win: 0.6, pays: 0.6 },
      { win: 0.3, pays: 2 },
    ]),
  ];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(u() * (i + 1));
    [all[i], all[j]] = [all[j] as Bet, all[i] as Bet];
  }
  return all;
}
/** Growth kept, as a share of the best possible over all rounds. */
export function score(all: readonly Bet[], sizes: readonly number[]): number {
  const got = all.reduce((s, b, i) => s + betGrowth(b, sizes[i] ?? 0), 0);
  const top = all.reduce((s, b) => s + betGrowth(b, bestBet(b)), 0);
  return Math.round(100 * clamp(got / top, 0, 1));
}
