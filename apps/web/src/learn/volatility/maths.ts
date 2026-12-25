/**
 * The maths behind the volatility subject. Pure functions, checked in volatility.test.ts. Time is
 * in years unless a name says days; volatility is per year.
 */
import { TRADING_DAYS, bsCall, clamp, gaussian, impliedVol, seeded } from '@/journeys/maths';

/* ---------- measuring what happened ---------- */

const ROOT_YEAR = Math.sqrt(TRADING_DAYS);
/** The move of an ordinary day, as a fraction of the price. About a sixteenth of the yearly figure. */
export const dailyMove = (vol: number) => vol / ROOT_YEAR;

/** Volatility per year from daily returns, taking the average return as zero. */
export function realisedVol(returns: ArrayLike<number>, from = 0, to = returns.length): number {
  let sq = 0;
  for (let i = from; i < to; i++) sq += (returns[i] ?? 0) ** 2;
  return Math.sqrt((sq / Math.max(1, to - from)) * TRADING_DAYS);
}

/** Exponentially weighted estimate, day by day (Hull 23.2). `seedVol` starts it off. */
export function ewmaVol(returns: ArrayLike<number>, keep: number, seedVol = 0.2): number[] {
  let v = seedVol ** 2 / TRADING_DAYS;
  return Array.from({ length: returns.length }, (_, i) => {
    v = keep * v + (1 - keep) * (returns[i] ?? 0) ** 2;
    return Math.sqrt(v * TRADING_DAYS);
  });
}

/** Days until half the weight of the estimate is older news. */
export const halfLife = (keep: number) => Math.log(0.5) / Math.log(keep);

export interface Moods {
  readonly returns: Float64Array;
  /** 0 = calm, 1 = stormy, each day. */
  readonly mood: Uint8Array;
  readonly vol: Float64Array;
}

/** A market with two moods that switch at random (a two-state Markov chain). */
export function switching(
  days: number,
  seed: number,
  calm = 0.11,
  storm = 0.38,
  stayCalm = 0.985,
  stayStorm = 0.95,
): Moods {
  const u = seeded(seed);
  const returns = new Float64Array(days);
  const mood = new Uint8Array(days);
  const vol = new Float64Array(days);
  let m = 0;
  for (let d = 0; d < days; d++) {
    if (u() > (m ? stayStorm : stayCalm)) m = 1 - m;
    mood[d] = m;
    vol[d] = m ? storm : calm;
    returns[d] = dailyMove(m ? storm : calm) * gaussian(u);
  }
  return { returns, mood, vol };
}

/** Long-run share of days in the storm. */
export const stormShare = (stayCalm: number, stayStorm: number) =>
  (1 - stayCalm) / (2 - stayCalm - stayStorm);

/* ---------- roughness ---------- */

/** In-place radix-2 FFT; lengths must be powers of two. */
function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  const g = (a: Float64Array, i: number) => a[i] ?? 0;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      const [a, b] = [g(re, i), g(im, i)];
      re[i] = g(re, j);
      im[i] = g(im, j);
      re[j] = a;
      im[j] = b;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const step = (-2 * Math.PI) / len;
    for (let k = 0; k < len / 2; k++) {
      const c = Math.cos(step * k);
      const s = Math.sin(step * k);
      for (let i = k; i < n; i += len) {
        const j = i + len / 2;
        const a = g(re, j) * c - g(im, j) * s;
        const b = g(re, j) * s + g(im, j) * c;
        re[j] = g(re, i) - a;
        im[j] = g(im, i) - b;
        re[i] = g(re, i) + a;
        im[i] = g(im, i) + b;
      }
    }
  }
}

/** Correlation of two steps of a fractional Brownian path that are `k` steps apart. */
export const stepLink = (k: number, h: number) =>
  0.5 * (Math.abs(k + 1) ** (2 * h) - 2 * Math.abs(k) ** (2 * h) + Math.abs(k - 1) ** (2 * h));

/**
 * A fractional Brownian path of n steps (n a power of two), by Davies and Harte's exact method. The
 * same seed gives the same shocks for every roughness, so paths change shape smoothly with `h`.
 */
