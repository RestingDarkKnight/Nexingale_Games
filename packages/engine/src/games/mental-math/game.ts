/**
 * Mental Math Blitz (GDD 01) as a GameDefinition.
 * Modes: warmup (A, 60 s, levels 1–2 mixed), sprint (B, 120 s), test (C, "80 in 8"),
 * mix (Play track, 90 s: every question's level is drawn at random, so sums are randomly easy or tough).
 * Practice (D, untimed with hints) is not built yet.
 */
import { z } from 'zod';

import { acceptMentalMath, parseAnswer, type MentalMathAnswerKind } from '../../core/parse';
import { fromString, rat } from '../../core/rational';
import {
  engineError,
  ms,
  type GameDefinition,
  type GameEvent,
  type ServerMs,
  type Step,
} from '../../types';
import type { Rng } from '../../core/rng';
import { drawType, generate, type MathLevel, type MathQuestion, type MathType } from './generators';

export const MENTAL_MATH_ENGINE_VERSION = '0.2.0';

const levelSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

export const mentalMathConfigSchema = z
  .object({
    mode: z.enum(['warmup', 'sprint', 'test', 'mix']),
    level: levelSchema,
    durationMs: z.number().int().positive(),
    /** Test sim ends after this many questions (GDD 01 §2: 80). Null = time only. */
    maxQuestions: z.number().int().positive().nullable(),
    graceMs: z.number().int().nonnegative(),
    /** Correct answers faster than this count as superhuman (GDD 01 §7: 250 ms). */
    latencyFloorMs: z.number().int().nonnegative(),
  })
  .strict();

export type MentalMathConfig = z.infer<typeof mentalMathConfigSchema>;
export type MentalMathMode = MentalMathConfig['mode'];

export function defaultMentalMathConfig(
  mode: MentalMathMode,
  level: MathLevel = 2,
): MentalMathConfig {
  return {
    mode,
    level: mode === 'warmup' ? 2 : mode === 'test' ? 3 : mode === 'mix' ? 4 : level,
    durationMs:
      mode === 'warmup' ? 60_000 : mode === 'sprint' ? 120_000 : mode === 'mix' ? 90_000 : 480_000,
    maxQuestions: mode === 'test' ? 80 : null,
    graceMs: 1_500,
    latencyFloorMs: 250,
  };
}

export const autoAdvance = (cfg: MentalMathConfig): boolean => cfg.mode !== 'test';

export const MAX_INPUT_LENGTH = 16;

export const mentalMathActionSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('answer'),
      q: z.number().int().nonnegative(),
      text: z.string().max(MAX_INPUT_LENGTH),
    })
    .strict(),
  z.object({ type: z.literal('skip'), q: z.number().int().nonnegative() }).strict(),
]);
export type MentalMathAction = z.infer<typeof mentalMathActionSchema>;

export interface MathRecord {
  readonly q: number;
  readonly type: MathType;
  readonly level: MathLevel;
  readonly outcome: 'correct' | 'wrong' | 'skip';
  readonly latencyMs: number;
  readonly weight: number;
}

export interface MentalMathState {
  readonly index: number;
  readonly question: MathQuestion;
  readonly servedAt: ServerMs;
  readonly endsAt: ServerMs;
  readonly done: boolean;
  /** Question texts already used (GDD 01 §4: no repeats in a session). */
  readonly seen: readonly string[];
  readonly records: readonly MathRecord[];
}

function ruleOf(q: MathQuestion): MentalMathAnswerKind {
  if (q.rule.kind === 'exact') return { kind: 'exact' };
  if (q.rule.kind === 'decimal') return { kind: 'decimal', dp: q.rule.dp };
  return { kind: 'approx', tol: rat(q.rule.tolPct, 100) };
}

/** "%" typed after a percent-unit answer is stripped (GDD 01 §10). */
export function normaliseInput(q: MathQuestion, text: string): string {
  return q.unit === '%' ? text.trim().replace(/%$/, '') : text;
}

export function isAccepted(q: MathQuestion, text: string): boolean {
  return acceptMentalMath(fromString(q.answer), normaliseInput(q, text), ruleOf(q));
}

