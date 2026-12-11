import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { acceptMentalMath } from '../../core/parse';
import { add, div, eq, fromString, mul, rat, sub, toFixed, type Rat } from '../../core/rational';
import { Rng } from '../../core/rng';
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
  defaultMentalMathConfig,
  drawMixLevel,
  MIX_LEVEL_WEIGHTS,
  isAccepted,
  mentalMath as def,
  type MentalMathAction,
  type MentalMathConfig,
  type MentalMathState,
} from './game';
import {
  drawType,
  generate,
  typeWeights,
  weightOf,
  type MathLevel,
  type MathType,
} from './generators';

type S = Session<MentalMathState, MentalMathAction>;
const SEED = '7a'.repeat(32);
const T0 = ms(5_000_000);
const TYPES: MathType[] = [
  'add_sub',
  'multiply',
  'divide',
  'percent_of',
  'percent_change',
  'fractions',
  'approximation',
];
const LEVELS: MathLevel[] = [1, 2, 3, 4];

/** Independent evaluator for the "a op b" and "p% of y" question texts. */
function evaluate(text: string): Rat | null {
  const num = (s: string): Rat => {
    const [p, q] = s.split('/');
    if (q !== undefined) return rat(BigInt(p ?? '0'), BigInt(q));
    const [i, f = ''] = s.split('.');
    return rat(BigInt(`${i}${f}`), 10n ** BigInt(f.length));
  };
  let m = /^(-?[\d./]+) ([+−×÷]) ([\d./]+)$/.exec(text);
  if (m) {
    const [a, b] = [num(m[1] ?? ''), num(m[3] ?? '')];
    return { '+': add, '−': sub, '×': mul, '÷': div }[m[2] as '+' | '−' | '×' | '÷'](a, b);
  }
  m = /^(\d+)% of (\d+)$/.exec(text);
  if (m) return mul(rat(Number(m[1])), rat(Number(m[2]), 100));
  m = /^(\d+) → (\d+): % change/.exec(text);
  if (m) return div(mul(sub(num(m[2] ?? ''), num(m[1] ?? '')), rat(100)), num(m[1] ?? ''));
  return null;
}

