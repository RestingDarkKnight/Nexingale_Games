/**
 * The referee: the server side of Balloon Risk (BALLOON_DESIGN_DECISIONS D10).
 *
 * - Seeds come from the server's CSPRNG (or, for the daily challenge, an HMAC of a server secret),
 *   never from the client. The client gets H(seed) at create and the seed only after scoring.
 * - Configs are built from a preset; the client cannot choose counts, distributions or rewards.
 * - Actions are ordered by seq; a retried seq with the same payload returns the stored response.
 * - Completion replays the whole session from (config, seed, log), scores it, and writes rewards
 *   exactly once per session.
 * Transport-agnostic: server.ts wraps it in Fastify.
 */
import { createHmac, randomBytes, randomUUID } from 'node:crypto';

import {
  advance,
  balloon,
  hashValue,
  ms,
  replay,
  sessionHash,
  sha256Hex,
  startSession,
  submitAction,
  type EngineError,
  type GameEvent,
} from '@trading-arena/engine';
import { z } from 'zod';

import {
  emptyProgress,
  type BoardRow,
  type PlayerProgress,
  type Store,
  type StoredSession,
} from './store';

const def = balloon.balloonPop;

export const MAX_OPEN_SESSIONS = 3;
export const ABANDON_AFTER_MS = 30 * 60_000;
const IST_OFFSET_MS = 330 * 60_000;

export const createRequestSchema = z
  .object({
    preset: z.unknown().optional(),
    daily: z.enum(['basic', 'trader']).optional(),
  })
  .strict()
  .refine((r) => (r.preset === undefined) !== (r.daily === undefined), {
    error: 'send either a preset or daily',
  });

export const actionRequestSchema = z
  .object({
    seq: z.number().int().positive(),
    action: z.unknown(),
  })
  .strict();

/** The daily challenge settings (D9): fixed, shared seed per mode per IST day. */
export const DAILY_PRESETS = {
  basic: { mode: 'basic', difficulty: 'normal', balloons: 10, timer: 'relaxed' },
  trader: { mode: 'trader', penalty: 'off', timer: 'practice', coach: false },
} as const;

export class RefereeError extends Error {
  constructor(
    readonly code: string,
    message: string,
    /** Events that happened anyway (deadlines fired before the rejected action). */
    readonly events: readonly GameEvent[] = [],
    /** Current view, so the client can resynchronise. */
    readonly view?: unknown,
  ) {
    super(message);
  }
}

export interface RefereeOptions {
  readonly store: Store;
  readonly now?: () => number;
  /** 32 random bytes as hex. Injected only by tests that spy on it. */
  readonly randomSeed?: () => string;
  /** Server secret for daily seeds (env DAILY_SECRET in production). */
  readonly dailySecret: string;
}

