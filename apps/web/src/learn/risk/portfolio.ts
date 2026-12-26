/** The numbers behind part 14, first half: portfolios, factors, Sharpe ratios and bet sizes. */
import { gaussian, seeded } from '@/journeys/maths';

import { N, normalQuantile, phi } from '../several-variables/maths';

export { N, normalQuantile, phi };

export type Row = readonly number[];
export type Matrix = readonly Row[];

export const dot = (a: Row, b: Row) => a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);
export const times = (m: Matrix, v: Row) => m.map((row) => dot(row, v));

/** Solve m·x = b by elimination, always with the largest pivot. */
export function solveFor(m: Matrix, b: Row): number[] {
  const a = m.map((row, i) => [...row, b[i] ?? 0]);
  const n = a.length;
  const at = (i: number, j: number) => a[i]?.[j] ?? 0;
  for (let c = 0; c < n; c++) {
    let best = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(at(i, c)) > Math.abs(at(best, c))) best = i;
    [a[c], a[best]] = [a[best] ?? [], a[c] ?? []];
    for (let i = 0; i < n; i++) {
      if (i === c) continue;
      const f = at(i, c) / at(c, c);
      a[i] = (a[i] ?? []).map((x, j) => x - f * at(c, j));
    }
  }
  return a.map((_, i) => at(i, n) / at(i, i));
}

/** Covariances from volatilities and one correlation for every pair. */
export const covariance = (vols: Row, rho: number): Matrix =>
  vols.map((a, i) => vols.map((b, j) => a * b * (i === j ? 1 : rho)));

/** The least risky portfolio with mean return `goal`. Weights add up to 1 and may be negative. */
export function frontier(mu: Row, cov: Matrix) {
  const one = mu.map(() => 1);
  const u = solveFor(cov, one);
  const m = solveFor(cov, mu);
  const [a, b, c] = [dot(one, u), dot(one, m), dot(mu, m)];
  const det = a * c - b * b;
  const vol = (goal: number) => Math.sqrt((a * goal * goal - 2 * b * goal + c) / det);
  const weights = (goal: number) => {
    const p = (c - b * goal) / det;
    const q = (a * goal - b) / det;
    return u.map((x, i) => p * x + q * (m[i] ?? 0));
  };
  return { vol, weights, safest: { mean: b / a, vol: 1 / Math.sqrt(a) } };
}

/** The portfolio with the best mean per unit of risk above the rate r. */
export function tangency(mu: Row, cov: Matrix, r: number) {
  const raw = solveFor(
    cov,
    mu.map((m) => m - r),
  );
  const sum = raw.reduce((s, x) => s + x, 0);
  const weights = raw.map((x) => x / sum);
  const mean = dot(weights, mu);
  const vol = Math.sqrt(dot(weights, times(cov, weights)));
  return { weights, mean, vol, sharpe: (mean - r) / vol };
}

/** Eigenvalues and eigenvectors of a symmetric matrix by Jacobi turns, largest first. */
export function eigen(m: Matrix) {
  const n = m.length;
  const a = m.map((row) => [...row]);
  const v = m.map((_, i) => m.map((__, j) => (i === j ? 1 : 0)));
  const at = (x: number[][], i: number, j: number) => x[i]?.[j] ?? 0;
  const put = (x: number[][], i: number, j: number, y: number) => {
    const row = x[i];
    if (row) row[j] = y;
  };
  for (let sweep = 0; sweep < 40; sweep++)
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(at(a, p, q)) < 1e-14) continue;
        const angle = 0.5 * Math.atan2(2 * at(a, p, q), at(a, q, q) - at(a, p, p));
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        for (let k = 0; k < n; k++) {
          const [x, y] = [at(a, k, p), at(a, k, q)];
          put(a, k, p, c * x - s * y);
          put(a, k, q, s * x + c * y);
        }
        for (let k = 0; k < n; k++) {
          const [x, y] = [at(a, p, k), at(a, q, k)];
          put(a, p, k, c * x - s * y);
          put(a, q, k, s * x + c * y);
          const [f, g] = [at(v, k, p), at(v, k, q)];
          put(v, k, p, c * f - s * g);
          put(v, k, q, s * f + c * g);
        }
      }
  return a
    .map((_, j) => ({ value: at(a, j, j), vector: v.map((row) => row[j] ?? 0) }))
    .sort((x, y) => y.value - x.value);
}

