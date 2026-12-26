import { describe, expect, it } from 'vitest';

import { frameAt } from '@/journeys/blend';
import { bsCall, seeded } from '@/journeys/maths';

import {
  DELTA0,
  FAIR_WORLD,
  leftover,
  minVarianceRatio,
  runPlan,
  shocksFor,
  soldCall,
  staticFit,
  summary,
  worstCorner,
} from './hedging/maths';
import { HedgeNet, PRICE, deltaRule, evaluate, paths, shortfall } from './hedging/policy';
import { HEDGE_REST } from './hedging/space';
import { HEDGE_STAGES } from './hedging/stages';
import { SOURCES, sourceOf, tagText } from './sources';
import {
  EXPIRIES,
  STRIKES,
  dailyMove,
  ewmaVol,
  fbm,
  forecastScores,
  halfLife,
  scaling,
  signature,
  skewAt,
  stormShare,
  surface,
} from './volatility/maths';
import { VOL_REST } from './volatility/space';
import { VOL_STAGES } from './volatility/stages';

describe('hedging maths', () => {
  it('finds the hedge that leaves the least risk', () => {
    // Hull's jet fuel example, section 3.4: 0.928 × 0.0263 / 0.0313 = 0.78.
    const best = minVarianceRatio(0.928, 0.0263, 0.0313);
    expect(best).toBeCloseTo(0.78, 2);
    const risk = (h: number) => leftover(h, 0.928, 0.0263, 0.0313);
    expect(risk(best)).toBeLessThan(risk(best + 0.05));
    expect(risk(best)).toBeLessThan(risk(best - 0.05));
  });

  it('is level today once delta shares are held, and loses on big moves both ways', () => {
    const slope = (soldCall(100.01, DELTA0) - soldCall(99.99, DELTA0)) / 0.02;
    expect(slope).toBeCloseTo(0, 3);
    expect(soldCall(85, DELTA0)).toBeLessThan(0);
    expect(soldCall(115, DELTA0)).toBeLessThan(0);
  });

  it('hedging often narrows the results without changing the average', () => {
    const shocks = shocksFor(400, 9);
    const run = (every: number, cost = 0) =>
      summary(
        shocks.map((z) => runPlan({ every, band: 0, wings: 0 }, { ...FAIR_WORLD, cost }, z).pnl),
      );
    const [never, weekly, daily] = [run(0), run(5), run(1)];
    expect(daily.sd).toBeLessThan(weekly.sd);
    expect(weekly.sd).toBeLessThan(never.sd);
    expect(Math.abs(daily.mean)).toBeLessThan(0.15);
    // With costs the busiest plan pays the most.
    expect(run(1, 0.01).mean).toBeLessThan(run(5, 0.01).mean);
  });

  it('protection lifts the worst corner, and options close a static hedge', () => {
    expect(worstCorner(1).pnl).toBeGreaterThan(worstCorner(0).pnl);
    const miss = [0, 1, 2, 3, 5].map((n) => staticFit(n).error);
    expect([...miss].sort((a, b) => b - a)).toEqual(miss);
  });

  it('a trained network beats delta when trading costs money', () => {
    const goal = { cost: 0.01, tail: 0.5 };
    const net = new HedgeNet(goal, 3);
    for (let i = 0; i < 250; i++) net.train(128);
    const fresh = paths(800, seeded(99));
    const mine = shortfall(evaluate(net.rule, fresh, goal.cost).pnls, goal.tail);
    const delta = shortfall(evaluate(deltaRule, fresh, goal.cost).pnls, goal.tail);
    expect(mine).toBeLessThan(delta);
    expect(PRICE).toBeCloseTo(bsCall(100, 100, 30 / 252, 0.2).price, 6);
  }, 20_000);
});

