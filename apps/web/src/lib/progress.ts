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
}

export interface SessionRecord {
  readonly gameId: string;
  readonly score: number;
  /** 0..1, how well the session went (skill %, accuracy). Drives bonus XP. */
  readonly quality: number;
  readonly at: Date;
  /** Game-specific XP (e.g. Balloon Risk's rule); defaults to xpFor(quality). */
  readonly xp?: number;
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
  return { games: { ...p.games, [s.gameId]: game }, xp: p.xp + (s.xp ?? xpFor(s.quality)), days };
}

/** Consecutive days played, ending today (or yesterday, so the streak survives until you play). */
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