describe('generators (GDD 01 §4)', () => {
  const rng = new Rng(SEED, 'mental_math');
  const valid = TYPES.flatMap((t) =>
    LEVELS.filter((l) => weightOf(t, l) > 0).map((l) => [t, l] as const),
  );

  it.each(valid)(
    '%s level %i: answers match an independent evaluation and the canonical form is accepted',
    (type, level) => {
      for (let i = 0; i < 300; i++) {
        const q = generate(rng, type, level);
        const truth = fromString(q.answer);
        const e = evaluate(q.text);
        if (e) expect(eq(e, truth), `${q.text} = ${q.answer}`).toBe(true);
        const typed =
          q.rule.kind === 'decimal'
            ? toFixed(truth, q.rule.dp)
            : q.rule.kind === 'approx'
              ? toFixed(truth, 1)
              : `${truth.n}/${truth.d}`;
        expect(isAccepted(q, typed), `${q.text} typed ${typed}`).toBe(true);
        if (type === 'divide' && level < 4) expect(truth.d).toBe(1n); // exact division by construction [V]
        if (type === 'multiply') {
          const [a, b] = q.text.split(' × ').map(Number);
          expect(a).toBeGreaterThan(1);
          expect(b).toBeGreaterThan(1);
        }
      }
    },
  );

  it('approximation bands accept within tolerance and reject outside', () => {
    for (let i = 0; i < 200; i++) {
      const q = generate(rng, 'approximation', 4);
      if (q.rule.kind !== 'approx') throw new Error('expected approx');
      const truth = fromString(q.answer);
      const tol = rat(q.rule.tolPct, 100);
      expect(isAccepted(q, toFixed(mul(truth, sub(rat(1), mul(tol, rat(9, 10)))), 4))).toBe(true);
      expect(isAccepted(q, toFixed(mul(truth, add(rat(1), mul(tol, rat(11, 10)))), 4))).toBe(false);
    }
  });

  it('decimal answers need at most dp places, rounded half-up (1/7 → 0.143)', () => {
    expect(acceptMentalMath(rat(1, 7), '0.143', { kind: 'decimal', dp: 3 })).toBe(true);
    expect(acceptMentalMath(rat(1, 7), '0.1429', { kind: 'decimal', dp: 3 })).toBe(false);
  });

  it('uses the GDD 01 §9 mix: approximations replace half the arithmetic at level 3+', () => {
    const share = (l: MathLevel, t: MathType) => typeWeights(l).find(([x]) => x === t)?.[1] ?? 0;
    expect(share(2, 'add_sub')).toBe(40);
    expect(share(3, 'add_sub')).toBe(20);
    expect(share(3, 'approximation')).toBe(20);
    expect(typeWeights(1).some(([t]) => t === 'percent_change')).toBe(false);
    const counts = new Map<MathType, number>();
    for (let i = 0; i < 4000; i++) {
      const t = drawType(rng, 3);
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    expect(Math.abs((counts.get('fractions') ?? 0) / 4000 - 0.2)).toBeLessThan(0.03);
  });

  it('GDD 01 §8 worked score: 12 + 14×2 + 5×3 = 55', () => {
    expect(12 * 1 + 14 * weightOf('fractions', 2) + 5 * weightOf('percent_change', 3)).toBe(55);
  });
});

function act(cfg: MentalMathConfig, s: S, action: unknown, at: number) {
  return submitAction(def, cfg, SEED, s, { seq: s.lastSeq + 1, action }, ms(at));
}
function ok(cfg: MentalMathConfig, s: S, action: unknown, at: number): S {
  const out = act(cfg, s, action, at);
  if (!out.ok) throw new Error(`${out.error.code}: ${out.error.message}`);
  return out.session;
}
const answerOf = (s: S) => {
  const a = fromString(s.state.question.answer);
  const r = s.state.question.rule;
  return r.kind === 'decimal'
    ? toFixed(a, r.dp)
    : r.kind === 'approx'
      ? toFixed(a, 2)
      : `${a.n}/${a.d}`;
};

describe('state machine (GDD 01 §6)', () => {
  const sprint = defaultMentalMathConfig('sprint', 2);
  const test = defaultMentalMathConfig('test');

  it('auto-advance: a correct answer moves on; a wrong one changes nothing; skip moves on', () => {
    let s = startSession(def, sprint, SEED, T0);
    const first = s.state.question.text;
    s = ok(sprint, s, { type: 'answer', q: 0, text: '999999' }, T0 + 1_000);
    expect(s.state.index).toBe(0);
    expect(s.state.question.text).toBe(first);
    s = ok(sprint, s, { type: 'answer', q: 0, text: answerOf(s) }, T0 + 2_000);
    expect(s.state.index).toBe(1);
    expect(s.state.records[0]).toMatchObject({ outcome: 'correct', latencyMs: 2_000 });
    s = ok(sprint, s, { type: 'skip', q: 1 }, T0 + 3_000);
    expect(s.state.records[1]?.outcome).toBe('skip');
    expect(def.view(sprint, s.state)).toMatchObject({
      correct: 1,
      skips: 1,
      score: s.state.records[0]?.weight,
    });
  });

  it('the timer ends the round at t_end + grace; later answers are refused', () => {
    const s = startSession(def, sprint, SEED, T0);
    const ok1 = act(
      sprint,
      s,
      { type: 'answer', q: 0, text: answerOf(s) },
      T0 + sprint.durationMs + 1_000,
    );
    expect(ok1.ok).toBe(true);
    const late = act(
      sprint,
      s,
      { type: 'answer', q: 0, text: answerOf(s) },
      T0 + sprint.durationMs + sprint.graceMs,
    );
    expect(late.ok ? 'OK' : late.error.code).toBe('E_STATE');
    expect(late.session.state.done).toBe(true);
  });

  it('rejects stale question indices', () => {
    const s = startSession(def, sprint, SEED, T0);
    const out = act(sprint, s, { type: 'skip', q: 3 }, T0 + 100);
    expect(out.ok ? 'OK' : out.error.code).toBe('E_STALE_Q');
  });

  it('test sim: wrong answers count and cost half a point; answers are hidden; stops at 80', () => {
    let s = startSession(def, test, SEED, T0);
    expect(def.view(test, s.state).question?.answer).toBeNull();
    let t: number = T0;
    for (let i = 0; i < 80; i++) {
      t += 3_000;
      s = ok(test, s, { type: 'answer', q: i, text: i % 4 === 0 ? '123456' : answerOf(s) }, t);
    }
    expect(s.status).toBe('COMPLETED');
    const r = def.score(test, s.state, s.log);
    expect(r).toMatchObject({ correct: 60, wrong: 20, answered: 80, score: 60 - 10 });
    const bad = act(
      test,
      startSession(def, test, SEED, T0),
      { type: 'answer', q: 0, text: '1.2.5' },
      T0 + 10,
    );
    expect(bad.ok ? 'OK' : bad.error.code).toBe('E_SCHEMA');
  });

  it('warm-up mixes levels 1 and 2, never repeats a question and never asks for 0', () => {
    const warm = defaultMentalMathConfig('warmup');
    let s = startSession(def, warm, SEED, T0);
    let t: number = T0;
    for (let i = 0; i < 150; i++) s = ok(warm, s, { type: 'skip', q: i }, (t += 100));
    const texts = s.state.seen;
    expect(new Set(texts).size).toBe(texts.length);
    expect(new Set(s.state.records.map((r) => r.level))).toEqual(new Set([1, 2]));
    expect(def.score(warm, s.state, s.log).integrity.humanSpeedFlag).toBe(false);
  });

  it('mix mode draws every level at random, near the published weights, and logs each question', () => {
    const mix = defaultMentalMathConfig('mix');
    expect(mix.durationMs).toBe(90_000);
    let s = startSession(def, mix, SEED, T0);
    let t: number = T0;
    for (let i = 0; i < 400; i++) s = ok(mix, s, { type: 'skip', q: i }, (t += 100));
    const counts = new Map<number, number>();
    for (const r of s.state.records) counts.set(r.level, (counts.get(r.level) ?? 0) + 1);
    expect([...counts.keys()].sort()).toEqual([1, 2, 3, 4]);
    const total = MIX_LEVEL_WEIGHTS.reduce((n, [, w]) => n + w, 0);
    for (const [level, w] of MIX_LEVEL_WEIGHTS) {
      expect(Math.abs((counts.get(level) ?? 0) / 400 - w / total)).toBeLessThan(0.08);
    }
    const res = def.score(mix, s.state, s.log);
    expect(res.records).toHaveLength(400);
    expect(res.records[0]).toMatchObject({ q: 0, outcome: 'skip' });
  });

  it('drawMixLevel respects the level cap', () => {
    const rng = new Rng(SEED, 'mix-cap');
    for (let i = 0; i < 200; i++) expect(drawMixLevel(rng, 2)).toBeLessThanOrEqual(2);
  });

  it('flags superhuman speed (< 250 ms on > 20% of items)', () => {
    let s = startSession(def, sprint, SEED, T0);
    let t: number = T0;
    for (let i = 0; i < 10; i++)
      s = ok(sprint, s, { type: 'answer', q: i, text: answerOf(s) }, (t += 100));
    s = advance(def, sprint, SEED, s, ms(T0 + 10 * 60_000)).session;
    expect(def.score(sprint, s.state, s.log).integrity).toEqual({
      superhuman: 10,
      humanSpeedFlag: true,
    });
  });
});

describe('determinism and replay', () => {
  const cfgArb = fc
    .tuple(
      fc.constantFrom('warmup' as const, 'sprint' as const, 'test' as const),
      fc.constantFrom(...LEVELS),
    )
    .map(([m, l]) => defaultMentalMathConfig(m, l));
  it('live play and replay agree', () => {
    fc.assert(
      fc.property(
        cfgArb,
        fc.array(fc.tuple(fc.integer({ min: 0, max: 20_000 }), fc.integer({ min: 0, max: 3 })), {
          maxLength: 60,
        }),
        (cfg, script) => {
          let s = startSession(def, cfg, SEED, T0);
          let t: number = T0;
          for (const [d, k] of script) {
            t += d;
            const action =
              k === 0
                ? { type: 'skip', q: s.state.index }
                : { type: 'answer', q: s.state.index, text: k === 1 ? answerOf(s) : '42' };
            s = act(cfg, s, action, t).session;
          }
          s = advance(def, cfg, SEED, s, ms(t + 3_600_000)).session;
          expect(s.status).toBe('COMPLETED');
          expect(sessionHash(replay(def, cfg, SEED, T0, s.log))).toBe(sessionHash(s));
        },
      ),
      { numRuns: 60 },
    );
  });
});
