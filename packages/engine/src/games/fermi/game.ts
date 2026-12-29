/** Fermi Estimation (GDD 05): order-of-magnitude point estimates and calibrated 80 % intervals. */
import { z } from 'zod';

import {
  engineError,
  ms,
  type GameDefinition,
  type GameEvent,
  type ServerMs,
  type Step,
} from '../../types';
import { questionById, questionsAtLevel, type FermiLevel, type FermiQuestion } from './bank';

export const FERMI_ENGINE_VERSION = '0.1.0';

/** Log error at which a point estimate scores 0 (factor 10^1.5 ≈ 31.6). */
export const POINT_E_MAX = 1.5;
/** 80 % interval → α = 0.2, miss penalty 2/α = 10 per decade. */
export const ALPHA = 0.2;
/** Interval score at which an interval scores 0. */
export const IS_MAX = 3;
export const MIN_VALUE = 1e-6;
export const MAX_VALUE = 1e18;

export type FermiMode = 'point' | 'interval';

export const fermiConfigSchema = z
  .object({
    mode: z.union([z.literal('point'), z.literal('interval')]),
    /** 0 = mixed levels. */
    level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    questions: z.number().int().min(1).max(20),
    timeMs: z.number().int().positive(),
  })
  .strict()
  .refine((c) => c.questions <= questionsAtLevel(c.level).length, {
    error: 'not enough questions in the bank at this level',
  });
export type FermiConfig = z.infer<typeof fermiConfigSchema>;

export function defaultFermiConfig(mode: FermiMode, level: FermiLevel | 0 = 0): FermiConfig {
  const pool = questionsAtLevel(level).length;
  return {
    mode,
    level,
    questions: Math.min(5, pool),
    timeMs: mode === 'point' ? 90_000 : 120_000,
  };
}

const positive = z.number();

export const fermiActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('point'), i: z.number().int().nonnegative(), x: positive }).strict(),
  z
    .object({
      type: z.literal('interval'),
      i: z.number().int().nonnegative(),
      l: positive,
      u: positive,
    })
    .strict(),
  z.object({ type: z.literal('next'), i: z.number().int().nonnegative() }).strict(),
]);
export type FermiAction = z.infer<typeof fermiActionSchema>;

/** Point-mode score (GDD 05 §5). */
export function pointScore(x: number, lo: number, hi: number): { e: number; points: number } {
  const e = Math.max(0, Math.log10(lo / x), Math.log10(x / hi));
  return { e, points: 100 * Math.max(0, 1 - e / POINT_E_MAX) };
}

/**
 * Interval score (GDD 05 §6, Gneiting & Raftery 2007) in log10 space against the truth band:
 * the truth is the band point nearest the interval, so an overlapping interval has no miss.
 */
export function intervalScore(
  l: number,
  u: number,
  lo: number,
  hi: number,
): { is: number; points: number; hit: boolean } {
  const ll = Math.log10(l);
  const lu = Math.log10(u);
  const ylo = Math.log10(lo);
  const yhi = Math.log10(hi);
  const k = 2 / ALPHA;
  const is = lu - ll + k * Math.max(0, ylo - lu) + k * Math.max(0, ll - yhi);
  return { is, points: 100 * Math.max(0, 1 - is / IS_MAX), hit: ll <= yhi && lu >= ylo };
}

export interface FermiAnswer {
  readonly i: number;
  readonly id: string;
  readonly x?: number;
  readonly l?: number;
  readonly u?: number;
  readonly timedOut: boolean;
  /** Point mode: log error. Interval mode: interval score. */
  readonly error: number | null;
  readonly points: number;
  /** Interval mode: did the interval touch the truth band? A timeout counts as a miss. */
  readonly hit: boolean | null;
}

export interface FermiState {
  readonly order: readonly string[];
  readonly i: number;
  readonly phase: 'SHOWN' | 'REVEALED';
  readonly shownAt: ServerMs;
  readonly answers: readonly FermiAnswer[];
  readonly done: boolean;
}

export interface FermiReveal {
  readonly lo: number;
  readonly hi: number;
  readonly answer: string;
  readonly factors: readonly string[];
  readonly sources: FermiQuestion['sources'];
  readonly retrieved: string;
}

export interface FermiView {
  readonly mode: FermiMode;
  readonly i: number;
  readonly total: number;
  readonly phase: 'SHOWN' | 'REVEALED';
  readonly done: boolean;
  readonly question: {
    readonly id: string;
    readonly level: FermiLevel;
    readonly text: string;
    readonly unit: string;
  };
  readonly deadline: ServerMs | null;
  /** Present only after this question is answered or timed out: the truth never leaks earlier. */
  readonly reveal: FermiReveal | null;
  readonly answer: FermiAnswer | null;
  readonly points: number;
  readonly answers: readonly FermiAnswer[];
}

export interface FermiResult {
  readonly mode: FermiMode;
  readonly points: number;
  readonly maxPoints: number;
  readonly mean: number;
  readonly hits: number;
  readonly hitRate: number | null;
  /** Rating input S = mean points / 100 (GDD 05 §7). */
  readonly s: number;
}

function question(s: FermiState, i: number): FermiQuestion {
  const id = s.order[i];
  const q = id === undefined ? undefined : questionById(id);
  if (!q) throw new Error(`unknown Fermi question at ${String(i)}`);
  return q;
}

