/**
 * The maths behind the option journey. Pure functions: every number, line and surface on the page
 * comes from here, and maths.test.ts checks them against textbook values and each other.
 * Prices are in rupees, time in years, volatility and rates per year.
 */
export const SPOT = 100;
export const STRIKE = 100;
export const VOL = 0.2;
export const TRADING_DAYS = 252;

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
export const mix = (a: number, b: number, w: number) => a + (b - a) * w;
export const smooth = (x: number) => {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
};

export const payoff = (s: number, k = STRIKE) => Math.max(s - k, 0);

export const normPdf = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);

/** Standard normal CDF (Abramowitz & Stegun 26.2.17, error below 1e-7). */
export function normCdf(x: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const poly =
    t *
    (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const tail = normPdf(x) * poly;
  return x >= 0 ? 1 - tail : tail;
}

export interface Greeks {
  readonly price: number;
  readonly delta: number;
  /** Change in delta per ₹1. */
  readonly gamma: number;
  /** Per year; negative for the holder. */
  readonly theta: number;
  /** Per 1.00 of volatility. */
  readonly vega: number;
}

/** Black–Scholes call. `tau` is the time left; at expiry it returns the payoff. */
export function bsCall(s: number, k: number, tau: number, vol: number, r = 0): Greeks {
  if (tau <= 1e-9 || vol <= 1e-9) {
    const fwd = s - k * Math.exp(-r * Math.max(tau, 0));
    return { price: Math.max(fwd, 0), delta: fwd > 0 ? 1 : 0, gamma: 0, theta: 0, vega: 0 };
  }
  const sd = vol * Math.sqrt(tau);
  const d1 = (Math.log(s / k) + (r + (vol * vol) / 2) * tau) / sd;
  const d2 = d1 - sd;
  const disc = k * Math.exp(-r * tau);
  return {
    price: s * normCdf(d1) - disc * normCdf(d2),
    delta: normCdf(d1),
    gamma: normPdf(d1) / (s * sd),
    theta: (-s * normPdf(d1) * vol) / (2 * Math.sqrt(tau)) - r * disc * normCdf(d2),
    vega: s * normPdf(d1) * Math.sqrt(tau),
  };
}

export interface TreeNode {
  readonly step: number;
  readonly ups: number;
  readonly s: number;
  readonly value: number;
}

export interface Tree {
  readonly n: number;
  readonly up: number;
  readonly down: number;
  /** Risk-neutral chance of an up move. */
  readonly q: number;
  readonly price: number;
  /** Shares that hedge one call over the first step. */
  readonly delta: number;
  /** nodes[step][ups]. */
  readonly nodes: readonly (readonly TreeNode[])[];
}

/** Cox–Ross–Rubinstein tree for a European call. */
export function binomialCall(s: number, k: number, tau: number, vol: number, n: number): Tree {
  const up = Math.exp(vol * Math.sqrt(tau / n));
  const down = 1 / up;
  const q = (1 - down) / (up - down);
  const at = (step: number, ups: number) => s * up ** (2 * ups - step);
  const nodes: TreeNode[][] = [];
  let later = Array.from({ length: n + 1 }, (_, j) => {
    const p = at(n, j);
    return { step: n, ups: j, s: p, value: payoff(p, k) };
  });
  nodes[n] = later;
  for (let i = n - 1; i >= 0; i--) {
    const next = later;
    later = Array.from({ length: i + 1 }, (_, j) => ({
      step: i,
      ups: j,
      s: at(i, j),
      value: q * (next[j + 1]?.value ?? 0) + (1 - q) * (next[j]?.value ?? 0),
    }));
    nodes[i] = later;
  }
  const hi = nodes[1]?.[1];
  const lo = nodes[1]?.[0];
  return {
    n,
    up,
    down,
    q,
    price: nodes[0]?.[0]?.value ?? 0,
    delta: hi && lo ? (hi.value - lo.value) / (hi.s - lo.s) : 0,
    nodes,
  };
}

/** Density of the price at time t, with zero drift. */
export function lognormalPdf(x: number, s0: number, vol: number, t: number): number {
  if (x <= 0) return 0;
  const sd = vol * Math.sqrt(t);
  return normPdf((Math.log(x / s0) + (sd * sd) / 2) / sd) / (x * sd);
}

/** The simpler bell curve that lets prices go below zero (Bachelier). */
export function normalPricePdf(x: number, s0: number, vol: number, t: number): number {
  const sd = s0 * vol * Math.sqrt(t);
  return normPdf((x - s0) / sd) / sd;
}

/** Small seeded generator (mulberry32), so every reader sees the same paths. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(u: () => number): number {
  return Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

/** Standard Brownian paths on [0, 1]: `count` rows of `steps + 1` values starting at 0. */
export function brownian(count: number, steps: number, seed: number): Float32Array[] {
  const u = seeded(seed);
  const scale = Math.sqrt(1 / steps);
  return Array.from({ length: count }, () => {
    const w = new Float32Array(steps + 1);
    for (let i = 1; i <= steps; i++) w[i] = (w[i - 1] ?? 0) + scale * gaussian(u);
    return w;
  });
}

export const gbm = (s0: number, vol: number, t: number, w: number, drift = 0) =>
  s0 * Math.exp((drift - (vol * vol) / 2) * t + vol * w);

/** Average payoff of the first `n` simulated endings, and its standard error. */
export function monteCarlo(
  endings: ArrayLike<number>,
  n: number,
  k = STRIKE,
): { mean: number; error: number } {
  let sum = 0;
  let sq = 0;
  for (let i = 0; i < n; i++) {
    const p = payoff(endings[i] ?? 0, k);
    sum += p;
    sq += p * p;
  }
  const mean = sum / n;
  return { mean, error: n > 1 ? Math.sqrt(Math.max(sq / n - mean * mean, 0) / (n - 1)) : 0 };
}

/** The volatility that makes Black–Scholes match `price` (bisection). NaN when none can. */
export function impliedVol(price: number, s: number, k: number, tau: number): number {
  if (price <= Math.max(s - k, 0) || price >= s) return NaN;
  let lo = 1e-4;
  let hi = 5;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (bsCall(s, k, tau, m).price < price) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

/**
 * An illustrative volatility surface with the usual equity-index shape: low strikes cost more, and
 * the effect fades with time. Not market data.
 */
export function smileVol(k: number, tau: number): number {
  const m = Math.log(k / SPOT);
  return VOL + (-0.05 * m + 0.12 * m * m) / Math.sqrt(tau + 0.15);
}
