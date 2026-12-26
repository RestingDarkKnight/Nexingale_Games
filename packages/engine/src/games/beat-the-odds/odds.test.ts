import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../../test/fixtures';
import { canonicalJson } from '../../core/hash';
import { add, cmp, fromString, rat, toNumber } from '../../core/rational';
import {
  advance,
  replay,
  sessionHash,
  startSession,
  submitAction,
  type Session,
} from '../../core/session';
import { ms } from '../../types';
import {
  beatTheOdds as def,
  defaultOddsConfig,
  type OddsAction,
  type OddsConfig,
  type OddsLevel,
  type OddsState,
} from './game';
import { bestGrowth, growth, kellyFraction, roundPoints } from './kelly';

type S = Session<OddsState, OddsAction>;
const T0 = ms(4_000_000);
const seedOf = (k: number) => k.toString(16).padStart(64, '0');

interface OddsFixture {
  grid: { p: number; b: number; fGrid: number; gAtGrid: number }[];
  evenOdds60: {
    g: number;
    gDouble: number;
    points: Record<'kelly' | 'half' | 'pass' | 'double' | 'allIn', number>;
  };
  pickOne: { p: number; d: number; f: number; g: number }[];
  posteriorMean7of10: string;
}
const fx = loadOracleFixture<OddsFixture>('beat_the_odds.json');

describe('Kelly and scoring (GDD 07 §3, §5, oracle differential)', () => {
  it('f* = max(0, p − q/b) agrees with the oracle grid search, and no stake grows faster', () => {
    for (const c of fx.grid) {
      const f = kellyFraction(c.p, c.b);
      expect(Math.abs(f - c.fGrid)).toBeLessThan(2e-5);
      expect(growth(f, c.p, c.b)).toBeGreaterThanOrEqual(c.gAtGrid - 1e-12);
    }
  });

  it('p = 0.6 at even odds: G(f*) = 0.0201, double Kelly shrinks, points 100 / 77.5 / 36.5 / 32.3 / 0', () => {
    const g = growth(0.2, 0.6, 1);
    expect(Math.abs(g - fx.evenOdds60.g)).toBeLessThan(1e-9);
    expect(Math.abs(growth(0.4, 0.6, 1) - fx.evenOdds60.gDouble)).toBeLessThan(1e-9);
    const pts = (f: number) => roundPoints(g - growth(f, 0.6, 1));
    const o = fx.evenOdds60.points;
    expect(Math.abs(pts(0.2) - o.kelly)).toBeLessThan(1e-6);
    expect(Math.abs(pts(0.1) - o.half)).toBeLessThan(1e-6);
    expect(Math.abs(pts(0) - o.pass)).toBeLessThan(1e-6);
    expect(Math.abs(pts(0.4) - o.double)).toBeLessThan(1e-6);
    expect(pts(1)).toBe(o.allIn);
    expect(kellyFraction(0.5, 1.5)).toBeCloseTo(1 / 6, 12);
    expect(kellyFraction(0.45, 1)).toBe(0);
  });

  it('pick one: A beats B on growth despite the smaller edge; C is a pass', () => {
    const opts = fx.pickOne.map((c) => ({ p: c.p, b: c.d - 1 }));
    fx.pickOne.forEach((c, i) => {
      const o = opts[i];
      if (!o) throw new Error('missing option');
      expect(Math.abs(kellyFraction(o.p, o.b) - c.f)).toBeLessThan(1e-9);
      expect(Math.abs(growth(c.f, o.p, o.b) - c.g)).toBeLessThan(1e-9);
    });
    expect(bestGrowth(opts).index).toBe(0);
    expect(fx.posteriorMean7of10).toBe('2/3');
  });
});

function play(cfg: OddsConfig, seed: string, choose: (s: S) => OddsAction, t0 = T0): S {
  let s: S = startSession(def, cfg, seed, t0);
  let t: number = t0;
  while (s.status === 'ACTIVE') {
    t += 1_000;
    s = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action: choose(s) }, ms(t)).session;
  }
  return s;
}

