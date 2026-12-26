import {
  advance,
  ms,
  startSession,
  submitAction,
  type EngineError,
  type GameDefinition,
  type Session,
} from '@trading-arena/engine';
import { useCallback, useEffect, useMemo, useState } from 'react';

/** 32 random bytes as hex. Uses Web Crypto where available (web, Hermes ≥ RN 0.74). */
export function randomSeed(): string {
  const bytes = new Uint8Array(32);
  const c = (globalThis as { crypto?: { getRandomValues?: (a: Uint8Array) => Uint8Array } }).crypto;
  if (c?.getRandomValues) c.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export interface SessionOptions {
  /** Clock in ms. Injected so tests control time. */
  now?: () => number;
  seed?: string;
  tickMs?: number;
}

/**
 * Runs one game session on the device with the real engine (local practice: hidden values are
 * on the device; rated play goes through the API, not built yet). Deadlines are caught up on a
 * tick, exactly as the server's lazy clock does.
 */
export function useEngineSession<Cfg, S, A, V, R>(
  def: GameDefinition<Cfg, S, A, V, R>,
  cfg: Cfg,
  opts: SessionOptions = {},
) {
  const now = opts.now ?? Date.now;
  const tickMs = opts.tickMs ?? 250;
  const [seed] = useState(() => opts.seed ?? randomSeed());
  const [session, setSession] = useState<Session<S, A>>(() =>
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
  }, [def, cfg, now, seed, session.status, tickMs]);

  const send = useCallback(
    (action: A) => {
      const t = now();
      setClock(t);
      setSession((s) => {
        const out = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(t));
        setError(out.ok ? null : out.error);
        return out.session;
      });
    },
    [def, cfg, now, seed],
  );

  const view = useMemo(() => def.view(cfg, session.state), [def, cfg, session.state]);
  const result = useMemo(
    () => (session.status === 'COMPLETED' ? def.score(cfg, session.state, session.log) : null),
    [def, cfg, session],
  );
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { view, result, error, clock, send, clearError, session };
}
