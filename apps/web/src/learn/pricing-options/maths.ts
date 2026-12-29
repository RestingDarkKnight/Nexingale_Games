/** The numbers behind part 10. */
import { EX, N, callAt, type Deal } from '../black-scholes/maths';
import { normalDraws } from '../limits/maths';

export { EX, N, callAt, normalDraws };

export type Pay = (s: number) => number;
export const call =
  (k: number): Pay =>
  (s) =>
    Math.max(s - k, 0);
export const put =
  (k: number): Pay =>
  (s) =>
    Math.max(k - s, 0);

export interface Tree {
  readonly s: number;
  readonly u: number;
  readonly d: number;
  /** Growth of cash over one step. */
  readonly R: number;
  readonly n: number;
}

export const fairOdds = ({ u, d, R }: Tree) => (R - d) / (u - d);

/** Values on every node, first step first; node i of step m has gone up i times. */
export function rollBack(tree: Tree, pay: Pay, american = false): readonly (readonly number[])[] {
  const { s, u, d, R, n } = tree;
  const q = fairOdds(tree);
  const price = (m: number, i: number) => s * u ** i * d ** (m - i);
  let row = Array.from({ length: n + 1 }, (_, i) => pay(price(n, i)));
  const rows = [row];
  for (let m = n - 1; m >= 0; m--) {
    const next = row;
    row = Array.from({ length: m + 1 }, (_, i) => {
      const wait = (q * (next[i + 1] ?? 0) + (1 - q) * (next[i] ?? 0)) / R;
      return american ? Math.max(wait, pay(price(m, i))) : wait;
    });
    rows.unshift(row);
  }
  return rows;
}

/** The tree of Cox, Ross and Rubinstein for a share with volatility vol. */
export function crr({ s, r, vol, t }: Omit<Deal, 'k'>, n: number): Tree {
  const h = t / n;
  const u = Math.exp(vol * Math.sqrt(h));
  return { s, u, d: 1 / u, R: Math.exp(r * h), n };
}

export const treePrice = (d: Omit<Deal, 'k'>, n: number, pay: Pay, american = false) =>
  rollBack(crr(d, n), pay, american)[0]?.[0] ?? 0;

/** An American put that never expires: border and value. */
export function perpetual(s: number, k: number, r: number, vol: number) {
  const g = (2 * r) / vol ** 2;
  const border = (k * g) / (1 + g);
  return { border, value: s <= border ? k - s : (k - border) * (s / border) ** -g };
}

/** Share price below which an American put should be used, at each step of a tree. */
export function putBorder(d: Deal, n: number): readonly (readonly [number, number])[] {
  // Starting low puts more nodes near the border.
  const s = 0.9 * d.k;
  const tree = crr({ ...d, s }, n);
  const rows = rollBack(tree, put(d.k), true);
  const out: (readonly [number, number])[] = [];
  for (const [m, row] of rows.entries()) {
    let best = NaN;
    for (const [i, v] of row.entries()) {
      const p = s * tree.u ** i * tree.d ** (m - i);
      if (p < d.k && Math.abs(v - (d.k - p)) < 1e-9) best = p;
    }
    if (!Number.isNaN(best)) out.push([(d.t * m) / n, best]);
  }
  return out;
}

export type Scheme = 'explicit' | 'implicit' | 'crank';

/** Solves a tridiagonal system with constant neighbours by one sweep down and one up. */
export function sweep(
  low: readonly number[],
  mid: readonly number[],
  up: readonly number[],
  rhs: readonly number[],
): number[] {
  const n = rhs.length;
  const c: number[] = [];
  const g: number[] = [];
  for (let i = 0; i < n; i++) {
    const m = (mid[i] ?? 1) - (low[i] ?? 0) * (c[i - 1] ?? 0);
    c.push((up[i] ?? 0) / m);
    g.push(((rhs[i] ?? 0) - (low[i] ?? 0) * (g[i - 1] ?? 0)) / m);
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) x[i] = (g[i] ?? 0) - (c[i] ?? 0) * (x[i + 1] ?? 0);
  return x;
}