function record(s: FermiState, a: FermiAnswer, at: ServerMs, events: GameEvent[]): FermiState {
  events.push({ type: a.timedOut ? 'timeout' : 'answered', i: a.i, points: a.points } as GameEvent);
  return { ...s, phase: 'REVEALED', answers: [...s.answers, a], shownAt: at };
}

function advanceQuestion(
  cfg: FermiConfig,
  s: FermiState,
  at: ServerMs,
  events: GameEvent[],
): FermiState {
  if (s.i + 1 >= cfg.questions) {
    events.push({ type: 'round_complete' });
    return { ...s, done: true };
  }
  events.push({ type: 'shown', i: s.i + 1 } as GameEvent);
  return { ...s, i: s.i + 1, phase: 'SHOWN', shownAt: at };
}

function inRange(v: number): boolean {
  return v > 0 && v >= MIN_VALUE && v <= MAX_VALUE;
}

export const fermi: GameDefinition<FermiConfig, FermiState, FermiAction, FermiView, FermiResult> = {
  id: 'fermi_estimation',
  engineVersion: FERMI_ENGINE_VERSION,
  configSchema: fermiConfigSchema,
  actionSchema: fermiActionSchema,

  init(cfg, rng, startedAt) {
    const pool = questionsAtLevel(cfg.level).map((q) => q.id);
    const order = rng.shuffle('questions', pool).slice(0, cfg.questions);
    return { order, i: 0, phase: 'SHOWN', shownAt: startedAt, answers: [], done: false };
  },

  // Only the answer timer is a deadline; the reveal waits for the player (no score at stake).
  nextDeadline: (cfg, s) => (s.done || s.phase !== 'SHOWN' ? null : ms(s.shownAt + cfg.timeMs)),

  onDeadline(cfg, s, at): Step<FermiState> {
    const events: GameEvent[] = [];
    const q = question(s, s.i);
    const a: FermiAnswer = {
      i: s.i,
      id: q.id,
      timedOut: true,
      error: null,
      points: 0,
      hit: cfg.mode === 'interval' ? false : null,
    };
    return { state: record(s, a, at, events), events };
  },

  validate(cfg, s, a) {
    if (s.done) return engineError('E_PHASE', 'session is over');
    if (a.i !== s.i) return engineError('E_STALE', `current question is ${String(s.i)}`);
    if (a.type === 'next') {
      return s.phase === 'REVEALED' ? null : engineError('E_PHASE', 'answer first');
    }
    if (s.phase !== 'SHOWN') return engineError('E_ALREADY_ANSWERED', 'already answered');
    if (a.type !== cfg.mode)
      return engineError('E_SCHEMA', `this session takes ${cfg.mode} answers`);
    if (a.type === 'point') {
      return inRange(a.x) ? null : engineError('E_RANGE', 'enter a number from 10⁻⁶ to 10¹⁸');
    }
    if (!inRange(a.l) || !inRange(a.u))
      return engineError('E_RANGE', 'enter numbers from 10⁻⁶ to 10¹⁸');
    if (a.l > a.u) return engineError('E_ORDER', 'the low end is above the high end');
    return null;
  },

  apply(cfg, s, a, now): Step<FermiState> {
    const events: GameEvent[] = [];
    if (a.type === 'next') return { state: advanceQuestion(cfg, s, now, events), events };
    const q = question(s, s.i);
    if (a.type === 'point') {
      const r = pointScore(a.x, q.lo, q.hi);
      const ans: FermiAnswer = {
        i: s.i,
        id: q.id,
        x: a.x,
        timedOut: false,
        error: r.e,
        points: r.points,
        hit: null,
      };
      return { state: record(s, ans, now, events), events };
    }
    const r = intervalScore(a.l, a.u, q.lo, q.hi);
    const ans: FermiAnswer = {
      i: s.i,
      id: q.id,
      l: a.l,
      u: a.u,
      timedOut: false,
      error: r.is,
      points: r.points,
      hit: r.hit,
    };
    return { state: record(s, ans, now, events), events };
  },

  isTerminal: (s) => s.done,

  view(cfg, s) {
    const q = question(s, s.i);
    const answer = s.answers.find((x) => x.i === s.i) ?? null;
    const reveal: FermiReveal | null = answer
      ? {
          lo: q.lo,
          hi: q.hi,
          answer: q.answer,
          factors: q.factors,
          sources: q.sources,
          retrieved: q.retrieved,
        }
      : null;
    return {
      mode: cfg.mode,
      i: s.i,
      total: cfg.questions,
      phase: s.phase,
      done: s.done,
      question: { id: q.id, level: q.level, text: q.text, unit: q.unit },
      deadline: s.done || s.phase !== 'SHOWN' ? null : ms(s.shownAt + cfg.timeMs),
      reveal,
      answer,
      points: s.answers.reduce((t, x) => t + x.points, 0),
      answers: s.answers,
    };
  },

  score(cfg, s) {
    const points = s.answers.reduce((t, x) => t + x.points, 0);
    const n = cfg.questions;
    const hits = s.answers.filter((x) => x.hit === true).length;
    const mean = n > 0 ? points / n : 0;
    return {
      mode: cfg.mode,
      points,
      maxPoints: 100 * n,
      mean,
      hits,
      hitRate: cfg.mode === 'interval' ? hits / n : null,
      s: Math.min(1, Math.max(0, mean / 100)),
    };
  },
};
