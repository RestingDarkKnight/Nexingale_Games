/**
 * Balloon Pop / Balloon Risk (GDD 06; docs/game-design/BALLOON_*.md): pump or bank, scored by
 * regret against the optimal policy.
 *
 * One game definition, three config shapes:
 *   - classic (no `mode`): the original GDD 06 levels, unchanged rules, used by the /classic build;
 *   - basic:   Balloon Pop (5/10/15/20 balloons, Easy/Normal/Risky, optional decision timer);
 *   - trader:  Trader's Balloon (exactly 18 balloons in three acts, optional penalty and timer).
 *
 * Burst points are drawn at init from the server's seed and are never in the view for an
 * unfinished balloon; the Act III capacity is only in the view once the session is over.
 */
import { z } from 'zod';

import {
  engineError,
  ms,
  type GameDefinition,
  type GameEvent,
  type ServerMs,
  type Step,
} from '../../types';
import { regretOf, qValue, type Policy } from './dist';
import { LEVELS, benchmark, levelPolicy, type BalloonLevel } from './model';
import {
  ACT_INTRO_MS,
  BALLOON_INTRO_MS,
  DEADLINE_GRACE_MS,
  DIFFICULTIES,
  actOf,
  basicConfigSchema,
  capFor,
  drawSession,
  penaltyOf,
  policyFor,
  traderConfigSchema,
  type RiskConfig,
} from './modes';
import { buildReport, type BalloonReport } from './report';

export const BALLOON_ENGINE_VERSION = '1.0.0';

/** Max client actions per second (GDD 06 §7). */
export const MAX_ACTIONS_PER_SECOND = 8;

export const classicConfigSchema = z
  .object({
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    balloons: z.number().int().min(1).max(50),
    /** Points per pump r. */
    pointsPerPump: z.number().int().positive(),
    /** Idle this long → auto-bank, logged as a bank decision (GDD 06 §6). */
    idleMs: z.number().int().positive(),
  })
  .strict();
export type ClassicConfig = z.infer<typeof classicConfigSchema>;

export const balloonConfigSchema = z.union([
  classicConfigSchema,
  basicConfigSchema,
  traderConfigSchema,
]);
export type BalloonConfig = ClassicConfig | RiskConfig;

export function isClassic(cfg: BalloonConfig): cfg is ClassicConfig {
  return !('mode' in cfg);
}

export function defaultBalloonConfig(level: BalloonLevel): ClassicConfig {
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
  /** Points this balloon added to the bank (negative for a penalised burst). */
  readonly points: number;
  /** Revealed burst point (cap + 1 if it could not burst before the cap). */
  readonly popPoint: number;
  /** Banked by the timer or the cap, not by the player. */
  readonly auto: boolean;
  /** Banked because the decision timer expired. */
  readonly timeout: boolean;
}

export interface BalloonState {
  readonly j: number;
  readonly n: number;
  /** Hidden burst points, one per balloon. Never in the view for unfinished balloons. */
  readonly popPoints: readonly number[];
  /** Trader Act III capacity (hidden until the session ends); null otherwise. */
  readonly capacity: number | null;
  readonly lastActionAt: ServerMs;
  readonly banked: number;
  /** Σ regret over all decisions, units of r. */
  readonly regretSum: number;
  readonly pumpRegret: number;
  readonly bankRegret: number;
  readonly decisions: number;
  /** Regret per balloon (units of r), index j. */
  readonly balloonRegret: readonly number[];
  /** V_j(0) of each balloon started so far, under the information the player had (units of r). */
  readonly v0: readonly number[];
  /** Optimal stop of each balloon started so far. */
  readonly optimalStops: readonly number[];
  /** Server ms between the previous accepted event and each client action. */
  readonly latencies: readonly number[];
  /** Server times of the last few client actions (rate limit). */
  readonly recent: readonly number[];
  readonly records: readonly BalloonRecord[];
  readonly done: boolean;
}

