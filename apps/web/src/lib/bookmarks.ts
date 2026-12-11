/** Saved games, on this device only (like lib/progress). Toggled from a game's page. */
import { useCallback, useSyncExternalStore } from 'react';

export const BOOKMARKS_KEY = 'ta.bookmarks.v1';

function load(): readonly string[] {
  try {
    const v = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

let cache: readonly string[] | null = null;
const listeners = new Set<() => void>();
const snapshot = () => (cache ??= load());

export function toggleBookmark(list: readonly string[], id: string): readonly string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
}

export function useBookmarks() {
  const list = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    snapshot,
    snapshot,
  );
  const toggle = useCallback((id: string) => {
    cache = toggleBookmark(snapshot(), id);
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(cache));
    } catch {
      // Private mode: kept for this visit.
    }
    listeners.forEach((l) => {
      l();
    });
  }, []);
  return { list, toggle };
}

/** Tests only. */
export function resetBookmarksCache(): void {
  cache = null;
}
