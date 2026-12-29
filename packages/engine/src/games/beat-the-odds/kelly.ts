/** Kelly criterion and log-growth scoring (GDD 07 §3, §5). Floats: scoring only. */

/** Expected log-growth G(f) = p·ln(1 + b·f) + q·ln(1 − f); −∞ at f = 1. */
export function growth(f: number, p: number, b: number): number {
  if (f >= 1) return -Infinity;
  return p * Math.log(1 + b * f) + (1 - p) * Math.log(1 - f);
}

/** f* = max(0, p − q/b). */
export function kellyFraction(p: number, b: number): number {
  return Math.max(0, p - (1 - p) / b);
}

/** Round points = 100·exp(−ρ / scale), ρ = G(f*) − G(f) ≥ 0. */
export function roundPoints(regret: number, scale = 0.02): number {
  if (!Number.isFinite(regret)) return 0;
  return 100 * Math.exp(-Math.max(0, regret) / scale);
}

export interface BetOption {
  readonly p: number;
  readonly b: number;
}

/** Best achievable growth over a set of mutually exclusive outcomes (or passing, G = 0). */
export function bestGrowth(options: readonly BetOption[]): {
  readonly g: number;
  readonly index: number | null;
  readonly f: number;
} {
  let best = { g: 0, index: null as number | null, f: 0 };
  options.forEach((o, i) => {
    const f = kellyFraction(o.p, o.b);
    const g = growth(f, o.p, o.b);
    if (g > best.g) best = { g, index: i, f };
  });
  return best;
}
