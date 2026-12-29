/**
 * The maths behind "Life of an order". Pure functions; journeys.order.test.ts checks them against
 * published tables, closed forms and simulation. Prices in rupees, sizes in shares unless noted.
 */
import { clamp, seeded } from '../maths';

/* ---------- the book of the story ---------- */

/** NSE quotes shares priced ₹251 to ₹1,000 in steps of 5 paise. */
export const TICK = 0.05;
export const BEST_BID = 500;
export const BEST_ASK = 500.05;
export const MID = (BEST_BID + BEST_ASK) / 2;
/** What you set out to buy. */
export const WANT = 1000;

/** Shares waiting at each price, best first. */
export const BIDS = [900, 1300, 1700, 1500, 1900, 1400, 1600, 1200] as const;
export const ASKS = [400, 700, 1100, 1600, 1300, 1800, 1500, 1400] as const;

export const askPrice = (level: number) => BEST_ASK + level * TICK;
export const bidPrice = (level: number) => BEST_BID - level * TICK;

export interface Fill {
  readonly filled: number;
  readonly average: number;
  readonly last: number;
  /** Shares taken from each level. */
  readonly taken: readonly number[];
}

/** A market buy of `size` shares walks up the sell side, best price first. */
export function walk(size: number, asks: readonly number[] = ASKS): Fill {
  let left = size;
  let paid = 0;
  let last = BEST_ASK;
  const taken = asks.map((q, i) => {
    const n = Math.min(q, Math.max(left, 0));
    if (n > 0) last = askPrice(i);
    left -= n;
    paid += n * askPrice(i);
    return n;
  });
  const filled = size - Math.max(left, 0);
  return { filled, average: filled > 0 ? paid / filled : BEST_ASK, last, taken };
}

/* ---------- the wait on the wire ---------- */

/** Daily volatility of the share, as a fraction, and trading seconds in an NSE day (9:15 to 3:30). */
export const DAY_VOL = 0.015;
export const DAY_SECONDS = 22_500;
/** The usual price move over `ms` milliseconds. */
export const driftIn = (ms: number) => MID * DAY_VOL * Math.sqrt(ms / 1000 / DAY_SECONDS);

/* ---------- queues: Cont, Stoikov and Talreja (2010) ---------- */

/** Orders per second at the best price: their estimates for one Tokyo share (their table 2). */
export const FLOW = { arrive: 1.85, market: 0.94, cancel: 0.71 } as const;
const A_MAX = 60;

/**
 * Chance that your resting buy order fills before the sell queue empties and the price steps up.
 * `place` counts you: 1 = front of the queue. Orders ahead leave by trading or cancelling; the sell
 * queue also grows. Solved exactly, one place at a time (a tridiagonal system each).
 */
function solveFills(places: number): readonly (readonly number[])[] {
  const { arrive, market, cancel } = FLOW;
  const rows: number[][] = [new Array<number>(A_MAX + 2).fill(1)];
  for (let b = 1; b <= places; b++) {
    const ahead = rows[b - 1] ?? [];
    const step = market + cancel * (b - 1);
    const c: number[] = [0];
    const d: number[] = [0];
    for (let a = 1; a <= A_MAX; a++) {
      const down = market + cancel * a;
      const up = a < A_MAX ? arrive : 0;
      const m = up + down + step - down * (c[a - 1] ?? 0);
      c[a] = up / m;
      d[a] = (step * (ahead[a] ?? 1) + down * (d[a - 1] ?? 0)) / m;
    }
    const row = new Array<number>(A_MAX + 2).fill(0);
    for (let a = A_MAX; a >= 1; a--) row[a] = (d[a] ?? 0) + (c[a] ?? 0) * (row[a + 1] ?? 0);
    rows.push(row);
  }
  return rows;
}
export const Q_MAX = 12;
let fills: ReturnType<typeof solveFills> | null = null;
/** Between whole orders it reads off the straight line. */
export function fillChance(place: number, askQueue: number): number {
  fills ??= solveFills(Q_MAX);
  const b = clamp(place, 0, Q_MAX);
  const a = clamp(askQueue, 0, A_MAX);
  const [b0, a0] = [Math.floor(b), Math.floor(a)];
  const at = (i: number, j: number) => fills?.[Math.min(i, Q_MAX)]?.[j] ?? 0;
  const [u, v] = [b - b0, a - a0];
  return (
    (1 - u) * ((1 - v) * at(b0, a0) + v * at(b0, a0 + 1)) +
    u * ((1 - v) * at(b0 + 1, a0) + v * at(b0 + 1, a0 + 1))
  );
}

/** Chance the next price step is up, for queues that move like coin flips (Cont and de Larrard). */
export const upChance = (bidQueue: number, askQueue: number) =>
  (2 / Math.PI) * Math.atan2(bidQueue, askQueue);

/* ---------- take or rest ---------- */

