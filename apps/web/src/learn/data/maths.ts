/** The numbers behind part 5: estimates, tests, fitted lines and series in time. */
import { N, normalDraws, normalQuantile, phi } from '../limits/maths';
import { add, binomial, poisson } from '../random-variables/maths';

export { N, add, binomial, normalDraws, normalQuantile, phi, poisson };

export const mean = (x: readonly number[]) => x.reduce((a, b) => a + b, 0) / x.length;
export const squares = (x: readonly number[], m = mean(x)) =>
  x.reduce((s, v) => s + (v - m) ** 2, 0);

/** Chance that a test at level `size`, one side, finds an effect that is `z` standard errors big. */
export const power = (z: number, size = 0.05) => N(z + normalQuantile(size));

/** Average of the largest of n independent standard normals. */
export function bestOf(n: number): number {
  const h = 0.005;
  let s = 0;
  for (let x = -9 + h / 2; x < 9; x += h) s += ((x > 0 ? 1 : 0) - N(x) ** n) * h;
  return s;
}

/** Fits of y on one x: intercept, slope, share explained, and the error of the slope. */
export function line(x: readonly number[], y: readonly number[]) {
  const [mx, my] = [mean(x), mean(y)];
  const sxx = squares(x);
  const slope = x.reduce((s, v, i) => s + (v - mx) * ((y[i] ?? 0) - my), 0) / sxx;
  const base = my - slope * mx;
  const left = x.reduce((s, v, i) => s + ((y[i] ?? 0) - base - slope * v) ** 2, 0);
  const se = Math.sqrt(left / (x.length - 2) / sxx);
  return { base, slope, left, r2: 1 - left / squares(y), se };
}

/** Normal log-likelihood of returns whose variance follows an exponential average. */
export function ewmaLikelihood(r: readonly number[], lambda: number): number {
  let v = mean(r.slice(0, 20).map((x) => x * x));
  let s = 0;
  r.forEach((x, i) => {
    if (i >= 20) s += -Math.log(v) - (x * x) / v;
    v = lambda * v + (1 - lambda) * x * x;
  });
  return s / 2;
}

/** Returns, in %, whose volatility wanders. */
export function wandering(n: number, seed: number): readonly number[] {
  const [z, e] = [normalDraws(n, seed), normalDraws(n, seed + 1)];
  let h = 0;
  return z.map((x, i) => {
    h = 0.985 * h + 0.13 * (e[i] ?? 0);
    return Math.exp(h / 2) * x;
  });
}

/** Beta density, for whole-number shapes from 1 up. */
export function betaPdf(x: number, a: number, b: number): number {
  if (x <= 0 || x >= 1) return (x <= 0 && a === 1) || (x >= 1 && b === 1) ? (a === 1 ? b : a) : 0;
  let log = Math.log(a + b - 1);
  for (let i = 1; i < b; i++) log += Math.log((a - 1 + i) / i);
  return Math.exp(log + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x));
}

/** Combine a normal prior with a normal measurement: mean and deviation of the belief after. */
export function update(m0: number, s0: number, x: number, s: number): readonly [number, number] {
  const w = s0 ** 2 / (s0 ** 2 + s ** 2);
  return [m0 + w * (x - m0), Math.sqrt(1 - w) * s0];
}

/** An AR(1) path, started from its long-run law, or from zero for a random walk. */
export function ar1(phi1: number, n: number, seed: number): readonly number[] {
  const z = normalDraws(n, seed);
  const start = Math.abs(phi1) < 1 ? 1 / Math.sqrt(1 - phi1 ** 2) : 0;
  const out: number[] = [];
  let x = 0;
  z.forEach((e, i) => {
    x = i === 0 ? start * e : phi1 * x + e;
    out.push(x);
  });
  return out;
}

export function autocorrelation(x: readonly number[], lag: number): number {
  const m = mean(x);
  let s = 0;
  for (let i = lag; i < x.length; i++) s += ((x[i] ?? 0) - m) * ((x[i - lag] ?? 0) - m);
  return s / squares(x, m);
}

/** Dickey-Fuller with a constant: the t-value of the slope of the change on the level. */
export function dickeyFuller(x: readonly number[]): number {
  const fit = line(
    x.slice(0, -1),
    x.slice(1).map((v, i) => v - (x[i] ?? 0)),
  );
  return fit.slope / fit.se;
}

export const halfLife = (phi1: number) => Math.log(0.5) / Math.log(phi1);

/** Standard error of an AR(1) forecast h steps out, for shocks of size one. */
export const forecastError = (phi1: number, h: number) =>
  phi1 === 1 ? Math.sqrt(h) : Math.sqrt((1 - phi1 ** (2 * h)) / (1 - phi1 ** 2));
