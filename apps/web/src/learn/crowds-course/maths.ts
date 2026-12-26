/** Sums and small worlds for part 16: prices that settle, copying, sandpiles, forced sales. */
import { gaussian, seeded } from '@/journeys/maths';

/** Gap between market price and natural price, year by year, when next year’s crop follows this year’s price. */
export function settle(gap: number, eager: number, years: number): number[] {
  const out = [gap];
  for (let i = 0; i < years; i++) out.push((out[i] ?? 0) * (1 - eager));
  return out;
}

/** Worth of a payment d next year that then grows at g for ever, at a wanted return r. */
export const growing = (d: number, r: number, g: number) => (g < r ? d / (r - g) : Infinity);

/** Chance that two neighbouring returns of a bell-curve series have different signs. */
export const flips = (phi: number) => Math.acos(phi) / Math.PI;

/** Mean daily gain of holding the sign of yesterday’s return, before and after costs. */
export function followSign(phi: number, vol: number, cost: number) {
  const gross = phi * vol * Math.sqrt(2 / Math.PI);
  return { gross, net: gross - 2 * cost * flips(phi) };
}

/** Running sum of that strategy, before and after costs, in the units of vol. */
export function followed(phi: number, vol: number, cost: number, days: number, seed: number) {
  const draw = seeded(seed);
  const own = Math.sqrt(1 - phi * phi);
  let r = gaussian(draw);
  let held = 0;
  let gross = 0;
  let paid = 0;
  const before = [0];
  const after = [0];
  for (let i = 0; i < days; i++) {
    const want = Math.sign(r);
    paid += cost * Math.abs(want - held);
    held = want;
    r = phi * r + own * gaussian(draw);
    gross += held * r * vol;
    before.push(gross);
    after.push(gross - paid);
  }
  return { before, after };
}

/** How far the price sits from value when people copy the price. Bouchaud et al., section 20.3. */
export function mistaken(own: number, copy: number, noise: number, days: number, seed: number) {
  const draw = seeded(seed);
  const out = [0];
  for (let i = 0; i < days; i++) {
    const x = out[i] ?? 0;
    out.push((own + copy) * x - x ** 3 + noise * gaussian(draw));
  }
  return out;
}
export const restPoint = (own: number, copy: number) => Math.sqrt(Math.max(own + copy - 1, 0));

/** Chance that a queue of copiers locks on the wrong choice. */
export const wrongQueue = (q: number) => (1 - q) ** 2 / (q ** 2 + (1 - q) ** 2);

/** Chance that a majority of n separate voters is right, n odd. */
export function majority(n: number, q: number): number {
  let term = (1 - q) ** n;
  let sum = 0;
  for (let k = 0; k <= n; k++) {
    if (k > n / 2) sum += term;
    term *= ((n - k) / (k + 1)) * (q / (1 - q));
  }
  return sum;
}

export interface Person {
  /** What the person’s own clue says: true is the good answer. */
  readonly clue: boolean;
  readonly choice: boolean;
  /** True when the clue no longer matters. */
  readonly copied: boolean;
}

/** People choose one after another. Each sees all earlier choices and one clue that is right with chance q. */
export function queue(q: number, n: number, seed: number): Person[] {
  const draw = seeded(seed);
  let lead = 0;
  return Array.from({ length: n }, () => {
    const clue = draw() < q;
    const copied = Math.abs(lead) >= 2;
    const choice = copied ? lead > 0 : clue;
    if (!copied) lead += choice ? 1 : -1;
    return { clue, choice, copied };
  });
}

/** Sizes of the groups when each pair of n traders is linked with chance c/n, largest first. */
export function groups(n: number, c: number, seed: number): number[] {
  const draw = seeded(seed);
  const boss = Array.from({ length: n }, (_, i) => i);
  const top = (i: number): number => {
    let j = i;
    while (boss[j] !== j) j = boss[j] ?? j;
    return j;
  };
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) if (draw() < c / n) boss[top(i)] = top(j);
  const size = new Map<number, number>();
  for (let i = 0; i < n; i++) size.set(top(i), (size.get(top(i)) ?? 0) + 1);
  return [...size.values()].sort((a, b) => b - a);
}

