/**
 * Guesstimate (Play track; replaces Price Guess, Pravir 10 Dec 2026). A ladder of levels:
 *
 *   1 Prices   – everyday Indian prices (Price Guess bank), scored like Price Guess (log2 ratio)
 *   2 Counts   – Fermi levels 1–2, scored on log10 distance to the sourced band
 *   3 Big ones – Fermi levels 3–4
 *   4 Layered  – multi-step consulting guesstimates: estimate each step, the steps combine
 *
 * Clear a level by averaging at least PASS_MARK points on it, or the climb ends there.
 * Each question carries a slider window of SLIDER_DECADES powers of ten, placed at random around
 * the truth (stream `range`), so the slider never gives the answer away.
 */
import { z } from 'zod';

import type { Rng } from '../../core/rng';
import { engineError, type GameDefinition, type GameEvent, type Step } from '../../types';
import { questionById, questionsAtLevel } from '../fermi/bank';
import { pointScore } from '../fermi/game';
import { bandOf, PRICE_BANK } from '../price-guess/bank';
import { itemById, pointsFor } from '../price-guess/game';
import { combine, LAYERED_BANK, layeredById, type LayeredStep } from './layered';

export const GUESSTIMATE_ENGINE_VERSION = '1.0.0';

export const LEVELS = [
  { level: 1, name: 'Prices', count: 3 },
  { level: 2, name: 'Counts', count: 3 },
  { level: 3, name: 'Big numbers', count: 2 },
  { level: 4, name: 'Layered', count: 2 },
] as const;
export type GuessLevel = (typeof LEVELS)[number]['level'];

export const PASS_MARK = 40;
export const SLIDER_DECADES = 6;
export const STEP_DECADES = 4;

export const guesstimateConfigSchema = z
  .object({
    /** Highest level in the climb (1–4). */
    top: z.number().int().min(1).max(4),
    passMark: z.number().min(0).max(100),
  })
  .strict();
export type GuesstimateConfig = z.infer<typeof guesstimateConfigSchema>;

export function defaultGuesstimateConfig(): GuesstimateConfig {
  return { top: 4, passMark: PASS_MARK };
}

const positive = z.number().positive().max(1e18);
export const guesstimateActionSchema = z
  .object({
    type: z.literal('answer'),
    i: z.number().int().nonnegative(),
    /** Single answer (levels 1–3), in the question's unit (₹ for prices). */
    value: positive.optional(),
    /** Layered answers, one per step, in each step's unit (shares as 0–100). */
    steps: z.array(positive).max(6).optional(),
  })
  .strict();
export type GuesstimateAction = z.infer<typeof guesstimateActionSchema>;

export type QKind = 'price' | 'fermi' | 'layered';

export interface QRef {
  readonly kind: QKind;
  readonly id: string;
  readonly level: GuessLevel;
  /** Slider window as powers of ten: 10^lo … 10^hi (not whole numbers). */
  readonly range: readonly [number, number];
  /** Per-step windows for layered questions (log steps only; pct steps are 0–100). */
  readonly stepRanges?: readonly (readonly [number, number])[];
}

export interface Answer {
  readonly i: number;
  readonly ref: QRef;
  readonly value: number;
  readonly steps: readonly number[] | null;
  readonly stepPoints: readonly number[] | null;
  readonly points: number;
  readonly lo: number;
  readonly hi: number;
}

export interface GuesstimateState {
  /** All questions of the climb, level by level. */
  readonly questions: readonly QRef[];
  readonly answers: readonly Answer[];
  /** Level the climb ended on without clearing, if any. */
  readonly fellAt: GuessLevel | null;
}

/** Public card for a question (no truth). */
export interface QuestionCard {
  readonly kind: QKind;
  readonly id: string;
  readonly level: GuessLevel;
  readonly text: string;
  readonly detail: string;
  readonly unit: string;
  readonly range: readonly [number, number];
  readonly steps: readonly (Omit<LayeredStep, 'lo' | 'hi' | 'source'> & {
    readonly range: readonly [number, number];
  })[];
}

