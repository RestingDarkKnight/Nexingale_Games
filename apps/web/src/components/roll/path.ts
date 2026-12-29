/**
 * The path an object takes down a page: it rests at each stop (an empty spot the layout leaves for it)
 * and rolls from one to the next as the page scrolls. Pure geometry; the drawing is in roller.ts.
 */
export interface Stop {
  /** Centre and height, in page pixels. */
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

interface Leg {
  readonly from: Stop;
  readonly to: Stop;
  readonly start: number;
  readonly end: number;
  /** Whole turns, so the object always lands the right way up. Negative = rolling left. */
  readonly turns: number;
  /** Turns completed before this leg. */
  readonly before: number;
}

export interface Path {
  readonly first: Stop;
  readonly legs: readonly Leg[];
  /** On narrow screens the object rolls down this edge between stops, clear of the text. */
  readonly edge: number | null;
}

export interface Pose extends Stop {
  /** Total turns so far; a whole number at every stop. */
  readonly turn: number;
  /** 0 at rest, 1 halfway between stops. */
  readonly air: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

export function buildPath(
  stops: readonly Stop[],
  view: { width: number; height: number },
  maxScroll: number,
): Path | null {
  const first = stops[0];
  if (!first) return null;
  // The scroll offset at which each stop is at rest: when it is in the middle of the screen.
  const at = stops.map((s, i) => (i === 0 ? 0 : clamp(s.y - view.height / 2, 0, maxScroll)));
  // Two stops near the foot of a page would share one offset: keep a run-up between them.
  const gap = Math.min(view.height * 0.35, maxScroll / Math.max(1, stops.length - 1));
  for (let i = at.length - 2; i > 0; i--) at[i] = Math.min(at[i] ?? 0, (at[i + 1] ?? 0) - gap);
  const legs: Leg[] = [];
  let before = 0;
  for (let i = 1; i < stops.length; i++) {
    const from = stops[i - 1];
    const to = stops[i];
    const start = at[i - 1] ?? 0;
    const end = at[i] ?? 0;
    if (!from || !to || end - start < 1) continue;
    const round = Math.PI * 0.8 * ((from.size + to.size) / 2);
    const n = Math.max(1, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / round));
    const turns = to.x < from.x ? -n : n;
    legs.push({ from, to, start, end, turns, before });
    before += turns;
  }
  return { first, legs, edge: view.width < 768 ? view.width : null };
}

export function poseAt(path: Path, scroll: number): Pose {
  const leg = path.legs.find((l) => scroll < l.end) ?? path.legs.at(-1);
  if (!leg) return { ...path.first, turn: 0, air: 0 };
  const t = clamp((scroll - leg.start) / (leg.end - leg.start), 0, 1);
  // Ease in and out of each stop, so it settles instead of stopping dead.
  const e = t * t * (3 - 2 * t);
  const air = Math.sin(Math.PI * e);
  const mix = (a: number, b: number) => a + (b - a) * e;
  let x = mix(leg.from.x, leg.to.x);
  if (path.edge !== null) x += (path.edge - x) * Math.min(1, air * 1.5);
  return {
    x,
    y: mix(leg.from.y, leg.to.y),
    size: mix(leg.from.size, leg.to.size),
    turn: leg.before + leg.turns * e,
    air,
  };
}
