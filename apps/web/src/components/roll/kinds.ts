import type { GameId } from '@trading-arena/engine';

import balloon from '@/assets/balloon.webp';
import cards from '@/assets/cards.webp';
import coin from '@/assets/coin.webp';
import dice from '@/assets/dice.webp';
import tiles from '@/assets/tiles.webp';

export type RollKind = 'coin' | 'balloon' | 'dice' | 'cards' | 'tiles';

/**
 * The still of each object, shown until its 3D version is ready and wherever there is no 3D (no WebGL,
 * reduced motion). `height` and `aspect` frame the object at rest, in scene units; stills are rendered
 * from objects.ts to the same frame, so the swap does not show. `frame` is the width of the square 3D
 * view: room for the pieces to turn and drift apart.
 */
export const ROLL_KINDS: Record<
  RollKind,
  { still: string; height: number; aspect: number; frame: number }
> = {
  coin: { still: coin, height: 3.3, aspect: 1, frame: 3.9 },
  balloon: { still: balloon, height: 5.6, aspect: 0.56, frame: 6.4 },
  dice: { still: dice, height: 3.3, aspect: 1.35, frame: 6 },
  cards: { still: cards, height: 3.5, aspect: 1.75, frame: 7.6 },
  tiles: { still: tiles, height: 3.5, aspect: 1.3, frame: 6.6 },
};

/** The object on each game's start page. */
export const GAME_OBJECT: Partial<Record<GameId, RollKind>> = {
  balloon_pop: 'balloon',
  higher_lower: 'cards',
  make_me_a_market: 'cards',
  probability_arena: 'dice',
  mental_math: 'tiles',
  daily_number: 'tiles',
};