/**
 * Mix mode: the chance of each level for the next question (easy-heavy, with sudden hard ones).
 * `cfg.level` caps the draw. A proposal, to be retuned from the per-question logs.
 */
export const MIX_LEVEL_WEIGHTS: readonly (readonly [MathLevel, number])[] = [
  [1, 35],
  [2, 30],
  [3, 22],
  [4, 13],
];

export function drawMixLevel(rng: Rng, cap: MathLevel): MathLevel {
  const ws = MIX_LEVEL_WEIGHTS.filter(([l]) => l <= cap);
  const total = ws.reduce((n, [, w]) => n + w, 0);
  let r = rng.below('questions', total);
  for (const [l, w] of ws) {
    if (r < w) return l;
    r -= w;
  }
  return 1;
}

function levelFor(cfg: MentalMathConfig, rng: Rng): MathLevel {
  if (cfg.mode === 'warmup') return rng.int('questions', 1, 2) as MathLevel;
  if (cfg.mode === 'mix') return drawMixLevel(rng, cfg.level);
  return cfg.level;
}

function nextQuestion(cfg: MentalMathConfig, rng: Rng, seen: readonly string[]): MathQuestion {
  for (let attempt = 0; attempt < 200; attempt++) {
    const level = levelFor(cfg, rng);
    const q = generate(rng, drawType(rng, level), level);
    // No repeats; no answer of 0 in auto-advance (an empty field would never complete).
    if (seen.includes(q.text)) continue;
    if (autoAdvance(cfg) && fromString(q.answer).n === 0n) continue;
    return q;
  }
  throw new Error('mental_math: could not draw a fresh question');
}

function advanceTo(
  cfg: MentalMathConfig,
  state: MentalMathState,
  record: MathRecord,
  now: ServerMs,
  rng: Rng,
  events: GameEvent[],
): MentalMathState {
  const records = [...state.records, record];
  events.push({ type: 'graded', q: record.q, outcome: record.outcome } as GameEvent);
  if (cfg.maxQuestions !== null && records.length >= cfg.maxQuestions) {
    events.push({ type: 'round_complete' });
    return { ...state, records, done: true };
  }
  const question = nextQuestion(cfg, rng, state.seen);
  return {
    ...state,
    index: state.index + 1,
    question,
    servedAt: now,
    seen: [...state.seen, question.text],
    records,
  };
}

export interface MentalMathView {
  readonly mode: MentalMathMode;
  readonly level: MathLevel;
  readonly index: number;
  readonly done: boolean;
  /** Advisory countdown target. */
  readonly endsAt: ServerMs;
  readonly score: number;
  readonly correct: number;
  readonly wrong: number;
  readonly skips: number;
  readonly question: {
    readonly text: string;
    readonly type: MathType;
    readonly unit: '' | '%';
    readonly rule: MathQuestion['rule'];
    /** Only in auto-advance modes, which need it per keystroke (GDD 01 §6). */
    readonly answer: string | null;
  } | null;
}

function scoreOf(cfg: MentalMathConfig, records: readonly MathRecord[]): number {
  if (cfg.mode === 'test') {
    const c = records.filter((x) => x.outcome === 'correct').length;
    const w = records.filter((x) => x.outcome === 'wrong').length;
    return c - 0.5 * w;
  }
  return records.reduce((n, x) => n + (x.outcome === 'correct' ? x.weight : 0), 0);
}

export interface MentalMathResult {
  readonly score: number;
  readonly correct: number;
  readonly wrong: number;
  readonly skips: number;
  readonly answered: number;
  /** Mean ms per correct answer, by question type. */
  readonly meanMsByType: Readonly<Partial<Record<MathType, number>>>;
  readonly slowestType: MathType | null;
  readonly integrity: { readonly superhuman: number; readonly humanSpeedFlag: boolean };
  /** Every graded question (type, level, outcome, latency), for tuning difficulty from play data. */
  readonly records: readonly MathRecord[];
}

export const mentalMath: GameDefinition<
  MentalMathConfig,
  MentalMathState,
  MentalMathAction,
  MentalMathView,
  MentalMathResult
