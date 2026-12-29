/** Where things sit in the market-maker journey, shared by the scene and the labels pinned to it. */
import { clamp, seeded } from '../maths';

import {
  CALLERS,
  FEE,
  HIGH,
  LOW,
  PLAIN,
  S0,
  STEPS,
  VOL,
  average,
  day,
  days,
  fairTo,
  honestSpread,
  income,
  learning,
  spreadOf,
  swing,
  type Day,
  type Moment,
  type Rules,
} from './maths';

export interface MakerParams {
  /** Three recorded days: same quotes all day, quotes that lean, and a crash. */
  readonly plain: number;
  readonly leaning: number;
  readonly crash: number;
  /** How much of the day has passed. */
  readonly now: number;
  /** Earnings by the distance of each quote from the mid. */
  readonly hill: number;
  readonly bidGap: number;
  readonly askGap: number;
  /** Inventory over many days. */
  readonly crowd: number;
  readonly seen: number;
  /** Risk of the shares held, and the price they make fair, by time left. */
  readonly risk: number;
  readonly fair: number;
  readonly held: number;
  readonly left: number;
  readonly results: number;
  /** Break-even spread, by belief and share of informed callers. */
  readonly honest: number;
  readonly belief: number;
  readonly informed: number;
  readonly learn: number;
  readonly heard: number;
  readonly books: number;
  readonly counted: number;
}

export const MAKER_REST: MakerParams = {
  plain: 0,
  leaning: 0,
  crash: 0,
  now: 1,
  hill: 0,
  bidGap: 0.2,
  askGap: 0.2,
  crowd: 0,
  seen: 1,
  risk: 0,
  fair: 0,
  held: 8,
  left: 1,
  results: 0,
  honest: 0,
  belief: 0.5,
  informed: 0.2,
  learn: 0,
  heard: 1,
  books: 0,
  counted: 1,
};

type Point = readonly [number, number, number];
const lazy = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};

/* ---------- recorded days ---------- */

export type TapeId = 'plain' | 'leaning' | 'crash';
/** Same customers, same price moves; only our rules differ. */
const CALM_SEED = 9;
const CRASH_SEED = 5;
export const GUARDS = { lean: true, limit: 5, stop: 20 } as const;
export const TAPES: Record<TapeId, () => Day> = {
  plain: lazy(() => day(PLAIN, seeded(CALM_SEED))),
  leaning: lazy(() => day({ ...PLAIN, lean: true }, seeded(CALM_SEED))),
  crash: lazy(() => day({ ...PLAIN, crash: true }, seeded(CRASH_SEED))),
};
export const GUARDED = lazy(() => day({ ...PLAIN, crash: true, ...GUARDS }, seeded(CRASH_SEED)));

export function momentAt(d: Day, now: number): Moment {
  const i = clamp(Math.round(now * STEPS) - 1, 0, STEPS - 1);
  const m = d.path[i];
  if (!m) throw new Error('empty day');
  return m;
}

export const onTape = (id: TapeId, t: number, price: number): Point => [
  (t - 0.5) * 5.6,
  id === 'crash' ? 2.1 + (price - 96) * 0.17 : 2.05 + (price - 101.3) * 0.36,
  -0.8,
];
export const STOCK_BASE = 0.7;
export const stockHeight = (id: TapeId, q: number) => q * (id === 'crash' ? 0.021 : 0.033);
/** Shares held, drawn as bars in front of the price. */
export const onStock = (id: TapeId, t: number, q: number, z = 0.8): Point => [
  (t - 0.5) * 5.6,
  STOCK_BASE + stockHeight(id, q),
  z,
];

/* ---------- sheets ---------- */

export const GAP_MAX = 3;
export const both = (bid: number, ask: number) => income(bid) + income(ask);
export const onHill = (bid: number, ask: number): Point => [
  (bid / GAP_MAX - 0.5) * 5,
  both(bid, ask) * 0.03,
  (0.5 - ask / GAP_MAX) * 3.8,
];
export const HELD_MAX = 20;
export const onRisk = (q: number, left: number): Point => [
  (q / HELD_MAX) * 2.6,
  swing(q, left) * 0.05,
  (0.5 - left) * 3.8,
];
export const FAIR_MAX = 10;
export const onFair = (q: number, left: number): Point => [
  (q / FAIR_MAX) * 2.6,
  1.2 + (fairTo(q, left) - S0) * 0.26,
  (0.5 - left) * 3.8,
];
export const onHonest = (belief: number, informed: number): Point => [
  (belief - 0.5) * 5.2,
  (honestSpread(belief, informed) / (HIGH - LOW)) * 2.1,
  (0.5 - informed) * 3.8,
];

/* ---------- many days ---------- */

