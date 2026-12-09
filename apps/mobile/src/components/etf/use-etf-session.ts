import {
  advance,
  etf,
  ms,
  startSession,
  submitAction,
  type EngineError,
  type Session,
} from '@trading-arena/engine';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { randomSeed, type RoundOptions } from '../probability/use-probability-round';

type Cfg = etf.EtfConfig;
type EtfSession = Session<etf.EtfState, etf.EtfAction>;

const def = etf.etfArbitrage;

/** Distributes Omit over the action union so each variant keeps its own fields. */
type WithoutTick<T> = T extends unknown ? Omit<T, 'tick'> : never;
export type EtfMove = WithoutTick<etf.EtfAction>;

/**
 * Plays one ETF Arbitrage session on the device with the real engine. Ticks are deadlines on the
 * lazy clock, fired by a 250 ms interval. Local practice only: rated play goes through the API.
 */
export function useEtfSession(cfg: Cfg, opts: RoundOptions = {}) {
  const now = opts.now ?? Date.now;
  const tickMs = opts.tickMs ?? 250;
  const [seed] = useState(() => opts.seed ?? randomSeed());
  const [session, setSession] = useState<EtfSession>(() => startSession(def, cfg, seed, ms(now())));
  const [clock, setClock] = useState(() => now());
  const [error, setError] = useState<EngineError | null>(null);

  useEffect(() => {
    if (session.status !== 'ACTIVE') return undefined;
    const id = setInterval(() => {
      const t = now();
      setClock(t);
      setSession((s) => {
        const next = advance(def, cfg, seed, s, ms(t)).session;
        if (next !== s && next.state.tick !== s.state.tick) setError(null);
        return next;
      });
    }, tickMs);
    return () => {
      clearInterval(id);
    };
  }, [cfg, now, seed, session.status, tickMs]);

  /** Sends a move for the tick the player is looking at (a stale tick is rejected, not re-aimed). */
  const send = useCallback(
    (move: EtfMove, tick: number) => {
      const t = now();
      setClock(t);
      setSession((s) => {
        const action: etf.EtfAction = { ...move, tick };
        const out = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(t));
        setError(out.ok ? null : out.error);
        return out.session;
      });
    },
    [cfg, now, seed],
  );

  const view = useMemo(() => def.view(cfg, session.state), [cfg, session.state]);

  return { view, error, clock, send, seed };
}
