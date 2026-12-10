/**
 * What this device has already seen: each game's guide (by version) and each stop of the platform
 * tour (by id). New games, new screens or a bumped guide version show up as unseen again, so the
 * tour and tutorials follow the platform as it changes.
 */
import { useCallback, useSyncExternalStore } from 'react';

export const ONBOARDING_KEY = 'ta.onboarding.v1';

interface Seen {
  /** gameId → guide version seen. */
  readonly guides: Readonly<Record<string, number>>;
  /** Tour stop ids seen. */
  readonly tour: readonly string[];
}

const EMPTY: Seen = { guides: {}, tour: [] };
let cache: Seen | null = null;
const listeners = new Set<() => void>();

function read(): Seen {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(ONBOARDING_KEY);
    const p = raw ? (JSON.parse(raw) as Partial<Seen>) : {};
    cache = {
      guides: p.guides && typeof p.guides === 'object' ? p.guides : {},
      tour: Array.isArray(p.tour) ? p.tour.filter((x) => typeof x === 'string') : [],
    };
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: Seen) {
  cache = next;
  try {
    localStorage.setItem(ONBOARDING_KEY, JSON.stringify(next));
  } catch {
    // Private mode: remembered for this visit only.
  }
  for (const l of listeners) l();
}

export function resetOnboardingCache() {
  cache = null;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function guideSeen(gameId: string): number {
  return read().guides[gameId] ?? 0;
}

export function markGuideSeen(gameId: string, version: number) {
  const s = read();
  if ((s.guides[gameId] ?? 0) >= version) return;
  write({ ...s, guides: { ...s.guides, [gameId]: version } });
}

export function markTourSeen(ids: readonly string[]) {
  const s = read();
  const all = new Set([...s.tour, ...ids]);
  if (all.size === s.tour.length) return;
  write({ ...s, tour: [...all] });
}

export function resetTour() {
  write({ ...read(), tour: [] });
}

/** Marks everything as seen (tests, and "skip all"). */
export function markAllSeen(guides: Readonly<Record<string, number>>, tour: readonly string[]) {
  write({ guides: { ...read().guides, ...guides }, tour: [...new Set([...read().tour, ...tour])] });
}

export function useOnboarding() {
  const seen = useSyncExternalStore(subscribe, read, read);
  const unseenTour = useCallback(
    (ids: readonly string[]) => ids.filter((id) => !seen.tour.includes(id)),
    [seen],
  );
  return { seen, unseenTour };
}
