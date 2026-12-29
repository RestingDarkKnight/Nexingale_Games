/** Where things sit in the volatility scene, and the made-up markets the scene and words share. */
import { bsCall, clamp, gaussian, mix, seeded } from '@/journeys/maths';

import {
  EXPIRIES,
  STRIKES,
  dailyMove,
  fbm,
  readSurface,
  realisedVol,
  surface,
  switching,
  type SurfaceSettings,
} from './maths';

export interface VolParams {
  /** Two shares with the same start and end. */
  readonly twins: number;
  readonly reach: number;
  /** A year of daily moves for five shares. */
  readonly days: number;
  /** 0 = every day alike, 1 = calm and stormy spells. */
  readonly cluster: number;
  /** Colours the days by mood. */
  readonly mood: number;
  /** The running estimate, and how much of yesterday it keeps. */
  readonly est: number;
  readonly keep: number;
  /** Option price against volatility, with a guess at `guess`. */
  readonly invert: number;
  readonly guess: number;
  /** Implied volatility by strike and expiry. */
  readonly surf: number;
  readonly bend: number;
  readonly rough: number;
  readonly slice: number;
  readonly tau: number;
  /** The same shocks at every roughness. */
  readonly terrain: number;
  readonly h: number;
  /** 0 = the whole history, 1 = a thirtieth of it. */
  readonly zoom: number;
  /** Two paths and the area under them. */
  readonly sig: number;
}

export const VOL_REST: VolParams = {
  twins: 0,
  reach: 1,
  days: 0,
  cluster: 1,
  mood: 0,
  est: 0,
  keep: 0.94,
  invert: 0,
  guess: 0.2,
  surf: 0,
  bend: 1,
  rough: 1,
  slice: 0,
  tau: 0.25,
  terrain: 0,
  h: 0.14,
  zoom: 0,
  sig: 0,
};

type Point = readonly [number, number, number];
export const timeX = (t: number) => (t - 0.5) * 6;

/* ---------- twins ---------- */

export const TWIN_VOLS = [0.1, 0.4] as const;
const TWIN_END = 108;
/** A price path pinned to end at TWIN_END; the ride in between has the given volatility. */
function pinned(vol: number, seed: number): readonly number[] {
  const u = seeded(seed);
  const w = [0];
  for (let i = 1; i <= 252; i++) w.push((w[i - 1] ?? 0) + gaussian(u) * dailyMove(vol));
  const last = w[252] ?? 0;
  const drift = Math.log(TWIN_END / 100);
  return w.map((x, i) => 100 * Math.exp(x - (last - drift) * (i / 252)));
}
export const TWINS = TWIN_VOLS.map((v) => pinned(v, 12));
export const returnsOf = (prices: readonly number[]) =>
  prices.slice(1).map((p, i) => Math.log(p / (prices[i] ?? p)));
export const TWIN_REALISED = TWINS.map((p) => realisedVol(returnsOf(p)));
export const onTwin = (which: number, day: number): Point => [
  timeX(day / 252),
  ((TWINS[which]?.[day] ?? 100) - 70) * 0.032,
  which === 0 ? -1.1 : 0.9,
];

/* ---------- a year of days ---------- */

export const YEAR = 252;
export const SHARES = 5;
const market = switching(YEAR, 31);
export const MOOD = market.mood;
const steady = realisedVol(market.returns);
/** Daily returns for the front share, before (alike) and after (in spells) the moods are let in. */
const shocks = Array.from({ length: SHARES }, (_, k) => {
  if (k === 0)
    return Float64Array.from(market.returns, (r, d) => r / dailyMove(market.vol[d] ?? 1));
  const u = seeded(500 + k);
  return Float64Array.from({ length: YEAR }, () => gaussian(u));
});
export const dayReturn = (share: number, day: number, cluster: number) =>
  (shocks[share]?.[day] ?? 0) * dailyMove(mix(steady, market.vol[day] ?? steady, cluster));
export const frontReturns = (cluster: number) =>
  Float64Array.from({ length: YEAR }, (_, d) => dayReturn(0, d, cluster));
export const TRUE_VOL = market.vol;
export const STEADY_VOL = steady;
export const moveY = (r: number) => Math.min(Math.abs(r) * 26, 2.2);
export const onDay = (day: number, move: number, share: number): Point => [
  timeX(day / YEAR),
  moveY(move),
  1.6 - share * 0.75,
];

