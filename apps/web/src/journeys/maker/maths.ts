/**
 * The numbers behind "Inside a market maker". Quotes and the simulated day follow Avellaneda and
 * Stoikov (2008) with their own parameters, so their table 1 can be checked. The informed-trader
 * part is Glosten and Milgrom (1985) with two possible values. Pure functions; no scene code.
 */
import { clamp, gaussian, seeded } from '../maths';

/* ---------- Avellaneda and Stoikov's setting ---------- */

/** Price, day length, usual daily move in rupees, order flow at the mid per day, and its decay. */
export const S0 = 100;
export const VOL = 2;
export const FLOW = 140;
export const DECAY = 1.5;
/** How much this maker dislikes risk (γ). */
export const FEAR = 0.1;
export const STEPS = 200;

/** Orders per day that reach a quote this far from the mid. */
export const arrivals = (distance: number) => FLOW * Math.exp(-DECAY * distance);
/** Average earnings per day from one side, before any risk. */
export const income = (distance: number) => distance * arrivals(distance);
export const BEST_DISTANCE = 1 / DECAY;

/** The usual swing in value of `q` shares held for `time` days. */
export const swing = (q: number, time: number, vol = VOL) => Math.abs(q) * vol * Math.sqrt(time);

/** Reservation price: what the share is worth to someone already holding `q`. */
export const fairTo = (q: number, time: number, fear = FEAR, vol = VOL, price = S0) =>
  price - q * fear * vol ** 2 * time;
/** Avellaneda and Stoikov's total spread. */
export const bestSpread = (time: number, fear = FEAR, vol = VOL, k = DECAY) =>
  fear * vol ** 2 * time + (fear < 1e-6 ? 2 / k : (2 / fear) * Math.log(1 + fear / k));

/* ---------- a simulated day ---------- */

export interface Rules {
  readonly fear: number;
  /** Shift both quotes against the inventory. */
  readonly lean: boolean;
  readonly vol: number;
  /** Share of callers who know where the price goes next. */
  readonly informed: number;
  /** Stop adding at this many shares. */
  readonly limit: number;
  /** Close everything and go home once this much of the day’s best profit is gone. */
  readonly stop: number;
  readonly crash: boolean;
}
export const PLAIN: Rules = {
  fear: FEAR,
  lean: false,
  vol: VOL,
  informed: 0,
  limit: Infinity,
  stop: Infinity,
  crash: false,
};

/** How far the price moves after a caller who knows, and what each trade costs to clear. */
export const KNOWS = 1;
export const FEE = 0.05;
export const CRASH = { from: 0.55, to: 0.7, fall: 9, sellers: 4 };

export interface Moment {
  readonly t: number;
  readonly price: number;
  readonly bid: number;
  readonly ask: number;
  readonly q: number;
  readonly profit: number;
  /** Whether we bought or sold in this step, and trades so far. */
  readonly bought: boolean;
  readonly sold: boolean;
  readonly trades: number;
}
export interface Day {
  readonly path: readonly Moment[];
  readonly q: number;
  readonly profit: number;
  readonly trades: number;
  /** Profit = spread − picked + drift, before fees: what the quotes earned against the mid, */
  readonly spread: number;
  /** what callers who knew took back, */
  readonly picked: number;
  /** and what the price did to the shares held. */
  readonly drift: number;
}

export function day(rules: Rules, u: () => number, keep = true): Day {
  const dt = 1 / STEPS;
  const path: Moment[] = [];
  let [price, cash, q, trades, spread, picked, drift] = [S0, 0, 0, 0, 0, 0, 0];
  let [shut, peak] = [false, 0];
  for (let i = 0; i < STEPS; i++) {
    const left = 1 - i * dt;
    const centre = rules.lean ? fairTo(q, left, rules.fear, rules.vol, price) : price;
    const half = bestSpread(left, rules.fear, rules.vol) / 2;
    const [bid, ask] = [centre - half, centre + half];
    const falling = rules.crash && i * dt >= CRASH.from && i * dt < CRASH.to;
    const buyers = falling ? 0 : 1;
    const sellers = falling ? CRASH.sellers : 1;
    // The random numbers are drawn in the same order whatever the rules, so days compare fairly.
    const [uBid, uAsk, uWhoBid, uWhoAsk] = [u(), u(), u(), u()];
    const z = gaussian(u);
    const weBuy = !shut && q < rules.limit && uBid < sellers * arrivals(price - bid) * dt;
    const weSell = !shut && q > -rules.limit && uAsk < buyers * arrivals(ask - price) * dt;
    let push = 0;
    if (weBuy) {
      q++;
      cash -= bid;
      trades++;
      spread += price - bid;
      if (uWhoBid < rules.informed) push -= KNOWS;
    }
    if (weSell) {
      q--;
      cash += ask;
      trades++;
      spread += ask - price;
      if (uWhoAsk < rules.informed) push += KNOWS;
    }
    const move =
      rules.vol * Math.sqrt(dt) * z - (falling ? (CRASH.fall * dt) / (CRASH.to - CRASH.from) : 0);
    picked -= q * push;
    drift += q * move;
    price += push + move;
    peak = Math.max(peak, cash + q * price);
    if (!shut && cash + q * price < peak - rules.stop) {
      // Selling out in a hurry pays half a spread a share.
      cash += q * price - Math.abs(q) * half;
      spread -= Math.abs(q) * half;
      q = 0;
      shut = true;
    }
    if (keep)
      path.push({
        t: (i + 1) * dt,
        price,
        bid,
        ask,
        q,
        profit: cash + q * price,
        bought: weBuy,
        sold: weSell,
        trades,
      });
  }
  return { path, q, profit: cash + q * price, trades, spread, picked, drift };
}

