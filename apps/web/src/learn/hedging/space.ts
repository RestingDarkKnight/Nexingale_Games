/** Where things sit in the hedging scene, shared by the scene and the labels pinned to it. */
import { clamp } from '@/journeys/maths';

import { FAIR_WORLD, RUN_DAYS, runPlan, shocksFor, type Outcome, type Plan } from './maths';

export interface HedgeParams {
  /** The profit sheet: price across, hedge size in depth, profit up. */
  readonly sheet: number;
  /** 0 = you own the share, 1 = you sold a call. */
  readonly bend: number;
  /** Share of living costs that move with the thing sold. */
  readonly living: number;
  readonly days: number;
  /** The highlighted cut through the sheet at `hedge`, and the marker at price `s`. */
  readonly slice: number;
  readonly hedge: number;
  readonly s: number;
  readonly cloud: number;
  readonly ratio: number;
  /** One future over time: price on the floor, shares held as a wall. */
  readonly stairs: number;
  readonly every: number;
  readonly gap: number;
  readonly reach: number;
  /** Rows of outcomes, one row per plan. */
  readonly hist: number;
  readonly cost: number;
  readonly row: number;
  readonly fit: number;
  readonly legs: number;
  /** Loss over every gap and volatility. */
  readonly risk: number;
  readonly wings: number;
  /** What to hold, by price and by what you hold already. */
  readonly policy: number;
  readonly band: number;
}

export const HEDGE_REST: HedgeParams = {
  sheet: 0,
  bend: 0,
  living: 0,
  days: 0,
  slice: 0,
  hedge: 0,
  s: 100,
  cloud: 0,
  ratio: 0,
  stairs: 0,
  every: 1,
  gap: 0,
  reach: 1,
  hist: 0,
  cost: 0,
  row: 3,
  fit: 0,
  legs: 0,
  risk: 0,
  wings: 0,
  policy: 0,
  band: 0,
};

type Point = readonly [number, number, number];

export const priceX = (s: number) => (s - 100) * 0.092;
export const rupeesY = (v: number) => clamp(v, -14, 26) * 0.1;
export const hedgeZ = (h: number) => (0.55 - h) * 3.4;

/** On the profit sheet: price, profit, hedge size. */
export const onSheet = (s: number, profit: number, h: number): Point => [
  priceX(s),
  rupeesY(profit),
  hedgeZ(h),
];
/** In the future-by-future view: day, price, shares held per call. */
export const onStairs = (day: number, s: number, held: number): Point => [
  (day / RUN_DAYS - 0.5) * 6,
  held * 1.7,
  (100 - s) * 0.075,
];
/** On the outcome rows: profit, height, row. */
export const onRows = (pnl: number, height: number, row: number): Point => [
  clamp(pnl, -22, 8) * 0.19 + 1.4,
  height,
  1.8 - row * 0.9,
];
/** On the one-time hedge: price, value. */
export const onFit = (s: number, value: number): Point => [priceX(s), value * 0.085, 0];
/** On the risk landscape: price after the gap, profit, volatility after it. */
export const onRisk = (s: number, pnl: number, vol: number): Point => [
  priceX(s),
  clamp(pnl, -22, 8) * 0.12 + 0.6,
  (0.25 - vol) * 11,
];
/** On the policy sheet: price, shares to hold, shares held already. */
export const onPolicy = (s: number, hold: number, held: number): Point => [
  priceX(s) * 1.25,
  hold * 2,
  (0.5 - held) * 3.4,
];
/** In the two-asset cloud: move of the future, what is left of your own move. */
export const onCloud = (future: number, left: number, depth: number): Point => [
  future * 0.42,
  left * 0.36,
  depth,
];

/* ---------- the futures the scene and the readouts share ---------- */

export const JUMP = 0.15;
export const PLANS: readonly (Plan & { readonly name: string })[] = [
  { name: 'Never', every: 0, band: 0, wings: 0 },
  { name: 'Monthly', every: 21, band: 0, wings: 0 },
  { name: 'Weekly', every: 5, band: 0, wings: 0 },
  { name: 'Daily', every: 1, band: 0, wings: 0 },
  { name: 'Only when far off', every: 1, band: 0.12, wings: 0 },
];
const RUNS = 400;

let outcomes: readonly (readonly Outcome[])[] | null = null;
/** Profit per sold call for each plan over the same 400 futures, before costs. */
function gross(): readonly (readonly Outcome[])[] {
  if (!outcomes) {
    const shocks = shocksFor(RUNS, 5);
    outcomes = PLANS.map((p) => shocks.map((z) => runPlan(p, FAIR_WORLD, z)));
  }
  return outcomes;
}
export const planProfits = (row: number, cost: number): readonly number[] =>
  (gross()[row] ?? []).map((o) => o.pnl - o.traded * cost);

/** The single future of the staircase stages. */
const STAIR_SHOCKS = shocksFor(1, 58)[0] ?? new Float32Array(RUN_DAYS);
export const GAP_DAY = 32;
const stairCache = new Map<string, Outcome>();
export function stair(every: number, jump: number): Outcome {
  const key = `${every}:${jump}`;
  let run = stairCache.get(key);
  if (!run) {
    run = runPlan({ every, band: 0, wings: 0 }, { ...FAIR_WORLD, jump }, STAIR_SHOCKS, GAP_DAY);
    stairCache.set(key, run);
  }
  return run;
}
/** Hedging steps the scene can show, from the blended number. */
export const everyOf = (p: HedgeParams) => (p.every > 12 ? 21 : p.every > 2.5 ? 5 : 1);
export const jumpOf = (p: HedgeParams) => (p.gap > 0.5 ? JUMP : 0);
export const legsOf = (p: HedgeParams) => Math.round(clamp(p.legs, 0, 6));
export const rowOf = (p: HedgeParams) => Math.round(clamp(p.row, 0, PLANS.length - 1));
