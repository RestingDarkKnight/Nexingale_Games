/** Part 13, share options beyond Black–Scholes: jumps, Heston, the COS method, barriers, exotics. */
import { gaussian, seeded } from '@/journeys/maths';

import {
  EX,
  N,
  callAt,
  impliedVol,
  jumpPrice,
  solve,
  type Deal,
  type Jumps,
} from '../black-scholes/maths';

export { EX, N, callAt, impliedVol, jumpPrice, solve };
export type { Deal, Jumps };

export const CRASHES: Jumps = { rate: 0.5, size: -0.15, spread: 0.1 };

/* ---------- complex numbers, as pairs ---------- */

export type C = readonly [number, number];
export const plus = ([a, b]: C, [c, d]: C): C => [a + c, b + d];
export const minus = ([a, b]: C, [c, d]: C): C => [a - c, b - d];
export const times = ([a, b]: C, [c, d]: C): C => [a * c - b * d, a * d + b * c];
export const over = ([a, b]: C, [c, d]: C): C => {
  const m = c * c + d * d;
  return [(a * c + b * d) / m, (b * c - a * d) / m];
};
export const scale = ([a, b]: C, k: number): C => [a * k, b * k];
export const exp = ([a, b]: C): C => [Math.exp(a) * Math.cos(b), Math.exp(a) * Math.sin(b)];
export const log = ([a, b]: C): C => [Math.log(Math.hypot(a, b)), Math.atan2(b, a)];
export const root = ([a, b]: C): C => {
  const m = Math.hypot(a, b);
  const re = Math.sqrt((m + a) / 2);
  return [re, Math.sign(b || 1) * Math.sqrt((m - a) / 2)];
};

/* ---------- characteristic functions of ln(S_T / S_0) ---------- */

export type Wave = (u: number) => C;

export const bellWave =
  (r: number, vol: number, t: number): Wave =>
  (u) =>
    exp([-0.5 * vol * vol * u * u * t, u * (r - (vol * vol) / 2) * t]);

export const jumpWave =
  (r: number, vol: number, t: number, { rate, size, spread }: Jumps): Wave =>
  (u) => {
    const m = Math.log(1 + size) - spread ** 2 / 2;
    const hop = exp([-0.5 * spread * spread * u * u, u * m]);
    const drift = r - (vol * vol) / 2 - rate * size;
    return exp([
      (-0.5 * vol * vol * u * u + rate * (hop[0] - 1)) * t,
      (u * drift + rate * hop[1]) * t,
    ]);
  };

export interface Heston {
  readonly v0: number;
  readonly mean: number;
  readonly speed: number;
  readonly wild: number;
  readonly corr: number;
}
export const HESTON: Heston = { v0: 0.04, mean: 0.04, speed: 2, wild: 0.5, corr: -0.7 };

export const hestonWave =
  (r: number, t: number, { v0, mean, speed, wild, corr }: Heston): Wave =>
  (u) => {
    if (u === 0) return [1, 0];
    const b: C = [speed, -corr * wild * u];
    const d = root(plus(times(b, b), scale([u * u, u], wild * wild)));
    const low = minus(b, d);
    const g = over(low, plus(b, d));
    const fade = exp(scale(d, -t));
    const one = minus([1, 0], times(g, fade));
    const first = times(over(minus([1, 0], fade), one), scale(low, v0 / wild ** 2));
    const second = scale(
      minus(scale(low, t), scale(log(over(one, minus([1, 0], g))), 2)),
      (speed * mean) / wild ** 2,
    );
    return exp(plus([0, u * r * t], plus(first, second)));
  };

/** The COS method of Fang and Oosterlee: a put from `terms` cosines on [-half, half], then parity. */
export function cosCall(
  wave: Wave,
  { s, k, r, t }: Omit<Deal, 'vol'>,
  half: number,
  terms: number,
): number {
  const [a, b] = [-half, half];
  const edge = Math.min(b, Math.max(a, Math.log(k / s)));
  const width = b - a;
  let sum = 0;
  for (let n = 0; n < terms; n++) {
    const w = (n * Math.PI) / width;
    const [c, d] = [Math.cos(w * (edge - a)), Math.sin(w * (edge - a))];
    // Integrals of cos and of e^y cos from a to the edge, where the put stops paying.
    const flat = n === 0 ? edge - a : d / w;
    const grown = (Math.exp(edge) * (c + w * d) - Math.exp(a)) / (1 + w * w);
    const pays = (2 / width) * (k * flat - s * grown);
    const [re] = times(wave(w), exp([0, -w * a]));
    sum += (n === 0 ? 0.5 : 1) * re * pays;
  }
  return Math.exp(-r * t) * sum + s - k * Math.exp(-r * t);
}