export interface Reveal extends Answer {
  readonly answerText: string;
  readonly source: string;
  readonly stepBands: readonly (readonly [number, number])[] | null;
}

export interface GuesstimateView {
  readonly i: number;
  readonly total: number;
  readonly level: GuessLevel | null;
  readonly levelName: string;
  /** Position inside the current level, 0-based, and the level's size. */
  readonly inLevel: number;
  readonly levelSize: number;
  readonly question: QuestionCard | null;
  readonly last: Reveal | null;
  /** Set when the last answer finished a level: its mean and whether it was cleared. */
  readonly levelDone: {
    readonly level: GuessLevel;
    readonly mean: number;
    readonly cleared: boolean;
  } | null;
  readonly points: number;
  readonly done: boolean;
  readonly fellAt: GuessLevel | null;
}

export interface GuesstimateResult {
  readonly points: number;
  readonly skill: number;
  /** Highest level cleared (0 = none). */
  readonly cleared: number;
  readonly fellAt: GuessLevel | null;
  readonly answers: readonly Reveal[];
}

function truthBand(ref: QRef): [number, number] {
  if (ref.kind === 'price') {
    const it = itemById(ref.id);
    const p = (it?.paise ?? 100) / 100;
    return [p, p];
  }
  if (ref.kind === 'fermi') {
    const q = questionById(ref.id);
    return [q?.lo ?? 1, q?.hi ?? 1];
  }
  const q = layeredById(ref.id);
  return [q?.lo ?? 1, q?.hi ?? 1];
}

function window(rng: Rng, lo: number, hi: number, decades: number): [number, number] {
  const mid = Math.log10(Math.sqrt(lo * hi));
  // Truth sits somewhere in the middle 60 % of the window.
  const offset = 0.2 * decades + (rng.below('range', 1000) / 1000) * 0.6 * decades;
  const bottom = Math.round((mid - offset) * 100) / 100;
  return [bottom, bottom + decades];
}

function pickPrices(rng: Rng, n: number): string[] {
  // One cheap, one middling, one dear where possible.
  const bands: string[][] = [[], [], []];
  for (const it of rng.shuffle('items', PRICE_BANK)) bands[bandOf(it.paise)]?.push(it.id);
  const out: string[] = [];
  for (let k = 0; out.length < n && k < 30; k++) {
    const id = bands[k % 3]?.shift();
    if (id !== undefined) out.push(id);
  }
  return out;
}

export function buildClimb(cfg: GuesstimateConfig, rng: Rng): QRef[] {
  const out: QRef[] = [];
  for (const L of LEVELS) {
    if (L.level > cfg.top) break;
    let ids: { kind: QKind; id: string }[];
    if (L.level === 1) ids = pickPrices(rng, L.count).map((id) => ({ kind: 'price', id }));
    else if (L.level === 2)
      ids = rng
        .shuffle('fermi', [...questionsAtLevel(1), ...questionsAtLevel(2)])
        .slice(0, L.count)
        .map((q) => ({ kind: 'fermi', id: q.id }));
    else if (L.level === 3)
      ids = rng
        .shuffle('fermi', [...questionsAtLevel(3), ...questionsAtLevel(4)])
        .slice(0, L.count)
        .map((q) => ({ kind: 'fermi', id: q.id }));
    else
      ids = rng
        .shuffle('layered', LAYERED_BANK)
        .slice(0, L.count)
        .map((q) => ({ kind: 'layered', id: q.id }));
    for (const { kind, id } of ids) {
      const base: QRef = { kind, id, level: L.level, range: [0, 0] };
      const [lo, hi] = truthBand(base);
      const range = window(rng, lo, hi, SLIDER_DECADES);
      if (kind === 'layered') {
        const q = layeredById(id);
        const stepRanges = (q?.steps ?? []).map((s) =>
          s.scale === 'pct' ? ([0, 2] as [number, number]) : window(rng, s.lo, s.hi, STEP_DECADES),
        );
        out.push({ ...base, range, stepRanges });
      } else out.push({ ...base, range });
    }
  }
  return out;
}

