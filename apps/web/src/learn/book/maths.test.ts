import { describe, expect, it } from 'vitest';

import { seeded } from '@/journeys/maths';

import { Book, meanPrice } from './engine';
import {
  RandomMarket,
  bounce,
  clear,
  clumping,
  clumpingLaw,
  deep,
  filled,
  hawkes,
  memory,
  race,
  roll,
  signature,
  splitting,
  wedge,
} from './maths';

const mean = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

describe('the exchange', () => {
  const fresh = () => {
    const book = new Book();
    book.limit('buy', 9995, 100);
    book.limit('sell', 10005, 200);
    book.limit('sell', 10010, 200);
    book.limit('sell', 10015, 400);
    return book;
  };
  it('walks the book as in the text', () => {
    const book = fresh();
    expect(meanPrice(book.market('buy', 500))).toBeCloseTo(10009, 9);
    expect(book.best('sell')).toBe(10015);
    expect(book.depth('sell', 10015)).toBe(300);
  });
  it('serves the older order first', () => {
    const book = new Book();
    const a = book.limit('buy', 100, 100).id;
    const b = book.limit('buy', 100, 500).id;
    expect(book.market('sell', 300)).toEqual([
      { price: 100, size: 100, maker: a },
      { price: 100, size: 200, maker: b },
    ]);
    expect(book.get(b)?.size).toBe(300);
    expect(book.cancel(b)).toBe(true);
    expect(book.cancel(b)).toBe(false);
    expect(book.best('buy')).toBeUndefined();
  });
  it('lets the rest of a crossing limit order wait', () => {
    const book = fresh();
    const { id, trades } = book.limit('buy', 10005, 350);
    expect(trades).toHaveLength(1);
    expect(book.get(id)?.size).toBe(150);
    expect(book.best('buy')).toBe(10005);
    expect(book.best('sell')).toBe(10010);
  });
  it('stops when nobody is left', () => {
    const book = fresh();
    expect(book.market('buy', 5000).reduce((s, t) => s + t.size, 0)).toBe(800);
    expect(book.best('sell')).toBeUndefined();
  });
});

describe('auction and bounce', () => {
  const buys = [104, 103, 102, 101, 100].map((price, i) => ({
    price,
    size: [3, 5, 4, 6, 5][i] ?? 0,
  }));
  const sells = [99, 100, 101, 102, 103].map((price, i) => ({
    price,
    size: [4, 3, 4, 5, 6][i] ?? 0,
  }));
  it('finds the price of the text', () => {
    expect(clear(buys, sells)).toMatchObject({ price: 102, volume: 12 });
    expect(clear([...buys, { price: 104, size: 10 }], sells)).toMatchObject({
      price: 103,
      volume: 18,
    });
  });
  it('reads the spread from trades', () => {
    const p = bounce(0.1, 0.02, 100000, 1).map((d) => d.price);
    expect(roll(p)).toBeCloseTo(0.1, 2);
    expect(signature(p, 1) ** 2 / (0.0004 + 0.005)).toBeCloseTo(1, 1);
    expect(signature(p, 100) / 0.02).toBeCloseTo(Math.sqrt(1.125), 1);
  });
});

