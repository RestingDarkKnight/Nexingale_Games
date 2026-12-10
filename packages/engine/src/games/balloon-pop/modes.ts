/**
 * Balloon Risk modes (docs/game-design/BALLOON_DESIGN_DECISIONS.md D3–D7).
 *
 * - basic  ("Balloon Pop"):      5/10/15/20 balloons, Easy/Normal/Risky, optional decision timer.
 * - trader ("Trader's Balloon"): exactly 18 balloons in three acts, optional penalty and timer.
 *
 * Configs are only ever built by `presetConfig` on the server; the schemas are strict so a client
 * cannot smuggle in another balloon count, distribution or reward.
 */
import { z } from 'zod';

import type { Rng } from '../../core/rng';
import {
  ACT3_CAPACITIES,
  NO_PENALTY,
  capacityPolicy,
  geometricProcess,
  solve,
  uniformProcess,
  type Penalty,
  type Policy,
} from './dist';

export const POINTS_PER_PUMP = 10;
/** Network grace added to every server-side decision deadline (D7). */
export const DEADLINE_GRACE_MS = 300;
/** Extra time on the first decision of each balloon (bank/burst animation). */
export const BALLOON_INTRO_MS = 1_000;
/** Extra time on the first decision of each act (reading the act card) in timed play. */
export const ACT_INTRO_MS = 6_000;
export const TRADER_BALLOONS = 18;
export const BASIC_BALLOON_COUNTS = [5, 10, 15, 20] as const;
export const BASIC_TIMER_MS = [3_000, 5_000, 8_000] as const;
export const PRESSURE_TIMER_MS = 4_000;

export type Difficulty = 'easy' | 'normal' | 'risky';

export const basicConfigSchema = z
  .object({
    mode: z.literal('basic'),
    difficulty: z.enum(['easy', 'normal', 'risky']),
    balloons: z.union([z.literal(5), z.literal(10), z.literal(15), z.literal(20)]),
    pointsPerPump: z.literal(POINTS_PER_PUMP),
    /** Per-decision countdown; null = Relaxed (no timer). */
    decisionMs: z.union([z.null(), z.literal(3_000), z.literal(5_000), z.literal(8_000)]),
  })
  .strict();
export type BasicConfig = z.infer<typeof basicConfigSchema>;

export const traderConfigSchema = z
  .object({
    mode: z.literal('trader'),
    balloons: z.literal(TRADER_BALLOONS),
    pointsPerPump: z.literal(POINTS_PER_PUMP),
    penalty: z.enum(['off', 'half']),
    /** null = Practice; 4 000 = Pressure. */
    decisionMs: z.union([z.null(), z.literal(PRESSURE_TIMER_MS)]),
    /** Practice-only hints (burst chance, EV of one more pump). Coach sessions are unrated. */
    coach: z.boolean(),
  })
  .strict()
  .refine((c) => !(c.coach && c.decisionMs !== null), {
    error: 'coach is only available in Practice',
  });
export type TraderConfig = z.infer<typeof traderConfigSchema>;

export type RiskConfig = BasicConfig | TraderConfig;

// ─── Presets: the only way a session config is made (D10) ─────────────────────────────────────

export const presetSchema = z.discriminatedUnion('mode', [
  z
    .object({
      mode: z.literal('basic'),
      difficulty: z.enum(['easy', 'normal', 'risky']),
      balloons: z.union([z.literal(5), z.literal(10), z.literal(15), z.literal(20)]),
      timer: z.union([z.literal('relaxed'), z.literal(3), z.literal(5), z.literal(8)]),
    })
    .strict(),
  z
    .object({
      mode: z.literal('trader'),
      penalty: z.enum(['off', 'half']),
      timer: z.enum(['practice', 'pressure']),
      coach: z.boolean().default(false),
    })
    .strict(),
]);
export type Preset = z.input<typeof presetSchema>;

export function presetConfig(input: unknown): RiskConfig {
  const p = presetSchema.parse(input);
  if (p.mode === 'basic') {
    return {
      mode: 'basic',
      difficulty: p.difficulty,
      balloons: p.balloons,
      pointsPerPump: POINTS_PER_PUMP,
      decisionMs: p.timer === 'relaxed' ? null : ((p.timer * 1000) as 3_000 | 5_000 | 8_000),
    };
  }
  const cfg: TraderConfig = {
    mode: 'trader',
    balloons: TRADER_BALLOONS,
    pointsPerPump: POINTS_PER_PUMP,
    penalty: p.penalty,
    decisionMs: p.timer === 'pressure' ? PRESSURE_TIMER_MS : null,
    coach: p.timer === 'practice' && p.coach,
  };
  return traderConfigSchema.parse(cfg);
}

// ─── Processes ────────────────────────────────────────────────────────────────────────────────

interface Drawable {
  readonly cap: number;
  hazard(k: number): number;
  draw(rng: Rng): number;
}

