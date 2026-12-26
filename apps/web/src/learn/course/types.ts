/**
 * A course: numbered sections with the depth of a textbook. Each section opens in plain words, then
 * shows every line of the working. The reader fills in the key lines. Text may hold maths between
 * dollar signs, written in TeX.
 */
import type { SourceRef } from '../sources';

export interface Option {
  readonly tex: string;
  /** Why it is wrong. Missing on the right one, which comes first; the page shuffles them. */
  readonly no?: string;
}

export interface Step {
  /** What this line does. */
  readonly say: string;
  readonly tex: string;
  /** The reason in full, on tap. */
  readonly why?: string;
  /** The reader picks this line before seeing it. */
  readonly ask?: { readonly prompt: string; readonly options: readonly [Option, ...Option[]] };
}

/** Text and display maths, in turn: a string is a paragraph, `{ tex }` a line of maths. */
export type Lines = readonly (string | { readonly tex: string })[];

export type Block =
  | { readonly kind: 'text'; readonly lines: Lines }
  | { readonly kind: 'head'; readonly title: string }
  | { readonly kind: 'definition'; readonly term: string; readonly lines: Lines }
  | { readonly kind: 'result'; readonly title: string; readonly lines: Lines }
  | {
      readonly kind: 'derive';
      readonly id: string;
      readonly title: string;
      readonly steps: readonly Step[];
    }
  | {
      readonly kind: 'example';
      readonly title: string;
      readonly ask: Lines;
      readonly work: Lines;
    }
  /** What the working takes on trust, or where it stops being true. */
  | { readonly kind: 'care'; readonly title: string; readonly lines: Lines }
  | { readonly kind: 'table'; readonly head: readonly string[]; readonly rows: readonly string[][] }
  | { readonly kind: 'widget'; readonly id: string }
  /** A coding problem from the Desk, by id. */
  | { readonly kind: 'code'; readonly id: string };

export interface Problem {
  readonly ask: Lines;
  readonly hint?: string;
  readonly work: Lines;
}

export interface Section {
  readonly id: string;
  readonly title: string;
  /** The whole section in two or three plain sentences. No maths. */
  readonly plain: string;
  readonly sources: readonly SourceRef[];
  readonly blocks: readonly Block[];
  readonly problems: readonly Problem[];
}

export interface Part {
  readonly name: string;
  readonly blurb: string;
  readonly sections: readonly Section[];
}

export interface Course {
  readonly id: string;
  readonly title: string;
  readonly parts: readonly Part[];
}

export interface Placed {
  readonly section: Section;
  readonly part: Part;
  /** From 1, across all parts. */
  readonly n: number;
}

export const placed = (c: Course): readonly Placed[] =>
  c.parts
    .flatMap((part) => part.sections.map((section) => ({ part, section })))
    .map((p, i) => ({ ...p, n: i + 1 }));

/** The lines a reader fills in, as the keys the store uses. */
export const asksOf = (course: string, s: Section): readonly string[] =>
  s.blocks.flatMap((b) =>
    b.kind === 'derive'
      ? b.steps.flatMap((step, i) => (step.ask ? [`${course}/${s.id}/${b.id}/${i}`] : []))
      : [],
  );

export const codesOf = (s: Section): readonly string[] =>
  s.blocks.flatMap((b) => (b.kind === 'code' ? [b.id] : []));
