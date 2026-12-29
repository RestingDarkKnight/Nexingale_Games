/** Where things sit in the order journey, shared by the scene and the labels pinned to it. */
import { clamp, seeded } from '../maths';

import {
  AFTER_STEPS,
  ASKS,
  BIDS,
  FLOW,
  PACE,
  WANT,
  impactPath,
  left,
  receipt,
  upChance,
  walk,
} from './maths';

export interface OrderParams {
  /** The order book: bars by price, with its recent past behind them. */
  readonly book: number;
  readonly history: number;
  /** Shares your market order has taken so far. */
  readonly eat: number;
  /** Your order, waiting above the book. */
  readonly ball: number;
  /** The trip from your phone to the exchange, and how far along it is. */
  readonly wire: number;
  readonly trip: number;
  /** One price, order by order, and how far the wait has gone. */
  readonly line: number;
  readonly wait: number;
  /** Which queue empties first, by the size of both. */
  readonly race: number;
  readonly step: number;
  /** Chance of a fill, by your place and the queue opposite. */
  readonly odds: number;
  readonly place: number;
  readonly opposite: number;
  /** What the price does after your fill. */
  readonly after: number;
  readonly seen: number;
  /** The push of a big order, by time and size. */
  readonly impact: number;
  readonly size: number;
  readonly day: number;
  /** Shares still to buy, by time and hurry. */
  readonly slice: number;
  readonly hurry: number;
  readonly bill: number;
  readonly paid: number;
}

export const ORDER_REST: OrderParams = {
  book: 0,
  history: 0,
  eat: 0,
  ball: 0,
  wire: 0,
  trip: 0,
  line: 0,
  wait: 0,
  race: 0,
  step: 0,
  odds: 0,
  place: 5,
  opposite: 5,
  after: 0,
  seen: 1,
  impact: 0,
  size: 50_000,
  day: 0.5,
  slice: 0,
  hurry: 0,
  bill: 0,
  paid: 1,
};

type Point = readonly [number, number, number];

/* ---------- the book ---------- */

export const LEVELS = BIDS.length;
export const PAST = 16;
const SHARE_Y = 1 / 1050;
/** `side` −1 for bids, 1 for asks; level 0 is the best price. `ago` 0 is now. */
export const onBook = (side: number, level: number, shares: number, ago = 0): Point => [
  side * (0.2 + level * 0.37),
  shares * SHARE_Y,
  1.5 - ago * 0.22,
];

/** A made-up recent past: each level drifts around its size today. */
export const HISTORY: readonly (readonly number[])[] = (() => {
  const u = seeded(31);
  const now = [...[...BIDS].reverse(), ...ASKS] as number[];
  const rows = [now];
  for (let k = 1; k < PAST; k++) {
    const before = rows[k - 1] ?? now;
    rows.push(
      before.map((q, i) => Math.max(150, q + 0.18 * ((now[i] ?? q) - q) + (u() - 0.5) * 620)),
    );
  }
  return rows;
})();

/* ---------- the trip ---------- */

export interface Stop {
  readonly name: string;
  /** Made-up but typical milliseconds to reach this stop from the last one. */
  readonly ms: number;
}
export const STOPS: readonly Stop[] = [
  { name: 'You', ms: 0 },
  { name: 'Broker’s checks', ms: 35 },
  { name: 'Exchange gateway', ms: 10 },
  { name: 'Matching engine', ms: 1 },
];
export const onWire = (stop: number, y = 0): Point => [-2.55 + stop * 1.7, y, 0];
export const wireAt = (trip: number) => clamp(trip, 0, 1) * (STOPS.length - 1);
export function elapsed(trip: number): number {
  const at = wireAt(trip);
  return STOPS.reduce((ms, s, i) => ms + s.ms * clamp(at - i + 1, 0, 1), 0);
}

/* ---------- the queue at one price ---------- */