/** Costs in ticks from the mid, with the spread at one tick. */
export const TAKE_COST = 0.5;
/** Missing a fill means chasing: buying one tick higher than the old ask. */
export const CHASE = 1.5;
export const restCost = (fill: number, chase = CHASE) => -0.5 * fill + chase * (1 - fill);
/** The fill chance at which resting and taking cost the same. */
export const breakEven = (chase = CHASE) => (chase - TAKE_COST) / (chase + 0.5);

/* ---------- after the fill ---------- */

export interface Aftermath {
  /** Ticks from the mid at the moment it is watched, sampled every `STEP` seconds. */
  readonly path: readonly number[];
  readonly filled: boolean;
}
export const STEP = 0.25;
export const AFTER_STEPS = 40;

/** Fresh queue after a price step: 1 to 8 orders, evenly likely. */
const fresh = (u: () => number) => 1 + Math.floor(u() * 8);

/**
 * One life of a resting buy: start at `place` with `askQueue` opposite, wait, and then watch the mid
 * for ten seconds. When it does not fill, watching starts at the step up.
 */
function live(u: () => number, place: number, askQueue: number): Aftermath {
  const { arrive, market, cancel } = FLOW;
  const wait = (rate: number) => -Math.log(1 - u()) / rate;
  let ahead = place - 1;
  let behind = 0;
  let ask = askQueue;
  let filled = false;
  for (;;) {
    const rates = [
      market,
      cancel * ahead,
      arrive,
      cancel * behind,
      arrive,
      market + cancel * ask,
    ] as const;
    let r = u() * rates.reduce((x, y) => x + y, 0);
    const event = rates.findIndex((x) => (r -= x) < 0);
    if (event === 0) {
      if (ahead === 0) {
        filled = true;
        break;
      }
      ahead--;
    } else if (event === 1) ahead--;
    else if (event === 2) behind++;
    else if (event === 3) behind--;
    else if (event === 4) ask++;
    else ask--;
    if (ask <= 0) break;
  }
  // Then the plain book goes on without you.
  let mid = filled ? 0 : 1;
  let bid = filled ? behind : fresh(u);
  if (!filled) ask = fresh(u);
  const path: number[] = [];
  let t = 0;
  const settle = () => {
    if (bid <= 0) {
      mid--;
      bid = fresh(u);
      ask = fresh(u);
    } else if (ask <= 0) {
      mid++;
      bid = fresh(u);
      ask = fresh(u);
    }
  };
  settle();
  while (path.length <= AFTER_STEPS) {
    const down = market + cancel * bid;
    const drop = market + cancel * ask;
    const total = 2 * arrive + down + drop;
    const next = t + wait(total);
    while (path.length <= AFTER_STEPS && path.length * STEP < next) path.push(mid);
    t = next;
    const r = u() * total;
    if (r < arrive) bid++;
    else if (r < 2 * arrive) ask++;
    else if (r < 2 * arrive + down) bid--;
    else ask--;
    settle();
  }
  return { path, filled };
}

export const REGRET_START = { place: 5, ask: 5 } as const;
export interface Regret {
  readonly lives: readonly Aftermath[];
  /** Average ticks from the old mid at each step after a fill. */
  readonly afterFill: readonly number[];
  readonly afterMiss: readonly number[];
  readonly fillShare: number;
}
let regrets: Regret | null = null;
export function regret(count = 6000): Regret {
  if (regrets) return regrets;
  const u = seeded(21);
  const lives = Array.from({ length: count }, () => live(u, REGRET_START.place, REGRET_START.ask));
  const mean = (rows: readonly Aftermath[]) =>
    Array.from(
      { length: AFTER_STEPS + 1 },
      (_, i) => rows.reduce((s, r) => s + (r.path[i] ?? 0), 0) / rows.length,
    );
  const yes = lives.filter((l) => l.filled);
  regrets = {
    lives,
    afterFill: mean(yes),
    afterMiss: mean(lives.filter((l) => !l.filled)),
    fillShare: yes.length / count,
  };
  return regrets;
}

/* ---------- impact: the square-root law and its path ---------- */

/** Shares traded on a usual day, and the law's constant (Bouchaud et al. give about 0.5). */
export const DAY_VOLUME = 1_000_000;
export const IMPACT_Y = 0.5;
/** Peak move in rupees after buying `size` shares over a day or less. */
export const peakImpact = (size: number) =>
  IMPACT_Y * DAY_VOL * MID * Math.sqrt(Math.max(size, 0) / DAY_VOLUME);

/**
 * Average path while buying at a steady 10% of the day's volume, from the propagator with a memory
 * that fades like 1/√t: it climbs like √t and slides back once the buying stops. `day` is in days.
 */
export const PACE = 0.1;
export function impactPath(size: number, day: number): number {
  if (size <= 0 || day <= 0) return 0;
  const end = size / (PACE * DAY_VOLUME);
  const top = peakImpact(size);
  return top * (Math.sqrt(day / end) - Math.sqrt(Math.max(day - end, 0) / end));
}

/* ---------- slicing: Almgren and Chriss (2000) ---------- */

export const BIG = 50_000;
/**
 * Cost per share of trading at one share a day. Set so that an even all-day schedule for BIG pays
 * two thirds of the square-root peak, the average along a √t climb.
 */
