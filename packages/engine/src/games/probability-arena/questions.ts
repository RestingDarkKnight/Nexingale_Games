/** Round composition, item keys and multiple-choice options (GDD 02 §4, §8). */
import { hashValue } from '../../core/hash';
import {
  ONE,
  ZERO,
  add,
  cmp,
  div,
  eq,
  mul,
  rat,
  sub,
  toString,
  type Rat,
} from '../../core/rational';
import type { Rng } from '../../core/rng';
import {
  TEMPLATES,
  templatesAtLevel,
  type Level,
  type Params,
  type TemplateId,
  type Topic,
} from './templates';

export const OPTION_COUNT = 4;

export interface Option {
  /** Exact value "n/d". */
  readonly value: string;
  /** 'correct' or the misconception it encodes (recorded when chosen). */
  readonly tag: string;
}

export interface Question {
  readonly templateId: TemplateId;
  readonly topic: Topic;
  readonly level: Level;
  readonly params: Params;
  /** Elo item key: templateId:paramsHash (architecture/03 §8). */
  readonly itemKey: string;
  readonly prompt: string;
  /** Exact answer "n/d". Hidden until graded. */
  readonly answer: string;
  readonly isProbability: boolean;
  readonly solution: readonly string[];
  /** Multiple-choice options (quick mode only), already shuffled. */
  readonly options: readonly Option[] | null;
}

export interface Mix {
  readonly below: number;
  readonly at: number;
  readonly above: number;
}

/**
 * Levels for each slot of a round, easiest first. Slots below level 1 or above level 4 are
 * played at the round's own level instead (GDD 02 §8: "where they exist").
 */
export function roundLevels(level: Level, mix: Mix): Level[] {
  const clamp = (l: number): Level => (l >= 1 && l <= 4 ? (l as Level) : level);
  return [
    ...Array<Level>(mix.below).fill(clamp(level - 1)),
    ...Array<Level>(mix.at).fill(level),
    ...Array<Level>(mix.above).fill(clamp(level + 1)),
  ].sort((a, b) => a - b);
}

export function itemKey(templateId: TemplateId, params: Params): string {
  return `${templateId}:${hashValue(params).slice(0, 16)}`;
}

/**
 * Distractors: the template's named misconceptions first, then generic fallbacks, keeping only
 * values distinct from the answer and each other (and within [0, 1] for probabilities).
 */
export function distractors(
  answer: Rat,
  isProbability: boolean,
  named: readonly { tag: string; value: Rat }[],
): { tag: string; value: Rat }[] {
  const generic = isProbability
    ? [
        { tag: 'generic_complement', value: sub(ONE, answer) },
        { tag: 'generic_half', value: div(answer, rat(2)) },
        { tag: 'generic_double', value: mul(answer, rat(2)) },
        { tag: 'generic_plus_sixth', value: add(answer, rat(1, 6)) },
        { tag: 'generic_minus_sixth', value: sub(answer, rat(1, 6)) },
        { tag: 'generic_one_half', value: rat(1, 2) },
        { tag: 'generic_one_third', value: rat(1, 3) },
      ]
    : [
        { tag: 'generic_double', value: mul(answer, rat(2)) },
        { tag: 'generic_half', value: div(answer, rat(2)) },
        { tag: 'generic_plus_one', value: add(answer, ONE) },
        { tag: 'generic_minus_one', value: sub(answer, ONE) },
        { tag: 'generic_three_halves', value: mul(answer, rat(3, 2)) },
      ];
  const out: { tag: string; value: Rat }[] = [];
  for (const c of [...named, ...generic]) {
    if (out.length === OPTION_COUNT - 1) break;
    if (eq(c.value, answer) || out.some((o) => eq(o.value, c.value))) continue;
    if (isProbability && (cmp(c.value, ZERO) < 0 || cmp(c.value, ONE) > 0)) continue;
    if (!isProbability && cmp(c.value, ZERO) <= 0) continue;
    out.push(c);
  }
  if (out.length !== OPTION_COUNT - 1)
    throw new Error('distractors: could not find 3 distinct options');
  return out;
}

/** Draws the whole round at session start, from the `questions` and `options` streams. */
export function drawRound(rng: Rng, levels: readonly Level[], withOptions: boolean): Question[] {
  const seen = new Set<string>();
  return levels.map((level) => {
    for (let attempt = 0; attempt < 1000; attempt++) {
      const templateId = rng.pick('questions', templatesAtLevel(level));
      const t = TEMPLATES[templateId];
      const params = rng.pick('questions', t.params) as Params;
      const key = itemKey(templateId, params);
      if (seen.has(key)) continue; // GDD 01 §4 uniqueness, applied here too
      seen.add(key);
      const answer = t.answer(params);
      const options = withOptions
        ? rng.shuffle('options', [
            { value: toString(answer), tag: 'correct' },
            ...distractors(answer, t.isProbability, t.misconceptions(params)).map((d) => ({
              value: toString(d.value),
              tag: d.tag,
            })),
          ])
        : null;
      return {
        templateId,
        topic: t.topic,
        level,
        params,
        itemKey: key,
        prompt: t.prompt(params),
        answer: toString(answer),
        isProbability: t.isProbability,
        solution: t.solution(params),
        options,
      };
    }
    throw new Error(`drawRound: no unused item at level ${level}`);
  });
}
