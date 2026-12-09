/**
 * ETF Arbitrage Challenge (GDD 04) market maths: prices, NAV, the no-arbitrage band, package
 * profits and the seeded price path.
 *
 * Every price and cash amount is an integer number of **milli-units** (1 = 0.001). Mids sit on the
 * 0.05 tick (50), NAV on 0.005 (5), so all arithmetic is exact in safe integers and the same on
 * every JavaScript engine. Normal draws use the Irwin–Hall sum of 12 uniforms (only + − × ÷, which
 * IEEE 754 rounds identically everywhere), not Box–Muller (Math.log/cos may differ across engines).
 */
import type { Rng } from '../../core/rng';

export const TICK = 50; // 0.05
export const PRICE_FLOOR = 1_000; // mids never go below 1.00 (GDD 04 §11)

export interface Component {
  readonly id: string;
  /** Shares per creation unit (Q_i). */
  readonly q: number;
  /** Starting mid, milli. */
  readonly start: number;
  /** Per-tick sd of the mid, milli (σ_i). */
  readonly sigma: number;
}

export interface MarketParams {
  readonly components: readonly Component[];
  /** ETF shares per creation unit. */
  readonly cu: number;
  /** Cash component K per CU, milli. */
  readonly cashK: number;
  readonly feeCreate: number;
  readonly feeRedeem: number;
  readonly compHalfSpread: number;
  readonly etfHalfSpread: number;
  readonly ticks: number;
  /** Mispricing AR(1): μ_{t+1} = ρ·μ_t + ε, ε ~ N(0, epsSd²), plus ±shockSize with prob shockBp/10000. */
  readonly rho: number;
  readonly epsSd: number;
  readonly shockBp: number;
  readonly shockSize: number;
}

export interface Quote {
  readonly bid: number;
  readonly ask: number;
}

export interface PricePath {
  /** mids[t][i]: component i's mid at tick t, milli. */
  readonly mids: readonly (readonly number[])[];
  /** ETF mid at tick t, milli (on the tick). */
  readonly etf: readonly number[];
}

export const roundToTick = (x: number): number => Math.round(x / TICK) * TICK;

/** NAV per ETF share, milli: (Σ Q_i·P_i + K) / CU. Exact: always a multiple of 5. */
export function nav(p: MarketParams, mids: readonly number[]): number {
  let basket = p.cashK;
  p.components.forEach((c, i) => (basket += c.q * at(mids, i)));
  return basket / p.cu;
}

export const compQuote = (p: MarketParams, mid: number): Quote => ({
  bid: mid - p.compHalfSpread,
  ask: mid + p.compHalfSpread,
});
export const etfQuote = (p: MarketParams, mid: number): Quote => ({
  bid: mid - p.etfHalfSpread,
  ask: mid + p.etfHalfSpread,
});

function basketAt(p: MarketParams, mids: readonly number[], side: 'bid' | 'ask'): number {
  let s = 0;
  p.components.forEach((c, i) => (s += c.q * compQuote(p, at(mids, i))[side]));
  return s;
}

/** Create arbitrage per CU: CU·b_E − Σ Q_i·a_i − K − F_c (GDD 04 §3). */
export function createProfit(p: MarketParams, mids: readonly number[], etfMid: number): number {
  return p.cu * etfQuote(p, etfMid).bid - basketAt(p, mids, 'ask') - p.cashK - p.feeCreate;
}

/** Redeem arbitrage per CU: Σ Q_i·b_i + K − F_r − CU·a_E (GDD 04 §3). */
export function redeemProfit(p: MarketParams, mids: readonly number[], etfMid: number): number {
  return basketAt(p, mids, 'bid') + p.cashK - p.feeRedeem - p.cu * etfQuote(p, etfMid).ask;
}

/**
 * No-arbitrage band for the ETF quotes, per share, milli (unrounded, may be fractional):
 * redeem pays when a_E < lower; create pays when b_E > upper.
 */
export function band(p: MarketParams, mids: readonly number[]): { lower: number; upper: number } {
  return {
    lower: (basketAt(p, mids, 'bid') + p.cashK - p.feeRedeem) / p.cu,
    upper: (basketAt(p, mids, 'ask') + p.cashK + p.feeCreate) / p.cu,
  };
}

// ------------------------------------------------------------------ price path

const U_BITS = 2 ** 24;

/** Approximately N(0,1): Irwin–Hall sum of 12 uniforms − 6. Exactly representable doubles. */
export function normal(rng: Rng, stream: string): number {
  let s = 0;
  for (let k = 0; k < 12; k++) s += rng.below(stream, U_BITS);
  return (s - 6 * U_BITS) / U_BITS;
}

/**
 * Draws the whole session's prices at start from the `steps`, `mispricing` and `shocks` streams.
 * The path never depends on what the player does, so it can be drawn up front; the view only ever
 * shows ticks up to the current one.
 */
export function drawPath(p: MarketParams, rng: Rng): PricePath {
  const mids: number[][] = [];
  const etf: number[] = [];
  let cur = p.components.map((c) => c.start);
  let mu = 0;
  for (let t = 0; t < p.ticks; t++) {
    if (t > 0) {
      cur = p.components.map((c, i) =>
        Math.max(
          PRICE_FLOOR,
          at(cur, i) + Math.round((normal(rng, 'steps') * c.sigma) / TICK) * TICK,
        ),
      );
    }
    // μ is kept in whole milli so the path is exact.
    mu = Math.round(p.rho * mu + normal(rng, 'mispricing') * p.epsSd);
    if (rng.below('shocks', 10_000) < p.shockBp) {
      mu += rng.below('shocks', 2) === 0 ? p.shockSize : -p.shockSize;
    }
    mids.push(cur);
    etf.push(Math.max(PRICE_FLOOR, roundToTick(nav(p, cur) + mu)));
  }
  return { mids, etf };
}

export function at(xs: readonly number[], i: number): number {
  const v = xs[i];
  if (v === undefined) throw new RangeError(`etf: index ${i} out of range`);
  return v;
}