function policyAt(cfg: BalloonConfig, s: Pick<BalloonState, 'popPoints'>, j: number): Policy {
  return isClassic(cfg) ? levelPolicy(cfg.level) : policyFor(cfg, j, s.popPoints);
}

function capAt(cfg: BalloonConfig, j: number): number {
  return isClassic(cfg) ? LEVELS[cfg.level].nMax : capFor(cfg, j);
}

/** Starts balloon j: records its benchmark value V_j(0) and optimal stop. */
function startBalloon(cfg: BalloonConfig, s: BalloonState): BalloonState {
  const p = policyAt(cfg, s, s.j);
  return {
    ...s,
    v0: [...s.v0, p.value[0] ?? 0],
    optimalStops: [...s.optimalStops, p.stop],
    balloonRegret: [...s.balloonRegret, 0],
  };
}

function charge(s: BalloonState, rho: number, action: 'pump' | 'bank'): BalloonState {
  const balloonRegret = s.balloonRegret.slice();
  balloonRegret[s.j] = (balloonRegret[s.j] ?? 0) + rho;
  return {
    ...s,
    regretSum: s.regretSum + rho,
    pumpRegret: s.pumpRegret + (action === 'pump' ? rho : 0),
    bankRegret: s.bankRegret + (action === 'bank' ? rho : 0),
    decisions: s.decisions + 1,
    balloonRegret,
  };
}

function burstPoints(cfg: BalloonConfig, n: number): number {
  if (isClassic(cfg)) return 0;
  const p = penaltyOf(cfg);
  return 0 - Math.round((p.alpha * n + p.flat) * cfg.pointsPerPump); // never -0
}

function finish(
  cfg: BalloonConfig,
  s: BalloonState,
  outcome: 'banked' | 'popped',
  flags: { auto: boolean; timeout: boolean },
  at: ServerMs,
  events: GameEvent[],
): BalloonState {
  const points = outcome === 'banked' ? s.n * cfg.pointsPerPump : burstPoints(cfg, s.n);
  const popPoint = s.popPoints[s.j] ?? 0;
  const record: BalloonRecord = { j: s.j, outcome, n: s.n, points, popPoint, ...flags };
  events.push({ type: outcome, j: s.j, points, popPoint, auto: flags.auto } as GameEvent);
  const done = s.j + 1 >= cfg.balloons;
  const next: BalloonState = {
    ...s,
    j: done ? s.j : s.j + 1,
    n: 0,
    banked: s.banked + points,
    records: [...s.records, record],
    done,
    lastActionAt: at,
  };
  if (done) {
    events.push({ type: 'round_complete' });
    return next;
  }
  if (!isClassic(cfg) && cfg.mode === 'trader' && actOf(next.j).first === next.j)
    events.push({ type: 'act_start', act: actOf(next.j).act } as GameEvent);
  return startBalloon(cfg, next);
}

function bank(
  cfg: BalloonConfig,
  s: BalloonState,
  flags: { auto: boolean; timeout: boolean },
  at: ServerMs,
  events: GameEvent[],
): BalloonState {
  const charged = charge(s, regretOf(policyAt(cfg, s, s.j), s.n, 'bank'), 'bank');
  return finish(cfg, charged, 'banked', flags, at, events);
}

/** Server-side deadline of the current decision (includes the network grace), or null. */
function deadlineOf(cfg: BalloonConfig, s: BalloonState): ServerMs | null {
  if (s.done) return null;
  if (isClassic(cfg)) return ms(s.lastActionAt + cfg.idleMs);
  if (cfg.decisionMs === null) return null;
  let extra = DEADLINE_GRACE_MS;
  if (s.n === 0) {
    extra += BALLOON_INTRO_MS;
    const firstOfAct = cfg.mode === 'trader' ? actOf(s.j).first === s.j : s.j === 0;
    if (firstOfAct) extra += ACT_INTRO_MS;
  }
  return ms(s.lastActionAt + cfg.decisionMs + extra);
}