/** The Black-Scholes equation on a grid of share prices from 0 to top. */
export function grid(
  { k, r, vol, t }: Omit<Deal, 's'>,
  pay: Pay,
  { top = 3 * k, cells = 60, steps = 100, scheme = 'crank', american = false } = {},
): readonly (readonly [number, number])[] {
  const ds = top / cells;
  const dt = t / steps;
  const w = scheme === 'explicit' ? 0 : scheme === 'implicit' ? 1 : 0.5;
  const at = Array.from({ length: cells + 1 }, (_, i) => i * ds);
  let v = at.map(pay);
  const a = at.map((_, i) => 0.5 * dt * (vol ** 2 * i * i - r * i));
  const b = at.map((_, i) => -dt * (vol ** 2 * i * i + r));
  const c = at.map((_, i) => 0.5 * dt * (vol ** 2 * i * i + r * i));
  const inside = (i: number) => i > 0 && i < cells;
  for (let m = 1; m <= steps; m++) {
    const old = v;
    // Far out the option is a forward, or nothing: its value there is known.
    const far = pay(top) > 0 ? pay(0) + top - k * Math.exp(-r * m * dt) : 0;
    const near = pay(0) * (american ? 1 : Math.exp(-r * m * dt));
    const rhs = old.map((x, i) =>
      inside(i)
        ? x +
          (1 - w) *
            ((a[i] ?? 0) * (old[i - 1] ?? 0) + (b[i] ?? 0) * x + (c[i] ?? 0) * (old[i + 1] ?? 0))
        : i === 0
          ? near
          : far,
    );
    v =
      w === 0
        ? rhs
        : sweep(
            a.map((x, i) => (inside(i) ? -w * x : 0)),
            b.map((x, i) => (inside(i) ? 1 - w * x : 1)),
            c.map((x, i) => (inside(i) ? -w * x : 0)),
            rhs,
          );
    if (american) v = v.map((x, i) => Math.max(x, pay(at[i] ?? 0)));
  }
  return at.map((s, i) => [s, v[i] ?? 0] as const);
}

/** Price of a call on the geometric average of n even fixings. */
export function geometricAsian({ s, k, r, vol, t }: Deal, n: number): number {
  const m = Math.log(s) + ((r - vol ** 2 / 2) * t * (n + 1)) / (2 * n);
  const v = (vol ** 2 * t * (n + 1) * (2 * n + 1)) / (6 * n * n);
  const d = (m - Math.log(k) + v) / Math.sqrt(v);
  return Math.exp(-r * t) * (Math.exp(m + v / 2) * N(d) - k * N(d - Math.sqrt(v)));
}

/** Discounted payoffs of calls on the plain and the geometric average, path by path. */
export function asianDraws(d: Deal, n: number, runs: number, seed: number) {
  const z = normalDraws(n * runs, seed);
  const h = d.t / n;
  const drift = (d.r - d.vol ** 2 / 2) * h;
  const pull = Math.exp(-d.r * d.t);
  const out: { plain: number; geo: number }[] = [];
  for (let j = 0; j < runs; j++) {
    let [x, sum, logs] = [Math.log(d.s), 0, 0];
    for (let i = 0; i < n; i++) {
      x += drift + d.vol * Math.sqrt(h) * (z[j * n + i] ?? 0);
      sum += Math.exp(x);
      logs += x;
    }
    out.push({
      plain: pull * Math.max(sum / n - d.k, 0),
      geo: pull * Math.max(Math.exp(logs / n) - d.k, 0),
    });
  }
  return out;
}

/** The small example of topic 10.9: share prices at the two dates, strike 100, 0.95 a step. */
export const PATHS = [
  [95, 89],
  [92, 88],
  [104, 96],
  [84, 86],
  [97, 93],
  [88, 87],
  [108, 112],
  [94, 99],
] as const;

export function byHand() {
  const now = PATHS.map(([a]) => Math.max(100 - a, 0));
  const later = PATHS.map(([, b]) => 0.95 * Math.max(100 - b, 0));
  const inside = PATHS.flatMap(([a], i) => (a < 100 ? [[a, later[i] ?? 0] as const] : []));
  const mx = inside.reduce((s, p) => s + p[0], 0) / inside.length;
  const my = inside.reduce((s, p) => s + p[1], 0) / inside.length;
  const slope =
    inside.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) /
    inside.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  const wait = (x: number) => my + slope * (x - mx);
  const cash = PATHS.map(([a], i) => {
    const use = now[i] ?? 0;
    return use > 0 && use > wait(a) ? use : (later[i] ?? 0);
  });
  const mean = (x: readonly number[]) => x.reduce((s, v) => s + v, 0) / x.length;
  return { slope, wait, american: 0.95 * mean(cash), european: 0.95 * mean(later), points: inside };
}

