/**
 * Balloon Risk rewards (BALLOON_DESIGN_DECISIONS D9). Pure: the server computes these from a
 * replayed, scored session and the player's stored progress; the local practice build uses the
 * same functions with local progress. Nothing here grows with pumps, balloon size or raw risk.
 */
import type { BalloonConfig } from './game';
import type { BalloonReport } from './report';

export const XP_BASE = 20;
export const XP_QUALITY = 30;
export const XP_LOW_QUALITY = 5;
export const XP_LOW_QUALITY_DQS = 0.3;
export const XP_FULL_SESSIONS_PER_DAY = 5;
export const XP_AFTER_CAP_FACTOR = 0.2;
export const XP_IMPROVEMENT_BONUS = 15;
export const ROLLING_WINDOW = 5;
export const COINS_PER_ACHIEVEMENT = 20;
export const COINS_DAILY_CHALLENGE = 10;

export interface RewardContext {
  /** Completed balloon sessions earlier on the same IST day (any mode). */
  readonly sessionsToday: number;
  /** Earlier DQS values in this mode, oldest first. */
  readonly recentDqs: readonly number[];
  /** Best rolling mean DQS so far in this mode (null before the first full window). */
  readonly rollingBestDqs: number | null;
  readonly unlocked: readonly string[];
  /** Best stars so far per Basic difficulty. */
  readonly basicStars: Readonly<Partial<Record<'easy' | 'normal' | 'risky', number>>>;
  /** Platform day streak including today. */
  readonly dayStreak: number;
  /** This session was the daily challenge. */
  readonly daily: boolean;
}

export interface Rewards {
  readonly xp: number;
  readonly xpBreakdown: {
    readonly base: number;
    readonly quality: number;
    readonly dailyCapApplied: boolean;
    readonly improvement: number;
  };
  readonly coins: number;
  readonly achievements: readonly string[];
  /** Rolling mean DQS including this session (null until ROLLING_WINDOW sessions). */
  readonly rollingDqs: number | null;
  readonly newRollingBest: boolean;
}

export interface AchievementDef {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  check(cfg: BalloonConfig, r: BalloonReport, ctx: RewardContext): boolean;
}

const isTrader = (cfg: BalloonConfig) => 'mode' in cfg && cfg.mode === 'trader';

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'balloon.textbook',
    title: 'Textbook',
    description: "Act I decision quality of 95% or more in Trader's Balloon.",
    check: (c, r) => isTrader(c) && (r.actDqs[0] ?? 0) >= 0.95,
  },
  {
    id: 'balloon.halfway_hero',
    title: 'Halfway hero',
    description: 'Act II decision quality of 95% or more.',
    check: (c, r) => isTrader(c) && (r.actDqs[1] ?? 0) >= 0.95,
  },
  {
    id: 'balloon.bayesian',
    title: 'Bayesian',
    description: 'Act III (unknown batch) decision quality of 90% or more.',
    check: (c, r) => isTrader(c) && (r.learning ?? 0) >= 0.9,
  },
  {
    id: 'balloon.ice_veins',
    title: 'Ice in the veins',
    description: 'Decision quality of 80% or more with no drop after bursts (at least 3 bursts).',
    check: (_c, r) =>
      r.dqs >= 0.8 &&
      r.tilt !== null &&
      r.tilt >= -0.02 &&
      r.rows.filter((x) => x.outcome === 'popped').length >= 3,
  },
  {
    id: 'balloon.steady_hand',
    title: 'Steady hand',
    description: "Consistency of 85% or more over a full Trader's Balloon session.",
    check: (c, r) => isTrader(c) && r.consistency >= 0.85,
  },
  {
    id: 'balloon.under_pressure',
    title: 'Under pressure',
    description: 'Decision quality of 90% or more in Pressure mode.',
    check: (c, r) => isTrader(c) && r.timed && r.dqs >= 0.9,
  },
  {
    id: 'balloon.penalty_aware',
    title: 'Penalty-aware',
    description: 'Decision quality of 90% or more with the burst penalty on.',
    check: (c, r) => isTrader(c) && r.penalty === 'half' && r.dqs >= 0.9,
  },
  {
    id: 'balloon.improver',
    title: 'Improver',
    description: 'Raise your rolling decision quality by 10 points.',
    check: (_c, r, ctx) => {
      const all = [...ctx.recentDqs, r.dqs];
      if (all.length < 2 * ROLLING_WINDOW) return false;
      const first = all.slice(0, ROLLING_WINDOW);
      const last = all.slice(-ROLLING_WINDOW);
      const m = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
      return m(last) - m(first) >= 0.1;
    },
  },
  {
    id: 'balloon.smart_popper',
    title: 'Smart popper',
    description: 'Three stars in Balloon Pop on every difficulty.',
    check: (c, r, ctx) => {
      if (!('mode' in c) || c.mode !== 'basic') return false;
      const stars = {
        ...ctx.basicStars,
        [c.difficulty]: Math.max(ctx.basicStars[c.difficulty] ?? 0, r.summary.stars),
      };
      return (['easy', 'normal', 'risky'] as const).every((d) => (stars[d] ?? 0) >= 3);
    },
  },
  {
    id: 'balloon.regular',
    title: 'Regular',
    description: 'Play on 7 days in a row.',
    check: (_c, _r, ctx) => ctx.dayStreak >= 7,
  },
];

