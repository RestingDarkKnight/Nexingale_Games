import { describe, expect, it } from 'vitest';

import { EX, callAt } from '../black-scholes/maths';
import {
  RATINGS,
  callDraws,
  congruential,
  endsAt,
  firstAt,
  flow,
  normalDraws,
  powerOf,
  queueWait,
  reaches,
  touches,
  walk,
} from './maths';

describe('the maths of part 6', () => {
  it('counts walks as a list of all paths does', () => {
    const n = 10;
    const paths = Array.from({ length: 2 ** n }, (_, k) => {
      let [s, top] = [0, 0];
      const first: number[] = [];
      for (let i = 0; i < n; i++) {
        s += (k >> i) & 1 ? 1 : -1;
        if (s > top) {
          top = s;
          first[s] = i + 1;
        }
      }
      return { s, top, first };
    });
    const share = (f: (p: (typeof paths)[number]) => boolean) => paths.filter(f).length / 2 ** n;
    expect(endsAt(n, 2)).toBeCloseTo(
      share((p) => p.s === 2),
      12,
    );
    expect(touches(n, 3)).toBeCloseTo(
      share((p) => p.top >= 3),
      12,
    );
    expect(firstAt(7, 3)).toBeCloseTo(
      share((p) => p.first[3] === 7),
      12,
    );
  });

  it('gives the odds of target or stop that a simulation gives', () => {
    expect(reaches(10, 30, 0.5)).toBe(0.25);
    expect(reaches(100, 100, 0.49)).toBeCloseTo(0.018, 3);
    let won = 0;
    for (let i = 0; i < 4000; i++) {
      const x = walk(2000, i + 1, 0.52);
      const [up, down] = [x.indexOf(10), x.indexOf(-10)];
      if (up > 0 && (down < 0 || up < down)) won++;
    }
    expect(won / 4000).toBeCloseTo(reaches(10, 10, 0.52), 1);
  });

  it('moves chains forward', () => {
    const p = powerOf(RATINGS, 200);
    expect(p[0]?.[2]).toBeGreaterThan(0.98);
    for (const row of powerOf(RATINGS, 5))
      expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    const g = [
      [-0.05, 0.05],
      [0.2, -0.2],
    ];
    expect(flow(g, 10)[0]?.[1]).toBeCloseTo(0.2 * (1 - Math.exp(-2.5)), 6);
    expect(queueWait(3, 2, 0.5)).toBeCloseTo(1.2333, 4);
  });

  it('makes the numbers of the example, with a full period', () => {
    const u = congruential(5, 3, 16, 7, 16).map((x) => x * 16);
    expect(u.slice(0, 5)).toEqual([6, 1, 8, 11, 10]);
    expect(new Set(u).size).toBe(16);
  });

  it('prices a call by simulation', () => {
    const d = callDraws(EX, normalDraws(200_000, 2));
    expect(d.reduce((s, x) => s + x.pay, 0) / d.length).toBeCloseTo(callAt(EX), 0);
    expect(d.reduce((s, x) => s + x.end, 0) / d.length).toBeCloseTo(100, 0);
  });
});
