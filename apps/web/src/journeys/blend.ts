/**
 * Scroll to scene. A journey is a list of stages; scroll position is one number `f`, where 3.5 means
 * halfway through the fourth stage. Each stage holds in its middle and blends into the next one.
 */
import { clamp, mix, smooth } from './maths';

export type Vec3 = readonly [number, number, number];

/** Everything the 3D scene can show. Weights run 0 to 1. */
export interface SceneParams {
  readonly payoff: number;
  readonly tree: number;
  readonly steps: number;
  /** Lifts the tree from the floor to its option values. */
  readonly lift: number;
  readonly paths: number;
  /** How much of the year the paths have covered. */
  readonly reach: number;
  readonly cone: number;
  readonly ridges: number;
  /** 0 = bell curve in price, 1 = lognormal. */
  readonly skew: number;
  /** Colours the paths by whether they finish above the strike. */
  readonly itm: number;
  readonly bars: number;
  /** Simulated endings counted, as a power of ten. */
  readonly logCount: number;
  readonly surface: number;
  readonly rise: number;
  readonly heat: number;
  readonly smile: number;
  readonly tangent: number;
  readonly dot: number;
  readonly s: number;
  readonly t: number;
  readonly vol: number;
}

export const REST: SceneParams = {
  payoff: 0,
  tree: 0,
  steps: 1,
  lift: 0,
  paths: 0,
  reach: 1,
  cone: 0,
  ridges: 0,
  skew: 1,
  itm: 0,
  bars: 0,
  logCount: 1,
  surface: 0,
  rise: 1,
  heat: 0,
  smile: 0,
  tangent: 0,
  dot: 0,
  s: 100,
  t: 0,
  vol: 0.2,
};

export interface Camera {
  readonly pos: Vec3;
  readonly look: Vec3;
}

export interface SceneStage<P extends object = SceneParams> {
  readonly camera: Camera;
  /** Scene settings at progress `u` (0 to 1) through the stage's hold. */
  readonly scene: (u: number) => Partial<P>;
}

export interface Frame<P extends object = SceneParams> {
  readonly index: number;
  /** Progress through the current stage's hold, 0 to 1. */
  readonly u: number;
  readonly params: P;
  readonly camera: Camera;
}

const EDGE = 0.2;

/** Blends two sets of scene numbers. Both must hold the same keys, all of them numbers. */
export function mixParams<P extends object>(a: P, b: P, w: number): P {
  if (w <= 0) return a;
  if (w >= 1) return b;
  const from = a as Record<string, number>;
  const to = b as Record<string, number>;
  return Object.fromEntries(
    Object.keys(from).map((k) => [k, mix(from[k] ?? 0, to[k] ?? 0, w)]),
  ) as P;
}

const mixVec = (a: Vec3, b: Vec3, w: number): Vec3 => [
  mix(a[0], b[0], w),
  mix(a[1], b[1], w),
  mix(a[2], b[2], w),
];

/** `rest` is every scene setting at its resting value; a stage names only what it changes. */
export function frameAt<P extends object>(
  stages: readonly SceneStage<P>[],
  f: number,
  rest: P,
): Frame<P> {
  const last = stages.length - 1;
  const at = clamp(f, 0, last + 0.999);
  const index = Math.floor(at);
  const x = at - index;
  const hold = (y: number) => clamp((y - EDGE) / (1 - 2 * EDGE), 0, 1);
  const here = stages[index];
  if (!here) throw new Error('frameAt: a journey needs at least one stage');
  const u = hold(x);
  const params = { ...rest, ...here.scene(u) };
  // Within EDGE of a boundary, blend with the neighbour; the boundary itself is the halfway point.
  const after = x > 1 - EDGE ? stages[index + 1] : undefined;
  if (after) {
    const w = smooth((x - (1 - EDGE)) / (2 * EDGE));
    return {
      index,
      u,
      params: mixParams(params, { ...rest, ...after.scene(0) }, w),
      camera: {
        pos: mixVec(here.camera.pos, after.camera.pos, w),
        look: mixVec(here.camera.look, after.camera.look, w),
      },
    };
  }
  const before = x < EDGE ? stages[index - 1] : undefined;
  if (before) {
    const w = smooth((x + EDGE) / (2 * EDGE));
    return {
      index,
      u,
      params: mixParams({ ...rest, ...before.scene(1) }, params, w),
      camera: {
        pos: mixVec(before.camera.pos, here.camera.pos, w),
        look: mixVec(before.camera.look, here.camera.look, w),
      },
    };
  }
  return { index, u, params, camera: here.camera };
}