export interface DifficultySpec {
  readonly name: string;
  /** Plain-words rule for the setup screen (no probability jargon, D3). */
  readonly rule: string;
  readonly process: Drawable;
}

export const DIFFICULTIES: Record<Difficulty, DifficultySpec> = {
  easy: {
    name: 'Easy',
    rule: 'The first 3 pumps are always safe. After that, every pump is a little riskier than the last.',
    process: uniformProcess(4, 24),
  },
  normal: {
    name: 'Normal',
    rule: 'Any pump could pop it, and every pump is a little riskier than the last.',
    process: uniformProcess(1, 20),
  },
  risky: {
    name: 'Risky',
    rule: 'Every pump has the same 1-in-8 chance to pop it, no matter how big it is.',
    process: geometricProcess(125, 40),
  },
};

export type Act = 1 | 2 | 3;

export interface ActSpec {
  readonly act: Act;
  readonly name: string;
  readonly rule: string;
  /** First balloon index (0-based) of the act. */
  readonly first: number;
}

export const ACTS: readonly ActSpec[] = [
  {
    act: 1,
    name: 'Memoryless',
    rule: 'Every pump bursts the balloon with probability 10%, however many pumps it has survived.',
    first: 0,
  },
  {
    act: 2,
    name: 'Rising',
    rule: 'Each balloon bursts on a pump drawn uniformly from 1 to 32, so the risk of the next pump rises as you go.',
    first: 6,
  },
  {
    act: 3,
    name: 'Unknown batch',
    rule: 'This batch has a hidden capacity N of 12, 24 or 48 (equally likely). Each balloon bursts on a pump drawn uniformly from 1 to N. Every burst point you see is evidence.',
    first: 12,
  },
];

export const ACT1_PROCESS = geometricProcess(100, 60);
export const ACT2_PROCESS = uniformProcess(1, 32);

export function actOf(j: number): ActSpec {
  return j >= 12 ? (ACTS[2] as ActSpec) : j >= 6 ? (ACTS[1] as ActSpec) : (ACTS[0] as ActSpec);
}

export function penaltyOf(cfg: RiskConfig): Penalty {
  return cfg.mode === 'trader' && cfg.penalty === 'half' ? { alpha: 0.5, flat: 0 } : NO_PENALTY;
}

/** Hidden draws for a session: the Act III capacity (trader) and one burst point per balloon. */
export function drawSession(
  cfg: RiskConfig,
  rng: Rng,
): { capacity: number | null; pops: number[] } {
  if (cfg.mode === 'basic') {
    const proc = DIFFICULTIES[cfg.difficulty].process;
    return { capacity: null, pops: Array.from({ length: cfg.balloons }, () => proc.draw(rng)) };
  }
  const capacity = rng.pick('capacity', ACT3_CAPACITIES);
  const pops = Array.from({ length: TRADER_BALLOONS }, (_, j) => {
    const a = actOf(j).act;
    if (a === 1) return ACT1_PROCESS.draw(rng);
    if (a === 2) return ACT2_PROCESS.draw(rng);
    return rng.int('pop', 1, capacity);
  });
  return { capacity, pops };
}

const policyCache = new Map<string, Policy>();

function cached(key: string, make: () => Policy): Policy {
  let p = policyCache.get(key);
  if (!p) {
    p = make();
    policyCache.set(key, p);
  }
  return p;
}

/**
 * The optimal policy for balloon j given what the player has seen: for Act III this is the
 * single-balloon DP on the posterior predictive after the revealed burst points of earlier Act III
 * balloons (exactly Bayes-optimal because burst points are revealed whatever the player does).
 */
export function policyFor(cfg: RiskConfig, j: number, revealed: readonly number[]): Policy {
  const pen = penaltyOf(cfg);
  if (cfg.mode === 'basic') {
    const d = DIFFICULTIES[cfg.difficulty];
    return cached(`b|${cfg.difficulty}`, () => solve(d.process, pen));
  }
  const a = actOf(j).act;
  if (a === 1) return cached(`t1|${pen.alpha}`, () => solve(ACT1_PROCESS, pen));
  if (a === 2) return cached(`t2|${pen.alpha}`, () => solve(ACT2_PROCESS, pen));
  const act3 = revealed.slice(12, j);
  return capacityPolicy(act3.length, act3.length ? Math.max(...act3) : 0, pen);
}

/** Pump cap of balloon j (cap of its process; Act III is always 47). */
export function capFor(cfg: RiskConfig, j: number): number {
  if (cfg.mode === 'basic') return DIFFICULTIES[cfg.difficulty].process.cap;
  const a = actOf(j).act;
  return a === 1 ? ACT1_PROCESS.cap : a === 2 ? ACT2_PROCESS.cap : Math.max(...ACT3_CAPACITIES) - 1;
}
