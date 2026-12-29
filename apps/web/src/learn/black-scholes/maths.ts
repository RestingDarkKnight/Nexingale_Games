/**
 * The maths behind "Can you actually solve Black–Scholes?". Pure functions; every number printed in
 * the sections is worked out here, and maths.test.ts checks each route to the price against the
 * others. Prices in rupees, time in years, rates and volatility per year.
 */
import { gaussian, normPdf, seeded } from '@/journeys/maths';

/** The running example used in every section. */
export const EX = { s: 100, k: 100, r: 0.05, vol: 0.2, t: 1 } as const;

export interface Deal {
  readonly s: number;
  readonly k: number;
  readonly r: number;
  readonly vol: number;
  readonly t: number;
}

/** Standard normal CDF by its power series, good to about 1e-15 (Marsaglia, 2004). */
export function N(x: number): number {
  if (x < -8) return 0;
  if (x > 8) return 1;
  let term = x;
  let sum = x;
  for (let i = 3, last = NaN; sum !== last; i += 2) {
    last = sum;
    term *= (x * x) / i;
    sum += term;
  }
  return 0.5 + sum * normPdf(x);
}

export interface Priced {
  readonly d1: number;
  readonly d2: number;
  readonly call: number;
  readonly put: number;
  readonly delta: number;
  readonly gamma: number;
  readonly theta: number;
  readonly vega: number;
}

/** The formula, with the slopes of the call. */
export function solve({ s, k, r, vol, t }: Deal): Priced {
  const sd = vol * Math.sqrt(t);
  const pv = k * Math.exp(-r * t);
  if (sd < 1e-9) {
    const itm = s > pv;
    return {
      d1: itm ? Infinity : -Infinity,
      d2: itm ? Infinity : -Infinity,
      call: Math.max(s - pv, 0),
      put: Math.max(pv - s, 0),
      delta: itm ? 1 : 0,
      gamma: 0,
      theta: itm ? -r * pv : 0,
      vega: 0,
    };
  }
  const d1 = (Math.log(s / k) + (r + (vol * vol) / 2) * t) / sd;
  const d2 = d1 - sd;
  const call = s * N(d1) - pv * N(d2);
  return {
    d1,
    d2,
    call,
    put: call - s + pv,
    delta: N(d1),
    gamma: normPdf(d1) / (s * sd),
    theta: (-s * normPdf(d1) * vol) / (2 * Math.sqrt(t)) - r * pv * N(d2),
    vega: s * normPdf(d1) * Math.sqrt(t),
  };
}

export const callAt = (d: Deal) => solve(d).call;

/* ---------- 2: squares of small steps ---------- */

/** One Brownian path on [0, 1], cut into `n` steps: sums of the steps' sizes and squares. */
export function stepSums(n: number, seed: number): { sizes: number; squares: number } {
  const u = seeded(seed);
  let sizes = 0;
  let squares = 0;
  for (let i = 0; i < n; i++) {
    const dw = gaussian(u) / Math.sqrt(n);
    sizes += Math.abs(dw);
    squares += dw * dw;
  }
  return { sizes, squares };
}

/* ---------- 5 to 7: the heat equation ---------- */

/** x, τ and k for a deal, and the two constants that clear the extra terms. */
export function heatCoords({ s, k, r, vol, t }: Deal) {
  const c = (2 * r) / (vol * vol);
  return {
    x: Math.log(s / k),
    tau: (vol * vol * t) / 2,
    c,
    alpha: -(c - 1) / 2,
    beta: -((c + 1) ** 2) / 4,
  };
}

/** The call's payoff in heat-equation form. */
export const heatStart = (x: number, c: number) =>
  Math.max(Math.exp(((c + 1) * x) / 2) - Math.exp(((c - 1) * x) / 2), 0);

/** The bell that solves the heat equation from a single hot point at s. */
export const heatKernel = (x: number, s: number, tau: number) =>
  Math.exp(-((x - s) ** 2) / (4 * tau)) / (2 * Math.sqrt(Math.PI * tau));

/** u(x, τ) by adding up bells numerically (Simpson), with no formula used. */
export function heatByAdding(x: number, tau: number, c: number, n = 2000): number {
  if (tau <= 0) return heatStart(x, c);
  // The payoff is zero below 0, and the bell is negligible 12 spreads past its own centre.
  const lift = (c + 1) * tau;
  const lo = 0;
  const hi = Math.max(x, 0) + lift + 12 * Math.sqrt(2 * tau);
  const h = (hi - lo) / n;
  let sum = 0;
  for (let i = 0; i <= n; i++) {
    const s = lo + i * h;
    const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
    sum += w * heatStart(s, c) * heatKernel(x, s, tau);
  }
  return (sum * h) / 3;
}

/** Back from heat to rupees: C = K·e^{αx+βτ}·u. */
export function priceFromHeat(d: Deal): number {
  const { x, tau, c, alpha, beta } = heatCoords(d);
  return d.k * Math.exp(alpha * x + beta * tau) * heatByAdding(x, tau, c);
}

/* ---------- 9 and 10: averages ---------- */

