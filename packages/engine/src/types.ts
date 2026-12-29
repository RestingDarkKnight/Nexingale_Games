/**
 * Engine contract types (architecture/03_GAME_ENGINE.md §3).
 * The engine is pure: no I/O, no Date.now(), no Math.random(), no globals. ESLint enforces this.
 */
import type { z } from 'zod';

import type { Rng } from './core/rng';

/** Milliseconds on the server clock, supplied by the caller (the lazy clock). */
export type ServerMs = number & { readonly __brand: 'ServerMs' };

export const ms = (n: number): ServerMs => n as ServerMs;

/** MVP games first, later games from the GDD after. */
export const GAME_IDS = [
  'mental_math',
  'probability_arena',
  'make_me_a_market',
  'etf_arbitrage',
  'fermi_estimation',
  'balloon_pop',
  'beat_the_odds',
  // Play track (casual games for everyone, Build phase 2026-12)
  'higher_lower',
  'price_guess',
  'daily_number',
  'guesstimate',
  // Strategy table games (2026-12-25)
  'river_rail',
] as const;

export type GameId = (typeof GAME_IDS)[number];

export const MVP_GAME_IDS = [
  'mental_math',
  'probability_arena',
  'make_me_a_market',
] as const satisfies readonly GameId[];

/** Shared codes (GDD 00 §3) plus game-specific ones; each game lists its own in its GDD. */
export type EngineErrorCode = `E_${string}`;

export interface EngineError {
  readonly code: EngineErrorCode;
  readonly message: string;
}

export const engineError = (code: EngineErrorCode, message: string): EngineError => ({
  code,
  message,
});

export interface GameEvent {
  readonly type: string;
}

export interface Step<S> {
  readonly state: S;
  readonly events: readonly GameEvent[];
}

/**
 * One entry of the append-only session log. Client actions carry the client's `seq`;
 * deadline entries are written by the server with the deadline's own timestamp (lazy clock, 03 §4).
 */
export type LogEntry<A> =
  | { readonly kind: 'action'; readonly seq: number; readonly at: ServerMs; readonly action: A }
  | { readonly kind: 'deadline'; readonly at: ServerMs };

export interface GameDefinition<Cfg, State, Action, View, Result> {
  readonly id: GameId;
  /** Semver; bumped whenever replay output could change (03 §9). */
  readonly engineVersion: string;
  readonly configSchema: z.ZodType<Cfg>;
  readonly actionSchema: z.ZodType<Action>;
  /** Builds the first state. `startedAt` is the server time of `start`. */
  init(cfg: Cfg, rng: Rng, startedAt: ServerMs): State;
  /** When the current phase times out, or null if it never does. */
  nextDeadline(cfg: Cfg, state: State): ServerMs | null;
  onDeadline(cfg: Cfg, state: State, at: ServerMs, rng: Rng): Step<State>;
  /** Game-specific checks (GDD 00 §3 rows 4–7). Null means the action is valid. */
  validate(cfg: Cfg, state: State, action: Action, now: ServerMs): EngineError | null;
  apply(cfg: Cfg, state: State, action: Action, now: ServerMs, rng: Rng): Step<State>;
  isTerminal(state: State): boolean;
  /** Redacted: only what the player may see now. */
  view(cfg: Cfg, state: State): View;
  /** Deterministic, server only. */
  score(cfg: Cfg, state: State, log: readonly LogEntry<Action>[]): Result;
}
