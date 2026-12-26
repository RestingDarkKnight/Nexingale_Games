/** gameId → GameDefinition, one line per implemented game (architecture/03 §2). */
import { balloonPop } from './games/balloon-pop';
import { beatTheOdds } from './games/beat-the-odds';
import { dailyNumber } from './games/daily-number';
import { fermi } from './games/fermi';
import { guesstimate } from './games/guesstimate';
import { higherLower } from './games/higher-lower';
import { makeMeAMarket } from './games/make-me-a-market';
import { mentalMath } from './games/mental-math';
import { priceGuess } from './games/price-guess';
import { probabilityArena } from './games/probability-arena';
import { riverRail } from './games/river-rail';
import type { GameId } from './types';

export const GAMES = {
  mental_math: mentalMath,
  balloon_pop: balloonPop,
  beat_the_odds: beatTheOdds,
  probability_arena: probabilityArena,
  fermi_estimation: fermi,
  make_me_a_market: makeMeAMarket,
  higher_lower: higherLower,
  price_guess: priceGuess,
  daily_number: dailyNumber,
  guesstimate,
  river_rail: riverRail,
} as const satisfies Partial<Record<GameId, { readonly id: GameId }>>;

export type ImplementedGameId = keyof typeof GAMES;

export const IMPLEMENTED_GAME_IDS = Object.keys(GAMES) as ImplementedGameId[];

export function isImplemented(id: string): id is ImplementedGameId {
  return Object.hasOwn(GAMES, id);
}
