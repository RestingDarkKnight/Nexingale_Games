import { GAME_IDS, type GameId } from './types';

export * from './types';

/**
 * Bumped whenever replay output could change (architecture/03 §3).
 * 0.0.0 means no game is implemented yet.
 */
export const ENGINE_VERSION = '0.0.0';

export function isGameId(value: string): value is GameId {
  return (GAME_IDS as readonly string[]).includes(value);
}
