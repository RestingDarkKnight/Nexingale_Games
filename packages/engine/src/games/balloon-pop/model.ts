/**
 * Balloon Pop levels and the optimal-stopping benchmark (GDD 06 §3–5).
 * Values are in units of r (points per pump). Floats: scoring only, never state.
 */
import type { Rng } from '../../core/rng';

export type BalloonLevel = 1 | 2 | 3;

export interface LevelSpec {
  readonly level: BalloonLevel;
  readonly name: string;
  readonly nMax: number;
  /** Shown to the player: the distribution of the pop point is public (GDD 06 §2). */
  readonly rule: string;
  /** h_n = P(pop on pump n+1 | survived n pumps). */
  hazard(n: number): number;
  /** Draws the pop point T (pump number that pops), or nMax + 1 if it cannot pop before the cap. */
  drawPopPoint(rng: Rng): number;
}

/** Bernoulli trials with p = perMille/1000 on the `pop` stream until success or the cap. */
function geometric(rng: Rng, perMille: number, nMax: number): number {
  for (let k = 1; k <= nMax; k++) if (rng.below('pop', 1000) < perMille) return k;
  return nMax + 1;
}

const TOUGH = { prior: 0.1, h: 0.03 };
const FRAGILE = { h: 0.4 };

export function posteriorTough(n: number): number {
  const a = TOUGH.prior * (1 - TOUGH.h) ** n;
  const b = (1 - TOUGH.prior) * (1 - FRAGILE.h) ** n;
  return a / (a + b);
}

export const LEVELS: Record<BalloonLevel, LevelSpec> = {
  1: {
    level: 1,
    name: 'Steady',
    nMax: 60,
    rule: 'Every pump pops the balloon with probability 10%.',
    hazard: () => 0.1,
    drawPopPoint: (rng) => geometric(rng, 100, 60),
  },
  2: {
    level: 2,
    name: 'Uniform',
    nMax: 31,
    rule: 'Each balloon pops on a pump chosen uniformly from 1 to 32.',
    hazard: (n) => 1 / (32 - n),
    drawPopPoint: (rng) => rng.int('pop', 1, 32),
  },
  3: {
    level: 3,
    name: 'Two kinds',
    nMax: 150,
    rule: '10% of balloons are tough (3% pop chance per pump), 90% are fragile (40%). They look the same.',
    hazard: (n) => {
      const p = posteriorTough(n);
      return p * TOUGH.h + (1 - p) * FRAGILE.h;
    },
    drawPopPoint: (rng) => geometric(rng, rng.below('pop', 10) < 1 ? 30 : 400, 150),
  },
};

export interface Benchmark {
  /** V*(n) for n = 0..nMax, in units of r. */
  readonly value: readonly number[];
  /** Optimal action at n: true = pump. */
  readonly pump: readonly boolean[];
  /** First n where the optimal policy banks. */
  readonly optimalStop: number;
}

const cache = new Map<BalloonLevel, Benchmark>();

/** Backward induction: V*(n) = max(n, (1 − h_n)·V*(n+1)), V*(nMax) = nMax (GDD 06 §4). */
export function benchmark(level: BalloonLevel): Benchmark {
  const hit = cache.get(level);
  if (hit) return hit;
  const spec = LEVELS[level];
  const value = new Array<number>(spec.nMax + 1).fill(0);
  const pump = new Array<boolean>(spec.nMax + 1).fill(false);
  value[spec.nMax] = spec.nMax;
  for (let n = spec.nMax - 1; n >= 0; n--) {
    const q = (1 - spec.hazard(n)) * (value[n + 1] ?? 0);
    value[n] = Math.max(n, q);
    pump[n] = q > n + 1e-12;
  }
  const b = { value, pump, optimalStop: pump.indexOf(false) };
  cache.set(level, b);
  return b;
}

/** Regret of an action at n: ρ = V*(n) − Q(n, a); 0 for optimal actions (GDD 06 §5). */
export function regret(level: BalloonLevel, n: number, action: 'pump' | 'bank'): number {
  const b = benchmark(level);
  const vn = b.value[n] ?? 0;
  const q = action === 'bank' ? n : (1 - LEVELS[level].hazard(n)) * (b.value[n + 1] ?? 0);
  return Math.max(0, vn - q);
}
