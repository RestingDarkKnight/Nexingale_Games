/**
 * Engine contract types (architecture/03_GAME_ENGINE.md §3).
 *
 * Placeholder only: game rules, RNG streams, rationals and scoring land in later PRs.
 * The engine must stay pure: no I/O, no Date.now(), no Math.random(), no globals.
 * ESLint enforces this for everything under packages/engine.
 */

/** Milliseconds on the server clock, supplied by the caller (the lazy clock). */
export type ServerMs = number & { readonly __brand: 'ServerMs' };

/** MVP games first, later games from the GDD after. */
export const GAME_IDS = [
  'mental_math',
  'probability_arena',
  'make_me_a_market',
  'etf_arbitrage',
  'fermi_estimation',
  'balloon_pop',
  'beat_the_odds',
] as const;

export type GameId = (typeof GAME_IDS)[number];

export const MVP_GAME_IDS = [
  'mental_math',
  'probability_arena',
  'make_me_a_market',
] as const satisfies readonly GameId[];

export interface EngineError {
  readonly code: `E_${string}`;
  readonly message: string;
}

export interface GameEvent {
  readonly type: string;
}

export interface Step<S> {
  readonly state: S;
  readonly events: readonly GameEvent[];
}

export type TimedAction<A> = {
  readonly seq: number;
  readonly at: ServerMs;
  readonly action: A | { readonly type: 'deadline' };
};
