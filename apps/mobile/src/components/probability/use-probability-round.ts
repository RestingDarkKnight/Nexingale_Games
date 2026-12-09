import {
  advance,
  ms,
  probability,
  startSession,
  submitAction,
  type EngineError,
  type Session,
} from '@trading-arena/engine';
import { useCallback, useEffect, useMemo, useState } from 'react';

type Cfg = probability.ProbabilityConfig;
type RoundSession = Session<probability.ProbabilityState, probability.ProbabilityAction>;

const def = probability.probabilityArena;

/** 32 random bytes as hex. Uses Web Crypto where available (web, Hermes ≥ RN 0.74). */
export function randomSeed(): string {
  const bytes = new Uint8Array(32);
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto;
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export interface RoundOptions {
  /** Clock in ms. Injected so tests control time. */
  now?: () => number;
  seed?: string;
  tickMs?: number;
}

/**
 * Plays one Probability Arena round on the device with the real engine.
 * Local practice only: the answers are on the device. Rated play goes through the API (not built).
 */
export function useProbabilityRound(cfg: Cfg, opts: RoundOptions = {}) {
  const now = opts.now ?? Date.now;
  const tickMs = opts.tickMs ?? 250;
  const [seed] = useState(() => opts.seed ?? randomSeed());
  const [session, setSession] = useState<RoundSession>(() =>
    startSession(def, cfg, seed, ms(now())),
  );
  const [clock, setClock] = useState(() => now());
  const [error, setError] = useState<EngineError | null>(null);

  useEffect(() => {
    if (session.status !== 'ACTIVE') return undefined;
    const id = setInterval(() => {
      const t = now();
      setClock(t);
      setSession((s) => advance(def, cfg, seed, s, ms(t)).session);
    }, tickMs);
    return () => {
      clearInterval(id);
    };
  }, [cfg, now, seed, session.status, tickMs]);

  const send = useCallback(
    (action: probability.ProbabilityAction) => {
      const t = now();
      setClock(t);
      setSession((s) => {
        const out = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(t));
        setError(out.ok ? null : out.error);
        return out.session;
      });
    },
    [cfg, now, seed],
  );

  const view = useMemo(() => def.view(cfg, session.state), [cfg, session.state]);
  const result = useMemo(
    () => (session.status === 'COMPLETED' ? def.score(cfg, session.state, session.log) : null),
    [cfg, session],
  );

  return {
    view,
    result,
    error,
    clock,
    send,
    clearError: () => {
      setError(null);
    },
  };
}
