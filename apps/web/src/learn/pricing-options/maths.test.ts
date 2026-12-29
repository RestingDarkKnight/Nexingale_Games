import { describe, expect, it } from 'vitest';

import {
  EX,
  asianDraws,
  byHand,
  call,
  callAt,
  crr,
  fairOdds,
  geometricAsian,
  grid,
  perpetual,
  put,
  putBorder,
  regressPut,
  rollBack,
  treePrice,
  worstCase,
} from './maths';

const small = { s: 100, u: 1.2, d: 0.9, R: 1.05, n: 2 };
const near = (rows: readonly (readonly [number, number])[], s: number) =>
  rows.find(([x]) => Math.abs(x - s) < 1e-9)?.[1] ?? NaN;
const euro = callAt(EX) - EX.s + EX.k * Math.exp(-EX.r);

describe('the maths of part 10', () => {
  it('prices the small trees of the text', () => {
    expect(fairOdds(small)).toBeCloseTo(0.5, 12);
    expect(rollBack({ ...small, n: 1 }, call(105))[0]?.[0]).toBeCloseTo(7.143, 3);
    const c = rollBack(small, call(105));
    expect(c.map((r) => r.map((v) => v.toFixed(2)))).toEqual([
      ['10.20'],
      ['1.43', '20.00'],
      ['0.00', '3.00', '39.00'],
    ]);
    expect(rollBack(small, put(105))[0]?.[0]).toBeCloseTo(5.442, 3);
    expect(rollBack(small, put(105), true)[0]?.[0]).toBeCloseTo(7.143, 3);
  });

  it('goes to Black-Scholes, from both sides', () => {
    const at = (n: number) => treePrice(EX, n, call(100));
    expect([1, 2, 5, 10, 11, 50, 51].map((n) => at(n).toFixed(2))).toEqual([
      '12.16',
      '9.54',
      '10.81',
      '10.25',
      '10.61',
      '10.41',
      '10.49',
    ]);
    expect(at(1000)).toBeCloseTo(callAt(EX), 2);
    expect(crr(EX, 4).u).toBeCloseTo(1.105, 3);
  });

  it('prices American puts in three ways', () => {
    const tree = treePrice(EX, 1000, put(100), true);
    expect(tree).toBeCloseTo(6.09, 2);
    expect(near(grid(EX, put(100), { cells: 120, steps: 400, american: true }), 100)).toBeCloseTo(
      tree,
      1,
    );
    expect(Math.abs(regressPut(EX, 50, 6000, 4).price - tree)).toBeLessThan(0.2);
    const many = [1, 2, 3, 4, 5, 6].map((s) => regressPut(EX, 20, 2000, s).european);
    expect(Math.abs(many.reduce((a, b) => a + b, 0) / 6 - euro)).toBeLessThan(0.2);
    const { border, value } = perpetual(100, 100, 0.05, 0.2);
    expect(border).toBeCloseTo(71.43, 2);
    expect(value).toBeCloseTo(12.32, 2);
    expect(value).toBeGreaterThan(tree);
    const b = putBorder(EX, 400);
    expect(b.at(-1)?.[1]).toBeGreaterThan(98);
    const early = b.find(([t]) => t > 0.02)?.[1] ?? 0;
    expect(early).toBeGreaterThan(79);
    expect(early).toBeLessThan(83.5);
  });

  it('solves the equation on a grid with every scheme', () => {
    const at = (scheme: 'explicit' | 'implicit' | 'crank', steps: number) =>
      near(grid(EX, call(100), { scheme, steps, cells: 60 }), 100);
    expect(Math.abs(at('explicit', 200) - callAt(EX))).toBeLessThan(0.08);
    expect(Math.abs(at('implicit', 200) - callAt(EX))).toBeLessThan(0.08);
    expect(Math.abs(at('crank', 50) - callAt(EX))).toBeLessThan(0.08);
    expect(Math.abs(near(grid(EX, put(100), { steps: 50 }), 100) - euro)).toBeLessThan(0.08);
    const wild = grid(EX, call(100), { scheme: 'explicit', steps: 60, cells: 60 });
    expect(Math.max(...wild.map((p) => Math.abs(p[1])))).toBeGreaterThan(1000);
  });

  it('prices an average, with the geometric one as control', () => {
    const exact = geometricAsian(EX, 12);
    expect(exact).toBeCloseTo(5.94, 2);
    const d = asianDraws(EX, 12, 20_000, 2);
    const mean = (f: (x: (typeof d)[number]) => number) => d.reduce((a, x) => a + f(x), 0) / 20_000;
    const [p, g] = [mean((x) => x.plain), mean((x) => x.geo)];
    const b = mean((x) => (x.plain - p) * (x.geo - g)) / mean((x) => (x.geo - g) ** 2);
    expect(p - b * (g - exact)).toBeCloseTo(6.156, 2);
  });

  it('decides by regression as in the worked example', () => {
    const e = byHand();
    expect(e.slope).toBeCloseTo(-0.605, 3);
    expect([95, 92, 84, 97, 88, 94].map((x) => e.wait(x).toFixed(2))).toEqual([
      '7.17',
      '8.98',
      '13.82',
      '5.96',
      '11.40',
      '7.77',
    ]);
    expect(e.american).toBeCloseTo(7.27, 2);
    expect(e.european).toBeCloseTo(6.99, 2);
  });

  it('bounds a price when the volatility is only known in a range', () => {
    const fly = (s: number) => call(90)(s) - 2 * call(100)(s) + call(110)(s);
    const set = { k: 100, r: 0.05, t: 0.25 };
    const [hi, lo] = [
      near(worstCase(set, fly, [0.15, 0.25], 1), 100),
      near(worstCase(set, fly, [0.15, 0.25], -1), 100),
    ];
    const mid = near(worstCase(set, fly, [0.2, 0.2], 1), 100);
    expect(mid).toBeCloseTo(3.64, 1);
    expect(hi).toBeGreaterThan(mid);
    expect(lo).toBeLessThan(mid);
    expect([lo, hi].map((v) => v.toFixed(1))).toEqual(['2.4', '5.2']);
    // One bend only: the call takes the highest volatility throughout.
    expect(near(worstCase(set, call(100), [0.15, 0.25], 1), 100)).toBeCloseTo(
      callAt({ ...EX, vol: 0.25, t: 0.25 }),
      1,
    );
  });
});
