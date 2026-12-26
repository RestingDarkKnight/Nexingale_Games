import { GAME_IDS, type GameId } from './types';

export * from './types';
export * from './core/elo';
export * from './core/hash';
export * from './core/parse';
export * as rational from './core/rational';
export type { Rat } from './core/rational';
export * from './core/rng';
export * from './core/session';
export { hmacSha256, sha256, type HmacSha256 } from './core/sha256';
export * from './registry';
export * as probability from './games/probability-arena';
export * as market from './games/make-me-a-market';
export * as mentalMath from './games/mental-math';
export * as balloon from './games/balloon-pop';
export * as odds from './games/beat-the-odds';
export * as fermi from './games/fermi';
export * as higherLower from './games/higher-lower';
export * as priceGuess from './games/price-guess';
export * as dailyNumber from './games/daily-number';
export * as puzzles from './puzzles';
export * as guesstimate from './games/guesstimate';
export * as riverRail from './games/river-rail';

/**
 * Package version, bumped whenever any game's replay output could change (architecture/03 §9).
 * Each game also carries its own engineVersion, which is what sessions record.
 */
export const ENGINE_VERSION = '0.1.0';

export function isGameId(value: string): value is GameId {
  return (GAME_IDS as readonly string[]).includes(value);
}
