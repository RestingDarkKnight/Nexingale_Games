/** What a scroll story is made of. Stages are rows of data; scroll-story.tsx draws any list of them. */
import type { SourceRef } from '@/learn/sources';

import type { Camera, SceneParams, SceneStage } from './blend';

export type Tone = 'stock' | 'option' | 'muted' | 'strike';

export interface Readout {
  readonly label: string;
  readonly value: string;
}

export interface Plot {
  readonly title: string;
  readonly x: readonly [number, number];
  readonly y: readonly [number, number];
  readonly xLabel: string;
  readonly lines: readonly {
    readonly points: readonly (readonly [number, number])[];
    readonly tone: Tone;
  }[];
  readonly dot?: readonly [number, number];
  /** Loose points, drawn under the lines. */
  readonly cloud?: readonly (readonly [number, number])[];
}

/** A label pinned to a point in the scene, in the scene's own units (see its `place`). */
export interface PinnedLabel<P extends object = SceneParams> {
  readonly text: string;
  readonly at: (p: P) => readonly [number, number, number];
}

export interface StoryStage<P extends object = SceneParams> extends SceneStage<P> {
  readonly id: string;
  /** Short name for the stage list. */
  readonly name: string;
  readonly title: string;
  readonly text: string;
  readonly points: readonly string[];
  readonly math: string;
  /** The equation said in words. With it, the maths waits behind a tap. */
  readonly mathWords?: string;
  /** Where the idea breaks, and what catches it. */
  readonly wrong?: { readonly breaks: string; readonly caught: string };
  /** The books and papers behind the stage. */
  readonly sources?: readonly SourceRef[];
  readonly labels: readonly PinnedLabel<P>[];
  readonly readouts: (p: P, u: number) => readonly Readout[];
  readonly plot: (p: P, u: number) => Plot;
}

export interface ScenePoint {
  x: number;
  y: number;
  visible: boolean;
}

/** The colours a scene may use, read from the theme. */
export interface Palette {
  readonly ink: string;
  readonly fg: string;
  readonly muted: string;
  readonly stock: string;
  readonly option: string;
  readonly strike: string;
}

/** Share of the view kept free for words (left) and the panel (bottom). */
export interface Room {
  readonly left: number;
  readonly bottom: number;
}

/** The 3D side of a story. */
export interface StoryScene<P extends object = SceneParams> {
  resize: (width: number, height: number) => void;
  render: (p: P, cam: Camera, room: Room) => void;
  project: (at: readonly [number, number, number], out: ScenePoint) => void;
  dispose: () => void;
}
