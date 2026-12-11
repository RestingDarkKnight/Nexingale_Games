import {
  advance,
  market,
  ms,
  startSession,
  submitAction,
  type EngineError,
  type Session,
} from '@trading-arena/engine';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { randomSeed } from '../probability/use-probability-round';

type Cfg = market.MarketConfig;
type GameSession = Session<market.MarketState, market.MarketAction>;

const def = market.makeMeAMarket;

export interface GameOptions {
  /** Clock in ms. Injected so tests control time. */
  now?: () => number;
  seed?: string;
  tickMs?: number;
}

/**
 * Plays one Make Me a Market game on the device with the real engine.
 * Local practice only: the deal is on the device. Rated play goes through the API (not built).
 */
export function useMarketGame(cfg: Cfg, opts: GameOptions = {}) {
  const now = opts.now ?? Date.now;
  const tickMs = opts.tickMs ?? 250;
  const [seed] = useState(() => opts.seed ?? randomSeed());
  const [session, setSession] = useState<GameSession>(() =>
    startSession(def, cfg, seed, ms(now())),
  );
  // The latest session, so `send` can report the outcome synchronously.
  const ref = useRef(session);
  const commit = useCallback((s: GameSession) => {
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
  }, [cfg, commit, now, seed, session.status, tickMs]);

  const send = useCallback(
    (action: market.MarketAction): boolean => {
      const t = now();
      setClock(t);
      const out = submitAction(
        def,
        cfg,
        seed,
        ref.current,
        { seq: ref.current.lastSeq + 1, action },
        ms(t),
      );
      commit(out.session);
      setError(out.ok ? null : out.error);
      return out.ok;
    },
    [cfg, commit, now, seed],
  );

  const view = useMemo(() => def.view(cfg, session.state), [cfg, session.state]);
  const result = useMemo(
    () => (session.status === 'COMPLETED' ? def.score(cfg, session.state, session.log) : null),
    [cfg, session],
  );
  /** Coaching for the round just closed (level 1 shows it during the game). */
  const lastRound = useMemo(
    () =>
      cfg.hints && session.state.phase === 'REVEAL'
        ? market.analyseRound(cfg, session.state, session.state.round)
        : null,
    [cfg, session.state],
  );

  return {
    view,
    result,
    lastRound,
    error,
    clock,
    send,
    clearError: () => {
      setError(null);
    },
  };
}
