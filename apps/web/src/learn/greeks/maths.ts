/** The numbers behind part 11: greeks and hedging. */
import {
  EX,
  N,
  callAt,
  hedgeOnce,
  jumpLoss,
  lelandVol,
  meanSd,
  solve,
  type Deal,
} from '../black-scholes/maths';
import { seeded } from '@/journeys/maths';

export { EX, N, callAt, jumpLoss, lelandVol, meanSd, solve };

export const rho = (d: Deal) => d.k * d.t * Math.exp(-d.r * d.t) * N(solve(d).d2);

/** Futures per unit held that leave the least variance, and the share of risk that stays. */
export const minVariance = (corr: number, sdSpot: number, sdFuture: number) => ({
  ratio: (corr * sdSpot) / sdFuture,
  left: Math.sqrt(1 - corr * corr),
});

/** Standard deviation of what is left after selling h futures per unit. */
export const afterHedge = (h: number, corr: number, sdSpot: number, sdFuture: number) =>
  Math.sqrt(sdSpot ** 2 - 2 * h * corr * sdSpot * sdFuture + (h * sdFuture) ** 2);

export const contracts = (beta: number, book: number, one: number) => (beta * book) / one;

export interface Run {
  readonly steps: number;
  readonly charged: number;
  readonly real: number;
  readonly cost: number;
}

/** Money left over in `runs` books that sold a one-year call and hedged it `steps` times. */
export function books({ steps, charged, real, cost }: Run, runs: number, seed: number) {
  const u = seeded(seed);
  return Array.from({ length: runs }, () => hedgeOnce(EX, charged, real, steps, u, { cost }).pnl);
}

/** Rule of thumb for the error of hedging n times, for an option at the money. */
export const roughError = (d: Deal, n: number) =>
  Math.sqrt(Math.PI / 4) * d.vol * solve(d).vega * n ** -0.5;

/** The mean of the worst `share` of the results. */
export function shortfall(xs: readonly number[], share = 0.05) {
  const worst = [...xs].sort((a, b) => a - b).slice(0, Math.max(1, Math.round(xs.length * share)));
  return worst.reduce((a, b) => a + b, 0) / worst.length;
}

/** Half the width of the no-trade zone: costs c per share, the delta moves with speed D, risk weight λ. */
export const zone = (c: number, speed: number, weight: number) =>
  Math.cbrt((3 * c * speed ** 2) / (4 * weight));

/** You are short by `gap`. Extra shares that make the mean squared miss least, for a mean gain m. */
export const extraShares = (gap: number, m: number, sd: number) =>
  Math.max(0, (gap * m) / (m * m + sd * sd));

export const meanSquaredMiss = (x: number, gap: number, m: number, sd: number) =>
  (gap - x * m) ** 2 + (x * sd) ** 2;

/**
 * Two dates. The share is at 90 or 110, one half each, then at 80, 100 or 120. The option prices of
 * the last date give 80 and 120 the chance `end` each. One number is still free: z, the chance to go
 * from 90 to 120. This is the mean of the lookback max(100, X, Y) − 100.
 */
export const transport = (end: number, z: number) => {
  const w = 2 * end - 0.5 - z;
  return 0.5 * (20 * z + 10 * (0.5 - w) + 20 * (0.5 + w));
};
export const freeRange = (end: number): readonly [number, number] => {
  const sum = 2 * end - 0.5;
  return [Math.max(0, sum - 0.25), Math.min(0.25, sum)];
};

/** What a super-hedge holds at the end less what the lookback pays, on each of the six paths. */
export const superHedge = () =>
  [90, 110].flatMap((x) =>
    [80, 100, 120].map((y) => {
      const extra = x === 110 ? 5 - 0.5 * (y - x) : 0;
      return Math.max(y - 100, 0) + extra - (Math.max(100, x, y) - 100);
    }),
  );

export interface Farmer {
  /** Aversion to risk; 1 is the logarithm. */
  readonly aversion: number;
  /** Cost of living in the high state over that in the low state. */
  readonly living: number;
  readonly future: number;
}

/** Share of the crop to sell ahead. The crop sells at 120 or 80, one half each. */
export function sellAhead({ aversion: g, living, future: f }: Farmer): number {
  const k = ((120 - f) / (f - 80)) ** (1 / g) * living ** ((g - 1) / g);
  return (120 - 80 * k) / (120 - f + k * (f - 80));
}
export const incomes = (n: number, f: number) => ({
  high: 120 + n * (f - 120),
  low: 80 + n * (f - 80),
});
