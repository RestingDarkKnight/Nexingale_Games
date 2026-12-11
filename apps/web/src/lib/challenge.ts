/**
 * Daily Challenge for the flagship Prep games (Pravir, 10 Dec 2026: Make Me a Market, Balloon Risk,
 * Probability Arena). Everyone gets the same seed and the same fixed settings each day, so scores
 * are comparable; the first finished try of the day is the scored one, kept on this device.
 */
import { sha256 } from '@trading-arena/engine';

import { puzzleNumber } from '@/games/daily-number/daily-store';
import { dayKey } from '@/lib/progress';

export const CHALLENGE_KEY = 'ta.challenge.v1';
export type ChallengeGame = 'make_me_a_market' | 'probability_arena' | 'balloon_pop';
export const CHALLENGE_GAMES: readonly ChallengeGame[] = [
  'make_me_a_market',
  'probability_arena',
  'balloon_pop',
];

/** What the fixed daily settings are, in words, for the card. */
export const CHALLENGE_SETTINGS: Record<ChallengeGame, string> = {
  make_me_a_market: 'Standard level',
  probability_arena: 'Quick mode, Standard level',
  balloon_pop: "Trader's Balloon, penalty off, no timer, no coach",
};

export interface ChallengeResult {
  readonly day: string;
  readonly number: number;
  readonly score: number;
  readonly quality: number;
  /** Short score line for the card and share text, e.g. "P&L +12.5". */
  readonly line: string;
}

/** sha256("nexingale:daily:" + game + ":" + day) as 64 hex characters. */
export function challengeSeed(game: ChallengeGame, day: string): string {
  const bytes = sha256(new TextEncoder().encode(`nexingale:daily:${game}:${day}`));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

type Store = Partial<Record<ChallengeGame, Record<string, ChallengeResult>>>;

function load(): Store {
  try {
    const raw = localStorage.getItem(CHALLENGE_KEY);
    const v: unknown = raw ? JSON.parse(raw) : {};
    return typeof v === 'object' && v !== null ? v : {};
  } catch {
    return {};
  }
}

export function saveChallenge(game: ChallengeGame, r: ChallengeResult): void {
  const s = load();
  if (s[game]?.[r.day]) return; // first finished try counts
  try {
    localStorage.setItem(
      CHALLENGE_KEY,
      JSON.stringify({ ...s, [game]: { ...s[game], [r.day]: r } }),
    );
  } catch {
    // Private mode: shown for this visit only.
  }
}

export function challengeStatus(game: ChallengeGame, now: Date) {
  const day = dayKey(now);
  const result = load()[game]?.[day] ?? null;
  return { day, number: puzzleNumber(day), seed: challengeSeed(game, day), result };
}

export function challengeShare(gameName: string, r: ChallengeResult, url: string): string {
  return `Nexingale Daily Challenge #${r.number} · ${gameName}\n${r.line} · skill ${Math.round(100 * r.quality)}%\n${url}`;
}
