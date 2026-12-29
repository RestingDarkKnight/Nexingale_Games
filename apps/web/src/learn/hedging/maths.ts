/**
 * The maths behind the hedging subject. Pure functions, checked in hedging.test.ts. Prices are in
 * rupees for one share or one call, time in years, volatility per year, interest rates zero.
 */
import { SPOT, STRIKE, TRADING_DAYS, bsCall, gaussian, payoff, seeded } from '@/journeys/maths';

export const VOL = 0.2;
/** The option sold in the story has three months to run. */
export const TAU = 0.25;
export const DAY = 1 / TRADING_DAYS;

/* ---------- straight-line hedges ---------- */

/** Profit on one share held with `h` shares sold forward, after the price moves by `move`. */
export const hedgedShare = (move: number, h: number) => move * (1 - h);

/** The hedge ratio that leaves the least variance (Hull 3.4). */
export const minVarianceRatio = (corr: number, sdSpot: number, sdFuture: number) =>
  (corr * sdSpot) / sdFuture;

/** Share of the standard deviation left when the ratio `h` is used. */
export function leftover(h: number, corr: number, sdSpot: number, sdFuture: number): number {
  const v = sdSpot ** 2 + (h * sdFuture) ** 2 - 2 * h * corr * sdSpot * sdFuture;
  return Math.sqrt(Math.max(v, 0)) / sdSpot;
}

/** Best hedge for someone whose living costs rise with the thing they sell (Briys and Schlesinger). */
export const hedgeForLiving = (tiedCosts: number) => 1 - tiedCosts;

/* ---------- a sold call ---------- */

/** Profit on one sold call held with `h` shares when the price moves to `s` and `days` pass. */
export function soldCall(s: number, h: number, days = 0, vol = VOL): number {
  const start = bsCall(SPOT, STRIKE, TAU, vol).price;
  const now = bsCall(s, STRIKE, TAU - days * DAY, vol).price;
  return start - now + h * (s - SPOT);
}

export const DELTA0 = bsCall(SPOT, STRIKE, TAU, VOL).delta;

/** The one-day move at which a delta-hedged sold call breaks even: rent earned = gamma lost. */
export const breakEvenMove = (s = SPOT, vol = VOL) => s * vol * Math.sqrt(DAY);

/* ---------- many futures ---------- */

export const RUN_DAYS = 63;

export interface Plan {
  /** Look at the hedge every this many days; 0 never hedges. */
  readonly every: number;
  /** Trade only when off by more than this many shares per call, and then only to the edge. */
  readonly band: number;
  /** Extra calls and puts bought, per call sold: a 115 call and an 85 put. */
  readonly wings: number;
}

export interface World {
  /** Volatility that really happens. */
  readonly vol: number;
  /** Volatility the call was sold at. */
  readonly soldAt: number;
  /** One overnight jump, as a fraction of the price; 0 for none. */
  readonly jump: number;
  /** Trading cost as a fraction of the value traded. */
  readonly cost: number;
}

export const FAIR_WORLD: World = { vol: VOL, soldAt: VOL, jump: 0, cost: 0 };
export const WING_CALL = 115;
export const WING_PUT = 85;
export const put = (s: number, k: number, tau: number, vol: number) =>
  bsCall(s, k, tau, vol).price - s + k;
const wingPair = (s: number, tau: number, vol: number) =>
  bsCall(s, WING_CALL, tau, vol).price + put(s, WING_PUT, tau, vol);
const wingDelta = (s: number, tau: number, vol: number) =>
  bsCall(s, WING_CALL, tau, vol).delta + bsCall(s, WING_PUT, tau, vol).delta - 1;

export interface Outcome {
  readonly pnl: number;
  /** Rupees of stock traded. */
  readonly traded: number;
  readonly prices: readonly number[];
  readonly held: readonly number[];
}

/** One future for one sold call. The jump, if any, comes overnight on day `jumpDay`. */
export function runPlan(
  plan: Plan,
  world: World,
  shocks: ArrayLike<number>,
  jumpDay = 32,
): Outcome {
  const prices = [SPOT];
  const step = world.vol * Math.sqrt(DAY);
  for (let d = 1; d <= RUN_DAYS; d++) {
    const s = (prices[d - 1] ?? SPOT) * Math.exp(step * (shocks[d - 1] ?? 0) - step ** 2 / 2);
    prices.push(d === jumpDay ? s * (1 + world.jump) : s);
  }
  let cash =
    bsCall(SPOT, STRIKE, TAU, world.soldAt).price - plan.wings * wingPair(SPOT, TAU, world.soldAt);
  let have = 0;
  let traded = 0;
  const held: number[] = [];
  prices.forEach((s, d) => {
    const tau = TAU - d * DAY;
    let to = have;
    if (d === RUN_DAYS) to = 0;
    else if (plan.every > 0 && d % plan.every === 0) {
      const want =
        bsCall(s, STRIKE, tau, world.soldAt).delta - plan.wings * wingDelta(s, tau, world.soldAt);
      to = Math.max(want - plan.band, Math.min(want + plan.band, have));
    }
    const value = Math.abs(to - have) * s;
    cash -= (to - have) * s + value * world.cost;
    traded += value;
    have = to;
    held.push(have);
  });
  const end = prices[RUN_DAYS] ?? SPOT;
  const wings = Math.max(end - WING_CALL, 0) + Math.max(WING_PUT - end, 0);
  return { pnl: cash - payoff(end) + plan.wings * wings, traded, prices, held };
}

