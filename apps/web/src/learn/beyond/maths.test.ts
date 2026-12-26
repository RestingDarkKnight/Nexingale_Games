import { describe, expect, it } from 'vitest';

import { gaussian, seeded } from '@/journeys/maths';

import {
  CRASHES,
  EX,
  HESTON,
  basket,
  bellWave,
  callAt,
  chooser,
  cosCall,
  downOut,
  exchange,
  hestonCall,
  hestonPath,
  hestonWave,
  impliedVol,
  jumpPrice,
  jumpWave,
  kirk,
  lookbackCall,
  softer,
  solve,
} from './maths';
import {
  CIR,
  SABR,
  VASICEK,
  bachelier,
  black,
  bondCall,
  bondSpread,
  cirBond,
  cmsExtra,
  futureGap,
  hagan,
  hjmDrift,
  reach,
  sabrDensity,
  shortPath,
  vasicekBond,
  yieldOf,
} from './rates';

const FLAT = { s: 100, k: 100, r: 0, t: 1 };
const show = (xs: readonly number[], d = 1) => xs.map((x) => (100 * x).toFixed(d));
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('the models of part 13', () => {
  it('prices with cosines, as fast as the text says', () => {
    const at = (n: number) => cosCall(bellWave(0.05, 0.2, 1), EX, 2, n);
    expect([8, 16, 24, 32].map((n) => at(n).toFixed(3))).toEqual([
      '11.299',
      '10.467',
      '10.451',
      '10.451',
    ]);
    expect(at(64)).toBeCloseTo(callAt(EX), 9);
    expect(cosCall(jumpWave(0.05, 0.2, 1, CRASHES), EX, 4, 200)).toBeCloseTo(
      jumpPrice(EX, CRASHES),
      8,
    );
    // The reference value of Fang and Oosterlee (2008).
    const known = { v0: 0.0175, mean: 0.0398, speed: 1.5768, wild: 0.5751, corr: -0.5711 };
    expect(hestonCall(FLAT, known, 300)).toBeCloseTo(5.785155, 4);
  });

  it('gives the smiles of the text', () => {
    const jumps = (t: number) =>
      [80, 90, 100, 110].map((k) => {
        const d = { ...FLAT, k, t };
        return impliedVol(jumpPrice({ ...d, vol: 0.2 }, CRASHES), d);
      });
    expect(show(jumps(1 / 12))).toEqual(['37.9', '27.7', '22.1', '21.0']);
    expect(show(jumps(1))).toEqual(['24.8', '24.1', '23.6', '23.1']);
    const heston = [80, 90, 100, 110].map((k) => {
      const d = { ...FLAT, k, t: 0.25 };
      return impliedVol(hestonCall(d, HESTON), d);
    });
    expect(show(heston)).toEqual(['26.3', '22.7', '18.9', '15.6']);
    const calm = { ...HESTON, wild: 0.001 };
    expect(hestonCall(FLAT, calm)).toBeCloseTo(callAt({ ...FLAT, vol: 0.2 }), 3);
    expect(hestonWave(0.05, 1, HESTON)(0)).toEqual([1, 0]);
    const ends = Array.from({ length: 1500 }, (_, i) => hestonPath(HESTON, 252, i + 1));
    expect(Math.abs(mean(ends.map((p) => p.at(-1)?.s ?? 0)) - 100)).toBeLessThan(1.5);
  });

  it('kills the call at the barrier, and matches a simulation', () => {
    expect(downOut(EX, 90)).toBeCloseTo(8.67, 2);
    expect(downOut({ ...EX, s: 90.0001 }, 90)).toBeCloseTo(0, 3);
    const flat = { ...EX, r: 0 };
    expect(downOut(flat, 90)).toBeCloseTo(6.47, 2);
    const puts = (100 / 90) * solve({ ...flat, k: 81 }).put;
    expect(callAt(flat) - puts).toBeCloseTo(downOut(flat, 90), 10);
    const u = seeded(5);
    const [weeks, runs] = [52, 8000];
    let [alive, back] = [0, 0];
    for (let i = 0; i < runs; i++) {
      let [s, low] = [100, 100];
      for (let j = 0; j < weeks; j++) {
        s *= Math.exp(0.03 / weeks + 0.2 * Math.sqrt(1 / weeks) * gaussian(u));
        low = Math.min(low, s);
      }
      if (low > 90) alive += Math.max(s - 100, 0);
      back += s - low;
    }
    const pv = Math.exp(-0.05) / runs;
    expect(Math.abs(pv * alive - downOut(EX, softer(90, 0.2, 1 / 52)))).toBeLessThan(0.45);
    expect(lookbackCall(EX)).toBeCloseTo(17.22, 2);
    expect(Math.abs(pv * back - 15.9)).toBeLessThan(0.45);
  });

  it('takes exotics apart', () => {
    expect(chooser(EX, 0.5)).toBeCloseTo(13.85, 2);
    expect(chooser(EX, 1)).toBeCloseTo(callAt(EX) + solve(EX).put, 10);
    expect(basket(100, 0.3, 0.2, 1)).toBeCloseTo(9.3, 2);
    expect(basket(100, 0.3, 1, 1)).toBeCloseTo(callAt({ ...FLAT, vol: 0.3 }), 10);
    expect(exchange(100, 100, 0.3, 0.2, 0.5, 1)).toBeCloseTo(10.52, 2);
    expect(exchange(100, 100, 0.3, 0.2, 0.95, 1)).toBeCloseTo(5.04, 2);
    expect(kirk(100, 95, 0, 0.3, 0.3, 0.8, 0.5)).toBeCloseTo(
      exchange(100, 95, 0.3, 0.3, 0.8, 0.5),
      10,
    );
  });
});