export function days(rules: Rules, n: number, seed: number): readonly Day[] {
  const u = seeded(seed);
  return Array.from({ length: n }, () => day(rules, u, false));
}

const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
export function spreadOf(xs: readonly number[]): { mean: number; sd: number } {
  const m = mean(xs);
  return { mean: m, sd: Math.sqrt(mean(xs.map((x) => (x - m) ** 2))) };
}
export const average = (ds: readonly Day[], of: (d: Day) => number) => mean(ds.map(of));

/* ---------- informed traders ---------- */

/** The share is worth one of these by tonight. */
export const LOW = 98;
export const HIGH = 102;
/** The rest buy or sell on a coin flip. */
const buyIf = (high: boolean, informed: number) => (high ? 1 + informed : 1 - informed) / 2;

/** Chance of HIGH after seeing one trade. */
export function update(belief: number, informed: number, buy: boolean): number {
  const h = belief * buyIf(buy, informed);
  const l = (1 - belief) * buyIf(!buy, informed);
  return h + l === 0 ? belief : h / (h + l);
}
export const worth = (belief: number) => LOW + (HIGH - LOW) * belief;
/** Quotes that break even on average: the value given the trade that hits them. */
export const honestAsk = (belief: number, informed: number) =>
  worth(update(belief, informed, true));
export const honestBid = (belief: number, informed: number) =>
  worth(update(belief, informed, false));
export const honestSpread = (belief: number, informed: number) =>
  honestAsk(belief, informed) - honestBid(belief, informed);

export const CALLERS = 60;
/** Beliefs after each trade when the share is really worth HIGH. */
export function learning(informed: number, u: () => number): readonly number[] {
  let belief = 0.5;
  return [
    belief,
    ...Array.from({ length: CALLERS }, () => {
      belief = update(belief, informed, u() < buyIf(true, informed));
      return belief;
    }),
  ];
}

/* ---------- the game ---------- */

/**
 * The value of one small step of quoting while holding `q`: what each side earns, plus what the
 * trade does to a risk penalty of γσ²τq²/2. It is the same trade-off as above, small enough to
 * solve exactly: each side sits 1/k from the price at which that trade is neutral.
 */
export interface Spot {
  readonly q: number;
  /** Part of the day still to go. */
  readonly time: number;
  readonly vol: number;
}
export const GAME_FEAR = 0.05;
export const FAR = 2.5;
export const ROUNDS = 8;
const weight = (s: Spot) => (GAME_FEAR * s.vol ** 2 * s.time) / 2;
/** What holding one more (bid) or one fewer (ask) share is worth, risk alone. */
const relief = (s: Spot) => ({
  bid: -weight(s) * (2 * s.q + 1),
  ask: weight(s) * (2 * s.q - 1),
});
export interface Quote {
  readonly bid: number;
  readonly ask: number;
}
export function bestQuote(s: Spot): Quote {
  const r = relief(s);
  return {
    bid: clamp(BEST_DISTANCE - r.bid, 0, FAR),
    ask: clamp(BEST_DISTANCE - r.ask, 0, FAR),
  };
}
export function value(s: Spot, quote: Quote): number {
  const r = relief(s);
  return arrivals(quote.bid) * (quote.bid + r.bid) + arrivals(quote.ask) * (quote.ask + r.ask);
}
export const SAME: Quote = { bid: BEST_DISTANCE, ask: BEST_DISTANCE };

/** Eight positions: long, short and flat, early and late, calm and wild. */
export function spots(seed: number): readonly Spot[] {
  const u = seeded(seed);
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(u() * xs.length)] as T;
  const sizes = [0, 2, -2, 3, -3, 4, -4, pick([-1, 1, 5, -5])];
  for (let i = sizes.length - 1; i > 0; i--) {
    const j = Math.floor(u() * (i + 1));
    [sizes[i], sizes[j]] = [sizes[j] ?? 0, sizes[i] ?? 0];
  }
  return sizes.map((q) => ({ q, time: pick([0.25, 0.5, 0.75, 1]), vol: pick([1, 2, 2.5]) }));
}
/** Share of the best possible value your quotes would earn on average, 0 to 100. */
export function score(all: readonly Spot[], quotes: readonly Quote[]): number {
  const got = all.reduce((s, x, i) => s + value(x, quotes[i] ?? SAME), 0);
  const top = all.reduce((s, x) => s + value(x, bestQuote(x)), 0);
  return Math.round(100 * clamp(got / top, 0, 1));
}
