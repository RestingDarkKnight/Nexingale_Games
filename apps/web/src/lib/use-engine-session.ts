import {
  advance,
  ms,
  startSession,
  submitAction,
  type EngineError,
  type GameDefinition,
  type Session,
} from '@trading-arena/engine';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/** 32 random bytes as hex, from Web Crypto. */
export function randomSeed(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export interface SessionOptions {
  /** Clock in ms. Injected so tests control time. */
  now?: () => number;
  seed?: string;
  tickMs?: number;
}

/** A saved session to carry on with. Its seed must come with it. */
export interface SavedSession<S, A> {
  readonly seed: string;
  readonly session: Session<S, A>;
}

/**
 * Runs one game session in the browser with the real engine (local practice; rated play will go
 * through the API). Deadlines are caught up on a tick, exactly as the server's lazy clock does.
 * `send` reports synchronously whether the engine accepted the action.
 */
export function useEngineSession<Cfg, S, A, V, R>(
  def: GameDefinition<Cfg, S, A, V, R>,
  cfg: Cfg,
  opts: SessionOptions = {},
  saved?: SavedSession<S, A>,
) {
  const now = opts.now ?? Date.now;
  const tickMs = opts.tickMs ?? 200;
  const [seed] = useState(() => saved?.seed ?? opts.seed ?? randomSeed());
  const [session, setSession] = useState<Session<S, A>>(
    () => saved?.session ?? startSession(def, cfg, seed, ms(now())),
  );
  const ref = useRef(session);
  const commit = useCallback((s: Session<S, A>) => {
    ref.current = s;
    setSession(s);
  }, []);
  const [clock, setClock] = useState(() => now());
  const [error, setError] = useState<EngineError | null>(null);

  useEffect(() => {
    if (session.status !== 'ACTIVE') return undefined;
    const id = setInterval(() => {
      const t = now();
      setClock(t);
      const next = advance(def, cfg, seed, ref.current, ms(t)).session;
      if (next !== ref.current) commit(next);
    }, tickMs);
    return () => {
      clearInterval(id);
    };
  }, [def, cfg, commit, now, seed, session.status, tickMs]);

  const send = useCallback(
    (action: A): boolean => {
      const t = now();
      setClock(t);
      const s = ref.current;
      const out = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(t));
      commit(out.session);
      setError(out.ok ? null : out.error);
      return out.ok;
    },
    [def, cfg, commit, now, seed],
  );

  const view = useMemo(() => def.view(cfg, session.state), [def, cfg, session.state]);
  const result = useMemo(
    () => (session.status === 'COMPLETED' ? def.score(cfg, session.state, session.log) : null),
    [def, cfg, session],
  );
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return { view, result, error, clock, send, clearError, session, seed };
}