export interface CoachView {
  /** P(burst on the next pump | survived n), under the documented rules and revealed evidence. */
  readonly burstChance: number;
  /** Expected points of one more pump then optimal play, and of banking now. */
  readonly evPump: number;
  readonly evBank: number;
}

export interface BalloonView {
  readonly mode: 'classic' | 'basic' | 'trader';
  /** Classic level, or null. */
  readonly level: BalloonLevel | null;
  readonly levelName: string;
  readonly rule: string;
  readonly j: number;
  readonly balloons: number;
  readonly remaining: number;
  readonly n: number;
  /** Pump cap of the current balloon. */
  readonly nMax: number;
  /** Unbanked points on the current balloon (at risk). */
  readonly value: number;
  readonly banked: number;
  readonly pointsPerPump: number;
  readonly done: boolean;
  /** Server deadline of the current decision (includes grace), or null when untimed. */
  readonly idleDeadline: ServerMs | null;
  /** The countdown the player should see: deadline minus the network grace. */
  readonly decisionDeadline: ServerMs | null;
  readonly decisionMs: number | null;
  readonly act: { readonly act: 1 | 2 | 3; readonly name: string; readonly rule: string } | null;
  readonly penalty: 'off' | 'half' | null;
  /** Act III capacity, revealed only when the session is over. */
  readonly capacity: number | null;
  readonly coach: CoachView | null;
  /** Finished balloons (burst points revealed only for these). */
  readonly history: readonly BalloonRecord[];
}

