/**
 * Daily Number Puzzle (Play track): five tiles and a target. Combine two tiles with + − × ÷ into a
 * new tile until one equals the target (or you settle for the closest). Every intermediate result
 * must be a positive whole number. The same seed (from the date) gives everyone the same puzzle.
 *
 * Every puzzle is solver-checked when it is generated: the target is reachable exactly, and par is
 * the fewest tiles that reach it. Points: exact = 100, otherwise 100 − 10 × distance (0 if 10+ off).
 * Stars: 3 = exact at par, 2 = exact, 1 = within 10.
 */
import { z } from 'zod';

import { toHex, utf8 } from '../../core/bytes';
import type { Rng } from '../../core/rng';
import { sha256 } from '../../core/sha256';
import {
  engineError,
  type GameDefinition,
  type GameEvent,
  type ServerMs,
  type Step,
} from '../../types';
import { solveAll } from './solver';

export const DAILY_NUMBER_ENGINE_VERSION = '1.0.0';

export const dailyNumberConfigSchema = z
  .object({
    /** Target range, inclusive. */
    min: z.number().int().min(1),
    max: z.number().int().min(1),
    /** Puzzles whose par is below this are rejected as too easy. */
    minPar: z.number().int().min(2).max(5),
  })
  .strict();
export type DailyNumberConfig = z.infer<typeof dailyNumberConfigSchema>;

export function defaultDailyNumberConfig(): DailyNumberConfig {
  return { min: 101, max: 499, minPar: 3 };
}

export const OPS = ['+', '-', '*', '/'] as const;
export type Op = (typeof OPS)[number];

export const dailyNumberActionSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('combine'),
      /** Moves made so far, as a staleness guard. */
      n: z.number().int().nonnegative(),
      a: z.number().int().nonnegative(),
      b: z.number().int().nonnegative(),
      op: z.enum(OPS),
    })
    .strict(),
  z.object({ type: z.literal('undo'), n: z.number().int().nonnegative() }).strict(),
  z
    .object({
      type: z.literal('submit'),
      n: z.number().int().nonnegative(),
      tile: z.number().int().nonnegative(),
    })
    .strict(),
  z.object({ type: z.literal('give_up'), n: z.number().int().nonnegative() }).strict(),
]);
export type DailyNumberAction = z.infer<typeof dailyNumberActionSchema>;

export interface Tile {
  readonly id: number;
  readonly value: number;
  readonly used: boolean;
  /** How a made tile was built, for display. */
  readonly from: { readonly a: number; readonly op: Op; readonly b: number } | null;
}

export interface Move {
  readonly a: number;
  readonly b: number;
  readonly op: Op;
  readonly made: number;
}

export interface DailyNumberState {
  readonly start: readonly number[];
  readonly target: number;
  readonly par: number;
  readonly solution: string;
  readonly tiles: readonly Tile[];
  readonly moves: readonly Move[];
  /** Total actions accepted (moves, undos), the n guard. */
  readonly n: number;
  readonly phase: 'PLAY' | 'DONE';
  readonly answer: number | null;
  readonly gaveUp: boolean;
  readonly startedAt: ServerMs;
  readonly endedAt: ServerMs | null;
}

export interface DailyNumberView {
  readonly target: number;
  readonly par: number;
  readonly start: readonly number[];
  readonly tiles: readonly Tile[];
  readonly moves: readonly Move[];
  readonly n: number;
  readonly done: boolean;
  readonly answer: number | null;
  /** Shown only after the round ends. */
  readonly solution: string | null;
}

export interface DailyNumberResult {
  readonly target: number;
  readonly answer: number | null;
  readonly distance: number | null;
  readonly points: number;
  readonly stars: 0 | 1 | 2 | 3;
  readonly tilesUsed: number;
  readonly par: number;
  readonly moves: number;
  readonly gaveUp: boolean;
  readonly elapsedMs: number;
  readonly solution: string;
  /** 0..1 for XP. */
  readonly quality: number;
}

const SMALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const LARGE = [25, 50, 75, 100] as const;

export interface Puzzle {
  readonly tiles: readonly number[];
  readonly target: number;
  readonly par: number;
  readonly solution: string;
}

/** Deterministic puzzle from the rng: four small tiles (each at most twice) and one large. */
export function generatePuzzle(cfg: DailyNumberConfig, rng: Rng): Puzzle {
  for (let attempt = 0; attempt < 200; attempt++) {
    const pool = rng.shuffle('tiles', [...SMALL, ...SMALL]);
    const small = pool.slice(0, 4);
    const large = rng.pick('tiles', LARGE);
    const tiles = [...small, large].sort((x, y) => x - y);
    const reach = solveAll(tiles);
    // Difficulty mix: par 3 two days in five, par 4 two in five, par 5 one in five.
    const want = Math.max(cfg.minPar, [3, 3, 4, 4, 5][rng.below('target', 5)] ?? 4);
    const candidates: number[] = [];
    for (const [v, r] of reach)
      if (v >= cfg.min && v <= cfg.max && r.tiles === want) candidates.push(v);
    if (candidates.length === 0) continue;
    candidates.sort((x, y) => x - y);
    const target = rng.pick('target', candidates);
    const r = reach.get(target);
    if (!r) continue;
    return { tiles, target, par: r.tiles, solution: r.expr };
  }
  throw new Error('daily_number: no puzzle found');
}

/** The shared seed for a calendar day, `YYYY-MM-DD`: sha256("nexingale:daily_number:" + day). */
export function dailySeed(day: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new RangeError('dailySeed: day must be YYYY-MM-DD');
  return toHex(sha256(utf8(`nexingale:daily_number:${day}`)));
}