export function pointsForAnswer(ref: QRef, value: number): number {
  const [lo, hi] = truthBand(ref);
  if (ref.kind === 'price') return pointsFor(Math.round(value * 100), Math.round(lo * 100));
  return Math.round(pointScore(value, lo, hi).points);
}

function levelMean(s: GuesstimateState, level: GuessLevel): number {
  const xs = s.answers.filter((a) => a.ref.level === level);
  return xs.length ? xs.reduce((n, a) => n + a.points, 0) / xs.length : 0;
}

function levelSize(s: GuesstimateState, level: GuessLevel): number {
  return s.questions.filter((q) => q.level === level).length;
}

export function reveal(a: Answer): Reveal {
  if (a.ref.kind === 'price') {
    const it = itemById(a.ref.id);
    return {
      ...a,
      answerText: `₹${(it?.paise ?? 0) / 100}`,
      source: it?.source ?? '',
      stepBands: null,
    };
  }
  if (a.ref.kind === 'fermi') {
    const q = questionById(a.ref.id);
    return {
      ...a,
      answerText: q?.answer ?? '',
      source: q?.sources[0]?.url || q?.sources[0]?.title || '',
      stepBands: null,
    };
  }
  const q = layeredById(a.ref.id);
  return {
    ...a,
    answerText: q?.answer ?? '',
    source: q?.source ?? 'Reference estimate',
    stepBands: q?.steps.map((s) => [s.lo, s.hi] as const) ?? null,
  };
}

export function questionCard(ref: QRef): QuestionCard {
  if (ref.kind === 'price') {
    const it = itemById(ref.id);
    return {
      kind: 'price',
      id: ref.id,
      level: ref.level,
      text: it?.name ?? '',
      detail: it?.detail ?? '',
      unit: '₹',
      range: ref.range,
      steps: [],
    };
  }
  if (ref.kind === 'fermi') {
    const q = questionById(ref.id);
    return {
      kind: 'fermi',
      id: ref.id,
      level: ref.level,
      text: q?.text ?? '',
      detail: '',
      unit: q?.unit ?? '',
      range: ref.range,
      steps: [],
    };
  }
  const q = layeredById(ref.id);
  return {
    kind: 'layered',
    id: ref.id,
    level: ref.level,
    text: q?.text ?? '',
    detail: '',
    unit: q?.unit ?? '',
    range: ref.range,
    steps: (q?.steps ?? []).map((s, k) => ({
      label: s.label,
      unit: s.unit,
      op: s.op,
      scale: s.scale,
      range: ref.stepRanges?.[k] ?? [0, 2],
    })),
  };
}

const finished = (s: GuesstimateState) =>
  s.fellAt !== null || s.answers.length >= s.questions.length;

export const guesstimate: GameDefinition<
  GuesstimateConfig,
  GuesstimateState,
  GuesstimateAction,
  GuesstimateView,
  GuesstimateResult
