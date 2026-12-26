import { describe, expect, it } from 'vitest';

import {
  DEAL,
  annuityOf,
  bond,
  bootstrap,
  carry,
  emi,
  forwardsOf,
  legValue,
  marginAccount,
  owed,
  swapRate,
  total,
  withYield,
  zeros,
  type Leg,
} from './maths';

const price = (kind: Leg['kind'], k: number) =>
  legValue({ kind, n: 1, k }, 100, DEAL.vol, DEAL.t).toFixed(2);

describe('the maths of part 9', () => {
  it('pays back a loan', () => {
    const pay = emi(50e5, 0.085, 20);
    expect(pay).toBeCloseTo(43_391, 0);
    expect(owed(50e5, 0.085, 20, 0)).toBeCloseTo(50e5, 2);
    let left = 50e5;
    for (let i = 0; i < 100; i++) left = left * (1 + 0.085 / 12) - pay;
    expect(left).toBeCloseTo(owed(50e5, 0.085, 20, 100), 2);
  });

  it('prices bonds, and their slopes match small moves', () => {
    expect(bond(6, 0.08, 3).price).toBeCloseTo(94.85, 2);
    const b = bond(7, 0.07, 10);
    expect(b.price).toBeCloseTo(100, 10);
    expect([b.duration, b.modified, b.convexity].map((v) => v.toFixed(2))).toEqual([
      '7.52',
      '7.02',
      '64.93',
    ]);
    const [up, down] = [bond(7, 0.0701, 10).price, bond(7, 0.0699, 10).price];
    expect((down - up) / 0.0002 / 100).toBeCloseTo(b.modified, 3);
    expect((up + down - 200) / 1e-8 / 100).toBeCloseTo(b.convexity, 1);
    expect(bond(7, 0.09, 10).price).toBeCloseTo(87.16, 2);
    expect(bond(7, 0.08, 10).price).toBeCloseTo(93.29, 2);
  });

  it('builds a curve that prices its own bonds', () => {
    const d = bootstrap([0.06, 0.065, 0.07]);
    expect(d.map((v) => v.toFixed(4))).toEqual(['0.9434', '0.8814', '0.8152']);
    expect(zeros(d).map((v) => (100 * v).toFixed(2))).toEqual(['6.00', '6.52', '7.05']);
    expect(forwardsOf(d).map((v) => (100 * v).toFixed(2))).toEqual(['6.00', '7.04', '8.12']);
    expect(swapRate(d)).toBeCloseTo(0.07, 12);
    expect(0.01 * annuityOf(d) * 100).toBeCloseTo(2.64, 2);
  });

  it('prices forwards and currency options', () => {
    expect(carry(24_000, 0.065, 0.012, 0.25)).toBeCloseTo(24_320, 0);
    expect(carry(84, 0.065, 0.045, 1)).toBeCloseTo(85.7, 2);
    expect(withYield(84, 85, 0.065, 0.045, 0.05, 0.5).call).toBeCloseTo(1.09, 2);
  });

  it('gives the option prices in the text', () => {
    expect([90, 95, 100, 105, 110].map((k) => price('call', k))).toEqual([
      '11.67',
      '7.71',
      '4.61',
      '2.48',
      '1.19',
    ]);
    expect([90, 95, 100, 105, 110].map((k) => price('put', k))).toEqual([
      '0.55',
      '1.53',
      '3.37',
      '6.17',
      '9.82',
    ]);
    const box: Leg[] = [
      { kind: 'call', n: 1, k: 90 },
      { kind: 'call', n: -1, k: 110 },
      { kind: 'put', n: 1, k: 110 },
      { kind: 'put', n: -1, k: 90 },
    ];
    for (const s of [70, 100, 140])
      expect(total(box, (l) => legValue(l, s, 0.2, 0.25))).toBeCloseTo(20 * Math.exp(-0.0125), 8);
  });

  it('tops up a margin account when it runs low', () => {
    const rows = marginAccount({ start: 100, margin: 0.1, keep: 0.75, vol: 0.5, days: 250 }, 3);
    expect(rows).toHaveLength(251);
    for (const r of rows) expect(r.cash).toBeGreaterThanOrEqual(0.075 * r.price - 1e-9);
    const put = rows.reduce((a, r) => a + r.call, 0);
    const last = rows[250];
    expect((last?.cash ?? 0) - 10 - put).toBeCloseTo((last?.price ?? 0) - 100, 8);
  });
});
