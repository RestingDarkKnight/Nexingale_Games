/** The numbers behind part 12: volatility in depth. */
import { gaussian, normPdf, seeded } from '@/journeys/maths';

import { N, callAt, solve } from '../black-scholes/maths';

export { N, callAt, normPdf, solve };
export { fbm, scaling, signature, roughWeights } from '../volatility/maths';

export const YEAR = 252;
export const yearly = (dailyVar: number) => Math.sqrt(dailyVar * YEAR);

/* ---------- 12.1 measuring ---------- */

export interface Garch {
  readonly omega: number;
  readonly alpha: number;
  readonly beta: number;
}
export const PLAIN: Garch = { omega: 2e-6, alpha: 0.08, beta: 0.9 };

export const longRun = ({ omega, alpha, beta }: Garch) => omega / (1 - alpha - beta);
export const kurtosis = ({ alpha, beta }: Garch) => {
  const p = (alpha + beta) ** 2;
  return (3 * (1 - p)) / (1 - p - 2 * alpha * alpha);
};
/** Mean variance of the day `ahead` days after tomorrow, when tomorrow's is v. */
export const forecast = (g: Garch, v: number, ahead: number) =>
  longRun(g) + (g.alpha + g.beta) ** ahead * (v - longRun(g));
/** Mean variance per day over the next n days. */
export const averageAhead = (g: Garch, v: number, n: number) => {
  const p = g.alpha + g.beta;
  return longRun(g) + ((1 - p ** n) / (n * (1 - p))) * (v - longRun(g));
};
/** Correlation of the squares of returns that are k days apart. */
export const squareLink = ({ alpha: a, beta: b }: Garch, k: number) =>
  ((a * (1 - a * b - b * b)) / (1 - 2 * a * b - b * b)) * (a + b) ** (k - 1);

export function garchPath(g: Garch, days: number, seed: number) {
  const u = seeded(seed);
  let v = longRun(g);
  const r: number[] = [];
  const vs: number[] = [];
  for (let i = 0; i < days; i++) {
    vs.push(v);
    const x = Math.sqrt(v) * gaussian(u);
    r.push(x);
    v = g.omega + g.alpha * x * x + g.beta * v;
  }
  return { r, v: vs };
}

/** Variance estimated each morning, from the days before: a plain window, and a fading memory. */
export const windowed = (r: readonly number[], n: number) =>
  r.map((_, i) => {
    const part = r.slice(Math.max(0, i - n), i);
    return part.length ? part.reduce((a, x) => a + x * x, 0) / part.length : NaN;
  });
export function fading(r: readonly number[], keep: number, start: number) {
  let v = start;
  return r.map((x) => {
    const now = v;
    v = keep * v + (1 - keep) * x * x;
    return now;
  });
}

/* ---------- 12.2 implied volatility ---------- */

export interface Quote {
  readonly s: number;
  readonly k: number;
  readonly r: number;
  readonly t: number;
}

/** Where vega peaks: a starting point from which Newton's method cannot run away. */
export const safeStart = ({ s, k, r, t }: Quote) =>
  Math.sqrt((2 * Math.abs(Math.log(s / k) + r * t)) / t);

/** Newton's steps for the volatility that gives this price. */
export function newton(price: number, q: Quote, start: number, steps = 8): readonly number[] {
  const out = [start];
  for (let i = 0; i < steps; i++) {
    const vol = out[i] ?? start;
    const { call, vega } = solve({ ...q, vol });
    const next = vol - (call - price) / vega;
    out.push(next);
    if (!Number.isFinite(next) || next <= 0 || Math.abs(next - vol) < 1e-12) break;
  }
  return out;
}

/* ---------- 12.3 smiles ---------- */

/** Total variance w = σ²T against k = ln(K/F), with five numbers (the SVI shape). */
export interface Smile {
  readonly a: number;
  readonly b: number;
  readonly tilt: number;
  readonly shift: number;
  readonly round: number;
}
export const SMILE: Smile = { a: 0.0042, b: 0.045, tilt: -0.6, shift: 0.02, round: 0.12 };

export const variance = ({ a, b, tilt, shift, round }: Smile, k: number) =>
  a + b * (tilt * (k - shift) + Math.sqrt((k - shift) ** 2 + round ** 2));
const slopes = ({ b, tilt, shift, round }: Smile, k: number) => {
  const root = Math.sqrt((k - shift) ** 2 + round ** 2);
  return [b * (tilt + (k - shift) / root), (b * round ** 2) / root ** 3] as const;
};
export const volOf = (m: Smile, k: number, t: number) => Math.sqrt(variance(m, k) / t);

