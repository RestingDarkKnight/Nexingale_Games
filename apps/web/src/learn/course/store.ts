/** Which lines of working the reader has filled in, on this device. */
import { useCallback, useSyncExternalStore } from 'react';

import { asksOf, type Section } from './types';

/** `self`: picked it. `shown`: asked to see it. */
export type Fill = 'self' | 'shown';
export type CourseState = Readonly<Record<string, Fill>>;

export const COURSE_KEY = 'nexingale.course.v1';

function load(): CourseState {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(COURSE_KEY) ?? '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as CourseState) : {};
  } catch {
    return {};
  }
}

let cache: CourseState | null = null;
const listeners = new Set<() => void>();
const snapshot = () => (cache ??= load());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

function save(next: CourseState) {
  cache = next;
  try {
    localStorage.setItem(COURSE_KEY, JSON.stringify(next));
  } catch {
    // Private mode: keep it for this visit.
  }
  listeners.forEach((l) => {
    l();
  });
}

export function useCourse() {
  const filled = useSyncExternalStore(subscribe, snapshot, snapshot);
  const fill = useCallback((keys: readonly string[], how: Fill) => {
    const next = { ...snapshot() };
    for (const k of keys) next[k] ??= how;
    save(next);
  }, []);
  const clear = useCallback((keys: readonly string[]) => {
    save(Object.fromEntries(Object.entries(snapshot()).filter(([k]) => !keys.includes(k))));
  }, []);
  return { filled, fill, clear };
}

export const filledIn = (s: CourseState, course: string, section: Section) => {
  const keys = asksOf(course, section);
  return { done: keys.filter((k) => s[k]).length, of: keys.length };
};

/** Tests only. */
export function resetCourseCache(): void {
  cache = null;
}
