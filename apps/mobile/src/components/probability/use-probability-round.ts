import { probability } from '@trading-arena/engine';

import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';

export { randomSeed } from '@/lib/use-engine-session';
export type RoundOptions = SessionOptions;

/** Plays one Probability Arena round on the device (local practice). */
export function useProbabilityRound(cfg: probability.ProbabilityConfig, opts: RoundOptions = {}) {
  return useEngineSession(probability.probabilityArena, cfg, opts);
}
