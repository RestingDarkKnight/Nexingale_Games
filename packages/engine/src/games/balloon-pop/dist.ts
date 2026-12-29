/**
 * Burst processes and optimal stopping (docs/game-design/BALLOON_MATHEMATICS.md §1–4).
 *
 * A balloon has a hidden burst point T (T = 1: the first pump bursts it). Model A (what the engine
 * draws) is the distribution of T; model B (what decisions use) is the conditional hazard
 *   h_k = P(T = k+1 | T > k) = f(k+1) / S(k).
 * Values are in units of r (points per pump). Floats are for scoring only, never game state.
 */
import type { Rng } from '../../core/rng';

/** Burst payoff while holding k pumps: L(k) = −alpha·k − flat (units of r). */
export interface Penalty {
  readonly alpha: number;
  readonly flat: number;
}

export const NO_PENALTY: Penalty = { alpha: 0, flat: 0 };

export function burstPayoff(p: Penalty, k: number): number {
  return -p.alpha * k - p.flat;
}

/** A burst process with a known hazard. */
export interface Process {
  /** Pump cap C: a balloon that survives C pumps is banked automatically. */
  readonly cap: number;
  /** h_k for k = 0..cap−1. */
  hazard(k: number): number;
}

export interface Policy {
  /** V(k) for k = 0..cap. */
  readonly value: readonly number[];
  /** Optimal action at k: true = pump (strictly better than banking). */
  readonly pump: readonly boolean[];
  /** First k where the optimal policy banks. */
  readonly stop: number;
  readonly penalty: Penalty;
  readonly hazards: readonly number[];
}

const EPS = 1e-12;

/**
 * Backward induction (Bellman):
 *   V(C) = C,   V(k) = max(k, (1 − h_k)·V(k+1) + h_k·L(k)).
 */
export function solve(proc: Process, penalty: Penalty = NO_PENALTY): Policy {
  const C = proc.cap;
  const hazards = Array.from({ length: C }, (_, k) => proc.hazard(k));
  const value = new Array<number>(C + 1).fill(0);
  const pump = new Array<boolean>(C + 1).fill(false);
  value[C] = C;
  for (let k = C - 1; k >= 0; k--) {
    const h = hazards[k] ?? 1;
    const q = (1 - h) * (value[k + 1] ?? 0) + h * burstPayoff(penalty, k);
    value[k] = Math.max(k, q);
    pump[k] = q > k + EPS;
  }
  const stop = pump.indexOf(false);
  return { value, pump, stop: stop < 0 ? C : stop, penalty, hazards };
}

/** Q(k, a): expected payoff of action a at k, then optimal play. */
export function qValue(p: Policy, k: number, action: 'pump' | 'bank'): number {
  if (action === 'bank') return k;
  const h = p.hazards[k] ?? 1;
  return (1 - h) * (p.value[k + 1] ?? 0) + h * burstPayoff(p.penalty, k);
}

/** Regret ρ = V(k) − Q(k, a) ≥ 0; 0 for optimal actions and ties. */
export function regretOf(p: Policy, k: number, action: 'pump' | 'bank'): number {
  return Math.max(0, (p.value[k] ?? 0) - qValue(p, k, action));
}

// ─── Concrete processes ──────────────────────────────────────────────────────────────────────

/** T uniform on {lo..hi}: hazard 0 for k < lo−1, then 1/(hi − k) (rising). Cap hi − 1. */
export function uniformProcess(lo: number, hi: number): Process & { draw(rng: Rng): number } {
  return {
    cap: hi - 1,
    hazard: (k) => (k + 1 < lo ? 0 : 1 / (hi - k)),
    draw: (rng) => rng.int('pop', lo, hi),
  };
}

/**
 * Constant hazard perMille/1000 per pump (memoryless), capped. Draws Bernoulli trials on the
 * `pop` stream until success; returns cap + 1 if the balloon cannot burst before the cap.
 */
export function geometricProcess(
  perMille: number,
  cap: number,
): Process & { draw(rng: Rng): number } {
  return {
    cap,
    hazard: () => perMille / 1000,
    draw: (rng) => {
      for (let k = 1; k <= cap; k++) if (rng.below('pop', 1000) < perMille) return k;
      return cap + 1;
    },
  };
}

// ─── Act III: hidden capacity N, T ~ U{1..N} (BALLOON_MATHEMATICS §4) ──────────────────────────

export const ACT3_CAPACITIES = [12, 24, 48] as const;
export type Capacity = (typeof ACT3_CAPACITIES)[number];

/**
 * Posterior over N after m revealed burst points with maximum maxT (uniform prior):
 * P(N | T's) ∝ 1[N ≥ maxT] / N^m. Returned in the order of ACT3_CAPACITIES.
 */
export function capacityPosterior(m: number, maxT: number): readonly number[] {
  const w = ACT3_CAPACITIES.map((N) => (N >= maxT ? N ** -m : 0));
  const s = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / s);
}

/** Predictive burst process for the next Act III balloon given the posterior. */
export function capacityProcess(m: number, maxT: number): Process {
  const post = capacityPosterior(m, maxT);
  const top = Math.max(...ACT3_CAPACITIES.filter((_, i) => (post[i] ?? 0) > 0));
  return {
    cap: top - 1,
    hazard: (k) => {
      // h_k = Σ_N P(N)·1[N>k]/N  /  Σ_N P(N)·(N−k)/N·1[N>k]
      let num = 0;
      let den = 0;
      ACT3_CAPACITIES.forEach((N, i) => {
        if (N > k) {
          num += (post[i] ?? 0) / N;
          den += ((post[i] ?? 0) * (N - k)) / N;
        }
      });
      return den > 0 ? num / den : 1;
    },
  };
}

const capCache = new Map<string, Policy>();

export function capacityPolicy(m: number, maxT: number, penalty: Penalty): Policy {
  const key = `${m}|${maxT}|${penalty.alpha}|${penalty.flat}`;
  let p = capCache.get(key);
  if (!p) {
    p = solve(capacityProcess(m, maxT), penalty);
    capCache.set(key, p);
  }
  return p;
}
