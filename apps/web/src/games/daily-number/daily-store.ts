/**
 * Daily Number: the day's puzzle number and the one scored attempt per day, on this device.
 * Puzzle #1 is 10 Dec 2026 (the Play track's start). Days are the player's local calendar days.
 */
import { dayKey } from '@/lib/progress';

export const DAILY_KEY = 'ta.daily_number.v1';
export const LAUNCH_DAY = '2026-12-10';

export interface DailyResult {
  readonly day: string;
  readonly number: number;
  readonly target: number;
  readonly answer: number | null;
  readonly stars: 0 | 1 | 2 | 3;
  readonly points: number;
  readonly tilesUsed: number;
  readonly par: number;
  readonly elapsedMs: number;
  readonly gaveUp: boolean;
}

/** Days since launch + 1, from local calendar dates (DST-safe: noon to noon). */
export function puzzleNumber(day: string): number {
  const [y0, m0, d0] = LAUNCH_DAY.split('-').map(Number);
  const [y, m, d] = day.split('-').map(Number);
  const a = Date.UTC(y0 ?? 2026, (m0 ?? 1) - 1, d0 ?? 1);
  const b = Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1);
  return Math.round((b - a) / 86_400_000) + 1;
}

function load(): Record<string, DailyResult> {
  try {
    const raw = localStorage.getItem(DAILY_KEY);
    const v: unknown = raw ? JSON.parse(raw) : {};
    return typeof v === 'object' && v !== null ? (v as Record<string, DailyResult>) : {};
  } catch {
    return {};
  }
}

export function saveDaily(r: DailyResult): void {
  try {
    localStorage.setItem(DAILY_KEY, JSON.stringify({ ...load(), [r.day]: r }));
  } catch {
    // Private mode: the result shows for this visit only.
  }
}

export function dailyStatus(now: Date): {
  day: string;
  number: number;
  done: boolean;
  result: DailyResult | null;
} {
  const day = dayKey(now);
  const result = load()[day] ?? null;
  return { day, number: puzzleNumber(day), done: result !== null, result };
}

const mmss = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Wordle-style share text: no tiles or answer, so it does not spoil the puzzle. */
export function shareText(r: DailyResult, url: string): string {
  const stars = r.stars > 0 ? '⭐'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : '☆☆☆';
  const how = r.gaveUp
    ? 'gave up'
    : r.answer === r.target
      ? `exact in ${r.tilesUsed} tiles (par ${r.par})`
      : `${Math.abs((r.answer ?? 0) - r.target)} away`;
  return `Nexingale Daily Number #${r.number}\n${stars} ${how} · ${mmss(r.elapsedMs)}\n${url}`;
}
