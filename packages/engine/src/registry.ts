/** gameId → GameDefinition, one line per implemented game (architecture/03 §2). */
import { makeMeAMarket } from './games/make-me-a-market';
import { probabilityArena } from './games/probability-arena';
import type { GameId } from './types';

export const GAMES = {
  probability_arena: probabilityArena,
  make_me_a_market: makeMeAMarket,
} as const satisfies Partial<Record<GameId, { readonly id: GameId }>>;

export type ImplementedGameId = keyof typeof GAMES;

export const IMPLEMENTED_GAME_IDS = Object.keys(GAMES) as ImplementedGameId[];

export function isImplemented(id: string): id is ImplementedGameId {
  return Object.hasOwn(GAMES, id);
}
