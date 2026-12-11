/**
 * Post-game report (BALLOON_MATHEMATICS §5, BALLOON_DESIGN_DECISIONS D8).
 *
 *   realised = benchmark − skill cost + luck      (exact; E[luck] = 0 for any policy)
 *   DQS      = 1 − Σ regret / Σ V_j(0)
 *
 * Realised points and decision quality are kept apart on purpose.
 */
import type { BalloonConfig, BalloonState } from './game';
import { actOf } from './modes';

export interface BalloonRow {
  readonly j: number;
  readonly act: 1 | 2 | 3 | null;
  readonly outcome: 'banked' | 'popped';
  readonly n: number;
  readonly popPoint: number;
  readonly points: number;
  readonly optimalStop: number;
  /** Expected points of optimal play on this balloon (V_j(0)·r). */
  readonly benchmark: number;
  /** Expected points given up by this balloon's decisions (Σρ·r). */
  readonly regret: number;
  /** 1 − ρ_j / V_j(0). */
  readonly efficiency: number;
  readonly auto: boolean;
  readonly timeout: boolean;
  /** One line of plain-English reasoning. */
  readonly note: string;
}

export interface BalloonReport {
  readonly mode: 'classic' | 'basic' | 'trader';
  readonly realised: number;
  readonly benchmark: number;
  readonly skillCost: number;
  readonly luck: number;
  readonly dqs: number;
  /** (Σρ on pumps − Σρ on banks) / Σ V_j(0), in [−1, 1]: > 0 over-pumps, < 0 banks too early. */
  readonly riskBias: number;
  /** 1 − sd of per-balloon efficiency (clipped to [0, 1]). */
  readonly consistency: number;
  /** Mean efficiency after a burst − after a bank, on balloons whose optimum ignores history. */
  readonly tilt: number | null;
  /** DQS on Act III (Bayesian benchmark). Trader only. */
  readonly learning: number | null;
  /** DQS per act (trader) — null entries for acts not reached. */
  readonly actDqs: readonly (number | null)[];
  readonly timeouts: number;
  readonly medianDecisionMs: number | null;
  readonly timed: boolean;
  /** False for coached practice sessions. */
  readonly rated: boolean;
  readonly penalty: 'off' | 'half' | null;
  readonly capacity: number | null;
  readonly summary: {
    readonly score: number;
    readonly balloons: number;
    readonly survived: number;
    readonly totalPumps: number;
    readonly bankingRate: number;
    readonly bestStreak: number;
    /** 0–3 "smart play" stars from DQS. */
    readonly stars: number;
  };
  readonly rows: readonly BalloonRow[];
}

export function starsFor(dqs: number): number {
  return dqs >= 0.93 ? 3 : dqs >= 0.8 ? 2 : dqs >= 0.6 ? 1 : 0;
}

const clip01 = (x: number) => Math.min(1, Math.max(0, x));

function mean(xs: readonly number[]): number | null {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
}

function median(xs: readonly number[]): number | null {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] ?? 0) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
}

function noteFor(row: Omit<BalloonRow, 'note'>, r: number): string {
  const lost = row.regret >= 0.5 ? ` It cost about ${Math.round(row.regret)} expected points.` : '';
  const stop = row.optimalStop;
  if (row.timeout) return `Time ran out at ${row.n} pumps and the balloon was banked.${lost}`;
  if (row.outcome === 'banked') {
    if (row.n === stop) return `Banked at ${row.n}: exactly the best stop.`;
    if (row.n < stop) return `Banked at ${row.n}; the best plan kept pumping to ${stop}.${lost}`;
    return `Banked at ${row.n}, past the best stop of ${stop}. You got away with it.${lost}`;
  }
  const lostPts = row.n * r;
  if (row.n < stop)
    return `Burst on pump ${row.popPoint}, before the best stop of ${stop}: bad luck, not a bad decision (${lostPts} points lost).`;
  return `Burst on pump ${row.popPoint} after pumping past the best stop of ${stop}.${lost}`;
}

