/** The numbers behind part 14, last part: default, pools, swaps on default, and counterparties. */
import {
  N,
  bothDefault,
  givenFactor,
  normalQuantile,
  overNormal,
  phi,
  poolAbove,
} from '../several-variables/maths';

export { N, bothDefault, givenFactor, normalQuantile, phi, poolAbove };

export interface Firm {
  readonly assets: number;
  readonly debt: number;
  readonly vol: number;
  readonly r: number;
  readonly t: number;
}

/** Merton 1974: shares are a call on the firm, debt is the rest. */
export function merton({ assets, debt, vol, r, t }: Firm) {
  const w = vol * Math.sqrt(t);
  const d1 = (Math.log(assets / debt) + r * t) / w + w / 2;
  const d2 = d1 - w;
  const equity = assets * N(d1) - debt * Math.exp(-r * t) * N(d2);
  const bond = assets - equity;
  return {
    equity,
    bond,
    distance: d2,
    chance: N(-d2),
    spread: -Math.log(bond / debt) / t - r,
    recovery: (assets * Math.exp(r * t) * N(-d1)) / N(-d2) / debt,
    equityVol: (N(d1) * vol * assets) / equity,
  };
}

/** Find the hidden value and volatility of a firm from its shares. */
export function hiddenFirm(equity: number, equityVol: number, debt: number, r: number, t: number) {
  let [assets, vol] = [equity + debt, (equityVol * equity) / (equity + debt)];
  for (let i = 0; i < 400; i++) {
    const m = merton({ assets, debt, vol, r, t });
    assets += equity - m.equity;
    vol *= (equityVol / m.equityVol) ** 0.5;
  }
  return { assets, vol, ...merton({ assets, debt, vol, r, t }) };
}

export const survival = (hazard: number, t: number) => Math.exp(-hazard * t);

/** Loss share of a very large pool that is beaten only with chance 1 − level. */
export const worstShare = (p: number, rho: number, level: number) =>
  N((normalQuantile(p) + Math.sqrt(rho) * normalQuantile(level)) / Math.sqrt(1 - rho));

/** Density of the loss share x of a very large pool. */
export function poolPdf(p: number, rho: number, x: number): number {
  const q = normalQuantile(x);
  const z = (Math.sqrt(1 - rho) * q - normalQuantile(p)) / Math.sqrt(rho);
  return (Math.sqrt((1 - rho) / rho) * phi(z)) / phi(q);
}

/** Yearly premium of a default swap, paid each quarter, with a steady hazard rate. */
export function cdsLegs(hazard: number, recovery: number, r: number, t: number) {
  let [premium, payout] = [0, 0];
  for (let q = 1; q <= Math.round(4 * t); q++) {
    const [a, b] = [survival(hazard, (q - 1) / 4), survival(hazard, q / 4)];
    const mid = Math.exp(-r * (q / 4 - 0.125));
    premium += 0.25 * Math.exp(-r * (q / 4)) * b + 0.125 * mid * (a - b);
    payout += (1 - recovery) * mid * (a - b);
  }
  return { premium, payout, spread: payout / premium };
}
export function hazardFrom(spread: number, recovery: number, r: number, t: number): number {
  let [lo, hi] = [0, 5];
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (cdsLegs(mid, recovery, r, t).spread < spread) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Expected share lost of the slice from a to d, when each default loses `lgd`. */
export const slice = (p: number, rho: number, lgd: number, a: number, d: number) =>
  overNormal((m) => Math.min(Math.max(lgd * givenFactor(p, rho, m) - a, 0), d - a)) / (d - a);

/** Yearly spread of a slice: the pool's default chance grows with a steady hazard. */
export function sliceSpread(
  hazard: number,
  rho: number,
  lgd: number,
  a: number,
  d: number,
  r: number,
  t: number,
): number {
  let [premium, payout, before] = [0, 0, 0];
  for (let i = 1; i <= t; i++) {
    const lost = slice(1 - survival(hazard, i), rho, lgd, a, d);
    payout += Math.exp(-r * (i - 0.5)) * (lost - before);
    premium += Math.exp(-r * i) * (1 - (lost + before) / 2);
    before = lost;
  }
  return payout / premium;
}

/** Mean of the positive part of a normal value. */
export const positive = (mean: number, sd: number) =>
  sd === 0 ? Math.max(mean, 0) : mean * N(mean / sd) + sd * phi(mean / sd);

/** Expected exposure of a swap with t of its T years gone. Rates move by `sd` a year. */
export const swapExposure = (t: number, T: number, sd: number, size: number) =>
  size * positive(0, sd * Math.sqrt(t) * (T - t));
/** With collateral only the moves of the last `lag` years are open. */
export const coveredExposure = (t: number, T: number, sd: number, size: number, lag: number) =>
  size * positive(0, sd * Math.sqrt(Math.min(t, lag)) * (T - t));

/** Sum of exposure × chance to default then × loss, discounted. */
export function cva(
  exposure: (t: number) => number,
  hazard: number,
  recovery: number,
  r: number,
  T: number,
  steps = 200,
): number {
  let s = 0;
  const h = T / steps;
  for (let i = 0; i < steps; i++) {
    const t = (i + 0.5) * h;
    const dies = survival(hazard, i * h) - survival(hazard, (i + 1) * h);
    s += (1 - recovery) * Math.exp(-r * t) * exposure(t) * dies;
  }
  return s;
}
