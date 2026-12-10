/**
 * The Daily set: puzzles that are the same for everyone each day. One registry, so the Daily tab,
 * the tour and the tutorials test all pick up a new daily puzzle from one line here.
 */
import { Crown, Grid3x3, Hash, type LucideIcon } from 'lucide-react';

import { puzzleNumber } from '@/games/daily-number/daily-store';
import { dayKey } from '@/lib/progress';

export type DailyId = 'daily_number' | 'sudoku' | 'crowns';

export interface DailyGame {
  readonly id: DailyId;
  /** Key into src/content/guides.ts. */
  readonly guideId: string;
  readonly name: string;
  readonly path: string;
  readonly icon: LucideIcon;
  readonly minutes: string;
}

export const DAILY_GAMES: readonly DailyGame[] = [
  {
    id: 'sudoku',
    guideId: 'sudoku',
    name: 'Mini Sudoku',
    path: '/daily/sudoku',
    icon: Grid3x3,
    minutes: '2 min',
  },
  {
    id: 'crowns',
    guideId: 'crowns',
    name: 'Crowns',
    path: '/daily/crowns',
    icon: Crown,
    minutes: '2 min',
  },
  {
    id: 'daily_number',
    guideId: 'daily_number',
    name: 'Daily Number',
    path: '/play/daily_number',
    icon: Hash,
    minutes: '3 min',
  },
];

export function dailyGame(id: DailyId): DailyGame {
  const g = DAILY_GAMES.find((x) => x.id === id);
  if (!g) throw new Error(`unknown daily game ${id}`);
  return g;
}

export const DAILY_SET_KEY = 'ta.dailyset.v1';

export interface DailySolve {
  readonly day: string;
  readonly number: number;
  readonly ms: number;
  /** Wrong entries / rule breaks made on the way. */
  readonly slips: number;
}

type Store = Partial<Record<DailyId, Record<string, DailySolve>>>;

function load(): Store {
  try {
    const raw = localStorage.getItem(DAILY_SET_KEY);
    const v: unknown = raw ? JSON.parse(raw) : {};
    return typeof v === 'object' && v !== null ? v : {};
  } catch {
    return {};
  }
}

export function todayKey(now = new Date()): string {
  return dayKey(now);
}

export function dailySolve(id: DailyId, day: string): DailySolve | null {
  return load()[id]?.[day] ?? null;
}

/** Saves the first solve of the day; later solves are practice. Returns false if already saved. */
export function saveDailySolve(id: DailyId, s: DailySolve): boolean {
  const all = load();
  if (all[id]?.[s.day]) return false;
  try {
    localStorage.setItem(
      DAILY_SET_KEY,
      JSON.stringify({ ...all, [id]: { ...all[id], [s.day]: s } }),
    );
  } catch {
    // Private mode: still counts for this visit.
  }
  return true;
}

export const dailyNumberFor = puzzleNumber;

export function clock(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Points for a daily solve: 100 under a minute, minus 1 per 6 s after, at least 10. */
export function solvePoints(ms: number): number {
  return Math.max(10, Math.min(100, 100 - Math.floor(Math.max(0, ms - 60_000) / 6000)));
}

/** Spoiler-free share text. */
export function shareLine(name: string, number: number, ms: number, slips: number): string {
  return `Nexingale ${name} #${number} · ${clock(ms)}${slips === 0 ? ' · flawless' : ''}`;
}
