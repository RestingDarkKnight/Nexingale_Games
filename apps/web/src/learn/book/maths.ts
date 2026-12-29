/** Sums for part 17: auctions, bounce, races between queues, bursts, and a market without thought. */
import { gaussian, seeded } from '@/journeys/maths';

import { Book, type Side } from './engine';

export interface Wish {
  readonly price: number;
  readonly size: number;
}

/** What could trade at one price. */
export const volumeAt = (buys: readonly Wish[], sells: readonly Wish[], p: number) =>
  Math.min(
    buys.reduce((s, o) => s + (o.price >= p ? o.size : 0), 0),
    sells.reduce((s, o) => s + (o.price <= p ? o.size : 0), 0),
  );
export const wanted = (buys: readonly Wish[], p: number) =>
  buys.reduce((s, o) => s + (o.price >= p ? o.size : 0), 0);
export const offered = (sells: readonly Wish[], p: number) =>
  sells.reduce((s, o) => s + (o.price <= p ? o.size : 0), 0);

/** The price at which most trades happen; among equals the one with the smallest leftover. */
export function clear(buys: readonly Wish[], sells: readonly Wish[]) {
  const prices = [...new Set([...buys, ...sells].map((o) => o.price))].sort((a, b) => a - b);
  let best = { price: 0, volume: 0, left: Infinity };
  for (const price of prices) {
    const volume = volumeAt(buys, sells, price);
    const left = Math.abs(wanted(buys, price) - offered(sells, price));
    if (volume > best.volume || (volume === best.volume && left < best.left))
      best = { price, volume, left };
  }
  return best;
}

/** Trades that jump between bid and ask around a wandering fair price. All in rupees. */
export function bounce(spread: number, vol: number, n: number, seed: number) {
  const draw = seeded(seed);
  let fair = 100;
  return Array.from({ length: n }, () => {
    fair += vol * gaussian(draw);
    return { fair, price: fair + (draw() < 0.5 ? spread / 2 : -spread / 2) };
  });
}
const mean = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

/** Roll’s spread from the covariance of neighbouring price changes. */
export function roll(prices: readonly number[]): number {
  const d = prices.slice(1).map((p, i) => p - (prices[i] ?? p));
  const m = mean(d);
  const cov = mean(d.slice(1).map((x, i) => (x - m) * ((d[i] ?? 0) - m)));
  return 2 * Math.sqrt(Math.max(-cov, 0));
}
/** Volatility per trade, measured from changes over k trades. */
export function signature(prices: readonly number[], k: number): number {
  const d: number[] = [];
  for (let i = k; i < prices.length; i++) d.push((prices[i] ?? 0) - (prices[i - k] ?? 0));
  return Math.sqrt(mean(d.map((x) => x * x)) / k);
}

/**
 * Chance that the ask queue empties before the bid queue, for every pair of sizes up to n.
 * Orders join at rate join, leave by trades at rate hit, and each cancels at rate leave.
 */
export function race(join: number, hit: number, leave: number, n = 24): number[][] {
  const p = Array.from({ length: n + 1 }, (_, b) =>
    Array.from({ length: n + 1 }, (_, a) => (a === 0 ? 1 : b === 0 ? 0 : b / (a + b))),
  );
  for (let round = 0; round < 4000; round++) {
    let moved = 0;
    for (let b = 1; b <= n; b++) {
      const row = p[b] ?? [];
      for (let a = 1; a <= n; a++) {
        const outB = hit + leave * b;
        const outA = hit + leave * a;
        const inB = b < n ? join : 0;
        const inA = a < n ? join : 0;
        const x =
          (outA * (row[a - 1] ?? 0) +
            outB * (p[b - 1]?.[a] ?? 0) +
            inA * (row[a + 1] ?? 0) +
            inB * (p[b + 1]?.[a] ?? 0)) /
          (outA + outB + inA + inB);
        moved = Math.max(moved, Math.abs(x - (row[a] ?? 0)));
        row[a] = x;
      }
    }
    if (moved < 1e-7) break;
  }
  return p;
}

/** Chance that an order at place m in the bid queue trades before the ask queue of size a empties. */
export function filled(join: number, hit: number, leave: number, m: number, a: number, n = 40) {
  const q = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j): number => (i === 0 ? 1 : j === 0 ? 0 : 0.5)),
  );
  for (let i = 1; i <= m; i++) {
    const row = q[i] ?? [];
    const ahead = hit + leave * (i - 1);
    for (let round = 0; round < 4000; round++) {
      let moved = 0;
      for (let j = 1; j <= n; j++) {
        const out = hit + leave * j;
        const more = j < n ? join : 0;
        const x =
          (ahead * (q[i - 1]?.[j] ?? 0) + out * (row[j - 1] ?? 0) + more * (row[j + 1] ?? 0)) /
          (ahead + out + more);
        moved = Math.max(moved, Math.abs(x - (row[j] ?? 0)));
        row[j] = x;
      }
      if (moved < 1e-9) break;
    }
  }
  return q[m]?.[a] ?? 0;
}