> = {
  id: 'mental_math',
  engineVersion: MENTAL_MATH_ENGINE_VERSION,
  configSchema: mentalMathConfigSchema,
  actionSchema: mentalMathActionSchema,

  init(cfg, rng, startedAt) {
    const question = nextQuestion(cfg, rng, []);
    return {
      index: 0,
      question,
      servedAt: startedAt,
      endsAt: ms(startedAt + cfg.durationMs),
      done: false,
      seen: [question.text],
      records: [],
    };
  },

  // Answers up to t_end + grace still count (GDD 01 §7); the round closes then.
  nextDeadline: (cfg, s) => (s.done ? null : ms(s.endsAt + cfg.graceMs)),

  onDeadline(_cfg, state): Step<MentalMathState> {
    return { state: { ...state, done: true }, events: [{ type: 'round_complete' }] };
  },

  validate(cfg, state, action, now) {
    if (state.done) return engineError('E_PHASE', 'round is over');
    if (action.q !== state.index)
      return engineError('E_STALE_Q', `current question is ${state.index}`);
    if (now > state.endsAt + cfg.graceMs) return engineError('E_LATE', 'time is up');
    if (
      action.type === 'answer' &&
      cfg.mode === 'test' &&
      parseAnswer(normaliseInput(state.question, action.text)) === null
    ) {
      return engineError('E_SCHEMA', 'answer is not a number, fraction or percentage');
    }
    return null;
  },

  apply(cfg, state, action, now, rng): Step<MentalMathState> {
    const events: GameEvent[] = [];
    const q = state.question;
    const base = {
      q: state.index,
      type: q.type,
      level: q.level,
      latencyMs: now - state.servedAt,
      weight: q.weight,
    };
    if (action.type === 'skip') {
      return {
        state: advanceTo(cfg, state, { ...base, outcome: 'skip' }, now, rng, events),
        events,
      };
    }
    if (isAccepted(q, action.text)) {
      return {
        state: advanceTo(cfg, state, { ...base, outcome: 'correct' }, now, rng, events),
        events,
      };
    }
    if (autoAdvance(cfg)) {
      // Not accepted in auto-advance: nothing happens, the player keeps typing (GDD 01 §6).
      return { state, events: [{ type: 'not_accepted' }] };
    }
    return {
      state: advanceTo(cfg, state, { ...base, outcome: 'wrong' }, now, rng, events),
      events,
    };
  },

  isTerminal: (s) => s.done,

  view(cfg, s) {
    return {
      mode: cfg.mode,
      level: cfg.level,
      index: s.index,
      done: s.done,
      endsAt: s.endsAt,
      score: scoreOf(cfg, s.records),
      correct: s.records.filter((x) => x.outcome === 'correct').length,
      wrong: s.records.filter((x) => x.outcome === 'wrong').length,
      skips: s.records.filter((x) => x.outcome === 'skip').length,
      question: s.done
        ? null
        : {
            text: s.question.text,
            type: s.question.type,
            unit: s.question.unit,
            rule: s.question.rule,
            answer: autoAdvance(cfg) ? s.question.answer : null,
          },
    };
  },

  score(cfg, s) {
    const correct = s.records.filter((x) => x.outcome === 'correct');
    const byType = new Map<MathType, number[]>();
    for (const c of correct) byType.set(c.type, [...(byType.get(c.type) ?? []), c.latencyMs]);
    const meanMsByType: Partial<Record<MathType, number>> = {};
    let slowestType: MathType | null = null;
    for (const [type, xs] of byType) {
      const m = Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
      meanMsByType[type] = m;
      if (slowestType === null || m > (meanMsByType[slowestType] ?? 0)) slowestType = type;
    }
    const superhuman = correct.filter((x) => x.latencyMs < cfg.latencyFloorMs).length;
    return {
      score: scoreOf(cfg, s.records),
      correct: correct.length,
      wrong: s.records.filter((x) => x.outcome === 'wrong').length,
      skips: s.records.filter((x) => x.outcome === 'skip').length,
      answered: s.records.length,
      meanMsByType,
      slowestType,
      integrity: {
        superhuman,
        humanSpeedFlag: s.records.length > 0 && superhuman > 0.2 * s.records.length,
      },
      records: s.records,
    };
  },
};
