import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../../test/fixtures';
import { canonicalJson } from '../../core/hash';
import { add, fromString, rat, toString } from '../../core/rational';
import { Rng } from '../../core/rng';
import {
  advance,
  EngineConfigError,
  replay,
  ReplayError,
  sessionHash,
  startSession,
  submitAction,
  type Session,
} from '../../core/session';
import { ms, type LogEntry } from '../../types';
import {
  defaultProbabilityConfig,
  points,
  probabilityArena as def,
  type ProbabilityAction,
  type ProbabilityConfig,
  type ProbabilityState,
} from './game';
import { roundLevels, type Question } from './questions';

type S = Session<ProbabilityState, ProbabilityAction>;
const SEED = '5e'.repeat(32);
const T0 = ms(1_000_000);
const quick = defaultProbabilityConfig('quick', 2);
const exact = defaultProbabilityConfig('exact', 2);

interface SharedFixture {
  probability_scoring: {
    mc_guess_ev: string;
    exact_time_bonus: { weight: number; tLeftMs: number; questionMs: number; score: string };
  };
}
const shared = loadOracleFixture<SharedFixture>('shared.json');

function current(s: S): Question {
  const q = s.state.questions[s.state.current];
  if (!q) throw new Error('no question');
  return q;
}
const correctChoice = (q: Question) => q.options?.findIndex((o) => o.tag === 'correct') ?? -1;
const wrongChoice = (q: Question) => q.options?.findIndex((o) => o.tag !== 'correct') ?? -1;

function act(cfg: ProbabilityConfig, s: S, action: unknown, at: number) {
  return submitAction(def, cfg, SEED, s, { seq: s.lastSeq + 1, action }, ms(at));
}
function ok(cfg: ProbabilityConfig, s: S, action: unknown, at: number): S {
  const out = act(cfg, s, action, at);
  if (!out.ok) throw new Error(`${out.error.code}: ${out.error.message}`);
  return out.session;
}

describe('round composition (GDD 02 §8)', () => {
  it('draws 2 below / 6 at / 2 above, easiest first, folding missing levels into the round level', () => {
    expect(roundLevels(2, quick.mix)).toEqual([1, 1, 2, 2, 2, 2, 2, 2, 3, 3]);
    expect(roundLevels(1, quick.mix)).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 2, 2]);
    expect(roundLevels(4, quick.mix)).toEqual([3, 3, 4, 4, 4, 4, 4, 4, 4, 4]);
    expect(roundLevels(3, exact.mix)).toEqual([2, 2, 3, 3, 3, 3, 4, 4]);
  });

  it('never repeats an item and gives quick rounds 4 options with exactly one correct', () => {
    for (let k = 0; k < 40; k++) {
      const seed = k.toString(16).padStart(64, '0');
      for (const level of [1, 2, 3, 4] as const) {
        const s = startSession(def, defaultProbabilityConfig('quick', level), seed, T0);
        const keys = s.state.questions.map((q) => q.itemKey);
        expect(new Set(keys).size).toBe(keys.length);
        for (const q of s.state.questions) {
          expect(q.options?.filter((o) => o.tag === 'correct')).toHaveLength(1);
          expect(q.options?.find((o) => o.tag === 'correct')?.value).toBe(q.answer);
        }
      }
    }
  });

  it('exact rounds have 8 questions and no options; invalid configs are refused', () => {
    const s = startSession(def, exact, SEED, T0);
    expect(s.state.questions).toHaveLength(8);
    expect(s.state.questions.every((q) => q.options === null)).toBe(true);
    expect(() =>
      startSession(def, { ...exact, level: 5 } as unknown as ProbabilityConfig, SEED, T0),
    ).toThrow(EngineConfigError);
    expect(() =>
      startSession(def, { ...exact, extra: 1 } as unknown as ProbabilityConfig, SEED, T0),
    ).toThrow(EngineConfigError);
  });
});