export function buildReport(cfg: BalloonConfig, s: BalloonState): BalloonReport {
  const mode = 'mode' in cfg ? cfg.mode : 'classic';
  const r = cfg.pointsPerPump;
  const rows: BalloonRow[] = s.records.map((rec) => {
    const v0 = s.v0[rec.j] ?? 0;
    const rho = s.balloonRegret[rec.j] ?? 0;
    const base = {
      j: rec.j,
      act: mode === 'trader' ? actOf(rec.j).act : null,
      outcome: rec.outcome,
      n: rec.n,
      popPoint: rec.popPoint,
      points: rec.points,
      optimalStop: s.optimalStops[rec.j] ?? 0,
      benchmark: v0 * r,
      regret: rho * r,
      efficiency: v0 > 0 ? 1 - rho / v0 : 1,
      auto: rec.auto,
      timeout: rec.timeout,
    };
    return { ...base, note: noteFor(base, r) };
  });

  const v0sum = s.v0.slice(0, s.records.length).reduce((a, b) => a + b, 0);
  const regretSum = s.balloonRegret.slice(0, s.records.length).reduce((a, b) => a + b, 0);
  const dqs = v0sum > 0 ? 1 - regretSum / v0sum : 0;
  const benchmark = v0sum * r;
  const skillCost = regretSum * r;

  const effs = rows.map((x) => clip01(x.efficiency));
  const m = mean(effs) ?? 0;
  const sd =
    effs.length > 1 ? Math.sqrt(effs.reduce((a, b) => a + (b - m) ** 2, 0) / (effs.length - 1)) : 0;

  // Tilt: only where the optimal decision ignores history (basic, classic, trader Acts I–II).
  const afterBurst: number[] = [];
  const afterBank: number[] = [];
  for (const row of rows) {
    if (row.j === 0 || (mode === 'trader' && row.j >= 12)) continue;
    const prev = rows[row.j - 1];
    if (!prev) continue;
    (prev.outcome === 'popped' ? afterBurst : afterBank).push(clip01(row.efficiency));
  }
  const tb = mean(afterBurst);
  const tk = mean(afterBank);

  const actDqs = [1, 2, 3].map((a) => {
    if (mode !== 'trader') return null;
    const sel = rows.filter((x) => x.act === a);
    const v = sel.reduce((acc, x) => acc + x.benchmark, 0);
    return sel.length && v > 0 ? 1 - sel.reduce((acc, x) => acc + x.regret, 0) / v : null;
  });

  let bestStreak = 0;
  let run = 0;
  for (const rec of s.records) {
    run = rec.outcome === 'banked' ? run + 1 : 0;
    bestStreak = Math.max(bestStreak, run);
  }
  const survived = s.records.filter((x) => x.outcome === 'banked').length;
  const totalPumps = s.records.reduce((a, x) => a + x.n + (x.outcome === 'popped' ? 1 : 0), 0);
  const timed = 'mode' in cfg ? cfg.decisionMs !== null : true;

  return {
    mode,
    realised: s.banked,
    benchmark,
    skillCost,
    luck: s.banked - benchmark + skillCost,
    dqs,
    riskBias: v0sum > 0 ? (s.pumpRegret - s.bankRegret) / v0sum : 0,
    consistency: clip01(1 - sd),
    tilt: tb !== null && tk !== null ? tb - tk : null,
    learning: actDqs[2] ?? null,
    actDqs,
    timeouts: s.records.filter((x) => x.timeout).length,
    medianDecisionMs: median(s.latencies),
    timed,
    rated: !('mode' in cfg && cfg.mode === 'trader' && cfg.coach),
    penalty: 'mode' in cfg && cfg.mode === 'trader' ? cfg.penalty : null,
    capacity: s.done ? s.capacity : null,
    summary: {
      score: s.banked,
      balloons: cfg.balloons,
      survived,
      totalPumps,
      bankingRate: s.records.length ? survived / s.records.length : 0,
      bestStreak,
      stars: starsFor(dqs),
    },
    rows,
  };
}
