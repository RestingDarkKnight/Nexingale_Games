/** Short ways to write a ladder: five rungs with fixed names and points, and two kinds of question. */
import type { SourceRef } from '../sources';
import type { Choice, Numeric, Question, Rung } from './types';

/** The first option is right. */
export const pick = (
  id: string,
  stage: string,
  source: SourceRef,
  ask: string,
  options: readonly [string, string, string, string],
  hint: string,
  why: string,
): Choice => ({ kind: 'choice', id, stage, source, ask, options, hint, why });

/** Give `answer` as an expression from the maths where there is one, never a rounded copy. */
export const num = (
  id: string,
  stage: string,
  source: SourceRef,
  ask: string,
  answer: number,
  within: number,
  shown: string,
  unit: string,
  hint: string,
  why: string,
): Numeric => ({
  kind: 'number',
  id,
  stage,
  source,
  ask,
  answer,
  within,
  shown,
  unit,
  hint,
  why,
});

const STEPS = [
  { name: 'Spot it', blurb: 'Name the idea.', points: 10 },
  { name: 'Work it out', blurb: 'One step of arithmetic.', points: 20 },
  { name: 'Put it together', blurb: 'Two ideas at once.', points: 30 },
  { name: 'On the desk', blurb: 'The kind you meet at work or in an interview.', points: 40 },
  { name: 'Boss round', blurb: 'Five questions, six minutes.', points: 50, seconds: 360 },
] as const;

type Five<T> = readonly [T, T, T, T, T];

export const rungs = (all: Five<Five<Question>>): readonly Rung[] =>
  STEPS.map((s, i) => ({ ...s, questions: all[i] ?? [] }));