describe('state machine (GDD 02 §5)', () => {
  it('SHOWN --answer--> FEEDBACK --next--> SHOWN(i+1)', () => {
    let s = startSession(def, quick, SEED, T0);
    expect(s.status).toBe('ACTIVE');
    s = ok(quick, s, { type: 'answer', q: 0, choice: correctChoice(current(s)) }, T0 + 5_000);
    expect(s.state.phase).toBe('FEEDBACK');
    expect(s.state.graded[0]?.outcome).toBe('correct');
    s = ok(quick, s, { type: 'next', q: 0 }, T0 + 6_000);
    expect(s.state.phase).toBe('SHOWN');
    expect(s.state.current).toBe(1);
    expect(s.state.phaseAt).toBe(T0 + 6_000);
  });

  it('timer expiry grades "no answer" at T_q + grace, then FEEDBACK auto-advances after 8 s', () => {
    const s0 = startSession(def, quick, SEED, T0);
    const tq = quick.questionMs + quick.graceMs;
    const { session: s1, events } = advance(def, quick, SEED, s0, ms(T0 + tq));
    expect(s1.state.graded[0]).toMatchObject({
      outcome: 'timeout',
      points: '0/1',
      answeredAt: null,
    });
    expect(s1.state.phase).toBe('FEEDBACK');
    expect(events.map((e) => e.type)).toEqual(['graded']);
    const { session: s2 } = advance(def, quick, SEED, s1, ms(T0 + tq + 7_999));
    expect(s2.state.phase).toBe('FEEDBACK');
    const { session: s3 } = advance(def, quick, SEED, s2, ms(T0 + tq + 8_000));
    expect(s3.state).toMatchObject({ phase: 'SHOWN', current: 1, phaseAt: T0 + tq + 8_000 });
    expect(s3.log).toEqual([
      { kind: 'deadline', at: T0 + tq },
      { kind: 'deadline', at: T0 + tq + 8_000 },
    ]);
  });

  it('a round left alone completes by itself, logging each deadline at its own time', () => {
    const s0 = startSession(def, quick, SEED, T0);
    const { session } = advance(def, quick, SEED, s0, ms(T0 + 10 * 3_600_000));
    expect(session.status).toBe('COMPLETED');
    expect(session.state.graded.every((g) => g.outcome === 'timeout')).toBe(true);
    expect(session.log).toHaveLength(20);
    expect(def.score(quick, session.state, session.log)).toMatchObject({
      score: 0,
      unanswered: 10,
    });
  });

  it('`next` on the last question completes the round', () => {
    let s = startSession(def, quick, SEED, T0);
    let t: number = T0;
    for (let i = 0; i < 10; i++) {
      t += 3_000;
      s = ok(quick, s, { type: 'answer', q: i, choice: correctChoice(current(s)) }, t);
      s = ok(quick, s, { type: 'next', q: i }, (t += 1_000));
    }
    expect(s.status).toBe('COMPLETED');
    expect(s.state.phase).toBe('DONE');
    expect(act(quick, s, { type: 'next', q: 9 }, t + 1).ok).toBe(false);
  });
});

