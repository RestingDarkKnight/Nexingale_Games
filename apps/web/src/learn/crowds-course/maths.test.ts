import { describe, expect, it } from 'vitest';

import {
  Pile,
  bestGuess,
  calls,
  demand,
  demandDays,
  echoOf,
  followSign,
  followed,
  groups,
  growing,
  majority,
  mistaken,
  queue,
  restPoint,
  rounds,
  settle,
  trust,
  wholeFall,
  wrongQueue,
} from './maths';

const mean = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

describe('value', () => {
  it('swings the onion price as the text says', () => {
    expect(settle(20, 1.5, 3)).toEqual([20, -10, 5, -2.5]);
  });
  it('values a growing payment', () => {
    expect(growing(10, 0.12, 0.07)).toBeCloseTo(200, 6);
    expect(growing(10, 0.12, 0.08)).toBeCloseTo(250, 6);
    expect(growing(10, 0.12, 0.12)).toBe(Infinity);
    let sum = 0;
    for (let k = 1; k < 3000; k++) sum += (10 * 1.07 ** (k - 1)) / 1.12 ** k;
    expect(sum).toBeCloseTo(200, 6);
    expect(1 - (1.07 / 1.12) ** 10).toBeCloseTo(0.367, 3);
  });
});

describe('efficiency', () => {
  it('prices a small pattern', () => {
    const { gross, net } = followSign(0.05, 100, 2);
    expect(gross).toBeCloseTo(3.99, 2);
    expect(net).toBeCloseTo(2.05, 2);
    const many = Array.from({ length: 200 }, (_, s) => followed(0.05, 100, 2, 2520, s + 1));
    expect(mean(many.map((m) => (m.before.at(-1) ?? 0) / 2520))).toBeCloseTo(3.99, 0);
    expect(mean(many.map((m) => (m.after.at(-1) ?? 0) / 2520))).toBeCloseTo(2.05, 0);
  });
  it('comes to rest where the text says', () => {
    const quiet = mistaken(0.9, 0.2, 0, 10, 1);
    expect(quiet.at(-1)).toBe(0);
    let m = 0.1;
    for (let i = 0; i < 500; i++) m = 1.1 * m - m ** 3;
    expect(m).toBeCloseTo(restPoint(0.9, 0.2), 6);
    expect(restPoint(0.9, 0.05)).toBe(0);
  });
});

describe('herds', () => {
  it('locks a queue on the wrong side as often as the formula says', () => {
    expect(wrongQueue(0.6)).toBeCloseTo(0.3077, 4);
    let wrong = 0;
    for (let s = 1; s <= 3000; s++) if (!queue(0.6, 60, s).at(-1)?.choice) wrong++;
    expect(Math.abs(wrong / 3000 - 0.3077)).toBeLessThan(0.025);
    expect(1 - majority(101, 0.6)).toBeCloseTo(0.021, 3);
  });
  it('finds groups whose mean size is near 1/(1 − c)', () => {
    const own = Array.from({ length: 12 }, (_, s) => demand(groups(1000, 0.8, s + 1), 0.05).mine);
    expect(Math.abs(mean(own) - 5)).toBeLessThan(1);
    expect(groups(1000, 0.8, 1).reduce((a, b) => a + b, 0)).toBe(1000);
  });
  it('knows variance and kurtosis of the demand', () => {
    const sizes = [5, 3, 2, 1, 1];
    const d = demand(sizes, 0.1);
    const days = demandDays(sizes, 0.1, 200000, 4);
    const v = mean(days.map((x) => x * x));
    expect(v / d.variance).toBeCloseTo(1, 1);
    expect(mean(days.map((x) => x ** 4)) / v ** 2 / d.kurtosis).toBeCloseTo(1, 1);
  });
});

describe('crashes', () => {
  it('lets the pile slide at all sizes', () => {
    const pile = new Pile(40, 1);
    for (let i = 0; i < 6000; i++) pile.drop();
    pile.sizes.length = 0;
    for (let i = 0; i < 30000; i++) pile.drop();
    expect(Math.max(...pile.cells)).toBeLessThan(4);
    const over = (s: number) => pile.sizes.filter((x) => x > s).length / 30000;
    expect(1 - over(0)).toBeCloseTo(0.57, 2);
    expect(over(10)).toBeCloseTo(0.26, 2);
    expect(over(100)).toBeCloseTo(0.12, 2);
    expect(over(1000)).toBeCloseTo(0.012, 3);
    expect(pile.sizes.reduce((a, b) => Math.max(a, b), 0)).toBe(5263);
  });
  it('adds up the forced sales', () => {
    const fall = (L: number) => wholeFall(3, echoOf(L, 50000, 100000));
    expect([fall(1.5), fall(2), fall(2.8)].map((x) => Number(x.toFixed(6)))).toEqual([4, 6, 30]);
    expect(rounds(3, 0.5, 60).at(-1)).toBeCloseTo(6, 9);
    expect(wholeFall(3, 1)).toBe(Infinity);
  });
});

describe('against the crowd', () => {
  it('knows how far to trust yourself', () => {
    expect(trust(10, 10, 0).share).toBeCloseTo(0.5, 9);
    expect(trust(10, 20, 0).share).toBeCloseTo(0.2, 9);
    expect(trust(10, 20, 0.5).share).toBeCloseTo(0, 9);
    expect(trust(10, 10, 0.9).share).toBeCloseTo(0.5, 9);
    const spots = calls(10, 20, 0.3, 200000, 2);
    const { share, hit } = trust(10, 20, 0.3);
    const slope = mean(spots.map(([d, v]) => d * v)) / mean(spots.map(([d]) => d * d));
    expect(slope).toBeCloseTo(share, 1);
    expect(mean(spots.map(([d, v]) => (d * v > 0 ? 1 : 0)))).toBeCloseTo(hit, 1);
  });
  it('plays the guessing game', () => {
    expect(bestGuess([0, 1, 1])).toBeCloseTo(18.52, 2);
    expect(bestGuess([1])).toBeCloseTo(33.33, 2);
  });
});
