/** A small exchange: price first, then time, as on NSE. Prices are whole ticks. */
export type Side = 'buy' | 'sell';
export const other = (side: Side): Side => (side === 'buy' ? 'sell' : 'buy');

export interface Order {
  readonly id: number;
  readonly side: Side;
  readonly price: number;
  size: number;
}
export interface Trade {
  readonly price: number;
  readonly size: number;
  /** The waiting order that was hit. */
  readonly maker: number;
}

export class Book {
  private readonly levels = {
    buy: new Map<number, Order[]>(),
    sell: new Map<number, Order[]>(),
  };
  private readonly where = new Map<number, Order>();
  private next = 1;

  /** Highest buy or lowest sell price, or undefined when nobody waits. */
  best(side: Side): number | undefined {
    let found: number | undefined;
    for (const p of this.levels[side].keys())
      if (found === undefined || (side === 'buy' ? p > found : p < found)) found = p;
    return found;
  }

  queue(side: Side, price: number): readonly Order[] {
    return this.levels[side].get(price) ?? [];
  }
  depth(side: Side, price: number): number {
    return this.queue(side, price).reduce((s, o) => s + o.size, 0);
  }
  /** Prices with somebody waiting, best first. */
  prices(side: Side): number[] {
    return [...this.levels[side].keys()].sort((a, b) => (side === 'buy' ? b - a : a - b));
  }
  get waiting(): readonly number[] {
    return [...this.where.keys()];
  }
  get(id: number): Order | undefined {
    return this.where.get(id);
  }

  /** Trades at once whatever crosses, and lets the rest wait. */
  limit(side: Side, price: number, size: number): { id: number; trades: Trade[] } {
    const id = this.next++;
    const trades = this.match(side, size, price);
    const left = size - trades.reduce((s, t) => s + t.size, 0);
    if (left > 0) {
      const order: Order = { id, side, price, size: left };
      const level = this.levels[side].get(price);
      if (level) level.push(order);
      else this.levels[side].set(price, [order]);
      this.where.set(id, order);
    }
    return { id, trades };
  }

  /** Takes the best prices until the size is filled or nobody is left. */
  market(side: Side, size: number): Trade[] {
    return this.match(side, size, side === 'buy' ? Infinity : -Infinity);
  }

  cancel(id: number): boolean {
    const order = this.where.get(id);
    if (!order) return false;
    this.remove(order);
    return true;
  }

  private remove(order: Order) {
    const level = this.levels[order.side].get(order.price);
    level?.splice(level.indexOf(order), 1);
    if (level?.length === 0) this.levels[order.side].delete(order.price);
    this.where.delete(order.id);
  }

  private match(side: Side, size: number, worst: number): Trade[] {
    const trades: Trade[] = [];
    const from = other(side);
    let left = size;
    while (left > 0) {
      const price = this.best(from);
      if (price === undefined || (side === 'buy' ? price > worst : price < worst)) break;
      const maker = this.queue(from, price)[0];
      if (!maker) break;
      const n = Math.min(left, maker.size);
      trades.push({ price, size: n, maker: maker.id });
      maker.size -= n;
      left -= n;
      if (maker.size === 0) this.remove(maker);
    }
    return trades;
  }
}

/** Mean price of a set of trades. */
export function meanPrice(trades: readonly Trade[]): number {
  const n = trades.reduce((s, t) => s + t.size, 0);
  return trades.reduce((s, t) => s + t.size * t.price, 0) / n;
}