/** Discounted payoffs of `n` simulated endings, drawn with drift r. */
export function simulate(d: Deal, n: number, seed: number): Float64Array {
  const u = seeded(seed);
  const disc = Math.exp(-d.r * d.t);
  const drift = (d.r - (d.vol * d.vol) / 2) * d.t;
  const sd = d.vol * Math.sqrt(d.t);
  return Float64Array.from(
    { length: n },
    () => disc * Math.max(d.s * Math.exp(drift + sd * gaussian(u)) - d.k, 0),
  );
}

export interface Estimate {
  readonly n: number;
  readonly mean: number;
  readonly error: number;
}

/** The running average and its standard error, read off at each count in `at` (ascending). */
export function running(xs: Float64Array, at: readonly number[]): readonly Estimate[] {
  const out: Estimate[] = [];
  let sum = 0;
  let sq = 0;
  let next = 0;
  for (let i = 0; i < xs.length && next < at.length; i++) {
    const v = xs[i] ?? 0;
    sum += v;
    sq += v * v;
    if (i + 1 === at[next]) {
      const n = i + 1;
      const mean = sum / n;
      const variance = n > 1 ? Math.max(sq - n * mean * mean, 0) / (n - 1) : 0;
      out.push({ n, mean, error: Math.sqrt(variance / n) });
      next++;
    }
  }
  return out;
}

/* ---------- 11: jumps ---------- */

export interface Jumps {
  /** Average jumps per year. */
  readonly rate: number;
  /** Average jump, as a fraction of the price. */
  readonly size: number;
  /** Spread of ln(1 + jump). */
  readonly spread: number;
}

/** Merton's price with jumps: Black–Scholes prices averaged over how many jumps arrive. */
export function jumpPrice(d: Deal, { rate, size, spread }: Jumps): number {
  const weightRate = rate * (1 + size) * d.t;
  const gamma = Math.log(1 + size);
  let weight = Math.exp(-weightRate);
  let price = 0;
  for (let n = 0; n < 60; n++) {
    const vol = Math.sqrt(d.vol ** 2 + (n * spread ** 2) / d.t);
    const r = d.r - rate * size + (n * gamma) / d.t;
    price += weight * callAt({ ...d, vol, r });
    weight *= weightRate / (n + 1);
  }
  return price;
}

/** The volatility that makes the formula agree with `price` (bisection). NaN when none can. */
export function impliedVol(price: number, d: Omit<Deal, 'vol'>): number {
  if (price <= Math.max(d.s - d.k * Math.exp(-d.r * d.t), 0) || price >= d.s) return NaN;
  let lo = 1e-4;
  let hi = 5;
  for (let i = 0; i < 60; i++) {
    const vol = (lo + hi) / 2;
    if (callAt({ ...d, vol }) < price) lo = vol;
    else hi = vol;
  }
  return (lo + hi) / 2;
}

/** What a seller hedged with delta makes when the price jumps from s to s·(1+jump) at once. */
export function jumpLoss(d: Deal, jump: number): number {
  const now = solve(d);
  const to = d.s * (1 + jump);
  return -(callAt({ ...d, s: to }) - now.call - now.delta * (to - d.s));
}

/* ---------- 12 and 13: hedging a sold call on simulated paths ---------- */

export interface HedgeRun {
  /** Money left at expiry after paying the buyer. */
  readonly pnl: number;
  /** The same, predicted by the gamma formula along the path. */
  readonly predicted: number;
}

/**
 * Sell one call at `charged` volatility, hold delta (at that volatility) and trade `steps` times.
 * The share really moves with volatility `real` and earns `drift`. `cost` is paid per rupee traded.
 */
export function hedgeOnce(
  d: Omit<Deal, 'vol'>,
  charged: number,
  real: number,
  steps: number,
  u: () => number,
  { drift = d.r, cost = 0, price = callAt({ ...d, vol: charged }), hedgeVol = charged } = {},
): HedgeRun {
  const dt = d.t / steps;
  const grow = Math.exp(d.r * dt);
  let s = d.s;
  let held = solve({ ...d, vol: hedgeVol }).delta;
  let cash = price - held * s - cost * held * s;
  let predicted = 0;
  for (let i = 1; i <= steps; i++) {
    const left = d.t - (i - 1) * dt;
    const { gamma } = solve({ ...d, s, t: left, vol: hedgeVol });
    predicted +=
      0.5 * s * s * gamma * (hedgeVol ** 2 - real ** 2) * dt * Math.exp(d.r * (left - dt));
    s *= Math.exp((drift - real ** 2 / 2) * dt + real * Math.sqrt(dt) * gaussian(u));
    cash *= grow;
    if (i < steps) {
      const want = solve({ ...d, s, t: d.t - i * dt, vol: hedgeVol }).delta;
      cash -= (want - held) * s + cost * Math.abs(want - held) * s;
      held = want;
    }
  }
  return { pnl: cash + held * s - Math.max(s - d.k, 0), predicted };
}

/** Leland's volatility for a seller who pays `cost` per rupee traded and trades every `dt` years. */
export const lelandVol = (vol: number, cost: number, dt: number) =>
  vol * Math.sqrt(1 + ((2 * cost) / vol) * Math.sqrt(2 / (Math.PI * dt)));

export const meanSd = (xs: readonly number[]) => {
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const v = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(xs.length - 1, 1);
  return { mean, sd: Math.sqrt(v) };
};