/** The race when queues are long and wander like Brownian motion with correlation rho. */
export function wedge(bid: number, ask: number, rho: number): number {
  const k = Math.sqrt((1 + rho) / (1 - rho));
  return 0.5 - Math.atan((k * (ask - bid)) / (ask + bid)) / (2 * Math.atan(k));
}
/** Shape of a deep book at distance x from the price, as a share of its level far away. */
export const deep = (x: number, scale: number) => 1 - Math.exp(-x / scale);

/** Times of events when each event raises the rate for a while. */
export function hawkes(calm: number, g: number, fade: number, until: number, seed: number) {
  const draw = seeded(seed);
  const times: number[] = [];
  let t = 0;
  let extra = 0;
  for (;;) {
    const top = calm + extra;
    const wait = -Math.log(1 - draw()) / top;
    t += wait;
    if (t > until) return times;
    extra *= Math.exp(-fade * wait);
    if (draw() * top < calm + extra) {
      times.push(t);
      extra += g * fade;
    }
  }
}
/** Variance over mean of counts in windows of a given width. One for a Poisson stream. */
export function clumping(times: readonly number[], until: number, width: number): number {
  const n = Math.floor(until / width);
  const counts = new Array<number>(n).fill(0);
  for (const t of times) {
    const i = Math.floor(t / width);
    if (i < n) counts[i] = (counts[i] ?? 0) + 1;
  }
  const m = mean(counts);
  return mean(counts.map((c) => (c - m) ** 2)) / m;
}
export const clumpingLaw = (g: number, fade: number, width: number) =>
  1 / (1 - g) ** 2 -
  ((g * (2 - g)) / ((1 - g) ** 3 * fade * width)) * (1 - Math.exp(-(1 - g) * fade * width));

/** Signs of market orders when m large orders, with sizes of a power law, are worked at once. */
export function splitting(tail: number, m: number, n: number, seed: number): number[] {
  const draw = seeded(seed);
  const fresh = () => ({
    sign: draw() < 0.5 ? 1 : -1,
    left: Math.ceil((1 - draw()) ** (-1 / tail)),
  });
  const active = Array.from({ length: m }, fresh);
  return Array.from({ length: n }, () => {
    const i = Math.floor(draw() * m);
    const job = active[i] ?? fresh();
    job.left--;
    if (job.left <= 0) active[i] = fresh();
    return job.sign;
  });
}
export function memory(signs: readonly number[], lag: number): number {
  let s = 0;
  for (let i = lag; i < signs.length; i++) s += (signs[i] ?? 0) * (signs[i - lag] ?? 0);
  return s / (signs.length - lag);
}

export interface Rates {
  /** New limit orders at each price, per second. */
  readonly join: number;
  /** Market orders on each side, per second. */
  readonly hit: number;
  /** Cancellations of each waiting order, per second. */
  readonly leave: number;
}

/** A market whose traders act at random. Limit orders fall within `reach` ticks of the other side. */
export class RandomMarket {
  readonly book = new Book();
  readonly mids: number[] = [];
  events = 0;
  trades = 0;
  spreadSum = 0;
  time = 0;
  private readonly draw: () => number;

  constructor(
    private rates: Rates,
    seed: number,
    readonly reach = 12,
  ) {
    this.draw = seeded(seed);
    for (let k = 1; k <= reach; k++) {
      this.book.limit('buy', 1000 - k, 1);
      this.book.limit('sell', 1000 + k, 1);
    }
  }

  step(rates = this.rates) {
    this.rates = rates;
    const { book, reach, draw } = this;
    const { waiting } = book;
    const joinAll = 2 * reach * rates.join;
    const total = joinAll + 2 * rates.hit + rates.leave * waiting.length;
    const wait = -Math.log(1 - draw()) / total;
    this.time += wait;
    this.spreadSum += wait * this.spread;
    const u = draw() * total;
    const side: Side = draw() < 0.5 ? 'buy' : 'sell';
    if (u < joinAll) {
      const far = 1 + Math.floor(draw() * reach);
      if (side === 'buy') book.limit('buy', this.ask - far, 1);
      else book.limit('sell', this.bid + far, 1);
    } else if (u < joinAll + 2 * rates.hit) {
      if (book.prices(side === 'buy' ? 'sell' : 'buy').length > 1 || this.lastDepth(side) > 1) {
        book.market(side, 1);
        this.trades++;
      }
    } else {
      const id = waiting[Math.floor(draw() * waiting.length)] ?? 0;
      const order = book.get(id);
      if (order && (book.prices(order.side).length > 1 || this.lastDepth(order.side, true) > 1))
        book.cancel(id);
    }
    this.events++;
    this.mids.push((this.bid + this.ask) / 2);
  }
  /** Never lets one side run dry. */
  private lastDepth(side: Side, own = false) {
    const from = own ? side : side === 'buy' ? 'sell' : 'buy';
    return this.book.depth(from, this.book.best(from) ?? 0);
  }
  get bid() {
    return this.book.best('buy') ?? 0;
  }
  get ask() {
    return this.book.best('sell') ?? 0;
  }
  get spread() {
    return this.ask - this.bid;
  }
}