export const CROWD = 120;
const EVERY = 4;
/** Inventory every few steps, for days with the same quotes all day. */
export const INVENTORIES = lazy(() => {
  const u = seeded(21);
  return Array.from({ length: CROWD }, () => [
    0,
    ...day(PLAIN, u)
      .path.filter((_, i) => (i + 1) % EVERY === 0)
      .map((m) => m.q),
  ]);
});
export const CROWD_STEPS = STEPS / EVERY;
/** Standard deviation of the inventory at each of those times. */
export const INVENTORY_SD = lazy(() =>
  Array.from(
    { length: CROWD_STEPS + 1 },
    (_, i) => spreadOf(INVENTORIES().map((row) => row[i] ?? 0)).sd,
  ),
);
export const onCrowd = (step: number, q: number, z = 1.9): Point => [
  (step / CROWD_STEPS - 0.5) * 5.6,
  1.3 + clamp(q, -24, 24) * 0.05,
  z,
];

const MANY = 1000;
export const RESULTS = lazy(() => {
  const of = (rules: Rules) => days(rules, MANY, 5);
  const [plain, leaning] = [of(PLAIN), of({ ...PLAIN, lean: true })];
  const sum = (ds: readonly Day[]) => ({
    profits: ds.map((d) => d.profit),
    profit: spreadOf(ds.map((d) => d.profit)),
    q: spreadOf(ds.map((d) => d.q)),
    trades: average(ds, (d) => d.trades),
  });
  return { plain: sum(plain), leaning: sum(leaning) };
});
export const BINS = { lo: 20, hi: 116, count: 32 };
/** Share of days in each slice of profit; the end slices hold everything beyond. */
export function binned(xs: readonly number[]): readonly number[] {
  const out = new Array<number>(BINS.count).fill(0);
  for (const x of xs) {
    const i = Math.floor(((x - BINS.lo) / (BINS.hi - BINS.lo)) * BINS.count);
    const k = clamp(i, 0, BINS.count - 1);
    out[k] = (out[k] ?? 0) + 1 / xs.length;
  }
  return out;
}
export const onResult = (profit: number, share: number, row: 0 | 1): Point => [
  ((profit - BINS.lo) / (BINS.hi - BINS.lo) - 0.5) * 5.6,
  share * 11,
  row ? 0.8 : -0.8,
];

/* ---------- learning ---------- */

/** One in four callers knows something. */
export const KNOWERS = 0.25;
const TOLD = 4;
export const BELIEFS = lazy(() =>
  Array.from({ length: 45 }, (_, i) => learning(KNOWERS, seeded(i + 1))),
);
export const TOLD_PATH = lazy(() => BELIEFS()[TOLD - 1] ?? []);
export const beliefAt = (heard: number) =>
  TOLD_PATH()[Math.round(clamp(heard, 0, 1) * CALLERS)] ?? 0.5;
export const onLearn = (caller: number, price: number, z = 1.8): Point => [
  (caller / CALLERS - 0.5) * 5.6,
  0.25 + ((price - LOW) / (HIGH - LOW)) * 2,
  z,
];

/* ---------- the books ---------- */

/** One caller in five knows. */
export const BOOK_RULES: Rules = { ...PLAIN, lean: true, informed: 0.2 };
export interface Entry {
  readonly name: string;
  readonly amount: number;
}
export function accounts(rules: Rules, n = MANY): readonly Entry[] {
  const ds = days(rules, n, 5);
  const of = (f: (d: Day) => number) => average(ds, f);
  return [
    { name: 'Spread earned', amount: of((d) => d.spread) },
    { name: 'Lost to callers who knew', amount: -of((d) => d.picked) },
    { name: 'Price luck', amount: of((d) => d.drift) },
    { name: 'Fees', amount: -of((d) => d.trades) * FEE },
  ];
}
export const BOOKS = lazy(() => accounts(BOOK_RULES));
export const kept = (entries: readonly Entry[]) => entries.reduce((s, e) => s + e.amount, 0);
/** What is left on an average day, by the share of callers who know. */
export const KEPT_BY = lazy(() =>
  Array.from({ length: 11 }, (_, i) => {
    const informed = i / 10;
    return [informed, kept(accounts({ ...BOOK_RULES, informed }, 200))] as const;
  }),
);
export const onBooks = (i: number, amount: number): Point => [-2.2 + i * 1.1, amount * 0.034, 0];
/** Bottom and height of bar `i` once `counted` (0 to 1) of the books is done. */
export function bookBar(i: number, counted: number): { from: number; add: number } {
  const entries = BOOKS();
  const before = kept(entries.slice(0, i));
  const amount = i < entries.length ? (entries[i]?.amount ?? 0) : 0;
  const grown = amount * clamp(counted * (entries.length + 1) - i, 0, 1);
  return { from: Math.min(before, before + grown), add: Math.abs(grown) };
}

export const usualSwing = (q: number, left: number) => swing(q, left, VOL);
