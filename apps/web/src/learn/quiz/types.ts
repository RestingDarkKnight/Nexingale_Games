import type { SourceRef } from '../sources';

interface Base {
  readonly id: string;
  readonly ask: string;
  readonly hint: string;
  /** Shown after answering. */
  readonly why: string;
  readonly source: SourceRef;
  /** The stage or section that explains it. */
  readonly stage: string;
}

export interface Choice extends Base {
  readonly kind: 'choice';
  /** The first is right; the page shuffles them. */
  readonly options: readonly [string, string, ...string[]];
}

export interface Numeric extends Base {
  readonly kind: 'number';
  readonly answer: number;
  /** Largest miss that still counts. */
  readonly within: number;
  readonly shown: string;
  /** What to type, such as "in ₹" or "in %". */
  readonly unit: string;
}

export type Question = Choice | Numeric;

export interface Rung {
  readonly name: string;
  readonly blurb: string;
  readonly points: number;
  /** Seconds for the whole rung; the boss round only. */
  readonly seconds?: number;
  readonly questions: readonly Question[];
}

/** A subject, or a part of the syllabus. */
export type LadderId =
  | 'hedging'
  | 'volatility'
  | 'chance'
  | 'random-variables'
  | 'several-variables'
  | 'limits'
  | 'data'
  | 'processes'
  | 'rigour'
  | 'ito'
  | 'contracts'
  | 'pricing-options'
  | 'greeks'
  | 'volatility-course'
  | 'beyond'
  | 'risk'
  | 'machines'
  | 'crowds-course'
  | 'book'
  | 'execution'
  | 'mixed';

/** Every ladder has this many rungs. */
export const RUNGS = 5;