/** Normal shocks for many futures: one row per future, one number per day. */
export function shocksFor(runs: number, seed: number): readonly Float32Array[] {
  const u = seeded(seed);
  return Array.from({ length: runs }, () =>
    Float32Array.from({ length: RUN_DAYS }, () => gaussian(u)),
  );
}

export interface Summary {
  readonly mean: number;
  readonly sd: number;
  /** Average of the worst one in twenty: the expected shortfall at 95%, as a profit. */
  readonly worst: number;
}

export function summary(pnls: readonly number[], tail = 0.05): Summary {
  const n = pnls.length;
  const mean = pnls.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(pnls.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(n - 1, 1));
  const cut = [...pnls].sort((a, b) => a - b).slice(0, Math.max(1, Math.round(n * tail)));
  return { mean, sd, worst: cut.reduce((a, b) => a + b, 0) / cut.length };
}

/* ---------- the worst case ---------- */

/**
 * Average profit per sold call when the price gaps to `s` at once and volatility then turns out to
 * be `vol`, with the delta hedge carried on after the gap. `wings` as in Plan.
 */
export function gapProfit(s: number, vol: number, wings: number, soldAt = VOL): number {
  const start = bsCall(SPOT, STRIKE, TAU, soldAt).price;
  const hedge = DELTA0 - wings * wingDelta(SPOT, TAU, soldAt);
  return (
    start -
    bsCall(s, STRIKE, TAU, vol).price +
    hedge * (s - SPOT) +
    wings * (wingPair(s, TAU, vol) - wingPair(SPOT, TAU, soldAt))
  );
}

export interface Corner {
  readonly s: number;
  readonly vol: number;
  readonly pnl: number;
}

export const GAPS = { lo: 70, hi: 130 };
export const VOLS = { lo: 0.1, hi: 0.4 };

/** The scenario that hurts most, over the whole grid of gaps and volatilities. */
export function worstCorner(wings: number): Corner {
  let worst: Corner = { s: SPOT, vol: VOL, pnl: Infinity };
  for (let s = GAPS.lo; s <= GAPS.hi; s += 2)
    for (let v = VOLS.lo; v <= VOLS.hi + 1e-9; v += 0.02) {
      const pnl = gapProfit(s, v, wings);
      if (pnl < worst.pnl) worst = { s, vol: v, pnl };
    }
  return worst;
}

/* ---------- a hedge you set once ---------- */

/** The target: a six-month call, looked at in three months' time. */
export const FIT = { lo: 70, hi: 130, tau: 0.25 };
export const fitTarget = (s: number) => bsCall(s, STRIKE, FIT.tau, VOL).price;

export interface StaticFit {
  /** Worst miss anywhere between FIT.lo and FIT.hi, in rupees. */
  readonly error: number;
  /** Corner points of the hedge's value; each inside corner is one option strike. */
  readonly corners: readonly (readonly [number, number])[];
}

/** Highest chord-minus-curve gap between two prices; the target is convex, so it has one peak. */
function chordGap(a: number, b: number): number {
  const fa = fitTarget(a);
  const slope = (fitTarget(b) - fa) / (b - a);
  let lo = a;
  let hi = b;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (bsCall(m, STRIKE, FIT.tau, VOL).delta < slope) lo = m;
    else hi = m;
  }
  return fa + slope * (lo - a) - fitTarget(lo);
}

/**
 * The best hedge from cash, shares and `options` short-dated options, judged by its worst miss. Its
 * value is a line with one kink per option. Every stretch gets the same miss, half above, half below.
 */
export function staticFit(options: number): StaticFit {
  const stretches = options + 1;
  const cut = (gap: number): number[] => {
    const at = [FIT.lo];
    while ((at.at(-1) ?? FIT.hi) < FIT.hi && at.length <= stretches + 1) {
      const a = at.at(-1) ?? FIT.lo;
      if (chordGap(a, FIT.hi) <= gap) {
        at.push(FIT.hi);
        break;
      }
      let lo = a;
      let hi = FIT.hi;
      for (let i = 0; i < 40; i++) {
        const m = (lo + hi) / 2;
        if (chordGap(a, m) <= gap) lo = m;
        else hi = m;
      }
      at.push(lo);
    }
    return at;
  };
  let lo = 0;
  let hi = 40;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (cut(m).length - 1 <= stretches) hi = m;
    else lo = m;
  }
  return { error: hi / 2, corners: cut(hi).map((s) => [s, fitTarget(s) - hi / 2] as const) };
}