/** Positive where the smile leaves no free money: the density is this times a positive number. */
export function health(m: Smile, k: number): number {
  const w = variance(m, k);
  const [d, dd] = slopes(m, k);
  return (1 - (k * d) / (2 * w)) ** 2 - ((d * d) / 4) * (1 / w + 1 / 4) + dd / 2;
}
/** Density of x = ln(S_T/F) that the smile implies. */
export function density(m: Smile, k: number): number {
  const w = variance(m, k);
  const d2 = -k / Math.sqrt(w) - Math.sqrt(w) / 2;
  return (health(m, k) * normPdf(d2)) / Math.sqrt(w);
}
/** A digital paying 1 above the strike: with the smile, and with its volatility alone. Rates zero. */
export function digital(m: Smile, k: number) {
  const w = variance(m, k);
  const d2 = -k / Math.sqrt(w) - Math.sqrt(w) / 2;
  const plain = N(d2);
  const [d] = slopes(m, k);
  return { plain, smile: plain - (normPdf(d2) * d) / (2 * Math.sqrt(w)) };
}

/* ---------- 12.4 local volatility ---------- */

/** Local volatility that depends on the price alone: a line, kept inside sensible limits. */
export const localLine = (atm: number, tilt: number) => (s: number) =>
  Math.min(0.8, Math.max(0.04, atm + tilt * (s / 100 - 1)));

/** Implied volatilities from Dupire's equation run forward in expiry. Share at 100, rates zero. */
export function impliedFrom(local: (s: number) => number, t: number, strikes: readonly number[]) {
  const [h, top] = [1, 260];
  const n = top / h;
  let c = Array.from({ length: n + 1 }, (_, i) => Math.max(100 - i * h, 0));
  const half = c.map((_, i) => 0.5 * (local(i * h) * i) ** 2);
  const steps = Math.ceil(t * 2 * Math.max(...half) * 1.05);
  const dt = t / steps;
  for (let s = 0; s < steps; s++) {
    c = c.map((v, i) =>
      i === 0 || i === n
        ? v
        : v + dt * (half[i] ?? 0) * ((c[i - 1] ?? 0) - 2 * v + (c[i + 1] ?? 0)),
    );
  }
  return strikes.map((k) => impliedOf(c[Math.round(k / h)] ?? 0, { s: 100, k, r: 0, t }));
}

/** Implied volatility by halving: slow and safe. */
export function impliedOf(price: number, q: Quote): number {
  let [lo, hi] = [1e-4, 5];
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (callAt({ ...q, vol: mid }) < price) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/* ---------- 12.5 trading volatility ---------- */

/** Price of the out-of-the-money option on a forward at 100. */
export const wing = (m: Smile, strike: number) => {
  const w = variance(m, Math.log(strike / 100));
  const { call } = solve({ s: 100, k: strike, r: 0, vol: Math.sqrt(w), t: 1 });
  return strike >= 100 ? call : call - 100 + strike;
};
/** Variance strike per year from a strip of options with gaps `gap` between `lo` and `hi`. */
export function stripVariance(m: Smile, t: number, lo: number, hi: number, gap: number): number {
  let sum = 0;
  for (let k = lo; k <= hi + 1e-9; k += gap) sum += (wing(m, k) / k ** 2) * gap;
  return (2 * sum) / t;
}
/** Variance per year between two dates, from the volatilities up to each. */
export const between = (v1: number, t1: number, v2: number, t2: number) =>
  Math.sqrt((v2 * v2 * t2 - v1 * v1 * t1) / (t2 - t1));

/* ---------- 12.6 regimes ---------- */

export interface Moods {
  /** Daily moves in %, calm and stormy. */
  readonly calm: number;
  readonly storm: number;
  readonly stayCalm: number;
  readonly stayStorm: number;
}
export const MOODS: Moods = { calm: 1, storm: 3, stayCalm: 0.98, stayStorm: 0.9 };

export const share = ({ stayCalm: p, stayStorm: q }: Moods) => (1 - p) / (2 - p - q);
export const mixture = (m: Moods) => {
  const s = share(m);
  const [v, vv] = [2, 4].map((e) => (1 - s) * m.calm ** e + s * m.storm ** e) as [number, number];
  return { sd: Math.sqrt(v), kurtosis: (3 * vv) / v ** 2 };
};
/** One day of the filter: the chance of a storm, before and after seeing today's return in %. */
export function listen(m: Moods, before: number, r: number) {
  const prior = before * m.stayStorm + (1 - before) * (1 - m.stayCalm);
  const up = (prior * normPdf(r / m.storm)) / m.storm;
  const down = ((1 - prior) * normPdf(r / m.calm)) / m.calm;
  return { prior, after: up / (up + down) };
}
export function moodPath(m: Moods, days: number, seed: number) {
  const u = seeded(seed);
  let storm = false;
  let belief = share(m);
  return Array.from({ length: days }, () => {
    if (u() > (storm ? m.stayStorm : m.stayCalm)) storm = !storm;
    const r = (storm ? m.storm : m.calm) * gaussian(u);
    belief = listen(m, belief, r).after;
    return { storm, r, belief };
  });
}

/* ---------- 12.7 roughness ---------- */

/** Correlation of two steps of a fractional Brownian motion that follow each other. */
export const nextStep = (h: number) => 2 ** (2 * h - 1) - 1;
