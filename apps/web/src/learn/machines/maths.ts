/** The numbers behind part 15: fits, trees, groups, attention, learning by reward, fake markets. */
import { gaussian, seeded } from '@/journeys/maths';

import { solveFor } from '../risk/portfolio';
import { sigmoid, type Sample } from './net';

export type { Sample };

export const mean = (x: readonly number[]) => x.reduce((a, b) => a + b, 0) / x.length;

/* ---------- 15.1 fits ---------- */

export const truth = (x: number) => Math.sin(3 * x) * 0.8 + 0.4 * x;
/** Points on the hidden curve plus noise, for x between −1 and 1. */
export function noisy(
  n: number,
  noise: number,
  seed: number,
): readonly (readonly [number, number])[] {
  const u = seeded(seed);
  return Array.from({ length: n }, () => {
    const x = 2 * u() - 1;
    return [x, truth(x) + noise * gaussian(u)] as const;
  }).sort((a, b) => a[0] - b[0]);
}

/** Legendre polynomials up to `degree`: they span the same curves as powers, but calmly. */
export function powers(x: number, degree: number): number[] {
  const out = [1, x];
  for (let k = 1; k < degree; k++)
    out.push(((2 * k + 1) * x * (out[k] ?? 0) - k * (out[k - 1] ?? 0)) / (k + 1));
  return out.slice(0, degree + 1);
}

/** Least squares with a price on large weights. */
export function ridge(rows: readonly (readonly number[])[], y: readonly number[], price: number) {
  const n = rows[0]?.length ?? 0;
  const at = (r: readonly number[], i: number) => r[i] ?? 0;
  const m = Array.from({ length: n }, (_, i) =>
    Array.from(
      { length: n },
      (__, j) =>
        rows.reduce((s, r) => s + at(r, i) * at(r, j), 0) + (i === j && i > 0 ? price : 1e-9),
    ),
  );
  return solveFor(
    m,
    Array.from({ length: n }, (_, i) => rows.reduce((s, r, k) => s + at(r, i) * at(y, k), 0)),
  );
}
export const apply = (w: readonly number[], f: readonly number[]) =>
  w.reduce((s, x, i) => s + x * (f[i] ?? 0), 0);

export function polyFit(data: readonly (readonly [number, number])[], degree: number, price = 0) {
  const w = ridge(
    data.map(([x]) => powers(x, degree)),
    data.map(([, y]) => y),
    price,
  );
  const f = (x: number) => apply(w, powers(x, degree));
  const error = (d: readonly (readonly [number, number])[]) =>
    Math.sqrt(mean(d.map(([x, y]) => (y - f(x)) ** 2)));
  return { f, error };
}

/** Walk down the valley ½(x² + steep·y²). */
export function descend(steep: number, rate: number, momentum: number, steps: number) {
  let [x, y, vx, vy] = [4, 1.5, 0, 0];
  const path: (readonly [number, number])[] = [[x, y]];
  for (let i = 0; i < steps; i++) {
    vx = momentum * vx - rate * x;
    vy = momentum * vy - rate * steep * y;
    x += vx;
    y += vy;
    path.push([x, y]);
  }
  return path;
}

/* ---------- 15.2 leaking the future ---------- */