describe('action validation (GDD 00 §3, GDD 02 §6)', () => {
  const s0 = startSession(def, quick, SEED, T0);
  const e0 = startSession(def, exact, SEED, T0);
  const code = (cfg: ProbabilityConfig, s: S, action: unknown, at: number, seq = s.lastSeq + 1) => {
    const out = submitAction(def, cfg, SEED, s, { seq, action }, ms(at));
    if (out.ok) return 'OK';
    // Rejections never change game state and never enter the log.
    expect(out.session.state).toEqual(advance(def, cfg, SEED, s, ms(at)).session.state);
    expect(out.session.log.filter((e) => e.kind === 'action')).toEqual(
      s.log.filter((e) => e.kind === 'action'),
    );
    return out.error.code;
  };

  it('E_SEQ for a gap or a replayed seq', () => {
    expect(code(quick, s0, { type: 'answer', q: 0, choice: 0 }, T0 + 1, 2)).toBe('E_SEQ');
    const s1 = ok(quick, s0, { type: 'answer', q: 0, choice: 0 }, T0 + 2_000);
    expect(code(quick, s1, { type: 'next', q: 0 }, T0 + 3_000, 1)).toBe('E_SEQ');
  });

  it('E_STALE_Q for a question that is not current', () => {
    expect(code(quick, s0, { type: 'answer', q: 1, choice: 0 }, T0 + 2_000)).toBe('E_STALE_Q');
  });

  it('E_ALREADY_ANSWERED for a second answer', () => {
    const s1 = ok(quick, s0, { type: 'answer', q: 0, choice: 0 }, T0 + 2_000);
    expect(code(quick, s1, { type: 'answer', q: 0, choice: 1 }, T0 + 3_000)).toBe(
      'E_ALREADY_ANSWERED',
    );
  });

  it('E_PHASE for `next` before answering', () => {
    expect(code(quick, s0, { type: 'next', q: 0 }, T0 + 2_000)).toBe('E_PHASE');
  });

  it('E_SCHEMA for malformed payloads, wrong answer kind for the mode, unparseable text', () => {
    expect(code(quick, s0, { type: 'answer', q: 0, choice: 4 }, T0 + 2_000)).toBe('E_SCHEMA');
    expect(code(quick, s0, { type: 'answer', q: 0, choice: 1, hack: true }, T0 + 2_000)).toBe(
      'E_SCHEMA',
    );
    expect(code(quick, s0, { type: 'skip', q: 0 }, T0 + 2_000)).toBe('E_SCHEMA');
    expect(code(quick, s0, { type: 'answer', q: 0, text: '1/2' }, T0 + 2_000)).toBe('E_SCHEMA');
    expect(code(exact, e0, { type: 'answer', q: 0, choice: 1 }, T0 + 2_000)).toBe('E_SCHEMA');
    expect(code(exact, e0, { type: 'answer', q: 0, text: '1.2.5' }, T0 + 2_000)).toBe('E_SCHEMA');
    expect(code(exact, e0, { type: 'answer', q: 0, text: '9'.repeat(30) }, T0 + 2_000)).toBe(
      'E_SCHEMA',
    );
  });

  it('E_RANGE for a probability outside [0, 1] or a value above 10^12; the player may retry', () => {
    const q = current(e0);
    expect(q.isProbability).toBe(true);
    expect(code(exact, e0, { type: 'answer', q: 0, text: '1.5' }, T0 + 2_000)).toBe('E_RANGE');
    expect(code(exact, e0, { type: 'answer', q: 0, text: '-1/3' }, T0 + 2_000)).toBe('E_RANGE');
    expect(code(exact, e0, { type: 'answer', q: 0, text: '1000000000001' }, T0 + 2_000)).toBe(
      'E_RANGE',
    );
    expect(code(exact, e0, { type: 'answer', q: 0, text: q.answer }, T0 + 3_000)).toBe('OK');
  });

  it('E_LATE after the window; within the grace the answer counts with no time bonus', () => {
    const late = T0 + exact.questionMs + exact.graceMs;
    expect(code(exact, e0, { type: 'answer', q: 0, text: current(e0).answer }, late)).toBe(
      'E_LATE',
    );
    const s = ok(exact, e0, { type: 'answer', q: 0, text: current(e0).answer }, late - 1);
    expect(s.state.graded[0]).toMatchObject({ outcome: 'correct' });
    expect(s.state.graded[0]?.points).toBe(toString(rat(current(e0).level, 2)));
  });

  it('E_STATE once the round is over', () => {
    const { session } = advance(def, quick, SEED, s0, ms(T0 + 10 * 3_600_000));
    expect(code(quick, session, { type: 'next', q: 9 }, T0 + 10 * 3_600_000)).toBe('E_STATE');
  });
});