export function rollingMean(xs: readonly number[]): number | null {
  if (xs.length < ROLLING_WINDOW) return null;
  const w = xs.slice(-ROLLING_WINDOW);
  return w.reduce((a, b) => a + b, 0) / w.length;
}

/** Rewards for one completed, scored session. Call once per session (the server keys it). */
export function rewardsFor(cfg: BalloonConfig, r: BalloonReport, ctx: RewardContext): Rewards {
  const dqs = Math.min(1, Math.max(0, r.dqs));
  const low = !r.rated || dqs < XP_LOW_QUALITY_DQS;
  const base = low ? XP_LOW_QUALITY : XP_BASE;
  const quality = low ? 0 : Math.round(XP_QUALITY * dqs * dqs);
  const capped = ctx.sessionsToday >= XP_FULL_SESSIONS_PER_DAY;
  let xp = base + quality;
  if (capped) xp = Math.round(xp * XP_AFTER_CAP_FACTOR);

  const series = r.rated ? [...ctx.recentDqs, dqs] : [...ctx.recentDqs];
  const rolling = rollingMean(series);
  const newRollingBest =
    r.rated &&
    rolling !== null &&
    (ctx.rollingBestDqs === null || rolling > ctx.rollingBestDqs + 1e-12);
  const improvement = newRollingBest && ctx.rollingBestDqs !== null ? XP_IMPROVEMENT_BONUS : 0;
  xp += improvement;

  const achievements = r.rated
    ? ACHIEVEMENTS.filter((a) => !ctx.unlocked.includes(a.id) && a.check(cfg, r, ctx)).map(
        (a) => a.id,
      )
    : [];
  const coins =
    achievements.length * COINS_PER_ACHIEVEMENT +
    (ctx.daily && r.rated ? COINS_DAILY_CHALLENGE : 0);

  return {
    xp,
    xpBreakdown: { base, quality, dailyCapApplied: capped, improvement },
    coins,
    achievements,
    rollingDqs: rolling,
    newRollingBest,
  };
}

export type BoardId =
  | 'balloon_basic_daily'
  | 'balloon_basic_weekly'
  | 'balloon_trader_daily'
  | 'balloon_trader_weekly'
  | 'balloon_trader_pressure';

/** Leaderboard rows this session contributes to (D9). Weekly boards take rolling means upstream. */
export function boardEntries(
  cfg: BalloonConfig,
  r: BalloonReport,
  daily: boolean,
): { board: BoardId; value: number; tiebreak: number }[] {
  if (!('mode' in cfg) || !r.rated) return [];
  if (cfg.mode === 'basic') {
    const rows: { board: BoardId; value: number; tiebreak: number }[] = [
      { board: 'balloon_basic_weekly', value: r.dqs, tiebreak: r.realised },
    ];
    if (daily) rows.push({ board: 'balloon_basic_daily', value: r.realised, tiebreak: r.dqs });
    return rows;
  }
  const rows: { board: BoardId; value: number; tiebreak: number }[] = [
    {
      board: r.timed ? 'balloon_trader_pressure' : 'balloon_trader_weekly',
      value: r.dqs,
      tiebreak: r.realised,
    },
  ];
  if (daily) rows.push({ board: 'balloon_trader_daily', value: r.dqs, tiebreak: r.realised });
  return rows;
}
