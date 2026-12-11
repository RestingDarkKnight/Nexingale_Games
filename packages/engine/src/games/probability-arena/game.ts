/**
 * Probability Arena (GDD 02), implemented as a GameDefinition (architecture/03 §3).
 *
 * Quick round (multiple choice) and Exact round (numeric entry); Practice mode is not built yet.
 * The whole round is drawn at start from the `questions` and `options` streams; questions are
 * served one at a time and the answer never appears in the view before grading (GDD 02 §5).
 */
import { z } from 'zod';

import { parseAnswer, acceptProbability } from '../../core/parse';
import {
  ONE,
  ZERO,
  abs,
  add,
  cmp,
  fromString,
  mul,
  neg,
  rat,
  roundHalfUp,
  sum,
  toFixed,
  toString,
  type Rat,
} from '../../core/rational';
import {
  engineError,
  ms,
  type GameDefinition,
  type GameEvent,
  type ServerMs,
  type Step,
} from '../../types';
import { drawRound, roundLevels, type Question } from './questions';
import type { Level, Topic } from './templates';

export const PROBABILITY_ARENA_ENGINE_VERSION = '0.1.0';

// ------------------------------------------------------------------ config

const levelSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

export const probabilityConfigSchema = z
  .object({
    mode: z.enum(['quick', 'exact']),
    level: levelSchema,
    /** Per-question timer T_q (GDD 02 §3). */
    questionMs: z.number().int().positive(),
    /** FEEDBACK auto-advances after this long (GDD 02 §5: 8 s). */
    feedbackMs: z.number().int().positive(),
    /** Latency grace added to every answer window (GDD 00 §3: 1.5 s). */
    graceMs: z.number().int().nonnegative(),
    /** Correct answers faster than this count towards the human-speed flag (GDD 00 §6: 1.5 s). */
    latencyFloorMs: z.number().int().nonnegative(),
    mix: z
      .object({
        below: z.number().int().nonnegative(),
        at: z.number().int().nonnegative(),
        above: z.number().int().nonnegative(),
      })
      .strict()
      .refine(
        (m) => m.below + m.at + m.above >= 1 && m.below + m.at + m.above <= 20,
        'round must have 1–20 questions',
      ),
  })
  .strict();

export type ProbabilityConfig = z.infer<typeof probabilityConfigSchema>;

const QUESTION_MS: Record<Level, number> = { 1: 45_000, 2: 60_000, 3: 75_000, 4: 90_000 };

/**
 * GDD defaults. Quick: 10 questions, 2 below / 6 at / 2 above the level (GDD 02 §8).
 * Exact: 8 questions; the GDD gives no split for 8, so 2 / 4 / 2 keeps the two easier and two
 * harder questions (proposal, see KNOWN_LIMITATIONS.md).
 */
export function defaultProbabilityConfig(
  mode: ProbabilityConfig['mode'],
  level: Level,
): ProbabilityConfig {
  return {
    mode,
    level,
    questionMs: QUESTION_MS[level],
    feedbackMs: 8_000,
    graceMs: 1_500,
    latencyFloorMs: 1_500,
    mix: mode === 'quick' ? { below: 2, at: 6, above: 2 } : { below: 2, at: 4, above: 2 },
  };
}

// ------------------------------------------------------------------ actions

/** Exact entries accept integers up to 10^12 (GDD 02 §9); "1,000,000,000,000" is 17 characters. */
export const MAX_INPUT_LENGTH = 24;
const MAX_ABS_VALUE = rat(10n ** 12n);

export const probabilityActionSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('answer'),
      q: z.number().int().nonnegative(),
      /** Quick round: option index. */
      choice: z.number().int().min(0).max(3).optional(),
      /** Exact round: typed answer. */
      text: z.string().max(MAX_INPUT_LENGTH).optional(),
    })
    .strict(),
  z.object({ type: z.literal('next'), q: z.number().int().nonnegative() }).strict(),
]);

export type ProbabilityAction = z.infer<typeof probabilityActionSchema>;

// ------------------------------------------------------------------ state

export type Phase = 'SHOWN' | 'FEEDBACK' | 'DONE';