export function fbm(n: number, h: number, seed: number): Float64Array {
  const m = 2 * n;
  const re = Float64Array.from({ length: m }, (_, i) => stepLink(i <= n ? i : m - i, h));
  const im = new Float64Array(m);
  fft(re, im);
  const u = seeded(seed);
  const a = new Float64Array(m);
  const b = new Float64Array(m);
  const root = (i: number, by: number) => Math.sqrt(Math.max(re[i] ?? 0, 0) / by);
  a[0] = root(0, m) * gaussian(u);
  a[n] = root(n, m) * gaussian(u);
  for (let k = 1; k < n; k++) {
    const x = root(k, 2 * m) * gaussian(u);
    const y = root(k, 2 * m) * gaussian(u);
    a[k] = x;
    b[k] = y;
    a[m - k] = x;
    b[m - k] = -y;
  }
  fft(a, b);
  const out = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) out[i] = (out[i - 1] ?? 0) + (a[i - 1] ?? 0);
  return out;
}

/** m(q, lag): the average size, to the power q, of moves over `lag` days (Volatility is rough, 2.1). */
export function moment(x: ArrayLike<number>, q: number, lag: number): number {
  let sum = 0;
  const n = x.length - lag;
  for (let i = 0; i < n; i++) sum += Math.abs((x[i + lag] ?? 0) - (x[i] ?? 0)) ** q;
  return sum / n;
}

export function slope(
  xs: readonly number[],
  ys: readonly number[],
): { slope: number; level: number } {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let top = 0;
  let bottom = 0;
  xs.forEach((x, i) => {
    top += (x - mx) * ((ys[i] ?? 0) - my);
    bottom += (x - mx) ** 2;
  });
  return { slope: top / bottom, level: my - (top / bottom) * mx };
}

export const POWERS = [0.5, 1, 1.5, 2, 3] as const;
export const LAGS = Array.from({ length: 30 }, (_, i) => i + 1);

export interface Scaling {
  readonly q: number;
  readonly zeta: number;
  readonly level: number;
  /** log lag against log m(q, lag). */
  readonly points: readonly (readonly [number, number])[];
}

/** The paper's test: a straight line for every q, with slopes that grow like H times q. */
export function scaling(logVol: ArrayLike<number>): { lines: readonly Scaling[]; h: number } {
  const logs = LAGS.map(Math.log);
  const lines = POWERS.map((q) => {
    const ys = LAGS.map((lag) => Math.log(moment(logVol, q, lag)));
    const fit = slope(logs, ys);
    return {
      q,
      zeta: fit.slope,
      level: fit.level,
      points: logs.map((x, i) => [x, ys[i] ?? 0] as const),
    };
  });
  // Best straight line through the origin of zeta against q.
  const h = lines.reduce((a, l) => a + l.q * l.zeta, 0) / lines.reduce((a, l) => a + l.q * l.q, 0);
  return { lines, h };
}

/**
 * Weights on past days for the forecast `ahead` days out (formula 5.1 of the paper, summed day by
 * day and scaled to add to one). weights[0] is today. The formula holds for h below 0.5 only.
 */
export function roughWeights(h: number, ahead: number, past: number): Float64Array {
  const w = Float64Array.from({ length: past }, (_, i) => {
    // Exact integral of s^(−h−1/2) over the day, times the smooth factor at its middle.
    const p = 0.5 - Math.min(h, 0.49);
    return ((i + 1) ** p - i ** p) / p / (i + 0.5 + ahead);
  });
  const total = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / total);
}