export const ETA = ((2 / 3) * peakImpact(BIG)) / BIG;
/** Rupees a day per share. */
export const SIGMA = DAY_VOL * MID;

/** Share of the order left at time `t` (0 to 1 of the day). `hurry` is κT: 0 is an even pace. */
export function left(hurry: number, t: number): number {
  if (hurry < 1e-3) return 1 - t;
  return Math.sinh(hurry * (1 - t)) / Math.sinh(hurry);
}

export interface Plan {
  /** Expected impact cost, rupees. */
  readonly cost: number;
  /** Standard deviation of the cost, rupees. */
  readonly risk: number;
}

/** The whole-order cost and its spread, in closed form. `vol` scales the usual volatility. */
export function plan(hurry: number, size = BIG, vol = 1): Plan {
  let speed = 1; // ∫ (dx/dt)² dt
  let held = 1 / 3; // ∫ x² dt
  if (hurry >= 1e-3) {
    const s2 = Math.sinh(hurry) ** 2;
    const wave = Math.sinh(2 * hurry) / (4 * hurry);
    speed = (hurry ** 2 * (wave + 0.5)) / s2;
    held = (wave - 0.5) / s2;
  }
  return { cost: ETA * size ** 2 * speed, risk: SIGMA * vol * size * Math.sqrt(held) };
}
/** The hurry that a trader with risk aversion `lambda` (per rupee) should choose. */
export const bestHurry = (lambda: number, vol = 1) =>
  Math.sqrt((lambda * (SIGMA * vol) ** 2) / ETA);

/* ---------- the receipt ---------- */

/** NSE equity delivery, buy side, checked December 2026. Fractions of the value traded. */
export const RATES = {
  stt: 0.001,
  stamp: 0.00015,
  exchange: 0.0000307,
  sebi: 0.000001,
  gst: 0.18,
} as const;

export interface Charge {
  readonly name: string;
  readonly perShare: number;
}
/** Everything between the price you saw and the price you paid, per share. No brokerage. */
export function receipt(size = WANT): readonly Charge[] {
  const { average } = walk(size);
  const fees = average * (RATES.exchange + RATES.sebi);
  return [
    { name: 'Half the spread', perShare: BEST_ASK - MID },
    { name: 'Walking the book', perShare: average - BEST_ASK },
    { name: 'Securities tax', perShare: average * RATES.stt },
    { name: 'Stamp duty', perShare: average * RATES.stamp },
    { name: 'Exchange, SEBI, GST', perShare: fees * (1 + RATES.gst) },
  ];
}
export const receiptTotal = (size = WANT) => receipt(size).reduce((s, c) => s + c.perShare, 0);

/* ---------- the game: take or rest ---------- */

export const ROUNDS = 10;
export interface Deal {
  /** Where you would stand in the bid queue, counting you. */
  readonly place: number;
  readonly ask: number;
  /** What a miss costs, in ticks above the mid. */
  readonly chase: number;
  readonly fill: number;
  /** Expected cost of each choice, in ticks. */
  readonly rest: number;
  /** The draw that settles it, fixed before you choose. */
  readonly luck: number;
}
export type Choice = 'take' | 'rest';

/** Ten books. Near-ties are redrawn, so every round has a clear better choice. */
export function deals(seed: number): readonly Deal[] {
  const u = seeded(seed);
  const out: Deal[] = [];
  while (out.length < ROUNDS) {
    const place = 1 + Math.floor(u() * 8);
    const ask = 1 + Math.floor(u() * 10);
    const chase = [1.5, 1.5, 2.5, 4][Math.floor(u() * 4)] ?? CHASE;
    const fill = fillChance(place, ask);
    const rest = restCost(fill, chase);
    const luck = u();
    if (Math.abs(rest - TAKE_COST) < 0.12) continue;
    // Keep the two answers in balance: neither may lead by more than two.
    const lean = out.reduce((s, d) => s + (d.rest < TAKE_COST ? 1 : -1), 0);
    if (Math.abs(lean + (rest < TAKE_COST ? 1 : -1)) > 2) continue;
    out.push({ place, ask, chase, fill, rest, luck });
  }
  return out;
}
export const best = (d: Deal): Choice => (d.rest < TAKE_COST ? 'rest' : 'take');
/** What the choice really cost, once the draw is known. */
export const settled = (d: Deal, c: Choice) =>
  c === 'take' ? TAKE_COST : d.luck < d.fill ? -0.5 : d.chase;
export const expected = (d: Deal, c: Choice) => (c === 'take' ? TAKE_COST : d.rest);

/** 100 for the better choice every time, 0 for the worse one every time. Luck does not count. */
export function score(ds: readonly Deal[], picks: readonly Choice[]): number {
  let lost = 0;
  let could = 0;
  ds.forEach((d, i) => {
    const gap = Math.abs(d.rest - TAKE_COST);
    could += gap;
    if (picks[i] !== best(d)) lost += gap;
  });
  return Math.round(100 * (1 - lost / could));
}
