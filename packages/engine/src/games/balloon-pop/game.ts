/** Balloon Pop (GDD 06): pump or bank, scored by regret against the optimal policy. */
import { z } from 'zod';

import {
  engineError,
  ms,
  type GameDefinition,
  type GameEvent,
  type ServerMs,
  type Step,
} from '../../types';
import { LEVELS, benchmark, regret, type BalloonLevel } from './model';

export const BALLOON_ENGINE_VERSION = '0.1.0';

export const balloonConfigSchema = z
  .object({
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    balloons: z.number().int().min(1).max(50),
    /** Points per pump r. */
    pointsPerPump: z.number().int().positive(),
    /** Idle this long → auto-bank, logged as a bank decision (GDD 06 §6). */
    idleMs: z.number().int().positive(),
  })
  .strict();
export type BalloonConfig = z.infer<typeof balloonConfigSchema>;

export function defaultBalloonConfig(level: BalloonLevel): BalloonConfig {
  return { level, balloons: 20, pointsPerPump: 10, idleMs: 30_000 };
}

export const balloonActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('pump'), j: z.number().int().nonnegative() }).strict(),
  z.object({ type: z.literal('bank'), j: z.number().int().nonnegative() }).strict(),
]);
export type BalloonAction = z.infer<typeof balloonActionSchema>;

export interface BalloonRecord {
  readonly j: number;
  readonly outcome: 'banked' | 'popped';
  /** Pumps survived when the balloon ended. */
  readonly n: number;
  readonly points: number;
  readonly popPoint: number;
  readonly auto: boolean;
}

export interface BalloonState {
  readonly j: number;
  readonly n: number;
  /** Hidden pop points, one per balloon. Never in the view for unfinished balloons. */
  readonly popPoints: readonly number[];
  readonly lastActionAt: ServerMs;
  readonly banked: number;
  readonly regretSum: number;
  readonly decisions: number;
  readonly records: readonly BalloonRecord[];
  readonly done: boolean;
}

function finish(
  cfg: BalloonConfig,
  s: BalloonState,
  outcome: 'banked' | 'popped',
  auto: boolean,
  at: ServerMs,
  events: GameEvent[],
): BalloonState {
  const points = outcome === 'banked' ? s.n * cfg.pointsPerPump : 0;
  const record: BalloonRecord = {
    j: s.j,
    outcome,
    n: s.n,
    points,
    popPoint: s.popPoints[s.j] ?? 0,
    auto,
  };
  events.push({ type: outcome, j: s.j, points } as GameEvent);
  const done = s.j + 1 >= cfg.balloons;
  if (done) events.push({ type: 'round_complete' });
  return {
    ...s,
    j: done ? s.j : s.j + 1,
    n: 0,
    banked: s.banked + points,
    records: [...s.records, record],
    done,
    lastActionAt: at,
  };
}

function bank(
  cfg: BalloonConfig,
  s: BalloonState,
  auto: boolean,
  at: ServerMs,
  events: GameEvent[],
): BalloonState {
  const charged = {
    ...s,
    regretSum: s.regretSum + regret(cfg.level, s.n, 'bank'),
    decisions: s.decisions + 1,
  };
  return finish(cfg, charged, 'banked', auto, at, events);
}

export interface BalloonView {
  readonly level: BalloonLevel;
  readonly levelName: string;
  readonly rule: string;
  readonly j: number;
  readonly balloons: number;
  readonly n: number;
  readonly nMax: number;
  readonly value: number;
  readonly banked: number;
  readonly done: boolean;
  readonly idleDeadline: ServerMs | null;
  /** Finished balloons (pop points revealed only for these). */
  readonly history: readonly BalloonRecord[];
}

export interface BalloonResult {
  readonly banked: number;
  /** 1 − Σ regret / Σ V*(0): estimates V^π / V* independent of luck (GDD 06 §5). */
  readonly skill: number;
  readonly regret: number;
  /** Expected points of the optimal policy over the session. */
  readonly benchmarkPoints: number;
  readonly optimalStop: number;
  readonly popped: number;
  /** Rating input S = clip(skill, 0, 1). */
  readonly s: number;
}

export const balloonPop: GameDefinition<
  BalloonConfig,
  BalloonState,
  BalloonAction,
  BalloonView,
  BalloonResult
> = {
  id: 'balloon_pop',
  engineVersion: BALLOON_ENGINE_VERSION,
  configSchema: balloonConfigSchema,
  actionSchema: balloonActionSchema,

  init(cfg, rng, startedAt) {
    const spec = LEVELS[cfg.level];
    const popPoints = Array.from({ length: cfg.balloons }, () => spec.drawPopPoint(rng));
    return {
      j: 0,
      n: 0,
      popPoints,
      lastActionAt: startedAt,
      banked: 0,
      regretSum: 0,
      decisions: 0,
      records: [],
      done: false,
    };
  },

  nextDeadline: (cfg, s) => (s.done ? null : ms(s.lastActionAt + cfg.idleMs)),

  onDeadline(cfg, s, at): Step<BalloonState> {
    const events: GameEvent[] = [];
    return { state: bank(cfg, s, true, at, events), events };
  },

  validate(cfg, s, a) {
    if (s.done) return engineError('E_PHASE', 'session is over');
    if (a.j !== s.j) return engineError('E_STALE', `current balloon is ${s.j}`);
    if (a.type === 'pump' && s.n >= LEVELS[cfg.level].nMax)
      return engineError('E_CAP', 'balloon is at the pump cap');
    return null;
  },

  apply(cfg, s, a, now): Step<BalloonState> {
    const events: GameEvent[] = [];
    if (a.type === 'bank') return { state: bank(cfg, s, false, now, events), events };
    const charged = {
      ...s,
      regretSum: s.regretSum + regret(cfg.level, s.n, 'pump'),
      decisions: s.decisions + 1,
      lastActionAt: now,
    };
    const n = s.n + 1;
    if (n === s.popPoints[s.j])
      return { state: finish(cfg, { ...charged, n: s.n }, 'popped', false, now, events), events };
    events.push({ type: 'pumped', n } as GameEvent);
    const next = { ...charged, n };
    // A balloon that reaches the cap is banked automatically (no decision, no regret).
    if (n >= LEVELS[cfg.level].nMax)
      return { state: finish(cfg, next, 'banked', true, now, events), events };
    return { state: next, events };
  },

  isTerminal: (s) => s.done,

  view(cfg, s) {
    const spec = LEVELS[cfg.level];
    return {
      level: cfg.level,
      levelName: spec.name,
      rule: spec.rule,
      j: s.j,
      balloons: cfg.balloons,
      n: s.n,
      nMax: spec.nMax,
      value: s.n * cfg.pointsPerPump,
      banked: s.banked,
      done: s.done,
      idleDeadline: s.done ? null : ms(s.lastActionAt + cfg.idleMs),
      history: s.records,
    };
  },

  score(cfg, s) {
    const b = benchmark(cfg.level);
    const v0 = (b.value[0] ?? 0) * cfg.balloons;
    const skill = v0 > 0 ? 1 - s.regretSum / v0 : 0;
    return {
      banked: s.banked,
      skill,
      regret: s.regretSum * cfg.pointsPerPump,
      benchmarkPoints: v0 * cfg.pointsPerPump,
      optimalStop: b.optimalStop,
      popped: s.records.filter((r) => r.outcome === 'popped').length,
      s: Math.min(1, Math.max(0, skill)),
    };
  },
};
