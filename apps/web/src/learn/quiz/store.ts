/**
 * Quiz progress on this device: rungs passed, questions solved, and missed questions that come back
 * after 1, 3 and 7 days. Points go into the shared level and streak (lib/progress.ts).
 */
import { useCallback, useSyncExternalStore } from 'react';

import { dayKey } from '@/lib/progress';

import type { LadderId } from './types';

export const PASS = 4;
/** Days until a missed question returns, by how many times it has since been answered right. */
export const GAPS = [1, 3, 7] as const;

export interface Miss {
  readonly due: string;
  readonly step: number;
}

export interface QuizState {
  /** Best number right on each rung. */
  readonly best: Readonly<Record<string, readonly number[]>>;
  /** Question id to when it returns. */
  readonly missed: Readonly<Record<string, Miss>>;
  /** Questions that have already paid their points. */
  readonly paid: readonly string[];
}

export const QUIZ_KEY = 'nexingale.quiz.v1';
export const EMPTY_QUIZ: QuizState = { best: {}, missed: {}, paid: [] };

const after = (from: Date, days: number) => {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return dayKey(d);
};

/** Rungs passed in a row from the bottom. */
export function cleared(s: QuizState, ladder: LadderId): number {
  const best = s.best[ladder] ?? [];
  let n = 0;
  while ((best[n] ?? 0) >= PASS) n++;
  return n;
}

export const unlocked = (s: QuizState, ladder: LadderId, rung: number) =>
  rung <= cleared(s, ladder);

/** Full points, or half after a hint; nothing for a question that has already paid. */
export const pointsFor = (s: QuizState, id: string, points: number, hinted: boolean) =>
  s.paid.includes(id) ? 0 : hinted ? points / 2 : points;

export function answer(s: QuizState, id: string, right: boolean, now: Date): QuizState {
  const miss = s.missed[id];
  if (!right) return { ...s, missed: { ...s.missed, [id]: { due: after(now, GAPS[0]), step: 0 } } };
  const paid = s.paid.includes(id) ? s.paid : [...s.paid, id];
  if (!miss) return { ...s, paid };
  // Answered right before it was due: it still comes back on its day.
  if (miss.due > dayKey(now)) return { ...s, paid };
  const gap = GAPS[miss.step + 1];
  if (gap) {
    const next = { due: after(now, gap), step: miss.step + 1 };
    return { ...s, paid, missed: { ...s.missed, [id]: next } };
  }
  const rest = Object.fromEntries(Object.entries(s.missed).filter(([k]) => k !== id));
  return { ...s, paid, missed: rest };
}

export function finishRung(s: QuizState, ladder: LadderId, rung: number, right: number): QuizState {
  const best = [...(s.best[ladder] ?? [])];
  for (let i = 0; i <= rung; i++) best[i] ??= 0;
  best[rung] = Math.max(best[rung] ?? 0, right);
  return { ...s, best: { ...s.best, [ladder]: best } };
}

export const dueNow = (s: QuizState, now: Date): readonly string[] =>
  Object.entries(s.missed)
    .filter(([, m]) => m.due <= dayKey(now))
    .map(([id]) => id);

function load(): QuizState {
  try {
    const raw = localStorage.getItem(QUIZ_KEY);
    const v = raw ? (JSON.parse(raw) as Partial<QuizState> | null) : null;
    return v && typeof v === 'object'
      ? { best: v.best ?? {}, missed: v.missed ?? {}, paid: v.paid ?? [] }
      : EMPTY_QUIZ;
  } catch {
    return EMPTY_QUIZ;
  }
}

let cache: QuizState | null = null;
const listeners = new Set<() => void>();
const snapshot = () => (cache ??= load());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function useQuiz() {
  const quiz = useSyncExternalStore(subscribe, snapshot, snapshot);
  const update = useCallback((change: (s: QuizState) => QuizState) => {
    cache = change(snapshot());
    try {
      localStorage.setItem(QUIZ_KEY, JSON.stringify(cache));
    } catch {
      // Private mode: keep it for this visit.
    }
    listeners.forEach((l) => {
      l();
    });
  }, []);
  return { quiz, update };
}

/** Tests only. */
export function resetQuizCache(): void {
  cache = null;
}