/* ---------- price to volatility ---------- */

export const QUOTE = { strike: 100, tau: 0.25, price: bsCall(100, 100, 0.25, 0.28).price };
export const GUESS = { lo: 0.05, hi: 0.6 };
export const quotePrice = (vol: number, strike = QUOTE.strike) =>
  bsCall(100, strike, QUOTE.tau, vol).price;
export const onQuote = (vol: number, price: number, strike: number): Point => [
  ((vol - GUESS.lo) / (GUESS.hi - GUESS.lo) - 0.5) * 6,
  price * 0.11,
  (100 - strike) * 0.13,
];

/* ---------- the surface ---------- */

export const FLAT_LEVEL = 0.2;
export const CALM_WORLD: SurfaceSettings = { level: 0.2, lean: -0.7, wild: 1.5, h: 0.45 };
export const ROUGH_WORLD: SurfaceSettings = { level: 0.2, lean: -0.7, wild: 1.5, h: 0.1 };
type Grid = readonly (readonly number[])[];
let grids: { readonly calm: Grid; readonly rough: Grid } | null = null;
/** The two story surfaces, simulated once when first needed. */
export function worlds() {
  grids ??= { calm: surface(CALM_WORLD), rough: surface(ROUGH_WORLD) };
  return grids;
}
export function storyVol(p: Pick<VolParams, 'bend' | 'rough'>, k: number, tau: number): number {
  if (p.bend < 0.001) return FLAT_LEVEL;
  const g = worlds();
  const curved = mix(readSurface(g.calm, k, tau), readSurface(g.rough, k, tau), p.rough);
  return mix(FLAT_LEVEL, curved, p.bend);
}
export const K_LO = STRIKES[0] ?? 84;
export const K_HI = STRIKES.at(-1) ?? 116;
export const T_LO = EXPIRIES[0] ?? 0.04;
export const T_HI = EXPIRIES.at(-1) ?? 1;
/** Short expiries get more room: the drama is there. */
export const onSurface = (k: number, vol: number, tau: number): Point => [
  (k - 100) * 0.175,
  clamp(vol - 0.08, 0, 0.45) * 6.2,
  2.6 - Math.sqrt(tau) * 4.2,
];

/* ---------- roughness ---------- */

export const ROWS = Array.from({ length: 17 }, (_, i) => 0.06 + i * 0.053);
const LONG = 4096;
const history = new Map<number, Float64Array>();
export function roughPath(h: number): Float64Array {
  let path = history.get(h);
  if (!path) {
    path = fbm(LONG, h, 8);
    history.set(h, path);
  }
  return path;
}
/** The visible stretch: from the whole path down to a thirtieth. */
export const windowOf = (zoom: number) => 30 ** -zoom;
/** Height of a rough path at x in 0..1 of the visible stretch, rescaled the way roughness scales. */
export function roughHeight(h: number, zoom: number, x: number): number {
  const w = windowOf(zoom);
  const path = roughPath(h);
  const at = (0.62 - w * 0.62 + x * w) * LONG;
  const i = Math.floor(at);
  const read = (j: number) => path[clamp(j, 0, LONG)] ?? 0;
  const value = mix(read(i), read(i + 1), at - i);
  const mid = read(Math.round((0.62 - w * 0.62 + 0.5 * w) * LONG));
  return (value - mid) / (w * LONG) ** h;
}
export const rowZ = (h: number) => 2 - ((h - 0.06) / 0.85) * 4.4;
export const onTerrain = (x: number, height: number, h: number): Point => [
  timeX(x),
  0.75 + clamp(height, -1.6, 1.6) * 0.55,
  rowZ(h),
];

/* ---------- signatures ---------- */

const N = 100;
/** Same start, same end: one jumps early, one late. */
export const EARLY = Array.from({ length: N + 1 }, (_, i) => 1 - Math.exp(-(i / N) * 6)).map(
  (x) => x / (1 - Math.exp(-6)),
);
export const LATE = EARLY.map((_, i) => 1 - (EARLY[N - i] ?? 0));
export const SIG_PATHS = [EARLY, LATE] as const;
export const onSig = (t: number, x: number, which: number): Point => [
  timeX(t),
  x * 1.7,
  which === 0 ? -1 : 1,
];
