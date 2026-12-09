/** gameId → GameDefinition, one line per implemented game (architecture/03 §2). */
import { balloonPop } from './games/balloon-pop';
import { beatTheOdds } from './games/beat-the-odds';
import { fermi } from './games/fermi';
import { makeMeAMarket } from './games/make-me-a-market';
import { mentalMath } from './games/mental-math';
import { probabilityArena } from './games/probability-arena';
import type { GameId } from './types';

export const GAMES = {
  mental_math: mentalMath,
  balloon_pop: balloonPop,
  beat_the_odds: beatTheOdds,
  probability_arena: probabilityArena,
  fermi_estimation: fermi,
  make_me_a_market: makeMeAMarket,
} as const satisfies Partial<Record<GameId, { readonly id: GameId }>>;

export type ImplementedGameId = keyof typeof GAMES;

export const IMPLEMENTED_GAME_IDS = Object.keys(GAMES) as ImplementedGameId[];

export function isImplemented(id: string): id is ImplementedGameId {
  return Object.hasOwn(GAMES, id);
}
