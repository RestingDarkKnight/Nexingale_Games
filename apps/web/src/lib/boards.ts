/**
 * Leaderboards. Before the API is live (Pravir, 10 Dec 2026: "personal boards now"), boards rank
 * your own rounds on this device. The screen reads through BoardSource, so the server's global,
 * college and weekly boards can replace LocalBoards without changing the UI.
 */
import { dayKey, weekKey, type HistoryEntry, type Progress } from '@/lib/progress';

export type Period = 'today' | 'week' | 'all';

export interface BoardRow {
  readonly rank: number;
  readonly score: number;
  readonly quality: number;
  readonly at: string;
  readonly daily: boolean;
  /** Who: "You" locally; a display name from the server later. */
  readonly who: string;
}

export interface BoardSource {
  readonly label: string;
  top(gameId: string, period: Period, now: Date, limit?: number): readonly BoardRow[];
}

const inPeriod = (e: HistoryEntry, period: Period, now: Date) => {
  if (period === 'all') return true;
  const at = new Date(e.at);
  return period === 'today' ? dayKey(at) === dayKey(now) : weekKey(at) === weekKey(now);
};

export function localBoards(p: Progress): BoardSource {
  return {
    label: 'Your rounds on this device',
    top(gameId, period, now, limit = 10) {
      return (p.history ?? [])
        .filter((e) => e.gameId === gameId && inPeriod(e, period, now))
        .sort((a, b) => b.score - a.score || b.quality - a.quality || a.at.localeCompare(b.at))
        .slice(0, limit)
        .map((e, i) => ({
          rank: i + 1,
          score: e.score,
          quality: e.quality,
          at: e.at,
          daily: e.daily === true,
          who: 'You',
        }));
    },
  };
}