export interface Graded {
  readonly q: number;
  readonly outcome: 'correct' | 'wrong' | 'timeout';
  readonly servedAt: ServerMs;
  readonly answeredAt: ServerMs | null;
  readonly choice: number | null;
  readonly text: string | null;
  /** Misconception tag of the chosen distractor (quick round), else null. */
  readonly misconception: string | null;
  /** Exact points "n/d". */
  readonly points: string;
}

export interface ProbabilityState {
  readonly questions: readonly Question[];
  readonly current: number;
  readonly phase: Phase;
  /** When the current phase began: question served (SHOWN) or graded (FEEDBACK). */
  readonly phaseAt: ServerMs;
  readonly graded: readonly Graded[];
  /** Running score, exact "n/d". */
  readonly score: string;
}

// ------------------------------------------------------------------ rules

const weight = (q: Question): Rat => rat(q.level);

/** GDD 02 §7. Multiple choice: +w / −w/3 / 0. Exact: w·(1/2 + 1/2·t_left/T_q), else 0. */
export function points(
  cfg: ProbabilityConfig,
  q: Question,
  outcome: Graded['outcome'],
  elapsedMs: number,
): Rat {
  const w = weight(q);
  if (outcome === 'timeout') return ZERO;
  if (cfg.mode === 'quick') return outcome === 'correct' ? w : neg(mul(w, rat(1, 3)));
  if (outcome === 'wrong') return ZERO;
  const tLeft = Math.min(cfg.questionMs, Math.max(0, cfg.questionMs - elapsedMs));
  return mul(w, add(rat(1, 2), rat(tLeft, 2 * cfg.questionMs)));
}

function question(state: ProbabilityState): Question {
  const q = state.questions[state.current];
  if (!q) throw new Error('probability_arena: no current question');
  return q;
}

function grade(
  cfg: ProbabilityConfig,
  state: ProbabilityState,
  record: Omit<Graded, 'points'>,
  events: GameEvent[],
): ProbabilityState {
  const q = question(state);
  const p = points(
    cfg,
    q,
    record.outcome,
    record.answeredAt === null ? cfg.questionMs : record.answeredAt - record.servedAt,
  );
  const graded: Graded = { ...record, points: toString(p) };
  events.push({
    type: 'graded',
    q: record.q,
    outcome: record.outcome,
    points: graded.points,
  } as GameEvent);
  return {
    ...state,
    phase: 'FEEDBACK',
    phaseAt: record.answeredAt ?? ms(record.servedAt + cfg.questionMs + cfg.graceMs),
    graded: [...state.graded, graded],
    score: toString(add(fromString(state.score), p)),
  };
}

function advanceQuestion(
  state: ProbabilityState,
  at: ServerMs,
  events: GameEvent[],
): ProbabilityState {
  if (state.current + 1 >= state.questions.length) {
    events.push({ type: 'round_complete' });
    return { ...state, phase: 'DONE', phaseAt: at };
  }
  events.push({ type: 'question_served', q: state.current + 1 } as GameEvent);
  return { ...state, current: state.current + 1, phase: 'SHOWN', phaseAt: at };
}

// ------------------------------------------------------------------ view

export interface ProbabilityView {
  readonly mode: ProbabilityConfig['mode'];
  readonly level: Level;
  readonly total: number;
  readonly index: number;
  readonly phase: Phase;
  /** Advisory countdown target for the client (server clock). */
  readonly deadline: ServerMs | null;
  readonly score: string;
  readonly question: {
    readonly prompt: string;
    /** Template and parameters, so a client can attach a dice/cards lab (all already in the prompt). */
    readonly templateId: string;
    readonly params: Readonly<Record<string, number | string>>;
    readonly topic: Topic;
    readonly level: Level;
    readonly isProbability: boolean;
    /** Option values "n/d" in display order (quick round). */
    readonly options: readonly string[] | null;
  } | null;
  readonly feedback:
    | (Graded & {
        readonly answer: string;
        readonly correctChoice: number | null;
        readonly solution: readonly string[];
      })
    | null;
  readonly history: readonly Pick<Graded, 'q' | 'outcome' | 'points'>[];
  /** Full review once the round is over (all questions have been graded). */
  readonly review:
    readonly (Omit<Question, 'options'> & { readonly options: readonly string[] | null })[] | null;
}

