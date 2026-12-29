/** Elo against items and benchmarks (GDD 00 §7.3). Floats: ratings are not money-like. */

export function expectedScore(player: number, opponent: number): number {
  return 1 / (1 + 10 ** ((opponent - player) / 400));
}

/** Rating change R' − R = K (S − E). */
export function eloDelta(player: number, opponent: number, s: number, k: number): number {
  if (s < 0 || s > 1) throw new RangeError('eloDelta: S must be in [0, 1]');
  return k * (s - expectedScore(player, opponent));
}

/** K = 32 for a player's first 30 rated sessions in a game, then 24. */
export function playerK(ratedSessionsBefore: number): number {
  return ratedSessionsBefore < 30 ? 32 : 24;
}

/** Item ratings start at 1000 + 200 × (level − 1). */
export function itemInitialRating(level: number): number {
  return 1000 + 200 * (level - 1);
}
