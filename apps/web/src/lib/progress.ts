/**
 * Local progress: plays, bests, XP and a day streak. Saved on this device only; the server
 * (architecture/02) will own rated history once accounts exist.
 */
import { useCallback, useSyncExternalStore } from 'react';

export interface GameProgress {
  readonly plays: number;
  readonly best: number;
  readonly last: number;
  readonly lastAt: string;
}

export interface Progress {
  readonly games: Readonly<Record<string, GameProgress>>;
  readonly xp: number;
  /** Local calendar days played, `YYYY-MM-DD`, ascending, unique. */
  readonly days: readonly string[];
  /** Finished rounds per local day (from Dec 2026; older days only appear in `days`). */
  readonly rounds?: Readonly<Record<string, number>>;
  /** Recent rounds, newest last, for the personal leaderboards (capped at HISTORY_CAP). */
  readonly history?: readonly HistoryEntry[];
}

export interface HistoryEntry {
  readonly gameId: string;
  readonly score: number;
  readonly quality: number;
  /** ISO time. */
  readonly at: string;
  /** Played as that day's Daily Challenge / daily puzzle. */
  readonly daily?: boolean;
}

export const HISTORY_CAP = 1000;

export interface SessionRecord {
  readonly gameId: string;
  readonly score: number;
  /** 0..1, how well the session went (skill %, accuracy). Drives bonus XP. */
  readonly quality: number;
  readonly at: Date;
  /** Game-specific XP (e.g. Balloon Risk's rule); defaults to xpFor(quality). */
  readonly xp?: number;
  /** Played as that day's Daily Challenge / daily puzzle. */
  readonly daily?: boolean;
}

export const STORAGE_KEY = 'ta.progress.v1';
export const EMPTY_PROGRESS: Progress = { games: {}, xp: 0, days: [] };

export function xpFor(quality: number): number {
  const q = Math.min(1, Math.max(0, Number.isFinite(quality) ? quality : 0));
  return 20 + Math.round(30 * q);
}

/** Level L starts at 50·L·(L−1) XP, so each level needs 100 more than the last. */
export function levelFor(xp: number): { level: number; into: number; needed: number } {
  let level = 1;
  while (50 * (level + 1) * level <= xp) level++;
  return { level, into: xp - 50 * level * (level - 1), needed: 100 * level };
}

export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function recordSession(p: Progress, s: SessionRecord): Progress {
  const prev = p.games[s.gameId];
  const game: GameProgress = {
    plays: (prev?.plays ?? 0) + 1,
    best: prev ? Math.max(prev.best, s.score) : s.score,
    last: s.score,
    lastAt: s.at.toISOString(),
  };
  const key = dayKey(s.at);
  const days = p.days.includes(key) ? p.days : [...p.days, key].sort();
  const rounds = { ...p.rounds, [key]: (p.rounds?.[key] ?? 0) + 1 };
  const entry: HistoryEntry = {
    gameId: s.gameId,
    score: s.score,
    quality: s.quality,
    at: s.at.toISOString(),
    ...(s.daily ? { daily: true } : {}),
  };
  return {
    games: { ...p.games, [s.gameId]: game },
    xp: p.xp + (s.xp ?? xpFor(s.quality)),
    days,
    rounds,
    history: [...(p.history ?? []), entry].slice(-HISTORY_CAP),
  };
}

/** Rounds to finish each day to keep the streak (Pravir, 10 Dec 2026). */
export const DAILY_GOAL = 3;

/** Rounds finished on a day. Days from before round counting count as a met goal. */
export function roundsOn(p: Progress, day: string): number {
  const n = p.rounds?.[day];
  if (n !== undefined) return n;
  return p.days.includes(day) ? DAILY_GOAL : 0;
}

const shift = (d: Date, by: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + by);
  return x;
};

/** Monday of the day's week, as a day key: freezes are one per Monday–Sunday week. */
export function weekKey(d: Date): string {
  return dayKey(shift(d, -((d.getDay() + 6) % 7)));
}

export interface StreakInfo {
  /** Days in a row with the goal met (frozen days keep the streak but do not add to it). */
  readonly days: number;
  /** Days a freeze covered, newest first. */
  readonly frozen: readonly string[];
  readonly todayRounds: number;
  readonly goal: number;
  readonly todayMet: boolean;
  /** True if this week's freeze is still unused. */
  readonly freezeReady: boolean;
}

/**
 * Daily-goal streak: consecutive days with at least DAILY_GOAL finished rounds, ending today (or
 * yesterday, so the streak survives until today is over). One missed day per week is covered by a
 * free streak freeze, used automatically, when the day before it met the goal.
 */
export function streakInfo(p: Progress, today: Date): StreakInfo {
  const met = (d: Date) => roundsOn(p, dayKey(d)) >= DAILY_GOAL;
  const todayRounds = roundsOn(p, dayKey(today));
  let d = met(today) ? new Date(today) : shift(today, -1);
  let days = 0;
  const frozen: string[] = [];
  const usedWeeks = new Set<string>();
  for (let guard = 0; guard < 3660; guard++) {
    if (met(d)) {
      days++;
    } else if (!usedWeeks.has(weekKey(d)) && met(shift(d, -1))) {
      usedWeeks.add(weekKey(d));
      frozen.push(dayKey(d));
    } else break;
    d = shift(d, -1);
  }
  return {
    days,
    frozen,
    todayRounds,
    goal: DAILY_GOAL,
    todayMet: todayRounds >= DAILY_GOAL,
    freezeReady: !usedWeeks.has(weekKey(today)),
  };
}

/** Consecutive days played at all (any round), ending today (or yesterday, so the streak survives until you play). */
export function streak(days: readonly string[], today: Date): number {
  const set = new Set(days);
  const d = new Date(today);
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function isProgress(v: unknown): v is Progress {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o['xp'] === 'number' &&
    Array.isArray(o['days']) &&
    typeof o['games'] === 'object' &&
    o['games'] !== null
  );
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const v: unknown = JSON.parse(raw);
    return isProgress(v) ? v : EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS;
  }
}

const listeners = new Set<() => void>();
let cache: Progress | null = null;

export function saveProgress(p: Progress): void {
  cache = p;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Private mode or full storage: keep it for this visit only.
  }
  listeners.forEach((l) => {
    l();
  });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

function snapshot(): Progress {
  cache ??= loadProgress();
  return cache;
}

/** Progress plus a `record` that saves a finished session. */
export function useProgress() {
  const progress = useSyncExternalStore(subscribe, snapshot, snapshot);
  const record = useCallback((s: SessionRecord) => {
    saveProgress(recordSession(snapshot(), s));
  }, []);
  return { progress, record };
}

/** Tests only: forget the in-memory copy. */
export function resetProgressCache(): void {
  cache = null;
}