interface Waiting {
  readonly shares: number;
  /** When it joins and when it is gone, on the 0 to 1 clock of the stage. */
  readonly from: number;
  readonly gone: number;
  readonly how: 'trade' | 'cancel' | 'you' | 'stays';
}
/** Front of the queue first. The orders ahead of you add up to the best bid, 900 shares. */
export const QUEUE: readonly Waiting[] = [
  { shares: 100, from: 0, gone: 0.08, how: 'trade' },
  { shares: 200, from: 0, gone: 0.22, how: 'trade' },
  { shares: 50, from: 0, gone: 0.15, how: 'cancel' },
  { shares: 150, from: 0, gone: 0.42, how: 'trade' },
  { shares: 100, from: 0, gone: 0.33, how: 'cancel' },
  { shares: 200, from: 0, gone: 0.6, how: 'trade' },
  { shares: 100, from: 0, gone: 0.5, how: 'cancel' },
  { shares: WANT, from: 0, gone: 1, how: 'you' },
  { shares: 200, from: 0.18, gone: 2, how: 'stays' },
  { shares: 150, from: 0.38, gone: 2, how: 'stays' },
  { shares: 250, from: 0.56, gone: 2, how: 'stays' },
];
export const YOU = QUEUE.findIndex((q) => q.how === 'you');
const YOUR_TURN = 0.64;
/** Shares of an order still waiting at time `w`. */
export function waiting(q: Waiting, w: number): number {
  if (q.how === 'you') return q.shares * clamp((0.96 - w) / (0.96 - YOUR_TURN), 0, 1);
  return (
    q.shares *
    clamp((w - q.from) / 0.05 + (q.from === 0 ? 1 : 0), 0, 1) *
    clamp((q.gone - w) / 0.05, 0, 1)
  );
}
export const aheadOfYou = (w: number) => QUEUE.slice(0, YOU).reduce((s, q) => s + waiting(q, w), 0);
const SHARE_X = 0.00205;
/** The queue runs right to left; its front is on the right, where trades happen. */
export const onLine = (sharesFromFront: number, y = 0): Point => [
  2.7 - sharesFromFront * SHARE_X,
  y,
  0,
];
export const lineWidth = (shares: number) => shares * SHARE_X;

/* ---------- the race ---------- */

export const RACE_MAX = 12;
export const onRace = (bid: number, ask: number, chance: number): Point => [
  (bid / RACE_MAX - 0.5) * 5.2,
  chance * 2,
  (0.5 - ask / RACE_MAX) * 3.8,
];
/** One race from five orders a side, in the flow of the paper, until one queue is empty. */
export const RACE: readonly (readonly [number, number])[] = (() => {
  const run = (seed: number) => {
    const u = seeded(seed);
    const at: [number, number][] = [[5, 5]];
    for (let [b, a] = [5, 5]; b > 0 && a > 0 && at.length < 80;) {
      const down = FLOW.market + FLOW.cancel * b;
      const up = FLOW.market + FLOW.cancel * a;
      const r = u() * (2 * FLOW.arrive + down + up);
      if (r < FLOW.arrive) b++;
      else if (r < 2 * FLOW.arrive) a++;
      else if (r < 2 * FLOW.arrive + down) b--;
      else a--;
      at.push([b, a]);
    }
    return at;
  };
  // A race that is long enough to follow and ends with the sell queue empty.
  for (let seed = 1; ; seed++) {
    const r = run(seed);
    const [b, a] = r[r.length - 1] ?? [0, 1];
    if (r.length >= 24 && r.length <= 40 && a === 0 && b >= 4) return r;
  }
})();
/** Both queues at `step` (0 to 1) of the race. */
export function raceAt(step: number): { bid: number; ask: number; up: number; event: number } {
  const x = clamp(step, 0, 1) * (RACE.length - 1);
  const i = Math.min(Math.floor(x), RACE.length - 2);
  const [b0, a0] = RACE[i] ?? [5, 5];
  const [b1, a1] = RACE[i + 1] ?? [5, 5];
  const bid = b0 + (b1 - b0) * (x - i);
  const ask = a0 + (a1 - a0) * (x - i);
  return { bid, ask, up: upChance(bid, ask), event: Math.round(x) };
}

/* ---------- fills, aftermath, impact, slices, bill ---------- */

export const ODDS_MAX = 10;
export const onOdds = (place: number, ask: number, chance: number): Point => [
  ((place - 1) / (ODDS_MAX - 1) - 0.5) * 5.2,
  chance * 2,
  (0.5 - (ask - 1) / (ODDS_MAX - 1)) * 3.8,
];
export const onAfter = (step: number, ticks: number, depth = 0): Point => [
  (step / AFTER_STEPS - 0.5) * 5.6,
  1.25 + clamp(ticks, -4, 4) * 0.3,
  depth,
];
export const SIZE_MAX = 100_000;
export const onImpact = (day: number, size: number, rupees = impactPath(size, day)): Point => [
  (day - 0.5) * 5.6,
  rupees * 1.7,
  (0.5 - size / SIZE_MAX) * 3.8,
];
export const buyingEnds = (size: number) => size / (PACE * 1_000_000);
export const HURRY_MAX = 6;
export const onSlice = (t: number, hurry: number, share = left(hurry, t)): Point => [
  (t - 0.5) * 5.6,
  share * 2,
  (hurry / HURRY_MAX - 0.5) * 3.8,
];

export const BILL = receipt(WANT);
export const onBill = (i: number, perShare: number): Point => [-2.75 + i * 0.86, perShare * 3.3, 0];
/** Bottom and height of bar `i` when `paid` (0 to 1) of the bill has been drawn. */
export function billBar(i: number, paid: number): { from: number; add: number } {
  const from = BILL.slice(0, i).reduce((s, c) => s + c.perShare, 0);
  return { from, add: (BILL[i]?.perShare ?? 0) * clamp(paid * (BILL.length + 1) - i, 0, 1) };
}

export const eaten = (p: OrderParams) => walk(Math.round(clamp(p.eat, 0, WANT)));