export function istDay(t: number): string {
  return new Date(t + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Monday (IST) of the week containing t, as YYYY-MM-DD. */
export function istWeek(t: number): string {
  const d = new Date(t + IST_OFFSET_MS);
  const dow = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(0, 10);
}

function dayStreak(days: readonly string[], today: string): number {
  const set = new Set(days);
  const d = new Date(`${today}T00:00:00Z`);
  let n = 0;
  while (set.has(d.toISOString().slice(0, 10))) {
    n++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return n;
}

export class Referee {
  readonly #store: Store;
  readonly #now: () => number;
  readonly #randomSeed: () => string;
  readonly #dailySecret: string;
  readonly #locks = new Map<string, Promise<unknown>>();

  constructor(opts: RefereeOptions) {
    this.#store = opts.store;
    this.#now = opts.now ?? Date.now;
    this.#randomSeed = opts.randomSeed ?? (() => randomBytes(32).toString('hex'));
    this.#dailySecret = opts.dailySecret;
  }

  /** Serialises work per session so concurrent requests cannot double-apply or double-award. */
  async #locked<T>(id: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.#locks.get(id) ?? Promise.resolve();
    const next = prev.then(fn, fn);
    this.#locks.set(
      id,
      next.catch(() => undefined),
    );
    return next;
  }

  dailySeed(mode: 'basic' | 'trader', day: string): string {
    return createHmac('sha256', this.#dailySecret)
      .update(`balloon_pop|${mode}|${day}`)
      .digest('hex');
  }

  async create(playerId: string, body: unknown) {
    const req = createRequestSchema.safeParse(body);
    if (!req.success)
      throw new RefereeError('E_SCHEMA', req.error.issues[0]?.message ?? 'bad request');
    const now = this.#now();
    const open = await this.#store.openSessions(playerId);
    const stillOpen = [];
    for (const s of open) if (!(await this.#expireIfAbandoned(s, now))) stillOpen.push(s);
    if (stillOpen.length >= MAX_OPEN_SESSIONS)
      throw new RefereeError('E_LIMIT', `at most ${MAX_OPEN_SESSIONS} open sessions`);

    let config: balloon.BalloonConfig;
    let seed: string;
    let daily: string | null = null;
    if (req.data.daily) {
      const day = istDay(now);
      if (!(await this.#store.claimDaily(playerId, `${req.data.daily}|${day}`)))
        throw new RefereeError('E_LIMIT', 'one daily challenge attempt per day');
      config = balloon.presetConfig(DAILY_PRESETS[req.data.daily]);
      seed = this.dailySeed(req.data.daily, day);
      daily = `${req.data.daily}|${day}`;
    } else {
      const parsed = balloon.presetSchema.safeParse(req.data.preset);
      if (!parsed.success)
        throw new RefereeError('E_SCHEMA', parsed.error.issues[0]?.message ?? 'invalid preset');
      config = balloon.presetConfig(parsed.data);
      seed = this.#randomSeed();
    }
    const session = startSession(def, config, seed, ms(now));
    const stored: StoredSession = {
      id: randomUUID(),
      playerId,
      config,
      seed,
      seedHash: sha256Hex(seed),
      startedAt: now,
      daily,
      status: 'ACTIVE',
      session,
      lastActivityAt: now,
      responses: new Map(),
    };
    await this.#store.putSession(stored);
    return {
      sessionId: stored.id,
      seedHash: stored.seedHash,
      config,
      daily,
      status: session.status,
      view: def.view(config, session.state),
      serverTime: now,
    };
  }

  async #owned(playerId: string, id: string): Promise<StoredSession> {
    const s = await this.#store.getSession(id);
    if (!s || s.playerId !== playerId) throw new RefereeError('E_SESSION', 'no such session');
    return s;
  }

  /** Untimed sessions idle for 30 min are abandoned: no score, no rewards. */
  async #expireIfAbandoned(s: StoredSession, now: number): Promise<boolean> {
    if (s.status !== 'ACTIVE') return false;
    const caught = advance(def, s.config, s.seed, s.session, ms(now)).session;
    if (caught !== s.session) {
      s.session = caught;
      if (caught.status === 'COMPLETED') s.status = 'COMPLETED';
      await this.#store.putSession(s);
      return false;
    }
    if (
      def.nextDeadline(s.config, s.session.state) === null &&
      now - s.lastActivityAt > ABANDON_AFTER_MS
    ) {
      s.status = 'ABANDONED';
      await this.#store.putSession(s);
      return true;
    }
    return false;
  }

  async get(playerId: string, id: string) {
    return this.#locked(id, async () => {
      const s = await this.#owned(playerId, id);
      const now = this.#now();
      await this.#expireIfAbandoned(s, now);
      return {
        sessionId: s.id,
        status: s.status,
        view: def.view(s.config, s.session.state),
        lastSeq: s.session.lastSeq,
        serverTime: now,
      };
    });
  }

  async act(playerId: string, id: string, body: unknown) {
    const req = actionRequestSchema.safeParse(body);
    if (!req.success)
      throw new RefereeError('E_SCHEMA', req.error.issues[0]?.message ?? 'bad request');
    return this.#locked(id, async () => {
      const s = await this.#owned(playerId, id);
      const payloadHash = hashValue(req.data.action);
      if (req.data.seq <= s.session.lastSeq) {
        const prev = s.responses.get(req.data.seq);
        if (prev && prev.payloadHash === payloadHash) return prev.response;
        throw new RefereeError('E_SEQ', `seq ${req.data.seq} was already used`);
      }
      const now = this.#now();
      if (await this.#expireIfAbandoned(s, now))
        throw new RefereeError('E_STATE', 'session was abandoned');
      if (s.status !== 'ACTIVE') {
        throw new RefereeError('E_STATE', 'session is not active');
      }
      const out = submitAction(def, s.config, s.seed, s.session, req.data, ms(now));
      s.session = out.session;
      if (out.session.status === 'COMPLETED') s.status = 'COMPLETED';
      const events = publicEvents(out.events);
      if (!out.ok) {
        await this.#store.putSession(s);
        throw new RefereeError(
          out.error.code,
          out.error.message,
          events,
          def.view(s.config, s.session.state),
        );
      }
      s.lastActivityAt = now;
      const response = {
        ok: true as const,
        status: s.status,
        seq: req.data.seq,
        view: def.view(s.config, s.session.state),
        events,
        serverTime: now,
      };
      s.responses.set(req.data.seq, { payloadHash, response });
      await this.#store.putSession(s);
      return response;
    });
  }

  async complete(playerId: string, id: string) {
    return this.#locked(id, async () => {
      const s = await this.#owned(playerId, id);
      if (s.completion) return s.completion;
      const now = this.#now();
      await this.#expireIfAbandoned(s, now);
      if (s.status !== 'COMPLETED')
        throw new RefereeError('E_STATE', `session is ${s.status.toLowerCase()}, not completed`);

      // 1. Replay from the seed and the log alone; it must reproduce the live session exactly.
      let replayed;
      try {
        replayed = replay(def, s.config, s.seed, ms(s.startedAt), s.session.log);
      } catch (e) {
        s.status = 'REJECTED';
        s.flagged = `replay_error: ${(e as Error).message}`;
        await this.#store.putSession(s);
        throw new RefereeError('E_STATE', 'session failed verification');
      }
      if (sessionHash(replayed) !== sessionHash(s.session) || replayed.status !== 'COMPLETED') {
        s.status = 'REJECTED';
        s.flagged = 'replay_mismatch';
        await this.#store.putSession(s);
        throw new RefereeError('E_STATE', 'session failed verification');
      }

      // 2. Score from the replayed state, never from anything the client sent.
      const result = def.score(s.config, replayed.state, replayed.log);
      const report = result.report;
      const flag = likelihoodFlag(replayed.state);
      if (flag) s.flagged = flag;

      // 3. Rewards, written once (idempotency key = session id).
      const progress = await this.#store.getProgress(playerId);
      const rewards = await this.#award(s, progress, report, now);

      s.status = 'SCORED';
      s.completion = {
        sessionId: s.id,
        status: s.status,
        result: { ...result, report },
        rewards,
        seed: s.daily ? null : s.seed, // daily seeds are revealed after the window closes
        seedHash: s.seedHash,
        flagged: s.flagged ?? null,
      };
      await this.#store.putSession(s);
      return s.completion;
    });
  }

  async #award(s: StoredSession, p: PlayerProgress, report: balloon.BalloonReport, now: number) {
    const key = `${s.id}|session`;
    if (p.awarded.includes(key)) throw new RefereeError('E_STATE', 'already awarded');
    const cfg = s.config;
    const mode = 'mode' in cfg ? cfg.mode : 'basic';
    const day = istDay(now);
    const days = p.days.includes(day) ? p.days : [...p.days, day].sort();
    const ctx: balloon.RewardContext = {
      sessionsToday: p.sessionsByDay[day] ?? 0,
      recentDqs: p.recentDqs[mode],
      rollingBestDqs: p.rollingBest[mode],
      unlocked: p.unlocked,
      basicStars: p.basicStars,
      dayStreak: dayStreak(days, day),
      daily: s.daily !== null,
    };
    const rewards = balloon.rewardsFor(cfg, report, ctx);
    const next: PlayerProgress = {
      ...emptyProgress(),
      ...p,
      xp: p.xp + rewards.xp,
      coins: p.coins + rewards.coins,
      unlocked: [...p.unlocked, ...rewards.achievements],
      days,
      sessionsByDay: { ...p.sessionsByDay, [day]: (p.sessionsByDay[day] ?? 0) + 1 },
      awarded: [...p.awarded, key],
    };
    const personalBests: string[] = [];
    if (report.rated) {
      next.recentDqs = { ...p.recentDqs, [mode]: [...p.recentDqs[mode], report.dqs].slice(-50) };
      if (rewards.newRollingBest)
        next.rollingBest = { ...p.rollingBest, [mode]: rewards.rollingDqs };
      const bestKeys: [string, number][] =
        'mode' in cfg && cfg.mode === 'basic'
          ? [[`basic:${cfg.difficulty}:${cfg.balloons}`, report.realised]]
          : [['trader:dqs', report.dqs]];
      for (const [k, v] of bestKeys) {
        if (next.bests[k] === undefined || v > (next.bests[k] ?? -Infinity)) {
          next.bests = { ...next.bests, [k]: v };
          personalBests.push(k);
        }
      }
      if ('mode' in cfg && cfg.mode === 'basic')
        next.basicStars = {
          ...p.basicStars,
          [cfg.difficulty]: Math.max(p.basicStars[cfg.difficulty] ?? 0, report.summary.stars),
        };
    }
    await this.#store.putProgress(s.playerId, next);
    if (!s.flagged) {
      for (const e of balloon.boardEntries(cfg, report, s.daily !== null)) {
        const row: BoardRow = {
          board: e.board,
          playerId: s.playerId,
          sessionId: s.id,
          value: e.value,
          tiebreak: e.tiebreak,
          day: istDay(now),
          week: istWeek(now),
        };
        await this.#store.addBoardRow(row);
      }
    }
    return { ...rewards, personalBests, totals: { xp: next.xp, coins: next.coins } };
  }

  async progress(playerId: string) {
    return this.#store.getProgress(playerId);
  }

  /** Top entries. Daily boards: today's rows. Weekly boards: mean of a player's last 5 this week. */
  async leaderboard(board: string, limit = 20) {
    const now = this.#now();
    const rows = await this.#store.boardRows(board);
    const sorter = (
      a: { value: number; tiebreak: number },
      b: { value: number; tiebreak: number },
    ) => b.value - a.value || b.tiebreak - a.tiebreak;
    if (board.endsWith('_daily')) {
      const today = istDay(now);
      return rows
        .filter((r) => r.day === today)
        .sort(sorter)
        .slice(0, limit)
        .map((r) => ({ playerId: r.playerId, value: r.value, tiebreak: r.tiebreak }));
    }
    const week = istWeek(now);
    const byPlayer = new Map<string, BoardRow[]>();
    for (const r of rows.filter((x) => x.week === week))
      byPlayer.set(r.playerId, [...(byPlayer.get(r.playerId) ?? []), r]);
    const out: { playerId: string; value: number; tiebreak: number }[] = [];
    for (const [playerId, rs] of byPlayer) {
      if (rs.length < balloon.ROLLING_WINDOW) continue;
      const last = rs.slice(-balloon.ROLLING_WINDOW);
      out.push({
        playerId,
        value: last.reduce((a, r) => a + r.value, 0) / last.length,
        tiebreak: last.reduce((a, r) => a + r.tiebreak, 0) / last.length,
      });
    }
    return out.sort(sorter).slice(0, limit);
  }
}

/** Events may name the burst point of the balloon that just ended (revealed), nothing more. */
function publicEvents(events: readonly GameEvent[]): GameEvent[] {
  return events.map((e) => ({ ...e }));
}

/**
 * Likelihood-ratio flag (GDD 00 §6, GDD 06 §8): banking exactly one pump before the burst point,
 * past the optimal stop, on many balloons is what a client that can see thresholds would do.
 */
export function likelihoodFlag(s: balloon.BalloonState): string | undefined {
  const hits = s.records.filter(
    (r) =>
      r.outcome === 'banked' &&
      !r.auto &&
      r.n === r.popPoint - 1 &&
      r.n > (s.optimalStops[r.j] ?? 0),
  ).length;
  return hits >= 4 ? `likelihood_ratio: ${hits} banks one pump before the burst point` : undefined;
}

export type { EngineError };