function nextDeadline(cfg: ProbabilityConfig, state: ProbabilityState): ServerMs | null {
  switch (state.phase) {
    case 'SHOWN':
      return ms(state.phaseAt + cfg.questionMs + cfg.graceMs);
    case 'FEEDBACK':
      return ms(state.phaseAt + cfg.feedbackMs);
    case 'DONE':
      return null;
  }
}

function view(cfg: ProbabilityConfig, state: ProbabilityState): ProbabilityView {
  const q = state.questions[state.current];
  const optionValues = (x: Question) => x.options?.map((o) => o.value) ?? null;
  const last = state.graded.at(-1);
  return {
    mode: cfg.mode,
    level: cfg.level,
    total: state.questions.length,
    index: state.current,
    phase: state.phase,
    // The client counts down to T_q; the grace is server-side slack, not extra player time.
    deadline:
      state.phase === 'SHOWN' ? ms(state.phaseAt + cfg.questionMs) : nextDeadline(cfg, state),
    score: state.score,
    question:
      q && state.phase !== 'DONE'
        ? {
            prompt: q.prompt,
            templateId: q.templateId,
            params: q.params,
            topic: q.topic,
            level: q.level,
            isProbability: q.isProbability,
            options: optionValues(q),
          }
        : null,
    feedback:
      q && state.phase === 'FEEDBACK' && last
        ? {
            ...last,
            answer: q.answer,
            correctChoice: q.options ? q.options.findIndex((o) => o.tag === 'correct') : null,
            solution: q.solution,
          }
        : null,
    history: state.graded.map(({ q: i, outcome, points: p }) => ({ q: i, outcome, points: p })),
    review:
      state.phase === 'DONE'
        ? state.questions.map((x) => ({ ...x, options: optionValues(x) }))
        : null,
  };
}

// ------------------------------------------------------------------ result

export interface ProbabilityResult {
  /** Score rounded half-up to 4 dp (GDD 00 §9). */
  readonly score: number;
  readonly scoreExact: string;
  /** Score if every question were answered correctly with no time used. */
  readonly maxScore: string;
  readonly correct: number;
  readonly wrong: number;
  readonly unanswered: number;
  readonly byTopic: Readonly<
    Partial<Record<Topic, { readonly asked: number; readonly correct: number }>>
  >;
  /** Elo inputs per item (GDD 02 §7: S = 1 correct, 0 otherwise). */
  readonly items: readonly {
    readonly itemKey: string;
    readonly level: Level;
    readonly s: 0 | 1;
    readonly latencyMs: number | null;
    readonly misconception: string | null;
  }[];
  readonly integrity: {
    /** Correct answers faster than the latency floor. */
    readonly fastCorrect: number;
    /** GDD 00 §6 rule 2: more than 20% of items below the floor. Auto-reject happens in the API. */
    readonly humanSpeedFlag: boolean;
  };
}

/** Every input the score needs is in the final state; the log is only used by replay. */
function score(cfg: ProbabilityConfig, state: ProbabilityState): ProbabilityResult {
  if (state.phase !== 'DONE') throw new Error('probability_arena: score() needs a finished round');
  const byTopic: Partial<Record<Topic, { asked: number; correct: number }>> = {};
  const items = state.graded.map((g) => {
    const q = state.questions[g.q];
    if (!q) throw new Error('probability_arena: graded unknown question');
    const t = (byTopic[q.topic] ??= { asked: 0, correct: 0 });
    t.asked += 1;
    if (g.outcome === 'correct') t.correct += 1;
    return {
      itemKey: q.itemKey,
      level: q.level,
      s: g.outcome === 'correct' ? (1 as const) : (0 as const),
      latencyMs: g.answeredAt === null ? null : g.answeredAt - g.servedAt,
      misconception: g.misconception,
    };
  });
  const exact = sum(state.graded.map((g) => fromString(g.points)));
  const fastCorrect = items.filter(
    (i) => i.s === 1 && i.latencyMs !== null && i.latencyMs < cfg.latencyFloorMs,
  ).length;
  return {
    score: Number(toFixed(roundHalfUp(exact, 4), 4)),
    scoreExact: toString(exact),
    maxScore: toString(sum(state.questions.map(weight))),
    correct: state.graded.filter((g) => g.outcome === 'correct').length,
    wrong: state.graded.filter((g) => g.outcome === 'wrong').length,
    unanswered: state.graded.filter((g) => g.outcome === 'timeout').length,
    byTopic,
    items,
    integrity: { fastCorrect, humanSpeedFlag: fastCorrect > 0.2 * items.length },
  };
}