describe('queues', () => {
  it('gives the chances that Cont, Stoikov and Talreja print', () => {
    const u = race(1.85, 0.94, 0.71, 30);
    expect(u[1]?.[2]).toBeCloseTo(0.336, 2);
    expect(u[5]?.[1]).toBeCloseTo(0.812, 2);
    expect(u[3]?.[5]).toBeCloseTo(0.391, 2);
    expect((u[2]?.[4] ?? 0) + (u[4]?.[2] ?? 0)).toBeCloseTo(1, 4);
  });
  it('is close to the angle for long queues that only wander', () => {
    const u = race(1, 1, 0, 60);
    expect(u[5]?.[10]).toBeCloseTo(wedge(5, 10, 0), 2);
    expect(wedge(300, 900, 0)).toBeCloseTo(0.205, 3);
    expect(wedge(300, 900, 0)).toBeCloseTo((2 / Math.PI) * Math.atan(1 / 3), 12);
    expect(wedge(300, 900, -0.7)).toBeCloseTo(0.24, 2);
    expect(wedge(300, 900, -0.9999)).toBeCloseTo(0.25, 3);
  });
  it('knows what a place in the queue is worth', () => {
    expect(filled(1.85, 0.94, 0.71, 1, 3)).toBeCloseTo(0.79, 2);
    expect(filled(1.85, 0.94, 0.71, 8, 3)).toBeCloseTo(0.38, 2);
    const draw = seeded(5);
    let done = 0;
    for (let i = 0; i < 40000; i++) {
      let [m, a] = [2, 1];
      while (m > 0 && a > 0) {
        const [bid, ask] = [0.94 + 0.71 * (m - 1), 0.94 + 0.71 * a];
        const u = draw() * (bid + ask + 1.85);
        if (u < bid) m--;
        else if (u < bid + ask) a--;
        else a++;
      }
      if (m === 0) done++;
    }
    expect(done / 40000).toBeCloseTo(filled(1.85, 0.94, 0.71, 2, 1), 1);
  });
});

describe('order flow', () => {
  it('has the rate and the bursts of the formulas', () => {
    const times = hawkes(0.4, 0.6, 1, 100000, 2);
    expect(times.length / 100000).toBeCloseTo(1, 1);
    expect(clumping(times, 100000, 50) / clumpingLaw(0.6, 1, 50)).toBeCloseTo(1, 1);
    expect(clumpingLaw(0.8, 1, 1e6)).toBeCloseTo(25, 2);
    expect(clumping(hawkes(1, 0, 1, 100000, 3), 100000, 50)).toBeCloseTo(1, 1);
  });
  it('remembers when large jobs are split', () => {
    const c = (lag: number) =>
      mean([1, 2, 3, 4, 5].map((s) => memory(splitting(1.5, 1, 100000, s), lag)));
    expect(Math.log(c(8) / c(128)) / Math.log(16)).toBeGreaterThan(0.35);
    expect(Math.log(c(8) / c(128)) / Math.log(16)).toBeLessThan(0.65);
    expect(Math.abs(memory(splitting(4, 1, 100000, 2), 64))).toBeLessThan(0.02);
  });
});

describe('the random market', () => {
  const run = (join: number, hit: number, leave: number) => {
    const worlds = [1, 2, 3, 4].map((s) => {
      const w = new RandomMarket({ join, hit, leave }, s);
      for (let i = 0; i < 30000; i++) {
        w.step();
        if (w.ask <= w.bid) throw new Error('crossed book');
      }
      return w;
    });
    return {
      spread: mean(worlds.map((w) => w.spreadSum / w.time)),
      waiting: mean(worlds.map((w) => w.book.waiting.length)),
      short: mean(worlds.map((w) => signature(w.mids, 1))),
      long: mean(worlds.map((w) => signature(w.mids, 1000))),
    };
  };
  it('has the spreads that the text says', () => {
    const base = run(0.5, 1, 0.1);
    expect(Math.abs(base.waiting - 100)).toBeLessThan(12);
    expect(base.spread).toBeCloseTo(1.8, 0);
    expect(base.long / base.short).toBeLessThan(0.7);
    expect(run(0.25, 1, 0.1).spread / base.spread).toBeCloseTo(3 / 1.8, 0);
    expect(run(0.5, 0.5, 0.1).spread).toBeLessThan(base.spread);
  });
  it('has a V-shaped limit', () => {
    expect(deep(0, 10)).toBe(0);
    expect(deep(1, 10)).toBeCloseTo(0.0952, 4);
    expect(deep(100, 10)).toBeCloseTo(1, 4);
  });
});