/** Nearest neighbours guess the sign of the next `ahead` days on a pure random walk. */
export function leak(ahead: number, near: number, mixed: boolean, gap: number, seed: number) {
  const u = seeded(seed);
  const n = 1200;
  const r = Array.from({ length: n + ahead + 60 }, () => gaussian(u));
  const sum = (from: number, to: number) => r.slice(from, to).reduce((a, b) => a + b, 0);
  const rows = Array.from({ length: n }, (_, i) => ({
    i,
    x: [sum(i + 40, i + 60) / Math.sqrt(20), sum(i, i + 60) / Math.sqrt(60)],
    y: Math.sign(sum(i + 60, i + 60 + ahead)),
  }));
  const test = rows.filter(({ i }) => (mixed ? u() < 0.2 : i >= 0.8 * n));
  const held = new Set(test.map((t) => t.i));
  const learn = rows.filter(({ i }) => !held.has(i) && (mixed || i < 0.8 * n - gap));
  let right = 0;
  for (const t of test) {
    const votes = learn
      .map((l) => ({
        d: ((l.x[0] ?? 0) - (t.x[0] ?? 0)) ** 2 + ((l.x[1] ?? 0) - (t.x[1] ?? 0)) ** 2,
        y: l.y,
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, near)
      .reduce((s, l) => s + l.y, 0);
    if (Math.sign(votes) === t.y) right++;
  }
  return right / test.length;
}

/* ---------- 15.3 and 15.4 classes ---------- */

/** Two signals and whether the price rose. The true border is bent. */
export const border = (a: number, b: number) => 1.6 * a * a + b - 0.7;
export function market(n: number, noise: number, seed: number): readonly Sample[] {
  const u = seeded(seed);
  return Array.from({ length: n }, () => {
    const [a, b] = [2 * u() - 1, 2 * u() - 1];
    return { x: [a, b], y: border(a, b) + noise * gaussian(u) > 0 ? 1 : 0 };
  });
}
export const score = (f: (a: number, b: number) => number, data: readonly Sample[]) =>
  mean(data.map(({ x, y }) => (f(x[0] ?? 0, x[1] ?? 0) > 0.5 === (y === 1) ? 1 : 0)));

export const straight = (a: number, b: number) => [1, a, b];
export const bent = (a: number, b: number) => [1, a, b, a * a, a * b, b * b];

/** Logistic regression by Newton steps. */
export function logistic(
  data: readonly Sample[],
  features: (a: number, b: number) => number[],
  price = 0.01,
) {
  const rows = data.map(({ x }) => features(x[0] ?? 0, x[1] ?? 0));
  let w = (rows[0] ?? []).map(() => 0);
  for (let step = 0; step < 25; step++) {
    const p = rows.map((r) => sigmoid(apply(w, r)));
    const slope = w.map(
      (wi, i) =>
        rows.reduce((s, r, k) => s + ((p[k] ?? 0) - (data[k]?.y ?? 0)) * (r[i] ?? 0), 0) +
        price * wi,
    );
    const bow = w.map((_, i) =>
      w.map(
        (__, j) =>
          rows.reduce(
            (s, r, k) => s + (p[k] ?? 0) * (1 - (p[k] ?? 0)) * (r[i] ?? 0) * (r[j] ?? 0),
            0,
          ) + (i === j ? price : 0),
      ),
    );
    const move = solveFor(bow, slope);
    w = w.map((x, i) => x - (move[i] ?? 0));
  }
  return { w, f: (a: number, b: number) => sigmoid(apply(w, features(a, b))) };
}

/** Support vector machine with a bell kernel, one weight per point, by coordinate steps. */
export function supportVectors(data: readonly Sample[], width: number, limit: number) {
  const kernel = (p: readonly number[], q: readonly number[]) =>
    1 +
    Math.exp(
      -(((p[0] ?? 0) - (q[0] ?? 0)) ** 2 + ((p[1] ?? 0) - (q[1] ?? 0)) ** 2) / (2 * width * width),
    );
  const sign = data.map(({ y }) => (y === 1 ? 1 : -1));
  const table = data.map((p) => data.map((q) => kernel(p.x, q.x)));
  const a = data.map(() => 0);
  const f = data.map(() => 0);
  for (let round = 0; round < 60; round++)
    for (let i = 0; i < data.length; i++) {
      const s = sign[i] ?? 1;
      const old = a[i] ?? 0;
      const next = Math.min(Math.max(old + (1 - s * (f[i] ?? 0)) / 2, 0), limit);
      if (next === old) continue;
      a[i] = next;
      const row = table[i] ?? [];
      for (let j = 0; j < f.length; j++) f[j] = (f[j] ?? 0) + (next - old) * s * (row[j] ?? 0);
    }
  const used = data.flatMap((d, i) =>
    (a[i] ?? 0) > 1e-6 ? [{ x: d.x, w: (a[i] ?? 0) * (sign[i] ?? 1) }] : [],
  );
  return {
    used: used.length,
    /** Above ½ on the side of the ones, so it reads like the other models. */
    f: (p: number, q: number) =>
      sigmoid(used.reduce((s, { x, w }) => s + w * kernel(x, [p, q]), 0)),
  };
}

export const gini = (p: number) => 2 * p * (1 - p);

export type Tree =
  | { readonly leaf: number }
  | { readonly side: 0 | 1; readonly cut: number; readonly low: Tree; readonly high: Tree };

/** Split where the mixture falls most. With `u` only one random side is looked at. */
export function growTree(data: readonly Sample[], depth: number, u?: () => number): Tree {
  const p = mean(data.map((d) => d.y));
  if (depth === 0 || data.length < 4 || p === 0 || p === 1) return { leaf: p };
  let best = { gain: 1e-9, side: 0 as 0 | 1, cut: 0 };
  const sides: readonly (0 | 1)[] = u ? [u() < 0.5 ? 0 : 1] : [0, 1];
  for (const side of sides) {
    const sorted = [...data].sort((a, b) => (a.x[side] ?? 0) - (b.x[side] ?? 0));
    const total = p * data.length;
    let ones = 0;
    sorted.forEach((d, i) => {
      ones += d.y;
      const next = sorted[i + 1];
      if (!next || next.x[side] === d.x[side]) return;
      const [l, h] = [i + 1, data.length - i - 1];
      const mixed = (l * gini(ones / l) + h * gini((total - ones) / h)) / data.length;
      if (gini(p) - mixed > best.gain)
        best = { gain: gini(p) - mixed, side, cut: ((d.x[side] ?? 0) + (next.x[side] ?? 0)) / 2 };
    });
  }
  if (best.gain <= 1e-9) return { leaf: p };
  const { side, cut } = best;
  return {
    side,
    cut,
    low: growTree(
      data.filter((d) => (d.x[side] ?? 0) <= cut),
      depth - 1,
      u,
    ),
    high: growTree(
      data.filter((d) => (d.x[side] ?? 0) > cut),
      depth - 1,
      u,
    ),
  };
}
export function ask(tree: Tree, a: number, b: number): number {
  let t = tree;
  while (!('leaf' in t)) t = (t.side === 0 ? a : b) <= t.cut ? t.low : t.high;
  return t.leaf;
}
/** Many trees, each on data drawn with replacement. */
export function forest(data: readonly Sample[], trees: number, depth: number, seed: number) {
  const u = seeded(seed);
  const all = Array.from({ length: trees }, () =>
    growTree(
      Array.from({ length: data.length }, () => data[Math.floor(u() * data.length)]).flatMap((d) =>
        d ? [d] : [],
      ),
      depth,
      u,
    ),
  );
  return (a: number, b: number) => mean(all.map((t) => ask(t, a, b)));
}

/* ---------- 15.5 groups ---------- */

export type Spot = readonly [number, number];
const far = (p: Spot, q: Spot) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;

/** Shares from three hidden families: loading on the market, loading on rates. */
export function families(n: number, spread: number, seed: number): readonly Spot[] {
  const u = seeded(seed);
  const homes: readonly Spot[] = [
    [0.5, 0.9],
    [1.5, 0.6],
    [1, -0.6],
  ];
  return Array.from({ length: n }, (_, i) => {
    const h = homes[i % 3] ?? [0, 0];
    return [h[0] + spread * gaussian(u), h[1] + spread * gaussian(u)] as const;
  });
}
export function kMeans(points: readonly Spot[], k: number, rounds: number, seed: number) {
  const u = seeded(seed);
  let centres: Spot[] = Array.from(
    { length: k },
    () => points[Math.floor(u() * points.length)] ?? [0, 0],
  );
  const nearest = (p: Spot) =>
    centres.reduce((b, c, i) => (far(p, c) < far(p, centres[b] ?? [0, 0]) ? i : b), 0);
  const costs: number[] = [];
  let group = points.map(nearest);
  for (let r = 0; r < rounds; r++) {
    costs.push(points.reduce((s, p, i) => s + far(p, centres[group[i] ?? 0] ?? [0, 0]), 0));
    centres = centres.map((c, j) => {
      const mine = points.filter((_, i) => group[i] === j);
      return mine.length > 0 ? [mean(mine.map((p) => p[0])), mean(mine.map((p) => p[1]))] : c;
    });
    group = points.map(nearest);
  }
  costs.push(points.reduce((s, p, i) => s + far(p, centres[group[i] ?? 0] ?? [0, 0]), 0));
  return { centres, group, costs };
}

/* ---------- 15.8 attention ---------- */

export function softmax(z: readonly number[]): number[] {
  const top = Math.max(...z);
  const e = z.map((x) => Math.exp(x - top));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}
type Rows = readonly (readonly number[])[];
export const mul = (a: Rows, b: Rows): number[][] =>
  a.map((row) => (b[0] ?? []).map((_, j) => row.reduce((s, x, k) => s + x * (b[k]?.[j] ?? 0), 0)));
/** Weights: softmax of q·k over the root of the size. With `mask` nobody sees the future. */
export function attention(q: Rows, k: Rows, mask: boolean, sharp = 1): number[][] {
  const size = q[0]?.length ?? 1;
  return q.map((row, i) =>
    softmax(
      k.map((key, j) => (mask && j > i ? -Infinity : (sharp * apply(row, key)) / Math.sqrt(size))),
    ),
  );
}

/* ---------- 15.9 learning by reward ---------- */

/** A signal s = ±1 that stays with chance `stay`. The next return has mean s·edge, sd 1. */
export interface Game {
  readonly stay: number;
  readonly edge: number;
  readonly cost: number;
  readonly discount: number;
}
export const GAME: Game = { stay: 0.9, edge: 0.3, cost: 0.6, discount: 0.9 };
export const SPOTS = [-1, 0, 1] as const;
const index = (signal: number, held: number) => (signal > 0 ? 3 : 0) + held + 1;

/** The exact values of each state (signal, position held) and action (new position). */
export function bestValues({ stay, edge, cost, discount }: Game): number[][] {
  let q = Array.from({ length: 6 }, () => [0, 0, 0]);
  for (let round = 0; round < 400; round++) {
    const v = q.map((row) => Math.max(...row));
    q = q.map((_, i) => {
      const [signal, held] = [i > 2 ? 1 : -1, (i % 3) - 1];
      return SPOTS.map(
        (a) =>
          a * signal * edge -
          cost * Math.abs(a - held) +
          discount * (stay * (v[index(signal, a)] ?? 0) + (1 - stay) * (v[index(-signal, a)] ?? 0)),
      );
    });
  }
  return q;
}
/** Q-learning: no knowledge of the game, only what it earns. */
export function qLearn(game: Game, steps: number, explore: number, seed: number) {
  const u = seeded(seed);
  const q = Array.from({ length: 6 }, () => [0, 0, 0]);
  const seen = Array.from({ length: 6 }, () => [0, 0, 0]);
  let [signal, held] = [1, 0];
  for (let i = 0; i < steps; i++) {
    const row = q[index(signal, held)] ?? [0, 0, 0];
    const tally = seen[index(signal, held)] ?? [0, 0, 0];
    const pick = u() < explore ? Math.floor(3 * u()) : row.indexOf(Math.max(...row));
    const a = SPOTS[pick] ?? 0;
    const reward = a * (signal * game.edge + gaussian(u)) - game.cost * Math.abs(a - held);
    const next = u() < game.stay ? signal : -signal;
    const rate = 1 / (1 + (tally[pick] ?? 0)) ** 0.7;
    tally[pick] = (tally[pick] ?? 0) + 1;
    const goal = reward + game.discount * Math.max(...(q[index(next, a)] ?? [0]));
    row[pick] = (row[pick] ?? 0) + rate * (goal - (row[pick] ?? 0));
    [signal, held] = [next, a];
  }
  return q;
}
export const policy = (q: readonly (readonly number[])[]) =>
  q.map((row) => SPOTS[row.indexOf(Math.max(...row))] ?? 0);

/** Mean reward per step of a fixed rule, from the long-run share of each state. */
export function worth(rule: readonly number[], { stay, edge, cost }: Game): number {
  let share = Array.from({ length: 6 }, () => 1 / 6);
  for (let r = 0; r < 500; r++) {
    const next = share.map(() => 0);
    share.forEach((m, i) => {
      const signal = i > 2 ? 1 : -1;
      const a = rule[i] ?? 0;
      const [same, flip] = [index(signal, a), index(-signal, a)];
      next[same] = (next[same] ?? 0) + stay * m;
      next[flip] = (next[flip] ?? 0) + (1 - stay) * m;
    });
    share = next;
  }
  return share.reduce((s, m, i) => {
    const [signal, held, a] = [i > 2 ? 1 : -1, (i % 3) - 1, rule[i] ?? 0];
    return s + m * (a * signal * edge - cost * Math.abs(a - held));
  }, 0);
}

/* ---------- 15.10 fake markets ---------- */

/** Daily returns in per cent with storms: GARCH with fat-tailed shocks. */
export function stormy(n: number, seed: number): number[] {
  const u = seeded(seed);
  let [v, r] = [1, 0];
  return Array.from({ length: n + 200 }, () => {
    v = 0.02 + 0.1 * r * r + 0.88 * v;
    // Student's t with 6 degrees of freedom, scaled to sd 1.
    const chi = Array.from({ length: 6 }, () => gaussian(u) ** 2).reduce((a, b) => a + b, 0);
    r = Math.sqrt(v) * gaussian(u) * Math.sqrt(4 / chi);
    return r;
  }).slice(200);
}
export function shuffled(x: readonly number[], block: number, seed: number): number[] {
  const u = seeded(seed);
  const out: number[] = [];
  while (out.length < x.length) {
    const from = Math.floor(u() * (x.length - block + 1));
    out.push(...x.slice(from, from + block));
  }
  return out.slice(0, x.length);
}
export function bell(x: readonly number[], seed: number): number[] {
  const u = seeded(seed);
  const m = mean(x);
  const s = Math.sqrt(mean(x.map((v) => (v - m) ** 2)));
  return x.map(() => m + s * gaussian(u));
}
export function kurtosis(x: readonly number[]): number {
  const m = mean(x);
  const v = mean(x.map((a) => (a - m) ** 2));
  return mean(x.map((a) => (a - m) ** 4)) / v ** 2;
}
export function echo(x: readonly number[], lag: number): number {
  const a = x.map(Math.abs);
  const m = mean(a);
  const v = a.reduce((s, y) => s + (y - m) ** 2, 0);
  return a.slice(lag).reduce((s, y, i) => s + (y - m) * ((a[i] ?? 0) - m), 0) / v;
}

/* ---------- 15.11 how implied volatility moves ---------- */

/** Points of implied volatility gained when the index moves by r per cent. */
export const volMove = (r: number) => (r < 0 ? -0.9 * r + 0.12 * r * r : -0.55 * r);
export function volDays(n: number, seed: number): readonly Sample[] {
  const u = seeded(seed);
  return Array.from({ length: n }, () => {
    const r = Math.max(-4, Math.min(4, 1.3 * gaussian(u)));
    return { x: [r], y: volMove(r) + 0.5 * gaussian(u) };
  });
}