const power = (xs: readonly number[], k: number) => xs.reduce((s, x) => s + x ** k, 0);

/** Variance and kurtosis of total demand when each group buys with chance a, sells with chance a. */
export function demand(sizes: readonly number[], a: number) {
  const two = power(sizes, 2);
  return {
    variance: 2 * a * two,
    kurtosis: 3 + ((1 / (2 * a) - 3) * power(sizes, 4)) / two ** 2,
    /** The size of the group that a trader picked at random belongs to. */
    mine: two / power(sizes, 1),
  };
}

export function demandDays(sizes: readonly number[], a: number, days: number, seed: number) {
  const draw = seeded(seed);
  return Array.from({ length: days }, () =>
    sizes.reduce((s, size) => {
      const u = draw();
      return s + (u < a ? size : u < 2 * a ? -size : 0);
    }, 0),
  );
}

/** The sandpile of Bak, Tang and Wiesenfeld: a place with four grains gives one to each neighbour. */
export class Pile {
  readonly cells: number[];
  readonly sizes: number[] = [];
  /** Places that slipped in the last slide. */
  slid = new Set<number>();
  private readonly draw: () => number;

  constructor(
    readonly side: number,
    seed: number,
  ) {
    this.draw = seeded(seed);
    this.cells = Array.from({ length: side * side }, () => Math.floor(this.draw() * 4));
  }

  drop(): number {
    const { cells, side } = this;
    const at = Math.floor(this.draw() * cells.length);
    cells[at] = (cells[at] ?? 0) + 1;
    const todo = [at];
    this.slid = new Set();
    let slips = 0;
    for (let i = todo.pop(); i !== undefined; i = todo.pop()) {
      const have = cells[i] ?? 0;
      if (have < 4) continue;
      cells[i] = have - 4;
      slips++;
      this.slid.add(i);
      const x = i % side;
      const next = [i - side, i + side, x > 0 ? i - 1 : -1, x < side - 1 ? i + 1 : -1];
      for (const j of next) {
        if (j < 0 || j >= cells.length) continue;
        cells[j] = (cells[j] ?? 0) + 1;
        todo.push(j);
      }
      if (have >= 8) todo.push(i);
    }
    this.sizes.push(slips);
    return slips;
  }
}

/** Forced sales: how much of each fall comes back as a new fall. */
export const echoOf = (leverage: number, held: number, depth: number) =>
  ((leverage - 1) * held) / depth;
export const wholeFall = (first: number, echo: number) =>
  echo < 1 ? first / (1 - echo) : Infinity;
export function rounds(first: number, echo: number, n: number): number[] {
  const out = [0];
  let step = first;
  for (let i = 0; i < n; i++) {
    out.push((out[i] ?? 0) + step);
    step *= echo;
  }
  return out;
}

/**
 * How much of your disagreement with the crowd to believe. The crowd errs by sc, you by sy, with
 * correlation rho between the two errors.
 */
export function trust(sc: number, sy: number, rho: number) {
  const cov = rho * sc * sy;
  const apart = sc * sc + sy * sy - 2 * cov;
  const share = (sc * sc - cov) / apart;
  /** Correlation between your disagreement and what the price still has to do. */
  const link = (sc * sc - cov) / (sc * Math.sqrt(apart));
  return { share, link, hit: 0.5 + Math.asin(link) / Math.PI };
}

/** Disagreements and later moves for n shares. */
export function calls(sc: number, sy: number, rho: number, n: number, seed: number) {
  const draw = seeded(seed);
  return Array.from({ length: n }, () => {
    const a = gaussian(draw);
    const b = rho * a + Math.sqrt(1 - rho * rho) * gaussian(draw);
    return [sy * b - sc * a, -sc * a] as const;
  });
}

/** The guessing game: say two thirds of the mean. A player of depth k answers 50 times (2/3) to the k. */
export const depthGuess = (k: number) => 50 * (2 / 3) ** k;
export function bestGuess(share: readonly number[]): number {
  const all = share.reduce((s, x) => s + x, 0);
  return (2 / 3) * (share.reduce((s, x, k) => s + x * depthGuess(k), 0) / all);
}