describe('scoring (GDD 02 §7)', () => {
  it('multiple choice: +w correct, −w/3 wrong, 0 no answer; random guessing has EV 0', () => {
    const q = { level: 3 } as Question;
    expect(toString(points(quick, q, 'correct', 1_000))).toBe('3/1');
    expect(toString(points(quick, q, 'wrong', 1_000))).toBe('-1/1');
    expect(toString(points(quick, q, 'timeout', 0))).toBe('0/1');
    const ev = [0, 1, 2, 3]
      .map((i) => (i === 0 ? points(quick, q, 'correct', 0) : points(quick, q, 'wrong', 0)))
      .reduce(add);
    expect(toString(ev)).toBe(toString(rat(0)));
    expect(shared.probability_scoring.mc_guess_ev).toBe('0/1');
  });

  it('exact entry: w × (0.5 + 0.5 × t_left/T_q), the GDD example gives 1.95', () => {
    const ex = shared.probability_scoring.exact_time_bonus;
    const cfg = { ...exact, questionMs: ex.questionMs };
    const p = points(cfg, { level: ex.weight } as Question, 'correct', ex.questionMs - ex.tLeftMs);
    expect(toString(p)).toBe(ex.score);
    expect(toString(p)).toBe('39/20');
    expect(toString(points(cfg, { level: 3 } as Question, 'wrong', 1_000))).toBe('0/1');
  });

  it('a full quick round: running score, result totals, topics, Elo items and misconception tags', () => {
    let s = startSession(def, quick, SEED, T0);
    let t: number = T0;
    let expected = rat(0);
    for (let i = 0; i < 10; i++) {
      const q = current(s);
      const right = i % 3 !== 0;
      t += 4_000;
      s = ok(
        quick,
        s,
        { type: 'answer', q: i, choice: right ? correctChoice(q) : wrongChoice(q) },
        t,
      );
      expected = add(expected, right ? rat(q.level) : rat(-q.level, 3));
      if (i < 9) s = ok(quick, s, { type: 'next', q: i }, (t += 500));
    }
    s = advance(def, quick, SEED, s, ms(t + quick.feedbackMs)).session;
    expect(s.status).toBe('COMPLETED');
    expect(fromString(s.state.score)).toEqual(expected);
    const r = def.score(quick, s.state, s.log);
    expect(r).toMatchObject({
      correct: 6,
      wrong: 4,
      unanswered: 0,
      scoreExact: toString(expected),
    });
    expect(r.items).toHaveLength(10);
    expect(r.items.filter((i) => i.misconception !== null)).toHaveLength(4);
    expect(Object.values(r.byTopic).reduce((n, x) => n + x.asked, 0)).toBe(10);
    expect(r.integrity).toEqual({ fastCorrect: 0, humanSpeedFlag: false });
    expect(def.score(quick, s.state, s.log)).toEqual(r);
  });

  it('flags the session when more than 20% of items are correct below the 1.5 s floor (GDD 00 §6)', () => {
    let s = startSession(def, quick, SEED, T0);
    let t: number = T0;
    for (let i = 0; i < 10; i++) {
      t += i < 3 ? 1_000 : 4_000;
      s = ok(quick, s, { type: 'answer', q: i, choice: correctChoice(current(s)) }, t);
      s = ok(quick, s, { type: 'next', q: i }, t + 100);
      t = s.state.phaseAt;
    }
    expect(def.score(quick, s.state, s.log).integrity).toEqual({
      fastCorrect: 3,
      humanSpeedFlag: true,
    });
  });
});

describe('redaction (architecture/07 §2)', () => {
  it('never shows the current answer, option tags or later questions before grading', () => {
    let s = startSession(def, quick, SEED, T0);
    for (let i = 0; i < 10; i++) {
      const v = def.view(quick, s.state);
      const json = canonicalJson(v);
      expect(v.phase).toBe('SHOWN');
      expect(json).not.toContain('"answer"');
      expect(json).not.toContain('"tag"');
      expect(json).not.toContain('"solution"');
      for (const later of s.state.questions.slice(i + 1)) expect(json).not.toContain(later.prompt);
      expect(v.question?.options).toEqual(current(s).options?.map((o) => o.value));
      s = ok(quick, s, { type: 'answer', q: i, choice: 0 }, s.state.phaseAt + 2_000);
      const fb = def.view(quick, s.state);
      expect(fb.feedback?.answer).toBe(current(s).answer);
      expect(fb.feedback?.correctChoice).toBe(correctChoice(current(s)));
      s = ok(quick, s, { type: 'next', q: i }, s.state.phaseAt + 1_000);
    }
    expect(def.view(quick, s.state).review).toHaveLength(10);
  });
});

// ------------------------------------------------------------------ properties

/** Plays a random session: random delays, random (often invalid) actions, sometimes long idles. */
function playRandom(
  cfg: ProbabilityConfig,
  seed: string,
  script: readonly [number, number, number][],
): S {
  let s = startSession(def, cfg, seed, T0);
  let t: number = T0;
  for (const [delay, kind, pick] of script) {
    t += delay;
    const q = s.state.current + (kind === 3 ? 1 : 0);
    const action =
      kind === 0
        ? { type: 'next', q }
        : cfg.mode === 'quick'
          ? { type: 'answer', q, choice: pick % 4 }
          : {
              type: 'answer',
              q,
              text:
                pick % 2 === 0
                  ? (s.state.questions[s.state.current]?.answer ?? '0')
                  : ['0.5', '2', '1/3', 'x'][pick % 4],
            };
    s = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(t)).session;
  }
  return advance(def, cfg, seed, s, ms(t + 24 * 3_600_000)).session;
}

