/** Research Lab progress on this device: which breakdowns were read and which checks were solved. */
import { useCallback, useSyncExternalStore } from 'react';

export interface ResearchState {
  /** paper id -> indices of checks answered right. */
  readonly solved: Readonly<Record<string, readonly number[]>>;
}

export const RESEARCH_KEY = 'ta.research.v1';
export const EMPTY_RESEARCH: ResearchState = { solved: {} };

function load(): ResearchState {
  try {
    const raw = localStorage.getItem(RESEARCH_KEY);
    if (!raw) return EMPTY_RESEARCH;
    const v = JSON.parse(raw) as Partial<ResearchState> | null;
    return v && typeof v === 'object' && v.solved ? { solved: v.solved } : EMPTY_RESEARCH;
  } catch {
    return EMPTY_RESEARCH;
  }
}

let cache: ResearchState | null = null;
const listeners = new Set<() => void>();
const snapshot = () => (cache ??= load());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function markSolved(s: ResearchState, id: string, check: number): ResearchState {
  const prev = s.solved[id] ?? [];
  if (prev.includes(check)) return s;
  return { solved: { ...s.solved, [id]: [...prev, check].sort() } };
}

export function useResearch() {
  const research = useSyncExternalStore(subscribe, snapshot, snapshot);
  const solve = useCallback((id: string, check: number) => {
    const next = markSolved(snapshot(), id, check);
    if (next === snapshot()) return;
    cache = next;
    try {
      localStorage.setItem(RESEARCH_KEY, JSON.stringify(next));
    } catch {
      // Private mode: keep it for this visit.
    }
    listeners.forEach((l) => {
      l();
    });
  }, []);
  return { research, solve };
}

/** Tests only. */
export function resetResearchCache(): void {
  cache = null;
}
