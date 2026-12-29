/**
 * What a finished course adds to its lessons: an introduction that says what the lesson teaches,
 * textbook headings, a summary and check questions. The text of the lessons themselves stays in the
 * syllabus parts, so the old addresses keep working.
 */
export interface Check {
  readonly ask: string;
  /** The right one comes first; the page shuffles them. */
  readonly options: readonly [string, string, ...string[]];
  readonly why: string;
}

export interface Finish {
  /** What the lesson teaches and what for. No maths. */
  readonly intro: string;
  /** Old heading to new heading. */
  readonly heads: Readonly<Record<string, string>>;
  /** Phrases that only made sense in the old order or beside the old introduction. */
  readonly swaps?: readonly (readonly [from: string, to: string])[];
  readonly summary: readonly string[];
  readonly checks: readonly Check[];
}

/** By lesson, `part/section`. */
export type Finished = Readonly<Record<string, Finish>>;

export const q = (ask: string, options: Check['options'], why: string): Check => ({
  ask,
  options,
  why,
});

/** Text with TeX in it: backslashes stay as they are. */
export const t = String.raw;