export function applyOp(x: number, op: Op, y: number): number | null {
  switch (op) {
    case '+':
      return x + y;
    case '*':
      return x * y;
    case '-':
      return x - y > 0 ? x - y : null;
    case '/':
      return y !== 0 && x % y === 0 ? x / y : null;
  }
}

function tilesUsed(s: DailyNumberState, id: number | null): number {
  if (id === null) return 0;
  const t = s.tiles[id];
  if (!t) return 0;
  return t.from ? tilesUsed(s, t.from.a) + tilesUsed(s, t.from.b) : 1;
}

function finish(s: DailyNumberState, answer: number | null, at: ServerMs, gaveUp: boolean) {
  return { ...s, phase: 'DONE' as const, answer, gaveUp, endedAt: at };
}

export const dailyNumber: GameDefinition<
  DailyNumberConfig,
  DailyNumberState,
  DailyNumberAction,
  DailyNumberView,
  DailyNumberResult
> = {
  id: 'daily_number',
  engineVersion: DAILY_NUMBER_ENGINE_VERSION,
  configSchema: dailyNumberConfigSchema,
  actionSchema: dailyNumberActionSchema,

  init(cfg, rng, startedAt) {
    const p = generatePuzzle(cfg, rng);
    return {
      start: p.tiles,
      target: p.target,
      par: p.par,
      solution: p.solution,
      tiles: p.tiles.map((value, id) => ({ id, value, used: false, from: null })),
      moves: [],
      n: 0,
      phase: 'PLAY',
      answer: null,
      gaveUp: false,
      startedAt,
      endedAt: null,
    };
  },

  nextDeadline: () => null,
  onDeadline: (_cfg, s) => ({ state: s, events: [] }),

  validate(_cfg, s, a) {
    if (s.phase === 'DONE') return engineError('E_PHASE', 'puzzle is finished');
    if (a.n !== s.n) return engineError('E_STALE', `expected n = ${s.n}`);
    if (a.type === 'combine') {
      const x = s.tiles[a.a];
      const y = s.tiles[a.b];
      if (!x || !y || x.used || y.used || a.a === a.b)
        return engineError('E_TILE', 'pick two different tiles');
      if (applyOp(x.value, a.op, y.value) === null)
        return engineError(
          'E_OP',
          a.op === '-' ? 'results must stay above zero' : 'division must come out whole',
        );
    }
    if (a.type === 'undo' && s.moves.length === 0) return engineError('E_UNDO', 'nothing to undo');
    if (a.type === 'submit') {
      const t = s.tiles[a.tile];
      if (!t || t.used) return engineError('E_TILE', 'submit a tile on the board');
    }
    return null;
  },

  apply(_cfg, s, a, now): Step<DailyNumberState> {
    const events: GameEvent[] = [];
    const n = s.n + 1;
    if (a.type === 'combine') {
      const x = s.tiles[a.a];
      const y = s.tiles[a.b];
      const made = x && y ? applyOp(x.value, a.op, y.value) : null;
      if (made === null || !x || !y) throw new Error('daily_number: validated combine failed');
      const id = s.tiles.length;
      const tiles = s.tiles.map((t) => (t.id === a.a || t.id === a.b ? { ...t, used: true } : t));
      const next: DailyNumberState = {
        ...s,
        n,
        tiles: [...tiles, { id, value: made, used: false, from: { a: a.a, op: a.op, b: a.b } }],
        moves: [...s.moves, { a: a.a, b: a.b, op: a.op, made: id }],
      };
      events.push({ type: 'made', value: made } as GameEvent);
      // Hitting the target ends the puzzle at once.
      return { state: made === s.target ? finish(next, id, now, false) : next, events };
    }
    if (a.type === 'undo') {
      const last = s.moves.at(-1);
      if (!last) return { state: s, events };
      const tiles = s.tiles
        .filter((t) => t.id !== last.made)
        .map((t) => (t.id === last.a || t.id === last.b ? { ...t, used: false } : t));
      return { state: { ...s, n, tiles, moves: s.moves.slice(0, -1) }, events };
    }
    if (a.type === 'submit') return { state: finish({ ...s, n }, a.tile, now, false), events };
    return { state: finish({ ...s, n }, null, now, true), events };
  },

  isTerminal: (s) => s.phase === 'DONE',

  view(_cfg, s) {
    const done = s.phase === 'DONE';
    return {
      target: s.target,
      par: s.par,
      start: s.start,
      tiles: s.tiles,
      moves: s.moves,
      n: s.n,
      done,
      answer: s.answer === null ? null : (s.tiles[s.answer]?.value ?? null),
      solution: done ? s.solution : null,
    };
  },

  score(_cfg, s) {
    const tile = s.answer === null ? undefined : s.tiles[s.answer];
    const answer = tile ? tile.value : null;
    const distance = answer === null ? null : Math.abs(answer - s.target);
    const points = distance === null ? 0 : Math.max(0, 100 - 10 * distance);
    const used = tilesUsed(s, s.answer);
    const stars: DailyNumberResult['stars'] =
      distance === 0 ? (used <= s.par ? 3 : 2) : distance !== null && distance < 10 ? 1 : 0;
    return {
      target: s.target,
      answer,
      distance,
      points,
      stars,
      tilesUsed: used,
      par: s.par,
      moves: s.moves.length,
      gaveUp: s.gaveUp,
      elapsedMs: (s.endedAt ?? s.startedAt) - s.startedAt,
      solution: s.solution,
      quality: points / 100,
    };
  },
};

/** Closest live tile to the target, for a "submit closest" button. */
export function closestTile(s: DailyNumberView): Tile | null {
  let best: Tile | null = null;
  for (const t of s.tiles) {
    if (t.used) continue;
    if (!best || Math.abs(t.value - s.target) < Math.abs(best.value - s.target)) best = t;
  }
  return best;
}
