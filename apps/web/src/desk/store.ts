/** What the player has done on the Desk, saved on this device (like lib/progress). */
import { useCallback, useSyncExternalStore } from 'react';

export type Mark = 'solved' | 'hinted' | 'revealed';

export interface DeskState {
  readonly puzzles: Readonly<Record<string, Mark>>;
  readonly lessons: Readonly<Record<string, true>>;
  readonly code: Readonly<Record<string, true>>;
  /** Unsaved code per problem, so a reload keeps the player's work. */
  readonly drafts: Readonly<Record<string, string>>;
}

export const DESK_KEY = 'ta.desk.v1';
export const EMPTY_DESK: DeskState = { puzzles: {}, lessons: {}, code: {}, drafts: {} };

function load(): DeskState {
  try {
    const raw = localStorage.getItem(DESK_KEY);
    if (!raw) return EMPTY_DESK;
    const v = JSON.parse(raw) as Partial<DeskState> | null;
    if (!v || typeof v !== 'object') return EMPTY_DESK;
    return {
      puzzles: v.puzzles ?? {},
      lessons: v.lessons ?? {},
      code: v.code ?? {},
      drafts: v.drafts ?? {},
    };
  } catch {
    return EMPTY_DESK;
  }
}

let cache: DeskState | null = null;
const listeners = new Set<() => void>();
const snapshot = () => (cache ??= load());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

function save(next: DeskState) {
  cache = next;
  try {
    localStorage.setItem(DESK_KEY, JSON.stringify(next));
  } catch {
    // Private mode: keep it for this visit.
  }
  listeners.forEach((l) => {
    l();
  });
}

/** A solved mark is never downgraded; "hinted" beats "revealed". */
export function markPuzzle(s: DeskState, id: string, mark: Mark): DeskState {
  const rank = { revealed: 0, hinted: 1, solved: 2 } as const;
  const prev = s.puzzles[id];
  if (prev && rank[prev] >= rank[mark]) return s;
  return { ...s, puzzles: { ...s.puzzles, [id]: mark } };
}

export function useDesk() {
  const desk = useSyncExternalStore(subscribe, snapshot, snapshot);
  const update = useCallback((f: (s: DeskState) => DeskState) => {
    save(f(snapshot()));
  }, []);
  return { desk, update };
}

/** Tests only. */
export function resetDeskCache(): void {
  cache = null;
}