/** Daily moves of rates, in basis points. Neighbours on the curve move together. */
export const TERMS = [0.25, 0.5, 1, 2, 3, 5, 7, 10, 20, 30];
export const curveCov = (link: number): Matrix =>
  TERMS.map((a) => TERMS.map((b) => 36 * Math.exp(-link * Math.abs(Math.log(a) - Math.log(b)))));

/** Chance to have lost money after t years, for a yearly Sharpe ratio. */
export const lossChance = (sharpe: number, years: number) => N(-sharpe * Math.sqrt(years));

/** The error of a measured yearly Sharpe ratio. */
export const sharpeError = (sharpe: number, years: number, perYear = 252) =>
  Math.sqrt((1 + sharpe ** 2 / (2 * perYear)) / years);

/** Mean of the largest of n standard normals. */
export function bestOf(n: number): number {
  let s = 0;
  const h = 0.005;
  for (let z = -8; z < 9; z += h) s += z * n * phi(z) * N(z) ** (n - 1) * h;
  return s;
}

/** The deepest fall of a running total from its earlier top. */
export function drawdown(path: Row): number {
  let [top, worst] = [-Infinity, 0];
  for (const x of path) {
    top = Math.max(top, x);
    worst = Math.max(worst, top - x);
  }
  return worst;
}

/** Running total of daily profits with a yearly Sharpe ratio, in units of yearly volatility. */
export function record(sharpe: number, days: number, seed: number): number[] {
  const u = seeded(seed);
  let x = 0;
  return [
    0,
    ...Array.from({ length: days }, () => {
      x += sharpe / 252 + gaussian(u) / Math.sqrt(252);
      return x;
    }),
  ];
}

/** Growth per bet for a share f of wealth at chance p and odds b to 1. */
export const betGrowth = (p: number, b: number, f: number) =>
  p * Math.log(1 + b * f) + (1 - p) * Math.log(1 - f);
export const kelly = (p: number, b: number) => (p * b - (1 - p)) / b;

/** Growth per year for a share f in a stock with excess mean m and volatility s. */
export const stockGrowth = (m: number, s: number, f: number) => m * f - 0.5 * (s * f) ** 2;

/** Chance ever to fall to the share x of today's wealth when betting c times Kelly. */
export const everFall = (x: number, c: number) => (c >= 2 ? 1 : x ** (2 / c - 1));

/** Wealth after each of n even-money bets with chance p, for a share f of wealth. */
export function bettor(p: number, f: number, n: number, seed: number): number[] {
  const u = seeded(seed);
  let w = 1;
  return [
    1,
    ...Array.from({ length: n }, () => {
      w *= u() < p ? 1 + f : 1 - f;
      return w;
    }),
  ];
}

/** Doubling after each loss: the chance to be ruined within n rounds with money for k losses. */
export function ruinByDoubling(p: number, k: number, n: number): number {
  let row: number[] = Array.from({ length: k }, (_, i) => (i === 0 ? 1 : 0));
  for (let i = 0; i < n; i++) {
    const alive = row.reduce((a, b) => a + b, 0);
    row = row.map((_, j) => (j === 0 ? alive * p : (row[j - 1] ?? 0) * (1 - p)));
  }
  return 1 - row.reduce((a, b) => a + b, 0);
}

/** Rounds of forced selling. `impact` is the fall if everything were sold at once. */
export function spiral(leverage: number, shock: number, impact: number, rounds: number) {
  let [price, units, own, fall] = [1, 1, 1 / leverage, shock];
  const out = [{ price, own: 1 }];
  for (let i = 0; i < rounds; i++) {
    const before = price;
    price = Math.max(price * (1 - fall), 0);
    own = Math.max(own - units * (before - price), 0);
    const keep = Math.min(units, price > 0 ? (own * leverage) / price : 0);
    fall = Math.min(impact * (units - keep), 1);
    units = keep;
    out.push({ price, own: own * leverage });
  }
  return out;
}
