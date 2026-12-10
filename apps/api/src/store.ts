/**
 * Persistence for the referee. The in-memory store backs tests and local runs; a Postgres store
 * written against docs/architecture/schema_sketch.sql (play.sessions, play.session_actions,
 * scoring.results, progression.*, leaderboards.*) replaces it when the API is deployed.
 */
import type { Session, balloon } from '@trading-arena/engine';

export type BalloonSession = Session<balloon.BalloonState, balloon.BalloonAction>;

export type RefereeStatus = 'ACTIVE' | 'COMPLETED' | 'SCORED' | 'ABANDONED' | 'REJECTED';

export interface StoredResponse {
  readonly payloadHash: string;
  readonly response: unknown;
}

export interface StoredSession {
  readonly id: string;
  readonly playerId: string;
  readonly config: balloon.BalloonConfig;
  /** Secret: never returned before the session is scored. */
  readonly seed: string;
  readonly seedHash: string;
  readonly startedAt: number;
  readonly daily: string | null;
  status: RefereeStatus;
  session: BalloonSession;
  lastActivityAt: number;
  readonly responses: Map<number, StoredResponse>;
  completion?: unknown;
  flagged?: string;
}

export interface PlayerProgress {
  xp: number;
  coins: number;
  unlocked: string[];
  recentDqs: { basic: number[]; trader: number[] };
  rollingBest: { basic: number | null; trader: number | null };
  basicStars: Partial<Record<'easy' | 'normal' | 'risky', number>>;
  /** IST days played, ascending. */
  days: string[];
  sessionsByDay: Record<string, number>;
  /** Personal bests, e.g. `basic:normal:10` → score, `trader:dqs` → DQS. */
  bests: Record<string, number>;
  /** Idempotency keys of awards already written (session id + reason). */
  awarded: string[];
}

export interface BoardRow {
  readonly board: string;
  readonly playerId: string;
  readonly sessionId: string;
  readonly value: number;
  readonly tiebreak: number;
  readonly day: string;
  readonly week: string;
}

export interface Store {
  getSession(id: string): Promise<StoredSession | undefined>;
  putSession(s: StoredSession): Promise<void>;
  openSessions(playerId: string): Promise<StoredSession[]>;
  getProgress(playerId: string): Promise<PlayerProgress>;
  putProgress(playerId: string, p: PlayerProgress): Promise<void>;
  addBoardRow(row: BoardRow): Promise<void>;
  boardRows(board: string): Promise<BoardRow[]>;
  /** Marks a daily attempt; returns false if this player already had one. */
  claimDaily(playerId: string, key: string): Promise<boolean>;
}

export function emptyProgress(): PlayerProgress {
  return {
    xp: 0,
    coins: 0,
    unlocked: [],
    recentDqs: { basic: [], trader: [] },
    rollingBest: { basic: null, trader: null },
    basicStars: {},
    days: [],
    sessionsByDay: {},
    bests: {},
    awarded: [],
  };
}

export class MemoryStore implements Store {
  readonly sessions = new Map<string, StoredSession>();
  readonly progress = new Map<string, PlayerProgress>();
  readonly rows: BoardRow[] = [];
  readonly daily = new Set<string>();

  getSession(id: string) {
    return Promise.resolve(this.sessions.get(id));
  }
  putSession(s: StoredSession) {
    this.sessions.set(s.id, s);
    return Promise.resolve();
  }
  openSessions(playerId: string) {
    return Promise.resolve(
      [...this.sessions.values()].filter((s) => s.playerId === playerId && s.status === 'ACTIVE'),
    );
  }
  getProgress(playerId: string) {
    return Promise.resolve(structuredClone(this.progress.get(playerId) ?? emptyProgress()));
  }
  putProgress(playerId: string, p: PlayerProgress) {
    this.progress.set(playerId, structuredClone(p));
    return Promise.resolve();
  }
  addBoardRow(row: BoardRow) {
    this.rows.push(row);
    return Promise.resolve();
  }
  boardRows(board: string) {
    return Promise.resolve(this.rows.filter((r) => r.board === board));
  }
  claimDaily(playerId: string, key: string) {
    const k = `${playerId}|${key}`;
    if (this.daily.has(k)) return Promise.resolve(false);
    this.daily.add(k);
    return Promise.resolve(true);
  }
}
