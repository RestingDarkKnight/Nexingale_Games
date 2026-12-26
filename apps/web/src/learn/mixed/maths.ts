/**
 * One trade over a company's results, from idea to exit. The market prices one storm night; the
 * truth, which the reader never sees on a real desk, is a little calmer with a fatter tail.
 */
import { gaussian, normCdf, seeded } from '@/journeys/maths';

export const SHARE = 1000;
export const DAYS = 21;
/** The results come in the night after this day. */
export const NIGHT = 10;
export const YEAR = 252;
export const LOT = 250;
export const CAPITAL = 1_000_000;

/** What option prices say: a quiet volatility and the variance of the night. */
export interface Prices {
  readonly quiet: number;
  readonly night: number;
}
export const MARKET: Prices = { quiet: 0.22, night: 0.075 };
/** What really happens: a quiet volatility, and a night that is usually small and sometimes wild. */
export interface Truth {
  readonly quiet: number;
  readonly usual: number;
  readonly wild: number;
  readonly odds: number;
}
export const TRUTH: Truth = { quiet: 0.2, usual: 0.045, wild: 0.12, odds: 0.1 };

const mean = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
export const spreadOf = (xs: readonly number[]) => {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};

/** Total variance until expiry, seen from the close of a day. */
export const varianceLeft = (day: number, { quiet, night }: Prices = MARKET, end = DAYS) =>
  (quiet * quiet * (end - day)) / YEAR + (day <= NIGHT && end > NIGHT ? night * night : 0);
/** The yearly volatility an option with this end would show. */
export const impliedAt = (day: number, end = DAYS, view = MARKET) =>
  Math.sqrt((varianceLeft(day, view, end) * YEAR) / (end - day));
/** Take the quiet days out of an implied volatility: how large a night is left? */
export const nightFrom = (implied: number, quiet: number, days = DAYS) =>
  Math.sqrt(Math.max(0, ((implied ** 2 - quiet ** 2) * days) / YEAR));

export interface Leg {
  readonly kind: 'call' | 'put';
  readonly k: number;
  /** Bought above zero, sold below. */
  readonly n: number;
}
/** Black–Scholes with a total variance and no interest. */
export function option({ kind, k }: Pick<Leg, 'kind' | 'k'>, s: number, variance: number) {
  const up = kind === 'call' ? 1 : -1;
  if (variance <= 1e-12) {
    const inside = up * (s - k) > 0;
    return { price: inside ? up * (s - k) : 0, delta: inside ? up : 0 };
  }
  const sd = Math.sqrt(variance);
  const d1 = Math.log(s / k) / sd + sd / 2;
  return {
    price: up * (s * normCdf(up * d1) - k * normCdf(up * (d1 - sd))),
    delta: up * normCdf(up * d1),
  };
}
export const worth = (legs: readonly Leg[], s: number, variance: number) =>
  legs.reduce(
    (a, l) => {
      const o = option(l, s, variance);
      return { price: a.price + l.n * o.price, delta: a.delta + l.n * o.delta };
    },
    { price: 0, delta: 0 },
  );
/** Fair value if you knew the truth: a mix of two worlds. */
export const fair = (legs: readonly Leg[], s = SHARE, t = TRUTH) => {
  const q = (t.quiet ** 2 * DAYS) / YEAR;
  return (
    (1 - t.odds) * worth(legs, s, q + t.usual ** 2).price +
    t.odds * worth(legs, s, q + t.wild ** 2).price
  );
};

/** Moves over past result nights, as a share of the price. */
export function pastNights(n: number, seed: number, t = TRUTH): number[] {
  const u = seeded(seed);
  return Array.from({ length: n }, () => (u() < t.odds ? t.wild : t.usual) * gaussian(u));
}
/** Root mean square, and its rough error, worked out from the data themselves. */
export function nightSize(moves: readonly number[]) {
  const sq = moves.map((x) => x * x);
  const m = mean(sq);
  const size = Math.sqrt(m);
  return { size, error: spreadOf(sq) / Math.sqrt(moves.length) / (2 * size) };
}

export interface Plan {
  readonly side: 'sell' | 'buy';
  readonly wings: boolean;
  readonly lots: number;
  readonly orders: 'take' | 'wait';
  readonly hedge: 'never' | 'weekly' | 'daily';
  readonly exit: 'morning' | 'expiry';
}
export const FIRST: Plan = {
  side: 'sell',
  wings: false,
  lots: 4,
  orders: 'take',
  hedge: 'never',
  exit: 'expiry',
};
export const WINGS = [880, 1120] as const;
export function legsOf({ side, wings }: Pick<Plan, 'side' | 'wings'>): Leg[] {
  const n = side === 'sell' ? -1 : 1;
  return [
    { kind: 'put', k: SHARE, n },
    { kind: 'call', k: SHARE, n },
    ...(wings
      ? ([
          { kind: 'put', k: WINGS[0], n: -n },
          { kind: 'call', k: WINGS[1], n: -n },
        ] as const)
      : []),
  ];
}
/** Half of the quoted spread of one option, in rupees. */
export const HALF = 0.75;
/** A resting order at the mid is filled this often; otherwise you cross after a move against you. */
export const FILLED = 0.6;
export const SLIP = 0.5;
export const SHARE_COST = 0.0003;
export const entryCost = (orders: Plan['orders']) =>
  orders === 'take' ? HALF : (1 - FILLED) * (HALF + SLIP);