/** Forecast error over the variance of the series: 0 is perfect, 1 is no better than the average. */
export function forecastScores(
  logVol: ArrayLike<number>,
  h: number,
  ahead: number,
  past = 250,
): { rough: number; last: number; month: number } {
  const w = roughWeights(h, ahead, past);
  const n = logVol.length;
  const err = { rough: 0, last: 0, month: 0 };
  let mean = 0;
  for (let i = past + ahead; i < n; i++) mean += logVol[i] ?? 0;
  mean /= n - past - ahead;
  let spread = 0;
  for (let i = past; i < n - ahead; i++) {
    const truth = logVol[i + ahead] ?? 0;
    let rough = 0;
    for (let k = 0; k < past; k++) rough += (w[k] ?? 0) * (logVol[i - k] ?? 0);
    let month = 0;
    for (let k = 0; k < 20; k++) month += (logVol[i - k] ?? 0) / 20;
    err.rough += (truth - rough) ** 2;
    err.last += (truth - (logVol[i] ?? 0)) ** 2;
    err.month += (truth - month) ** 2;
    spread += (truth - mean) ** 2;
  }
  return { rough: err.rough / spread, last: err.last / spread, month: err.month / spread };
}

/* ---------- the surface ---------- */

export interface SurfaceSettings {
  /** Volatility the market expects, per year. */
  readonly level: number;
  /** How the share and its volatility move together, −1 to 1. */
  readonly lean: number;
  /** How much volatility itself moves. */
  readonly wild: number;
  /** Roughness H: 0.5 is an ordinary random walk, lower is rougher. */
  readonly h: number;
}

export const STRIKES = Array.from({ length: 17 }, (_, i) => 84 + i * 2);
/** Expiries from two weeks to a year. */
export const EXPIRIES = [10, 21, 42, 63, 95, 126, 170, 210, 252].map((d) => d / TRADING_DAYS);
const STEPS = 40;
const FUTURES = 1500;

/** The random numbers every surface shares, so moving a control bends it instead of shaking it. */
let draws: { readonly main: Float32Array; readonly near: Float32Array } | null = null;
function shocks() {
  if (!draws) {
    const u = seeded(2024);
    const half = (FUTURES / 2) * STEPS;
    const fill = () => {
      const z = new Float32Array(FUTURES * STEPS);
      for (let i = 0; i < half; i++) {
        const x = gaussian(u);
        z[i] = x;
        z[i + half] = -x; // each future comes with its mirror image
      }
      return z;
    };
    draws = { main: fill(), near: fill() };
  }
  return draws;
}

/**
 * Prices options in the rough Bergomi model and reads off implied volatility: grid[expiry][strike].
 * Volatility is the exponential of a rough path (Volterra form, the newest step sampled exactly).
 * The path is scale-free, so one set on [0, 1] serves every expiry. Given a volatility path the
 * option has a Black–Scholes price, which removes most of the simulation noise.
 */