export interface BalloonResult {
  readonly banked: number;
  /** 1 − Σ regret / Σ V_j(0): estimates V^π / V* independent of luck (the DQS). */
  readonly skill: number;
  readonly regret: number;
  /** Expected points of the optimal policy over the session. */
  readonly benchmarkPoints: number;
  readonly optimalStop: number;
  readonly popped: number;
  /** Rating input S = clip(skill, 0, 1). */
  readonly s: number;
  /** Full post-game report (all modes). */
  readonly report: BalloonReport;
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
    const drawn = isClassic(cfg)
      ? {
          capacity: null,
          pops: Array.from({ length: cfg.balloons }, () => LEVELS[cfg.level].drawPopPoint(rng)),
        }
      : drawSession(cfg, rng);
    const s: BalloonState = {
      j: 0,
      n: 0,
      popPoints: drawn.pops,
      capacity: drawn.capacity,
      lastActionAt: startedAt,
      banked: 0,
      regretSum: 0,
      pumpRegret: 0,
      bankRegret: 0,
      decisions: 0,
      balloonRegret: [],
      v0: [],
      optimalStops: [],
      latencies: [],
      recent: [],
      records: [],
      done: false,
    };
    return startBalloon(cfg, s);
  },

  nextDeadline: (cfg, s) => deadlineOf(cfg, s),

  onDeadline(cfg, s, at): Step<BalloonState> {
    const events: GameEvent[] = [];
    return {
      state: bank(cfg, s, { auto: true, timeout: !isClassic(cfg) }, at, events),
      events,
    };
  },

  validate(cfg, s, a, now) {
    if (s.done) return engineError('E_PHASE', 'session is over');
    if (a.j !== s.j) return engineError('E_STALE', `current balloon is ${s.j}`);
    if (a.type === 'pump' && s.n >= capAt(cfg, s.j))
      return engineError('E_CAP', 'balloon is at the pump cap');
    const oldest = s.recent.length >= MAX_ACTIONS_PER_SECOND ? s.recent[0] : undefined;
    if (!isClassic(cfg) && oldest !== undefined && now - oldest < 1000)
      return engineError('E_RATE', `at most ${MAX_ACTIONS_PER_SECOND} actions per second`);
    return null;
  },

  apply(cfg, s, a, now): Step<BalloonState> {
    const events: GameEvent[] = [];
    const tracked: BalloonState = {
      ...s,
      latencies: [...s.latencies, now - s.lastActionAt],
      recent: [...s.recent, now].slice(-MAX_ACTIONS_PER_SECOND),
    };
    if (a.type === 'bank')
      return { state: bank(cfg, tracked, { auto: false, timeout: false }, now, events), events };
    const charged = {
      ...charge(tracked, regretOf(policyAt(cfg, s, s.j), s.n, 'pump'), 'pump'),
      lastActionAt: now,
    };
    const n = s.n + 1;
    if (n === s.popPoints[s.j])
      return {
        state: finish(
          cfg,
          { ...charged, n: s.n },
          'popped',
          { auto: false, timeout: false },
          now,
          events,
        ),
        events,
      };
    events.push({ type: 'pumped', n } as GameEvent);
    const next = { ...charged, n };
    // A balloon that reaches the cap is banked automatically (no decision, no regret).
    if (n >= capAt(cfg, s.j))
      return {
        state: finish(cfg, next, 'banked', { auto: true, timeout: false }, now, events),
        events,
      };
    return { state: next, events };
  },

  isTerminal: (s) => s.done,

  view(cfg, s) {
    const deadline = deadlineOf(cfg, s);
    const common = {
      j: s.j,
      balloons: cfg.balloons,
      remaining: s.done ? 0 : cfg.balloons - s.j,
      n: s.n,
      nMax: capAt(cfg, s.j),
      value: s.n * cfg.pointsPerPump,
      banked: s.banked,
      pointsPerPump: cfg.pointsPerPump,
      done: s.done,
      idleDeadline: deadline,
      history: s.records,
    };
    if (isClassic(cfg)) {
      const spec = LEVELS[cfg.level];
      return {
        ...common,
        mode: 'classic',
        level: cfg.level,
        levelName: spec.name,
        rule: spec.rule,
        decisionDeadline: deadline,
        decisionMs: cfg.idleMs,
        act: null,
        penalty: null,
        capacity: null,
        coach: null,
      };
    }
    const decisionDeadline = deadline === null ? null : ms(deadline - DEADLINE_GRACE_MS);
    let coach: CoachView | null = null;
    if (cfg.mode === 'trader' && cfg.coach && !s.done) {
      const p = policyAt(cfg, s, s.j);
      coach = {
        burstChance: p.hazards[s.n] ?? 1,
        evPump: qValue(p, s.n, 'pump') * cfg.pointsPerPump,
        evBank: s.n * cfg.pointsPerPump,
      };
    }
    if (cfg.mode === 'basic') {
      const d = DIFFICULTIES[cfg.difficulty];
      return {
        ...common,
        mode: 'basic',
        level: null,
        levelName: d.name,
        rule: d.rule,
        decisionDeadline,
        decisionMs: cfg.decisionMs,
        act: null,
        penalty: null,
        capacity: null,
        coach: null,
      };
    }
    const act = actOf(s.j);
    return {
      ...common,
      mode: 'trader',
      level: null,
      levelName: `Act ${act.act === 1 ? 'I' : act.act === 2 ? 'II' : 'III'} · ${act.name}`,
      rule: act.rule,
      decisionDeadline,
      decisionMs: cfg.decisionMs,
      act: { act: act.act, name: act.name, rule: act.rule },
      penalty: cfg.penalty,
      capacity: s.done ? s.capacity : null,
      coach,
    };
  },

  score(cfg, s) {
    const report = buildReport(cfg, s);
    const optimalStop = isClassic(cfg)
      ? benchmark(cfg.level).optimalStop
      : (s.optimalStops[0] ?? 0);
    const v0sum = isClassic(cfg)
      ? (benchmark(cfg.level).value[0] ?? 0) * cfg.balloons
      : s.v0.reduce((a, b) => a + b, 0);
    const skill = v0sum > 0 ? 1 - s.regretSum / v0sum : 0;
    return {
      banked: s.banked,
      skill,
      regret: s.regretSum * cfg.pointsPerPump,
      benchmarkPoints: v0sum * cfg.pointsPerPump,
      optimalStop,
      popped: s.records.filter((r) => r.outcome === 'popped').length,
      s: Math.min(1, Math.max(0, skill)),
      report,
    };
  },
};