const scriptArb = fc.array(
  fc.tuple(fc.integer({ min: 0, max: 100_000 }), fc.integer({ min: 0, max: 3 }), fc.nat()),
  { maxLength: 40 },
);
const seedArb = fc
  .uint8Array({ minLength: 32, maxLength: 32 })
  .map((b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join(''));
const cfgArb = fc
  .tuple(
    fc.constantFrom('quick' as const, 'exact' as const),
    fc.constantFrom(1 as const, 2 as const, 3 as const, 4 as const),
  )
  .map(([mode, level]) => defaultProbabilityConfig(mode, level));

describe('determinism and replay (architecture/07 §2, all games)', () => {
  it('live play and replay from (config, seed, log) give the same session hash', () => {
    fc.assert(
      fc.property(cfgArb, seedArb, scriptArb, (cfg, seed, script) => {
        const live = playRandom(cfg, seed, script);
        expect(live.status).toBe('COMPLETED');
        const again = replay(def, cfg, seed, T0, live.log);
        expect(sessionHash(again)).toBe(sessionHash(live));
        expect(def.score(cfg, again.state, again.log)).toEqual(
          def.score(cfg, live.state, live.log),
        );
      }),
      { numRuns: 150 },
    );
  });

  it('processing deadlines late gives the same result as processing them on time', () => {
    fc.assert(
      fc.property(
        cfgArb,
        seedArb,
        fc.array(fc.integer({ min: 1, max: 200_000 }), { minLength: 1, maxLength: 30 }),
        (cfg, seed, gaps) => {
          const start = startSession(def, cfg, seed, T0);
          let stepwise: S = start;
          let t: number = T0;
          for (const g of gaps) stepwise = advance(def, cfg, seed, stepwise, ms((t += g))).session;
          const once = advance(def, cfg, seed, start, ms(t)).session;
          expect(sessionHash(once)).toBe(sessionHash(stepwise));
        },
      ),
      { numRuns: 100 },
    );
  });

  it('score never exceeds the maximum and running score equals the sum of points', () => {
    fc.assert(
      fc.property(cfgArb, seedArb, scriptArb, (cfg, seed, script) => {
        const s = playRandom(cfg, seed, script);
        const r = def.score(cfg, s.state, s.log);
        expect(r.score).toBeLessThanOrEqual(
          Number(fromString(r.maxScore).n) / Number(fromString(r.maxScore).d),
        );
        expect(r.correct + r.wrong + r.unanswered).toBe(s.state.questions.length);
        expect(r.scoreExact).toBe(s.state.score);
      }),
      { numRuns: 100 },
    );
  });

  it('rejects tampered logs', () => {
    const live = playRandom(quick, SEED, [
      [3_000, 1, 0],
      [1_000, 0, 0],
      [2_000, 1, 1],
    ]);
    const actions = live.log.filter(
      (e): e is Extract<LogEntry<ProbabilityAction>, { kind: 'action' }> => e.kind === 'action',
    );
    expect(actions.length).toBeGreaterThan(0);
    // An answer moved after its deadline, and a log with a deadline removed, cannot be replayed.
    const shifted = live.log.map((e) =>
      e === actions[0] ? { ...e, at: ms(e.at + 10 * 60_000) } : e,
    );
    expect(() => replay(def, quick, SEED, T0, shifted)).toThrow(ReplayError);
    const firstDeadline = live.log.findIndex((e) => e.kind === 'deadline');
    const dropped = live.log.filter((_, i) => i !== firstDeadline);
    expect(() => replay(def, quick, SEED, T0, dropped)).toThrow(ReplayError);
  });

  it('the same seed always draws the same round; different seeds differ', () => {
    const a = startSession(def, quick, SEED, T0);
    const b = startSession(def, quick, SEED, ms(T0 + 5));
    expect(a.state.questions).toEqual(b.state.questions);
    expect(startSession(def, quick, 'ab'.repeat(32), T0).state.questions).not.toEqual(
      a.state.questions,
    );
    expect(a.rng).toEqual(new Rng(SEED, 'probability_arena', a.rng).counters());
  });
});
