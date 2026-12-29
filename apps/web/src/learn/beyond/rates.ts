/** Part 13, interest rates: short rates, forward rates, rate options and SABR. */
import { gaussian, normPdf, seeded } from '@/journeys/maths';

import { N, callAt } from '../black-scholes/maths';

/* ---------- 13.7 short rates ---------- */

export interface Short {
  readonly speed: number;
  readonly mean: number;
  readonly vol: number;
}
export const VASICEK: Short = { speed: 0.3, mean: 0.06, vol: 0.012 };
export const CIR: Short = { speed: 0.3, mean: 0.06, vol: 0.05 };

export const reach = (a: number, tau: number) => (a === 0 ? tau : (1 - Math.exp(-a * tau)) / a);

export function vasicekBond(r: number, tau: number, { speed: a, mean: b, vol: s }: Short): number {
  const B = reach(a, tau);
  return Math.exp((b - (s * s) / (2 * a * a)) * (B - tau) - (s * s * B * B) / (4 * a) - B * r);
}
export function cirBond(r: number, tau: number, { speed: a, mean: b, vol: s }: Short): number {
  const g = Math.sqrt(a * a + 2 * s * s);
  const e = Math.exp(g * tau) - 1;
  const down = (g + a) * e + 2 * g;
  const A = ((2 * g * Math.exp(((a + g) * tau) / 2)) / down) ** ((2 * a * b) / (s * s));
  return A * Math.exp((-2 * e * r) / down);
}
export const yieldOf = (price: number, tau: number) => -Math.log(price) / tau;

export function shortPath(
  m: Short,
  kind: 'vasicek' | 'cir',
  r0: number,
  years: number,
  seed: number,
) {
  const u = seeded(seed);
  const dt = 1 / 52;
  let r = r0;
  return Array.from({ length: years * 52 + 1 }, (_, i) => {
    if (i > 0) {
      const size = kind === 'cir' ? Math.sqrt(Math.max(r, 0)) : 1;
      r += m.speed * (m.mean - r) * dt + m.vol * size * Math.sqrt(dt) * gaussian(u);
    }
    return r;
  });
}

/** Spread of the log price at T of a bond that ends at S, in Vasicek and Hull–White. */
export const bondSpread = ({ speed: a, vol: s }: Omit<Short, 'mean'>, T: number, S: number) =>
  s * reach(a, S - T) * Math.sqrt(reach(2 * a, T));
/** Call on a zero-coupon bond, from today's two bond prices. */
export function bondCall(pT: number, pS: number, k: number, sd: number): number {
  const d1 = Math.log(pS / (k * pT)) / sd + sd / 2;
  return pS * N(d1) - k * pT * N(d1 - sd);
}

/* ---------- 13.8 forward rates ---------- */

/** Drift of the forward rate for date T, seen at t, that leaves no free money. */
export const hjmDrift = (vol: number, a: number, tau: number) =>
  vol * Math.exp(-a * tau) * vol * reach(a, tau);
/** Future less forward rate, in Ho–Lee. */
export const futureGap = (vol: number, t1: number, t2: number) => 0.5 * vol * vol * t1 * t2;

/* ---------- 13.9 rate options ---------- */

export const black = (f: number, k: number, vol: number, t: number) =>
  callAt({ s: f, k, r: 0, vol, t });
export const bachelier = (f: number, k: number, vol: number, t: number) => {
  const sd = vol * Math.sqrt(t);
  const d = (f - k) / sd;
  return (f - k) * N(d) + sd * normPdf(d);
};
/** Extra on the mean of a swap rate when it is paid once instead of over the life of the swap. */
export function cmsExtra(y: number, vol: number, t: number, years: number): number {
  const price = (x: number) => (y / x) * (1 - (1 + x) ** -years) + (1 + x) ** -years;
  const h = 1e-4;
  const first = (price(y + h) - price(y - h)) / (2 * h);
  const second = (price(y + h) - 2 * price(y) + price(y - h)) / (h * h);
  return (-0.5 * y * y * vol * vol * t * second) / first;
}

/* ---------- 13.10 SABR ---------- */

export interface Sabr {
  readonly alpha: number;
  readonly beta: number;
  readonly rho: number;
  readonly nu: number;
}
export const SABR: Sabr = { alpha: 0.05, beta: 0.5, rho: -0.3, nu: 0.5 };

/** Hagan's formula for the Black volatility. */
export function hagan(
  f: number,
  k: number,
  t: number,
  { alpha: a, beta: b, rho, nu }: Sabr,
): number {
  const mid = (f * k) ** ((1 - b) / 2);
  const x = Math.log(f / k);
  const c = (1 - b) ** 2;
  const time =
    1 +
    ((c * a * a) / (24 * mid * mid) +
      (rho * b * nu * a) / (4 * mid) +
      ((2 - 3 * rho * rho) * nu * nu) / 24) *
      t;
  const wide = 1 + (c * x * x) / 24 + (c * c * x ** 4) / 1920;
  const z = (nu / a) * mid * x;
  const chi = Math.log((Math.sqrt(1 - 2 * rho * z + z * z) + z - rho) / (1 - rho));
  const bend = Math.abs(z) < 1e-7 ? 1 : z / chi;
  return (a / (mid * wide)) * bend * time;
}
/** Density of the forward that a set of SABR volatilities implies, by a butterfly. */
export function sabrDensity(f: number, k: number, t: number, m: Sabr, h = 1e-4): number {
  const c = (x: number) => black(f, x, hagan(f, x, t, m), t);
  return (c(k - h) - 2 * c(k) + c(k + h)) / (h * h);
}