> = {
  id: 'guesstimate',
  engineVersion: GUESSTIMATE_ENGINE_VERSION,
  configSchema: guesstimateConfigSchema,
  actionSchema: guesstimateActionSchema,

  init(cfg, rng) {
    return { questions: buildClimb(cfg, rng), answers: [], fellAt: null };
  },

  nextDeadline: () => null,
  onDeadline: (_cfg, s) => ({ state: s, events: [] }),

  validate(_cfg, s, a) {
    if (finished(s)) return engineError('E_PHASE', 'the climb is over');
    if (a.i !== s.answers.length)
      return engineError('E_STALE', `current question is ${s.answers.length}`);
    const ref = s.questions[a.i];
    if (!ref) return engineError('E_PHASE', 'no question');
    if (ref.kind === 'layered') {
      const n = layeredById(ref.id)?.steps.length ?? 0;
      if (a.steps?.length !== n) return engineError('E_SCHEMA', `need ${n} step answers`);
      if (
        layeredById(ref.id)?.steps.some((st, k) => st.scale === 'pct' && (a.steps?.[k] ?? 0) > 100)
      )
        return engineError('E_SCHEMA', 'a share is at most 100 %');
    } else if (a.value === undefined) return engineError('E_SCHEMA', 'need a value');
    return null;
  },

  apply(cfg, s, a): Step<GuesstimateState> {
    const ref = s.questions[a.i];
    if (!ref) throw new Error('guesstimate: no question');
    const [lo, hi] = truthBand(ref);
    let answer: Answer;
    if (ref.kind === 'layered') {
      const q = layeredById(ref.id);
      if (!q) throw new Error('guesstimate: unknown layered question');
      const steps = a.steps ?? [];
      const value = combine(q, steps);
      const stepPoints = q.steps.map((st, k) =>
        Math.round(pointScore(steps[k] ?? 1, st.lo, st.hi).points),
      );
      const finalPts = Math.round(pointScore(value, lo, hi).points);
      const meanSteps = stepPoints.reduce((n, x) => n + x, 0) / stepPoints.length;
      answer = {
        i: a.i,
        ref,
        value,
        steps,
        stepPoints,
        points: Math.round(0.6 * finalPts + 0.4 * meanSteps),
        lo,
        hi,
      };
    } else {
      const value = a.value ?? 1;
      answer = {
        i: a.i,
        ref,
        value,
        steps: null,
        stepPoints: null,
        points: pointsForAnswer(ref, value),
        lo,
        hi,
      };
    }
    const answers = [...s.answers, answer];
    let next: GuesstimateState = { ...s, answers };
    const events: GameEvent[] = [{ type: 'answered', i: a.i, points: answer.points } as GameEvent];
    const doneInLevel = answers.filter((x) => x.ref.level === ref.level).length;
    if (doneInLevel === levelSize(s, ref.level)) {
      const mean = levelMean(next, ref.level);
      if (mean < cfg.passMark) next = { ...next, fellAt: ref.level };
      events.push({
        type: 'level_done',
        level: ref.level,
        cleared: mean >= cfg.passMark,
      } as GameEvent);
    }
    return { state: next, events };
  },

  isTerminal: finished,

  view(cfg, s) {
    const i = s.answers.length;
    const done = finished(s);
    const ref = done ? null : (s.questions[i] ?? null);
    const lastA = s.answers.at(-1) ?? null;
    const lastLevel = lastA?.ref.level ?? null;
    const levelDone =
      lastA &&
      lastLevel !== null &&
      s.answers.filter((x) => x.ref.level === lastLevel).length === levelSize(s, lastLevel)
        ? {
            level: lastLevel,
            mean: levelMean(s, lastLevel),
            cleared: levelMean(s, lastLevel) >= cfg.passMark,
          }
        : null;
    const level = ref?.level ?? null;
    return {
      i,
      total: s.questions.length,
      level,
      levelName: LEVELS.find((L) => L.level === level)?.name ?? '',
      inLevel: ref ? s.answers.filter((x) => x.ref.level === ref.level).length : 0,
      levelSize: ref ? levelSize(s, ref.level) : 0,
      question: ref ? questionCard(ref) : null,
      last: lastA ? reveal(lastA) : null,
      levelDone,
      points: s.answers.reduce((n, x) => n + x.points, 0),
      done,
      fellAt: s.fellAt,
    };
  },

  score(cfg, s) {
    const points = s.answers.reduce((n, x) => n + x.points, 0);
    const cleared = LEVELS.filter(
      (L) =>
        L.level <= cfg.top &&
        s.answers.filter((x) => x.ref.level === L.level).length === levelSize(s, L.level) &&
        levelSize(s, L.level) > 0 &&
        levelMean(s, L.level) >= cfg.passMark,
    ).length;
    return {
      points,
      skill: s.answers.length ? points / (100 * s.answers.length) : 0,
      cleared,
      fellAt: s.fellAt,
      answers: s.answers.map(reveal),
    };
  },
};