describe('volatility maths', () => {
  it('turns yearly into daily and forgets at the right speed', () => {
    expect(dailyMove(0.16)).toBeCloseTo(0.01, 3);
    expect(halfLife(0.5)).toBeCloseTo(1, 9);
    expect(stormShare(0.98, 0.92)).toBeCloseTo(0.2, 9);
    const steady = ewmaVol(new Array<number>(400).fill(0.01), 0.94, 0.5);
    expect(steady.at(-1)).toBeCloseTo(0.01 * Math.sqrt(252), 3);
  });

  it.each([0.1, 0.3, 0.5, 0.7])('reads H = %s back from a simulated path', (h) => {
    expect(Math.abs(scaling(fbm(2048, h, 11)).h - h)).toBeLessThan(0.05);
  });

  it('the rough forecast beats the last value on a rough path', () => {
    const scores = forecastScores(fbm(2048, 0.12, 5), 0.12, 5);
    expect(scores.rough).toBeLessThan(scores.last);
  });

  it('is flat when volatility stands still, and leans hardest at the front when rough', () => {
    const flat = surface({ level: 0.2, lean: -0.7, wild: 0, h: 0.1 });
    for (const row of flat) for (const v of row) expect(v).toBeCloseTo(0.2, 3);
    const [short, long] = [EXPIRIES[0] ?? 0, EXPIRIES.at(-1) ?? 1];
    const rough = surface({ level: 0.2, lean: -0.7, wild: 1.5, h: 0.1 });
    const smooth = surface({ level: 0.2, lean: -0.7, wild: 1.5, h: 0.45 });
    const steep = (g: typeof rough) => skewAt(g, short) / skewAt(g, long);
    expect(skewAt(rough, long)).toBeGreaterThan(0);
    expect(steep(rough)).toBeGreaterThan(1.5 * steep(smooth));
    expect(rough[0]?.length === STRIKES.length || rough.length === STRIKES.length).toBe(true);
  });

  it('signature terms add up: under + over = rise', () => {
    const s = signature([0, 1, 0.5, 2, 3]);
    expect(s.under + s.over).toBeCloseTo(s.rise, 9);
  });
});

describe.each([
  ['hedging', HEDGE_STAGES, HEDGE_REST],
  ['volatility', VOL_STAGES, VOL_REST],
] as const)('%s stages', (_, stages, rest) => {
  it('names its sources and says what goes wrong at every stage', () => {
    expect(stages).toHaveLength(12);
    expect(new Set(stages.map((s) => s.id)).size).toBe(12);
    for (const s of stages) {
      expect(s.title.split(/\s+/).length, s.title).toBeLessThanOrEqual(4);
      expect(s.sources.length, s.id).toBeGreaterThan(0);
      for (const r of s.sources) expect(tagText(r)).toContain(sourceOf(r.id).short);
      expect(s.mathWords, s.id).toBeTruthy();
      expect(s.wrong.breaks && s.wrong.caught, s.id).toBeTruthy();
    }
  });

  it('gives finite numbers and moves without jumps', () => {
    const at = (f: number) =>
      frameAt(stages as readonly (typeof stages)[number][], f, rest as never).params as object;
    let before = Object.values(at(0)) as number[];
    for (let f = 0.02; f <= stages.length; f += 0.02) {
      const now = Object.values(at(f)) as number[];
      now.forEach((v, i) => {
        expect(Number.isFinite(v)).toBe(true);
        const range = Math.max(1, Math.abs(v), Math.abs(before[i] ?? 0));
        expect(Math.abs(v - (before[i] ?? 0)) / range, `f ${f.toFixed(2)}, ${i}`).toBeLessThan(0.7);
      });
      before = now;
    }
  });
});

describe('sources', () => {
  it('links only to journals, arXiv and publishers, never to a file', () => {
    for (const s of Object.values(SOURCES))
      if ('url' in s && s.url) {
        expect(s.url).toMatch(/^https:\/\//);
        expect(s.url).not.toMatch(/\.pdf($|\?)/);
      }
  });
});