describe('rounds and state machine (GDD 07 §2, §4, §6–7)', () => {
  it.each([1, 2, 3, 4] as OddsLevel[])(
    'level %i: rounds are well formed and the hidden values stay hidden',
    (level) => {
      for (let k = 0; k < 30; k++) {
        const cfg = defaultOddsConfig(level);
        const s = startSession(def, cfg, seedOf(k), T0);
        for (const r of s.state.rounds) {
          const total = r.outcomes.reduce((acc, o) => add(acc, fromString(o.p)), rat(0));
          expect(cmp(total, rat(1))).toBeLessThanOrEqual(0);
          for (const o of r.outcomes) expect(o.oddsTenths).toBeGreaterThan(10);
          expect(r.roll).toBeLessThan(r.rollOf);
          if (level === 3) expect(cmp(total, rat(1))).toBe(0);
          if (level === 4) {
            const v = rat((r.evidence?.k ?? 0) + 1, (r.evidence?.n ?? 0) + 2);
            expect(r.pBelief[0]).toBe(`${v.n}/${v.d}`);
          }
        }
        const json = canonicalJson(def.view(cfg, s.state));
        expect(json).not.toContain('"roll"');
        expect(json).not.toContain('pBelief');
        if (level === 2 || level === 4)
          expect(def.view(cfg, s.state).round?.outcomes[0]?.p).toBeNull();
        if (level === 2) expect(s.state.rounds[0]?.event).toMatch(/Event: /);
      }
    },
  );

  it('a Kelly bettor scores 100 every round; passing on an edge scores less', () => {
    const cfg = defaultOddsConfig(1);
    const kelly = play(cfg, seedOf(3), (s) => {
      if (s.state.phase === 'RESOLVED') return { type: 'next', i: s.state.i };
      const r = s.state.rounds[s.state.i];
      const o = r?.outcomes[0];
      const p = toNumber(fromString(r?.pBelief[0] ?? '0/1'));
      return {
        type: 'bet',
        i: s.state.i,
        pct: Math.round(kellyFraction(p, ((o?.oddsTenths ?? 20) - 10) / 10) * 100),
      };
    });
    const r = def.score(cfg, kelly.state, kelly.log);
    expect(r.skill).toBeGreaterThan(0.99);
    expect(r.path).toHaveLength(cfg.rounds + 1);
    const pass = play(cfg, seedOf(3), (s) =>
      s.state.phase === 'RESOLVED'
        ? { type: 'next', i: s.state.i }
        : { type: 'bet', i: s.state.i, pct: 0 },
    );
    const rp = def.score(cfg, pass.state, pass.log);
    expect(rp.finalBankroll).toBe(1000);
    expect(rp.skill).toBeLessThan(r.skill);
  });

  it('all-in until bust ends the session early with 0 points per round', () => {
    const cfg = defaultOddsConfig(1);
    for (let k = 0; k < 50; k++) {
      const s = play(cfg, seedOf(100 + k), (x) =>
        x.state.phase === 'RESOLVED'
          ? { type: 'next', i: x.state.i }
          : { type: 'bet', i: x.state.i, pct: 100 },
      );
      if (!s.state.bust) continue;
      expect(s.state.results.length).toBeLessThan(cfg.rounds);
      expect(def.score(cfg, s.state, s.log)).toMatchObject({
        skill: 0,
        finalBankroll: 0,
        bust: true,
      });
      return;
    }
    throw new Error('no bust found');
  });

  it('bankroll updates exactly: W(1 + b·f) on a win, W(1 − f) on a loss', () => {
    const cfg = defaultOddsConfig(1);
    let s: S = startSession(def, cfg, seedOf(9), T0);
    s = submitAction(
      def,
      cfg,
      seedOf(9),
      s,
      { seq: 1, action: { type: 'bet', i: 0, pct: 10 } },
      ms(T0 + 1_000),
    ).session;
    const res = s.state.results[0];
    const o = s.state.rounds[0]?.outcomes[0];
    if (!res || !o) throw new Error('missing');
    const b = (o.oddsTenths - 10) / 10;
    expect(toNumber(fromString(res.bankrollAfter))).toBeCloseTo(
      res.won ? 1000 * (1 + b * 0.1) : 900,
      9,
    );
  });

  it('validates: stale round, one stake per round, next before betting, level-3 outcome required; timeout = pass', () => {
    const cfg = defaultOddsConfig(3);
    const s0: S = startSession(def, cfg, seedOf(5), T0);
    const code = (s: S, action: unknown, at: number) => {
      const out = submitAction(def, cfg, seedOf(5), s, { seq: s.lastSeq + 1, action }, ms(at));
      return out.ok ? 'OK' : out.error.code;
    };
    expect(code(s0, { type: 'bet', i: 1, pct: 5, outcome: 0 }, T0 + 10)).toBe('E_STALE');
    expect(code(s0, { type: 'next', i: 0 }, T0 + 10)).toBe('E_PHASE');
    expect(code(s0, { type: 'bet', i: 0, pct: 5 }, T0 + 10)).toBe('E_OUTCOME');
    expect(code(s0, { type: 'bet', i: 0, pct: 101, outcome: 0 }, T0 + 10)).toBe('E_SCHEMA');
    const s1 = submitAction(
      def,
      cfg,
      seedOf(5),
      s0,
      { seq: 1, action: { type: 'bet', i: 0, pct: 5, outcome: 1 } },
      ms(T0 + 10),
    ).session;
    expect(code(s1, { type: 'bet', i: 0, pct: 5, outcome: 1 }, T0 + 20)).toBe('E_ALREADY_BET');
    const timed = advance(def, cfg, seedOf(5), s0, ms(T0 + cfg.roundMs)).session;
    expect(timed.state.results[0]).toMatchObject({ pct: 0, timedOut: true, outcome: null });
  });
});

describe('determinism and replay', () => {
  it('live play and replay agree on every level', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(1 as const, 2 as const, 3 as const, 4 as const),
        fc.integer({ min: 0, max: 1e6 }),
        fc.array(
          fc.tuple(
            fc.integer({ min: 0, max: 60_000 }),
            fc.integer({ min: 0, max: 100 }),
            fc.integer({ min: 0, max: 2 }),
          ),
          { maxLength: 40 },
        ),
        (level, k, script) => {
          const cfg = { ...defaultOddsConfig(level), rounds: 6 };
          let s: S = startSession(def, cfg, seedOf(k), T0);
          let t: number = T0;
          for (const [d, pct, outcome] of script) {
            t += d;
            const action =
              s.state.phase === 'RESOLVED'
                ? { type: 'next', i: s.state.i }
                : { type: 'bet', i: s.state.i, pct, outcome: level === 3 ? outcome : 0 };
            s = submitAction(def, cfg, seedOf(k), s, { seq: s.lastSeq + 1, action }, ms(t)).session;
          }
          const rep = replay(def, cfg, seedOf(k), T0, s.log);
          expect(sessionHash(rep)).toBe(sessionHash(s));
        },
      ),
      { numRuns: 80 },
    );
  });
});
