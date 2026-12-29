import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { replay, sessionHash, startSession, submitAction, type Session } from '../../core/session';
import { ms } from '../../types';
import {
  callOdds,
  countsFor,
  defaultHigherLowerConfig,
  higherLower as def,
  rankOf,
  type Direction,
  type HigherLowerAction,
  type HigherLowerConfig,
  type HigherLowerState,
} from './game';

type S = Session<HigherLowerState, HigherLowerAction>;
const T0 = ms(1_000_000);
const seedOf = (k: number) => k.toString(16).padStart(64, '0');

type Strategy = (s: HigherLowerState) => Direction;
const optimal: Strategy = (s) =>
  callOdds(countsFor(rankOf(s.deck[s.pos] ?? 0), s.deck.slice(s.pos + 1))).best;
/** No card counting: higher on 2–7, lower on 9–A, coin-flip-free tie-break to higher on 8. */
const naive: Strategy = (s) => (rankOf(s.deck[s.pos] ?? 0) <= 8 ? 'higher' : 'lower');
/** "Random" but deterministic: alternates. */
const alternate: Strategy = (s) => (s.calls.length % 2 ? 'lower' : 'higher');

function play(cfg: HigherLowerConfig, seed: string, strat: Strategy): S {
  let s: S = startSession(def, cfg, seed, T0);
  for (let i = 0; s.status === 'ACTIVE'; i++) {
    const out = submitAction(
      def,
      cfg,
      seed,
      s,
      { seq: s.lastSeq + 1, action: { type: 'call', i, dir: strat(s.state) } },
      ms(T0 + 1000 * (i + 1)),
    );
    if (!out.ok) throw new Error(out.error.message);
    s = out.session;
  }
  return s;
}

describe('Higher or Lower: rules', () => {
  it('deals a full shuffled deck and hides it from the view', () => {
    const cfg = defaultHigherLowerConfig();
    const s = startSession(def, cfg, seedOf(1), T0);
    expect([...s.state.deck].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 52 }, (_, i) => i),
    );
    const suit = startSession(def, defaultHigherLowerConfig('counter'), seedOf(1), T0).state;
    expect([...suit.deck].sort((a, b) => a - b)).toEqual(Array.from({ length: 13 }, (_, i) => i));
    expect(suit.limit).toBe(12);
    const v = def.view(cfg, s.state);
    expect(JSON.stringify(v)).not.toContain('deck');
    expect(v.counts).toBeNull();
    expect(def.view(defaultHigherLowerConfig('easy'), s.state).counts?.unseen).toBe(51);
  });

  it('counts match a brute-force count and the odds sum with ties to 1', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1e6 }), fc.integer({ min: 0, max: 50 }), (k, pos) => {
        const s = startSession(def, defaultHigherLowerConfig(), seedOf(k), T0).state;
        const r = rankOf(s.deck[pos] ?? 0);
        const rest = s.deck.slice(pos + 1);
        const c = countsFor(r, rest);
        expect(c.higher).toBe(rest.filter((x) => rankOf(x) > r).length);
        expect(c.lower + c.higher + c.equal).toBe(rest.length);
        const o = callOdds(c);
        expect(o.pHigher + o.pLower + c.equal / rest.length).toBeCloseTo(1, 12);
        expect(o.pBest).toBe(Math.max(o.pHigher, o.pLower));
      }),
      { numRuns: 200 },
    );
  });

  it('scores 10 × multiplier, resets on a loss, keeps the run on a push', () => {
    const cfg = { ...defaultHigherLowerConfig(), calls: 51 };
    const s = play(cfg, seedOf(7), optimal);
    let run = 0;
    for (const c of s.state.calls) {
      expect(c.multiplier).toBe(Math.min(run + 1, cfg.multiplierCap));
      expect(c.points).toBe(c.outcome === 'win' ? 10 * c.multiplier : 0);
      const up = rankOf(c.to) > rankOf(c.from);
      if (c.outcome === 'push') expect(rankOf(c.to)).toBe(rankOf(c.from));
      else expect(c.outcome === 'win').toBe(up === (c.dir === 'higher'));
      run = c.outcome === 'win' ? run + 1 : c.outcome === 'push' ? run : 0;
    }
  });

  it('rejects stale and late calls', () => {
    const cfg = { ...defaultHigherLowerConfig(), calls: 1 };
    const s: S = startSession(def, cfg, seedOf(3), T0);
    const stale = submitAction(
      def,
      cfg,
      seedOf(3),
      s,
      { seq: 1, action: { type: 'call', i: 4, dir: 'higher' } },
      T0,
    );
    expect(stale.ok).toBe(false);
    const done = play(cfg, seedOf(3), optimal);
    expect(done.status).toBe('COMPLETED');
  });

  it('replay of the log reproduces the live session exactly', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1e6 }),
        fc.array(fc.boolean(), { minLength: 20, maxLength: 20 }),
        (k, dirs) => {
          const cfg = defaultHigherLowerConfig();
          const live = play(cfg, seedOf(k), (st) => (dirs[st.calls.length] ? 'higher' : 'lower'));
          const re = replay(def, cfg, seedOf(k), T0, live.log);
          expect(sessionHash(re)).toBe(sessionHash(live));
        },
      ),
      { numRuns: 30 },
    );
  });
});

describe('Higher or Lower: simulation (5,000 rounds per strategy)', () => {
  const cfg = defaultHigherLowerConfig();
  const N = 5000;
  const run = (strat: Strategy) => {
    let points = 0;
    let wins = 0;
    let skill = 0;
    let bestRun = 0;
    for (let k = 0; k < N; k++) {
      const s = play(cfg, seedOf(100_000 + k), strat);
      const r = def.score(cfg, s.state, s.log);
      points += r.points;
      wins += r.wins;
      skill += r.skill;
      bestRun += r.bestRun;
    }
    return {
      points: points / N,
      winRate: wins / (N * cfg.calls),
      skill: skill / N,
      bestRun: bestRun / N,
    };
  };
  const opt = run(optimal);
  const nai = run(naive);
  const alt = run(alternate);
  const ccfg = defaultHigherLowerConfig('counter');
  const runC = (strat: Strategy) => {
    let wins = 0;
    for (let k = 0; k < N; k++) {
      const s = play(ccfg, seedOf(200_000 + k), strat);
      wins += def.score(ccfg, s.state, s.log).wins;
    }
    return wins / (N * ccfg.calls);
  };
  const counterOpt = runC(optimal);
  const counterNaive = runC(naive);

  it('card counting beats the no-counting rule, which beats guessing', () => {
    // Reported in docs/game-design/PLAY_TRACK_SIMULATIONS.md.
    console.info('higher_lower sim', JSON.stringify({ opt, nai, alt, counterOpt, counterNaive }));
    expect(opt.skill).toBeCloseTo(1, 12);
    expect(opt.points).toBeGreaterThan(nai.points);
    expect(nai.points).toBeGreaterThan(alt.points);
    expect(nai.skill).toBeLessThan(1);
    expect(alt.skill).toBeLessThan(nai.skill);
  });

  it('Counter (one suit, 12 calls) makes counting worth about 4 points of win rate', () => {
    expect(counterOpt - counterNaive).toBeGreaterThan(0.03);
  });

  it('the best call wins about 70% of calls; guessing wins about 47% (ties push)', () => {
    expect(opt.winRate).toBeGreaterThan(0.68);
    expect(opt.winRate).toBeLessThan(0.76);
    expect(alt.winRate).toBeGreaterThan(0.43);
    expect(alt.winRate).toBeLessThan(0.5);
  });
});