// ------------------------------------------------------------------ definition

export const probabilityArena: GameDefinition<
  ProbabilityConfig,
  ProbabilityState,
  ProbabilityAction,
  ProbabilityView,
  ProbabilityResult
> = {
  id: 'probability_arena',
  engineVersion: PROBABILITY_ARENA_ENGINE_VERSION,
  configSchema: probabilityConfigSchema,
  actionSchema: probabilityActionSchema,

  init(cfg, rng, startedAt) {
    const questions = drawRound(rng, roundLevels(cfg.level, cfg.mix), cfg.mode === 'quick');
    return { questions, current: 0, phase: 'SHOWN', phaseAt: startedAt, graded: [], score: '0/1' };
  },

  nextDeadline,

  onDeadline(cfg, state, at): Step<ProbabilityState> {
    const events: GameEvent[] = [];
    if (state.phase === 'SHOWN') {
      const next = grade(
        cfg,
        state,
        {
          q: state.current,
          outcome: 'timeout',
          servedAt: state.phaseAt,
          answeredAt: null,
          choice: null,
          text: null,
          misconception: null,
        },
        events,
      );
      return { state: { ...next, phaseAt: at }, events };
    }
    if (state.phase === 'FEEDBACK') return { state: advanceQuestion(state, at, events), events };
    return { state, events };
  },

  validate(cfg, state, action, now) {
    if (state.phase === 'DONE') return engineError('E_PHASE', 'round is over');
    if (action.q !== state.current)
      return engineError('E_STALE_Q', `current question is ${state.current}`);
    if (action.type === 'next') {
      return state.phase === 'SHOWN' ? engineError('E_PHASE', 'answer the question first') : null;
    }
    if (state.phase === 'FEEDBACK') {
      return state.graded.at(-1)?.outcome === 'timeout'
        ? engineError('E_LATE', 'time ran out for this question')
        : engineError('E_ALREADY_ANSWERED', 'question already answered');
    }
    if (now > state.phaseAt + cfg.questionMs + cfg.graceMs)
      return engineError('E_LATE', 'time ran out for this question');
    if (cfg.mode === 'quick') {
      return action.choice === undefined || action.text !== undefined
        ? engineError('E_SCHEMA', 'quick round answers carry `choice` only')
        : null;
    }
    if (action.text === undefined || action.choice !== undefined) {
      return engineError('E_SCHEMA', 'exact round answers carry `text` only');
    }
    const v = parseAnswer(action.text);
    if (v === null)
      return engineError('E_SCHEMA', 'answer is not a number, fraction or percentage');
    if (cmp(abs(v), MAX_ABS_VALUE) > 0) return engineError('E_RANGE', 'answer is out of range');
    if (question(state).isProbability && (cmp(v, ZERO) < 0 || cmp(v, ONE) > 0)) {
      return engineError('E_RANGE', 'a probability must be between 0 and 1');
    }
    return null;
  },

  apply(cfg, state, action, now): Step<ProbabilityState> {
    const events: GameEvent[] = [];
    if (action.type === 'next') return { state: advanceQuestion(state, now, events), events };
    const q = question(state);
    let correct: boolean;
    let misconception: string | null = null;
    if (cfg.mode === 'quick') {
      const opt = q.options?.[action.choice ?? -1];
      correct = opt?.tag === 'correct';
      misconception = correct ? null : (opt?.tag ?? null);
    } else {
      correct = acceptProbability(fromString(q.answer), action.text ?? '');
    }
    const next = grade(
      cfg,
      state,
      {
        q: state.current,
        outcome: correct ? 'correct' : 'wrong',
        servedAt: state.phaseAt,
        answeredAt: now,
        choice: action.choice ?? null,
        text: action.text ?? null,
        misconception,
      },
      events,
    );
    return { state: next, events };
  },

  isTerminal: (state) => state.phase === 'DONE',
  view,
  score,
};
