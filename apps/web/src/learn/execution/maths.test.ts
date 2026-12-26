import { describe, expect, it } from 'vitest';

import {
  BASE,
  JOB,
  account,
  backTest,
  fillSpread,
  flashDay,
  gap,
  gapSharpe,
  kyle,
  kyleRounds,
  learnFromTrades,
  leftOver,
  luck,
  makerDays,
  parity,
  plan,
  propagate,
  quotes,
  reservation,
  rootImpact,
  sellDay,
  spreadOf,
  stormy,
  tradeGap,
} from './maths';

const mean = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i + 1));

describe('prices against people who know', () => {
  it('quotes 98 and 102, then 100 and 103.85 after a buy', () => {
    const q = quotes(0.5, 0.2);
    expect(q.bid).toBeCloseTo(98);
    expect(q.ask).toBeCloseTo(102);
    const next = quotes(q.afterBuy, 0.2);
    expect(next.bid).toBeCloseTo(100);
    expect(next.ask).toBeCloseTo(103.85, 2);
  });
  it('finds the secret in the end', () => {
    expect(learnFromTrades(0.3, true, 200, 1).at(-1)?.bid).toBeGreaterThan(109);
    expect(learnFromTrades(0.3, false, 200, 1).at(-1)?.ask).toBeLessThan(91);
  });
  it('gives Kyle’s lambda as the slope of value on orders', () => {
    const k = kyle(5, 1000);
    expect(k).toEqual({ lambda: 0.0025, beta: 200, profit: 2500 });
    const pts = kyleRounds(5, 1000, 20000, 1);
    const slope = mean(pts.map(([x, v]) => x * v)) / mean(pts.map(([x]) => x * x));
    expect(slope).toBeCloseTo(k.lambda, 4);
    // Half of the variance of the value is still unknown after the trade.
    expect(mean(pts.map(([x, v]) => (v - slope * x) ** 2))).toBeCloseTo(12.5, 0);
  });
});

describe('the market maker', () => {
  it('leans and spreads as in the worked example', () => {
    expect(reservation(100, 3, 0.1, 2, 1)).toBeCloseTo(98.8);
    expect(fillSpread(0.1, 1.5)).toBeCloseTo(1.29, 2);
    expect(fillSpread(0, 1.5)).toBeCloseTo(4 / 3);
  });
  it('gives up a little income for less than half of the risk', () => {
    const lean = makerDays(BASE, true, 1000);
    const even = makerDays(BASE, false, 1000);
    expect(lean.gain).toBeCloseTo(64.5, 0);
    expect(lean.risk).toBeCloseTo(5.9, 0);
    expect(even.gain).toBeCloseTo(68.6, 0);
    expect(even.risk).toBeCloseTo(13.1, 0);
    expect(lean.heldRisk).toBeCloseTo(2.9, 0);
  });
  it('loses a paisa per trade when one in five knows', () => {
    const nets = times(200, (s) => (account(5, 0.2, 30, 500, s).at(-1)?.net ?? 0) / 500);
    expect(mean(nets)).toBeCloseTo(-1, 0);
  });
});

describe('impact and schedules', () => {
  it('follows the root law and fades', () => {
    expect(rootImpact(0.02, 0.01)).toBeCloseTo(0.002);
    const p = propagate(0.25, 50, 300);
    const part = (i: number) => (p[i] ?? 0) / (p[50] ?? 1);
    expect(part(25)).toBeCloseTo(0.59, 1);
    expect(part(100)).toBeCloseTo(0.7, 1);
    expect(part(300)).toBeCloseTo(0.5, 1);
  });
  it('sells ₹50 crore at the cost and risk in the text', () => {
    const lakh = (k: number) => [plan(JOB, k).cost * 100, plan(JOB, k).risk * 100].map(Math.round);
    expect(lakh(0)).toEqual([15, 58]);
    expect(lakh(2)).toEqual([18, 47]);
    expect(lakh(5)).toEqual([38, 32]);
    expect(1 - leftOver(1 / 6, 2)).toBeCloseTo(0.3, 2);
  });
  it('meets its plan in simulated days', () => {
    const p = plan(JOB, 2);
    const loss = times(3000, (s) => sellDay(JOB, 2, s).loss);
    expect(Math.abs(mean(loss) / p.cost - 1)).toBeLessThan(0.15);
    expect(Math.abs(spreadOf(loss) / p.risk - 1)).toBeLessThan(0.05);
  });
});

