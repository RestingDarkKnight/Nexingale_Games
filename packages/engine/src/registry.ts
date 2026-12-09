/** gameId → GameDefinition, one line per implemented game (architecture/03 §2). */
import { etfArbitrage } from './games/etf';
import { mentalMath } from './games/mental-math';
import { probabilityArena } from './games/probability-arena';
import type { GameId } from './types';

export const GAMES = {
  mental_math: mentalMath,
  probability_arena: probabilityArena,
  etf_arbitrage: etfArbitrage,
} as const satisfies Partial<Record<GameId, { readonly id: GameId }>>;

export type ImplementedGameId = keyof typeof GAMES;

export const IMPLEMENTED_GAME_IDS = Object.keys(GAMES) as ImplementedGameId[];

export function isImplemented(id: string): id is ImplementedGameId {
  return Object.hasOwn(GAMES, id);
}