describe('the rates of part 13', () => {
  it('has bonds that solve their equation', () => {
    const yields = [1, 10, 30].map((t) => yieldOf(vasicekBond(0.03, t, VASICEK), t));
    expect(show(yields, 2)).toEqual(['3.41', '5.01', '5.60']);
    expect(vasicekBond(0.03, 5, VASICEK)).toBeCloseTo(0.8016, 4);
    const h = 1e-3;
    for (const [bond, m, noise] of [
      [vasicekBond, VASICEK, () => VASICEK.vol ** 2],
      [cirBond, CIR, (r: number) => CIR.vol ** 2 * r],
    ] as const) {
      const [r, tau] = [0.04, 4];
      const p = bond(r, tau, m);
      const time = -(bond(r, tau + h, m) - bond(r, tau - h, m)) / (2 * h);
      const first = (bond(r + h, tau, m) - bond(r - h, tau, m)) / (2 * h);
      const second = (bond(r + h, tau, m) - 2 * p + bond(r - h, tau, m)) / (h * h);
      expect(time + m.speed * (m.mean - r) * first + 0.5 * noise(r) * second).toBeCloseTo(r * p, 5);
    }
    const ends = Array.from({ length: 800 }, (_, i) => shortPath(VASICEK, 'vasicek', 0.03, 5, i));
    const paid = mean(ends.map((p) => Math.exp(-p.slice(1).reduce((a, r) => a + r / 52, 0))));
    expect(Math.abs(paid - 0.8016)).toBeLessThan(0.005);
  });

  it('prices options on bonds and curves', () => {
    const sd = bondSpread({ speed: 0.1, vol: 0.01 }, 1, 5);
    expect(sd).toBeCloseTo(0.0314, 4);
    const [a, b] = [Math.exp(-0.06), Math.exp(-0.3)];
    expect(bondCall(a, b, b / a, sd)).toBeCloseTo(0.0093, 4);
    expect(1e4 * hjmDrift(0.01, 0, 5)).toBeCloseTo(5, 10);
    expect(1e4 * hjmDrift(0.01, 0.1, 5)).toBeCloseTo(2.4, 1);
    expect(1e4 * futureGap(0.012, 5, 5.25)).toBeCloseTo(18.9, 1);
    expect(reach(0.05, 10)).toBeCloseTo(7.87, 2);
  });

  it('insures against rates', () => {
    expect(100 * black(0.06, 0.065, 0.2, 1)).toBeCloseTo(0.287, 3);
    expect(100 * black(0.065, 0.06, 0.25, 2)).toBeCloseTo(1.149, 3);
    expect(bachelier(0.06, 0.06, 0.012, 1)).toBeCloseTo(black(0.06, 0.06, 0.2, 1), 4);
    expect(100 * cmsExtra(0.06, 0.2, 5, 10)).toBeCloseTo(0.34, 2);
    expect(100 * cmsExtra(0.06, 0.2, 10, 10)).toBeCloseTo(0.68, 2);
  });

  it('draws the smile of SABR', () => {
    expect(show([0.03, 0.05, 0.08].map((k) => hagan(0.05, k, 1, SABR)))).toEqual([
      '31.9',
      '22.7',
      '20.9',
    ]);
    const near = (k: number) => hagan(0.05, 0.05 * Math.exp(k), 1e-9, SABR);
    const slope = (near(1e-3) - near(-1e-3)) / 2e-3;
    expect(slope).toBeCloseTo(0.5 * (SABR.rho * SABR.nu - 0.5 * near(0)), 4);
    expect(sabrDensity(0.05, 0.01, 10, SABR, 5e-4)).toBeLessThan(0);
    expect(sabrDensity(0.05, 0.02, 10, SABR, 5e-4)).toBeGreaterThan(0);
  });
});
