import { toHex, utf8 } from '../core/bytes';
import { sha256 } from '../core/sha256';

/** sha256("nexingale:daily:" + game + ":" + day) as 64 hex characters (same rule as the Daily Challenge). */
export function dailyPuzzleSeed(game: string, day: string): string {
  return toHex(sha256(utf8(`nexingale:daily:${game}:${day}`)));
}