export interface Outcome {
  /** Gain so far at each close, in rupees per share, after costs. */
  readonly path: readonly number[];
  readonly share: readonly number[];
  readonly before: number;
  readonly night: number;
  readonly after: number;
  readonly costs: number;
  readonly total: number;
}
/** One life of the plan, per share of one straddle. */
export function live(plan: Plan, seed: number, truth = TRUTH): Outcome {
  const u = seeded(seed);
  const legs = legsOf(plan);
  const last = plan.exit === 'morning' ? NIGHT + 1 : DAYS;
  const step = truth.quiet / Math.sqrt(YEAR);
  let s = SHARE;
  let held = 0;
  let costs = 0;
  let gain = 0;
  const parts = { before: 0, night: 0, after: 0 };
  for (let i = 0; i < legs.length; i++)
    costs += plan.orders === 'take' ? HALF : u() < FILLED ? 0 : HALF + SLIP;
  let value = worth(legs, s, varianceLeft(0)).price;
  const path = [-costs];
  const share = [s];
  for (let d = 0; d < last; d++) {
    const due = plan.hedge === 'daily' || (plan.hedge === 'weekly' && d % 5 === 0);
    if (due) {
      const want = -worth(legs, s, varianceLeft(d)).delta;
      costs += Math.abs(want - held) * s * SHARE_COST;
      held = want;
    }
    const storm = d === NIGHT ? (u() < truth.odds ? truth.wild : truth.usual) : 0;
    const sd = Math.sqrt(step * step + storm * storm);
    const next = s * Math.exp(sd * gaussian(u) - (sd * sd) / 2);
    const now = worth(legs, next, varianceLeft(d + 1)).price;
    const got = now - value + held * (next - s);
    parts[d < NIGHT ? 'before' : d === NIGHT ? 'night' : 'after'] += got;
    gain += got;
    s = next;
    value = now;
    if (d + 1 === last) {
      costs += Math.abs(held) * s * SHARE_COST;
      if (plan.exit === 'morning') costs += legs.length * HALF;
    }
    path.push(gain - costs);
    share.push(s);
  }
  return { path, share, ...parts, costs, total: gain - costs };
}
/** Many lives of the same plan. `money` turns rupees per share into rupees. */
export function lives(plan: Plan, n: number, from = 1, truth = TRUTH) {
  const all = Array.from({ length: n }, (_, i) => live(plan, from + i, truth));
  const totals = all.map((o) => o.total).sort((a, b) => a - b);
  const tail = totals.slice(0, Math.max(1, Math.floor(n / 20)));
  return {
    totals,
    mean: mean(totals),
    sd: spreadOf(totals),
    wins: totals.filter((x) => x > 0).length / n,
    tail: mean(tail),
    worst: totals[0] ?? 0,
    parts: {
      before: mean(all.map((o) => o.before)),
      night: mean(all.map((o) => o.night)),
      after: mean(all.map((o) => o.after)),
      costs: -mean(all.map((o) => o.costs)),
    },
  };
}
export const money = (perShare: number, lots: number) => perShare * lots * LOT;
/** Mean log growth of the capital if this trade is done again and again. */
export const growth = (totals: readonly number[], lots: number) =>
  mean(totals.map((x) => Math.log(Math.max(1e-9, 1 + money(x, lots) / CAPITAL))));

/** The same growth for a trade held to the end without a hedge, by adding up both worlds. */
export function growthAtEnd(plan: Pick<Plan, 'side' | 'wings'>, lots: number, t = TRUTH): number {
  const legs = legsOf(plan);
  const start = worth(legs, SHARE, varianceLeft(0)).price + legs.length * HALF;
  const quiet = (t.quiet ** 2 * DAYS) / YEAR;
  let sum = 0;
  let weight = 0;
  for (const [odds, night] of [
    [1 - t.odds, t.usual],
    [t.odds, t.wild],
  ] as const) {
    const sd = Math.sqrt(quiet + night * night);
    for (let z = -6; z <= 6; z += 0.03) {
      const w = odds * Math.exp((-z * z) / 2);
      const gain = worth(legs, SHARE * Math.exp(sd * z - (sd * sd) / 2), 0).price - start;
      sum += w * growth([gain], lots);
      weight += w;
    }
  }
  return sum / weight;
}