/** Least squares with 1, x, x^2: solves the three normal equations. */
export function parabola(points: readonly (readonly [number, number])[]) {
  const m = [0, 0, 0, 0, 0];
  const y = [0, 0, 0];
  for (const [x, v] of points) {
    let p = 1;
    for (let i = 0; i < 5; i++) {
      m[i] = (m[i] ?? 0) + p;
      if (i < 3) y[i] = (y[i] ?? 0) + p * v;
      p *= x;
    }
  }
  const a = [0, 1, 2].map((i) => [m[i] ?? 0, m[i + 1] ?? 0, m[i + 2] ?? 0, y[i] ?? 0]);
  for (let c = 0; c < 3; c++)
    for (let row = 0; row < 3; row++) {
      if (row === c) continue;
      const f = (a[row]?.[c] ?? 0) / (a[c]?.[c] ?? 1);
      a[row] = (a[row] ?? []).map((v, j) => v - f * (a[c]?.[j] ?? 0));
    }
  const b = a.map((row, i) => (row[3] ?? 0) / (row[i] ?? 1));
  return (x: number) => (b[0] ?? 0) + (b[1] ?? 0) * x + (b[2] ?? 0) * x * x;
}

/**
 * Longstaff and Schwartz for a put: prices as a share of the strike in the fit, `dates` exercise
 * dates. The points and the fit at the middle date are kept for the picture.
 */
export function regressPut(d: Deal, dates: number, runs: number, seed: number) {
  const h = d.t / dates;
  const z = normalDraws(dates * runs, seed);
  const paths: number[][] = [];
  for (let j = 0; j < runs; j++) {
    let x = d.s;
    const row: number[] = [];
    for (let i = 0; i < dates; i++) {
      x *= Math.exp((d.r - d.vol ** 2 / 2) * h + d.vol * Math.sqrt(h) * (z[j * dates + i] ?? 0));
      row.push(x);
    }
    paths.push(row);
  }
  const pull = Math.exp(-d.r * h);
  let cash = paths.map((p) => Math.max(d.k - (p[dates - 1] ?? 0), 0));
  const european = (cash.reduce((a, b) => a + b, 0) / runs) * Math.exp(-d.r * d.t);
  let kept: { points: (readonly [number, number])[]; fit: (x: number) => number } | undefined;
  for (let i = dates - 2; i >= 0; i--) {
    cash = cash.map((v) => v * pull);
    const points: (readonly [number, number])[] = [];
    for (const [j, p] of paths.entries())
      if ((p[i] ?? 0) < d.k) points.push([(p[i] ?? 0) / d.k, cash[j] ?? 0]);
    const f = parabola(points);
    const fit = (x: number) => f(x / d.k);
    if (i === Math.floor(dates / 2) - 1)
      kept = { points: points.map(([x, v]) => [x * d.k, v] as const), fit };
    cash = cash.map((v, j) => {
      const s = paths[j]?.[i] ?? 0;
      return s < d.k && d.k - s > fit(s) ? d.k - s : v;
    });
  }
  return { price: (cash.reduce((a, b) => a + b, 0) / runs) * pull, european, kept };
}

/** Highest and lowest price when nature may choose the volatility in a range at every moment. */
export function worstCase(
  { k, r, t }: { k: number; r: number; t: number },
  pay: Pay,
  [lo, hi]: readonly [number, number],
  side: 1 | -1,
  cells = 60,
): readonly (readonly [number, number])[] {
  const top = 2 * k;
  const ds = top / cells;
  const steps = Math.ceil(t * (hi ** 2 * cells ** 2 + r) * 1.1);
  const dt = t / steps;
  let v = Array.from({ length: cells + 1 }, (_, i) => pay(i * ds));
  for (let m = 1; m <= steps; m++) {
    const old = v;
    v = old.map((x, i) => {
      if (i === 0) return x * Math.exp(-r * dt);
      const [l, u] = [old[i - 1] ?? 0, old[i + 1] ?? 2 * x - (old[i - 1] ?? 0)];
      const bend = l - 2 * x + u;
      const vol = bend * side > 0 ? hi : lo;
      return x + dt * (0.5 * vol ** 2 * i * i * bend + 0.5 * r * i * (u - l) - r * x);
    });
  }
  return v.map((x, i) => [i * ds, x] as const);
}
