/**
 * Balloon Risk progression for local practice (this device only). Uses the engine's reward rules
 * so local and server numbers match; the server version lives in apps/api.
 */
import { balloon } from '@trading-arena/engine';

import { dayKey, streak, type Progress } from '@/lib/progress';

export const BALLOON_STORAGE_KEY = 'ta.balloon.v1';

export interface LocalBalloonProgress {
  readonly coins: number;
  readonly unlocked: readonly string[];
  readonly recentDqs: { readonly basic: readonly number[]; readonly trader: readonly number[] };
  readonly rollingBest: { readonly basic: number | null; readonly trader: number | null };
  readonly basicStars: Partial<Record<'easy' | 'normal' | 'risky', number>>;
  readonly bests: Readonly<Record<string, number>>;
  readonly sessionsByDay: Readonly<Record<string, number>>;
}

export const EMPTY_BALLOON: LocalBalloonProgress = {
  coins: 0,
  unlocked: [],
  recentDqs: { basic: [], trader: [] },
  rollingBest: { basic: null, trader: null },
  basicStars: {},
  bests: {},
  sessionsByDay: {},
};

export function loadBalloon(): LocalBalloonProgress {
  try {
    const raw = localStorage.getItem(BALLOON_STORAGE_KEY);
    if (!raw) return EMPTY_BALLOON;
    const v = JSON.parse(raw) as Partial<LocalBalloonProgress>;
    return { ...EMPTY_BALLOON, ...v };
  } catch {
    return EMPTY_BALLOON;
  }
}

function save(p: LocalBalloonProgress) {
  try {
    localStorage.setItem(BALLOON_STORAGE_KEY, JSON.stringify(p));
  } catch {
    // storage full or private mode: keep for this visit only
  }
}

export interface LocalAward extends balloon.Rewards {
  readonly personalBests: readonly string[];
}

export function bestKey(cfg: balloon.RiskConfig): string {
  return cfg.mode === 'basic' ? `basic:${cfg.difficulty}:${cfg.balloons}` : 'trader:dqs';
}

/** Computes and saves rewards for one finished local session. */
export function awardLocal(
  cfg: balloon.RiskConfig,
  report: balloon.BalloonReport,
  progress: Progress,
  at: Date,
): LocalAward {
  const p = loadBalloon();
  const day = dayKey(at);
  const days = progress.days.includes(day) ? progress.days : [...progress.days, day].sort();
  const ctx: balloon.RewardContext = {
    sessionsToday: p.sessionsByDay[day] ?? 0,
    recentDqs: p.recentDqs[cfg.mode],
    rollingBestDqs: p.rollingBest[cfg.mode],
    unlocked: p.unlocked,
    basicStars: p.basicStars,
    dayStreak: streak(days, at),
    daily: false,
  };
  const r = balloon.rewardsFor(cfg, report, ctx);
  const personalBests: string[] = [];
  let bests = p.bests;
  let basicStars = p.basicStars;
  let recentDqs = p.recentDqs;
  let rollingBest = p.rollingBest;
  if (report.rated) {
    const k = bestKey(cfg);
    const v = cfg.mode === 'basic' ? report.realised : report.dqs;
    if (bests[k] === undefined || v > (bests[k] ?? -Infinity)) {
      bests = { ...bests, [k]: v };
      personalBests.push(k);
    }
    if (cfg.mode === 'basic')
      basicStars = {
        ...basicStars,
        [cfg.difficulty]: Math.max(basicStars[cfg.difficulty] ?? 0, report.summary.stars),
      };
    recentDqs = { ...recentDqs, [cfg.mode]: [...recentDqs[cfg.mode], report.dqs].slice(-50) };
    if (r.newRollingBest) rollingBest = { ...rollingBest, [cfg.mode]: r.rollingDqs };
  }
  save({
    coins: p.coins + r.coins,
    unlocked: [...p.unlocked, ...r.achievements],
    recentDqs,
    rollingBest,
    basicStars,
    bests,
    sessionsByDay: { ...p.sessionsByDay, [day]: (p.sessionsByDay[day] ?? 0) + 1 },
  });
  return { ...r, personalBests };
}

export function achievementTitle(id: string): string {
  return balloon.ACHIEVEMENTS.find((a) => a.id === id)?.title ?? id;
}