export function surface(set: SurfaceSettings): readonly (readonly number[])[] {
  const { level, lean, wild, h } = set;
  const { main, near } = shocks();
  const dt = 1 / STEPS;
  const p = h + 0.5;
  const c = Math.sqrt(2 * h);
  const weight = Float64Array.from({ length: STEPS }, (_, k) =>
    k === 0 ? 0 : (c * (((k + 1) * dt) ** p - (k * dt) ** p)) / (p * dt),
  );
  // Newest step: right variance and right link with the share's own shock.
  const own = (c * dt ** p) / p / Math.sqrt(dt);
  const rest = Math.sqrt(Math.max(dt ** (2 * h) - own ** 2, 0));
  const root = Math.sqrt(dt);
  const x = new Float64Array(FUTURES * STEPS); // value of the rough path at the start of each step
  const spread = new Float64Array(STEPS); // its variance there
  for (let i = 1; i < STEPS; i++) {
    let v = own ** 2 + rest ** 2;
    for (let k = 1; k < i; k++) v += (weight[k] ?? 0) ** 2 * dt;
    spread[i] = v;
  }
  for (let f = 0; f < FUTURES; f++)
    for (let i = 1; i < STEPS; i++) {
      const at = f * STEPS;
      let sum = own * (main[at + i - 1] ?? 0) + rest * (near[at + i - 1] ?? 0);
      for (let k = 1; k < i; k++) sum += (weight[k] ?? 0) * root * (main[at + i - 1 - k] ?? 0);
      x[at + i] = sum;
    }
  return EXPIRIES.map((tau) => {
    const scale = wild * tau ** h;
    const sums = new Float64Array(STRIKES.length);
    // The same futures with volatility standing still, where the true price is known. Their error
    // is nearly the same, so taking it off leaves little noise, and none at all when wild is 0.
    const still = new Float64Array(STRIKES.length);
    const stillVol = Math.sqrt(1 - lean ** 2) * level;
    for (let f = 0; f < FUTURES; f++) {
      let total = 0;
      let mart = 0;
      let steady = 0;
      for (let i = 0; i < STEPS; i++) {
        const v =
          level ** 2 *
          Math.exp(scale * (x[f * STEPS + i] ?? 0) - 0.5 * scale ** 2 * (spread[i] ?? 0));
        total += v * dt * tau;
        const z = main[f * STEPS + i] ?? 0;
        mart += Math.sqrt(v * dt * tau) * z;
        steady += z;
      }
      const s = 100 * Math.exp(lean * mart - 0.5 * lean ** 2 * total);
      const vol = Math.sqrt(((1 - lean ** 2) * total) / tau);
      const s0 =
        100 *
        Math.exp(lean * level * Math.sqrt(dt * tau) * steady - 0.5 * lean ** 2 * level ** 2 * tau);
      for (let j = 0; j < STRIKES.length; j++) {
        const k = STRIKES[j] ?? 100;
        sums[j] = (sums[j] ?? 0) + bsCall(s, k, tau, vol).price;
        still[j] = (still[j] ?? 0) + bsCall(s0, k, tau, stillVol).price;
      }
    }
    return STRIKES.map((k, j) => {
      const drift = (still[j] ?? 0) / FUTURES - bsCall(100, k, tau, level).price;
      const iv = impliedVol((sums[j] ?? 0) / FUTURES - drift, 100, k, tau);
      return Number.isNaN(iv) ? level : iv;
    });
  });
}

/** Reads a grid between its points: strike in rupees, expiry in years. */
export function readSurface(grid: readonly (readonly number[])[], k: number, tau: number): number {
  const find = (xs: readonly number[], v: number) => {
    const at = clamp(v, xs[0] ?? 0, xs.at(-1) ?? 0);
    let i = 0;
    while (i < xs.length - 2 && (xs[i + 1] ?? 0) < at) i++;
    const lo = xs[i] ?? 0;
    return { i, w: (at - lo) / ((xs[i + 1] ?? lo) - lo) };
  };
  const a = find(EXPIRIES, tau);
  const b = find(STRIKES, k);
  const g = (i: number, j: number) => grid[i]?.[j] ?? 0;
  return (
    (1 - a.w) * ((1 - b.w) * g(a.i, b.i) + b.w * g(a.i, b.i + 1)) +
    a.w * ((1 - b.w) * g(a.i + 1, b.i) + b.w * g(a.i + 1, b.i + 1))
  );
}

/** How much implied volatility falls per 1% rise in strike, at the money, in volatility points. */
export function skewAt(grid: readonly (readonly number[])[], tau: number): number {
  const lo = readSurface(grid, 95, tau);
  const hi = readSurface(grid, 105, tau);
  return (lo - hi) / Math.log(105 / 95);
}

/* ---------- signatures ---------- */

export interface Signature {
  /** End minus start, for each coordinate. */
  readonly rise: number;
  /** The area gathered under the path as time runs: the integral of X dt. */
  readonly under: number;
  /** The integral of t dX. */
  readonly over: number;
}

/** First and second terms of the signature of (t, x), for a path sampled evenly on [0, 1]. */
export function signature(x: readonly number[]): Signature {
  const dt = 1 / (x.length - 1);
  const start = x[0] ?? 0;
  let under = 0;
  let over = 0;
  for (let i = 1; i < x.length; i++) {
    const a = (x[i - 1] ?? 0) - start;
    const b = (x[i] ?? 0) - start;
    under += ((a + b) / 2) * dt;
    over += (i - 0.5) * dt * (b - a);
  }
  return { rise: (x.at(-1) ?? 0) - start, under, over };
}