export const hestonCall = (d: Omit<Deal, 'vol'>, h: Heston, terms = 160) =>
  cosCall(hestonWave(d.r, d.t, h), d, 12 * Math.sqrt(Math.max(h.v0, h.mean) * d.t), terms);

/** One path of share and volatility, day by day. */
export function hestonPath(h: Heston, days: number, seed: number) {
  const u = seeded(seed);
  const dt = 1 / 252;
  let [s, v] = [100, h.v0];
  return Array.from({ length: days + 1 }, (_, i) => {
    if (i > 0) {
      const a = gaussian(u);
      const b = h.corr * a + Math.sqrt(1 - h.corr ** 2) * gaussian(u);
      const now = Math.max(v, 0);
      s *= Math.exp(-0.5 * now * dt + Math.sqrt(now * dt) * a);
      v += h.speed * (h.mean - now) * dt + h.wild * Math.sqrt(now * dt) * b;
    }
    return { s, vol: Math.sqrt(Math.max(v, 0)) };
  });
}

/* ---------- 13.4 path-dependent ---------- */

/** A call that dies when the share touches the barrier h from above (h at or below the strike). */
export function downOut(d: Deal, h: number): number {
  if (d.s <= h) return 0;
  const mirror = (d.s / h) ** (1 - (2 * d.r) / d.vol ** 2);
  return callAt(d) - mirror * callAt({ ...d, s: (h * h) / d.s });
}
/** The barrier that a check only every dt years really amounts to. */
export const softer = (h: number, vol: number, dt: number) =>
  h * Math.exp(-0.5826 * vol * Math.sqrt(dt));

/** Buy at the lowest price of the life, seen at the end. */
export function lookbackCall({ s, r, vol, t }: Omit<Deal, 'k'>): number {
  const sd = vol * Math.sqrt(t);
  const a = ((r + (vol * vol) / 2) * t) / sd;
  const c = ((-r + (vol * vol) / 2) * t) / sd;
  const q = (vol * vol) / (2 * r);
  return s * N(a) - s * q * N(-a) - s * Math.exp(-r * t) * (N(a - sd) - q * N(-c));
}

/* ---------- 13.5 exotics ---------- */

/** Choose at t1 between call and put, same strike and end. */
export const chooser = (d: Deal, t1: number) => {
  const k = d.k * Math.exp(-d.r * (d.t - t1));
  return callAt(d) + solve({ ...d, k, t: t1 }).put;
};
/** A call struck at the price of date t1, running until t. */
export const forwardStart = (d: Omit<Deal, 'k'>, t1: number) =>
  callAt({ ...d, k: d.s, t: d.t - t1 });

/** Call on a sum of two shares, matching the first two moments. Rates zero. */
export function basket(k: number, vol: number, corr: number, t: number): number {
  const second =
    (2 * 50 * 50 * (Math.exp(vol * vol * t) + Math.exp(corr * vol * vol * t))) / 100 ** 2;
  return callAt({ s: 100, k, r: 0, vol: Math.sqrt(Math.log(second) / t), t });
}

/* ---------- 13.6 numéraires ---------- */

export const spreadVol = (v1: number, v2: number, corr: number) =>
  Math.sqrt(v1 * v1 + v2 * v2 - 2 * corr * v1 * v2);
/** The right to swap asset two for asset one. */
export const exchange = (s1: number, s2: number, v1: number, v2: number, corr: number, t: number) =>
  callAt({ s: s1, k: s2, r: 0, vol: spreadVol(v1, v2, corr), t });
/** Kirk's approximation for a call on the spread of two futures. */
export const kirk = (
  f1: number,
  f2: number,
  k: number,
  v1: number,
  v2: number,
  corr: number,
  t: number,
) => callAt({ s: f1, k: f2 + k, r: 0, vol: spreadVol(v1, (v2 * f2) / (f2 + k), corr), t });
