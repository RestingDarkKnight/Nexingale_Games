import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { Rng } from '../../core/rng';
import { replay, sessionHash, startSession, submitAction, type Session } from '../../core/session';
import { ms } from '../../types';
import { bandOf, PRICE_BANK } from './bank';
import {
  defaultPriceGuessConfig,
  isBullseye,
  itemById,
  pickItems,
  pointsFor,
  priceGuess as def,
  type PriceGuessAction,
  type PriceGuessState,
} from './game';

type S = Session<PriceGuessState, PriceGuessAction>;
const T0 = ms(9_000_000);
const cfg = defaultPriceGuessConfig();
const seedOf = (k: number) => k.toString(16).padStart(64, '0');

/** Standard normal from two engine draws (Box–Muller), so the simulation is seeded. */
function normal(rng: Rng): number {
  const u1 = (rng.below('sim', 2 ** 40) + 0.5) / 2 ** 40;
  const u2 = (rng.below('sim', 2 ** 40) + 0.5) / 2 ** 40;
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/** erf by Abramowitz–Stegun 7.1.26 (|error| < 1.5e-7). */
function erf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-x * x);
  return x >= 0 ? y : -y;
}

/** E[points] for a guesser whose log2 error is N(0, σ²): 100·(P(|X|<1) − E[|X|; |X|<1]). */
function expectedPoints(sigma: number): number {
  const p = erf(1 / (sigma * Math.SQRT2));
  const m = sigma * Math.sqrt(2 / Math.PI) * (1 - Math.exp(-1 / (2 * sigma * sigma)));
  return 100 * (p - m);
}

function play(seed: string, guessOf: (price: number, i: number) => number): S {
  let s: S = startSession(def, cfg, seed, T0);
  for (let i = 0; s.status === 'ACTIVE'; i++) {
    const id = s.state.items[i] ?? '';
    const price = itemById(id)?.paise ?? 1;
    const out = submitAction(
      def,
      cfg,
      seed,
      s,
      {
        seq: s.lastSeq + 1,
        action: { type: 'guess', i, paise: Math.max(1, Math.round(guessOf(price, i))) },
      },
      ms(T0 + 1000 * (i + 1)),
    );
    if (!out.ok) throw new Error(out.error.message);
    s = out.session;
  }
  return s;
}

describe('Price Guess: bank', () => {
  it('every item has a unique id, a positive price, an https source and an as-of month', () => {
    const ids = new Set<string>();
    for (const it of PRICE_BANK) {
      expect(ids.has(it.id)).toBe(false);
      ids.add(it.id);
      expect(Number.isInteger(it.paise) && it.paise > 0).toBe(true);
      expect(it.source).toMatch(/^https:\/\//);
      expect(it.asOf).toMatch(/^\d{4}-\d{2}$/);
    }
    expect(PRICE_BANK.length).toBeGreaterThanOrEqual(20);
  });

  it('has items in every price band', () => {
    const bands = [0, 0, 0];
    for (const it of PRICE_BANK) bands[bandOf(it.paise)] = (bands[bandOf(it.paise)] ?? 0) + 1;
    expect(Math.min(...bands)).toBeGreaterThanOrEqual(cfg.items / 3);
  });
});

describe('Price Guess: scoring', () => {
  it('matches the documented points', () => {
    expect(pointsFor(100, 100)).toBe(100);
    expect(pointsFor(110, 100)).toBe(86);
    expect(pointsFor(125, 100)).toBe(68);
    expect(pointsFor(75, 100)).toBe(58);
    expect(pointsFor(200, 100)).toBe(0);
    expect(pointsFor(50, 100)).toBe(0);
    expect(isBullseye(110, 100)).toBe(true);
    expect(isBullseye(111, 100)).toBe(false);
  });

  it('is symmetric in the log ratio and always within 0..100', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1e9 }), fc.integer({ min: 1, max: 1e9 }), (g, p) => {
        const x = pointsFor(g, p);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(100);
        expect(Math.abs(pointsFor(p, g) - x)).toBeLessThanOrEqual(1); // rounding only
      }),
    );
  });

  it('picks distinct items that mix price bands', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1e6 }), (k) => {
        const ids = pickItems(new Rng(seedOf(k), 'price_guess'), cfg.items);
        expect(new Set(ids).size).toBe(cfg.items);
        const bands = new Set(ids.map((id) => bandOf(itemById(id)?.paise ?? 0)));
        expect(bands.size).toBe(3);
      }),
      { numRuns: 200 },
    );
  });
});

describe('Price Guess: play and simulation', () => {
  it('hides the price until the guess, then reveals it; replay matches', () => {
    const s0: S = startSession(def, cfg, seedOf(5), T0);
    const v = def.view(cfg, s0.state);
    expect(JSON.stringify(v.item)).not.toMatch(/paise|source/);
    const s = play(seedOf(5), (p) => p * 1.05);
    const r = def.score(cfg, s.state, s.log);
    expect(r.bullseyes).toBe(cfg.items);
    expect(r.overShare).toBe(1);
    expect(sessionHash(replay(def, cfg, seedOf(5), T0, s.log))).toBe(sessionHash(s));
    expect(def.view(cfg, s.state).last?.item.paise).toBeGreaterThan(0);
  });

  it('simulated guessers score what the closed form predicts (2,000 rounds per σ)', () => {
    const rows: Record<string, { sim: number; exact: number }> = {};
    for (const sigma of [0.25, 0.5, 1, 2]) {
      const rng = new Rng(seedOf(77), `sim-${sigma}`);
      let total = 0;
      const N = 2000;
      for (let k = 0; k < N; k++) {
        const s = play(seedOf(1000 + k), (p) => p * 2 ** (sigma * normal(rng)));
        total += def.score(cfg, s.state, s.log).meanPoints;
      }
      const sim = total / N;
      const exact = expectedPoints(sigma);
      rows[String(sigma)] = { sim, exact };
      // Rounding to whole paise and whole points moves the mean by well under 1 point.
      expect(Math.abs(sim - exact)).toBeLessThan(1.2);
    }
    console.info('price_guess sim', JSON.stringify(rows));
    const vals = [0.25, 0.5, 1, 2].map((sg) => rows[String(sg)]?.sim ?? 0);
    expect([...vals].sort((a, b) => b - a)).toEqual(vals); // better estimators score more
    // 8,000 simulated sessions: ~5 s on CI runners, over Vitest's 5 s default.
  }, 60_000);
});