describe('gaps, parity and tests', () => {
  it('earns the root of half the speed', () => {
    expect(gapSharpe(10)).toBeCloseTo(2.96, 2);
    expect(gapSharpe(60)).toBeCloseTo(1.21, 2);
    const path = gap(10, 200_000, 1);
    const a = 2 ** (-1 / 10);
    const pay = path.slice(1).map((x, i) => -(path[i] ?? 0) * (x - (path[i] ?? 0)));
    const daily = (1 - a) / Math.sqrt((1 - a) ** 2 * 2 + (1 - a * a));
    expect(mean(pay) / spreadOf(pay)).toBeCloseTo(daily, 2);
  });
  it('trades 7.7 times a year at one deviation, and later when it costs', () => {
    const year = (enter: number, cost: number) => {
      const runs = times(400, (s) => tradeGap(gap(10, 253, s), enter, cost));
      return [mean(runs.map((r) => r.path.at(-1) ?? 0)), mean(runs.map((r) => r.trades))] as const;
    };
    const [gain, trips] = year(1, 0);
    expect(Math.abs(gain - 10.8)).toBeLessThan(0.6);
    expect(Math.abs(trips - 7.7)).toBeLessThan(0.5);
    expect(year(0.5, 0)[0]).toBeGreaterThan(year(1, 0)[0]);
    expect(year(1, 0.3)[0]).toBeGreaterThan(year(0.5, 0.3)[0]);
  });
  it('finds no trade in the parity example', () => {
    const q = {
      callBid: 31,
      callAsk: 31.5,
      putBid: 23.5,
      putAsk: 24,
      stockBid: 1000,
      stockAsk: 1000.2,
    };
    expect(parity(q, 993).conversion).toBeCloseTo(-0.2);
    expect(parity(q, 993).reversal).toBeCloseTo(-1);
    expect(parity({ ...q, callBid: 31.9 }, 993).conversion).toBeCloseTo(0.7);
  });
  it('tells the three lies apart', () => {
    const run = (peek: boolean, free: boolean, best: boolean) => {
      const out = times(60, (s) => backTest({ peek, free, best }, s));
      return [mean(out.map((o) => o.before)), mean(out.map((o) => o.after))] as const;
    };
    expect(run(false, false, false)[0]).toBeCloseTo(-0.2, 1);
    expect(Math.abs(run(false, true, false)[0])).toBeLessThan(0.1);
    const [shown, later] = run(false, true, true);
    expect(shown).toBeCloseTo(0.6, 1);
    expect(Math.abs(later)).toBeLessThan(0.1);
    expect(run(true, false, false)[1]).toBeGreaterThan(3.5);
    expect(luck(1000, 4)).toBeCloseTo(1.86, 2);
  });
});

describe('the storm', () => {
  it('has a calm state only below the edge', () => {
    expect([0.1, 0.2, 0.24, 0.25].map((m) => stormy(1, m)?.toFixed(2))).toEqual([
      '1.13',
      '1.38',
      '1.67',
      '2.00',
    ]);
    expect(stormy(1, 0.26)).toBeUndefined();
  });
  it('falls far with nerves, and little with a pause', () => {
    const low = (f: number, halt: boolean) => mean(times(40, (s) => flashDay(f, 2, halt, s).low));
    expect(low(0, false)).toBeCloseTo(-1.3, 0);
    expect(low(0.9, false)).toBeLessThan(-5);
    expect(low(0.9, true)).toBeGreaterThan(-2.6);
    expect(Math.abs(flashDay(0.9, 2, false, 1).path.at(-1)?.price ?? 9)).toBeLessThan(1);
  });
});
