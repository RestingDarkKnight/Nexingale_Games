/**
 * Balloon Risk session client with two adapters (BALLOON_DESIGN_DECISIONS D10):
 *
 * - remote: the referee API (`VITE_API_URL`). Seeds and burst points stay on the server, every
 *   action is checked on the server clock, and the result and rewards are server-verified.
 * - local:  the engine runs in this browser (GitHub Pages). Labelled "Practice: not verified":
 *   the seed lives in this tab's memory, so nothing it produces can be trusted by a server.
 */
import { balloon, type GameEvent } from '@trading-arena/engine';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';

export type BalloonView = balloon.BalloonView;
export type BalloonReport = balloon.BalloonReport;

export interface ServerRewards {
  readonly xp: number;
  readonly coins: number;
  readonly achievements: readonly string[];
  readonly personalBests: readonly string[];
  readonly xpBreakdown: balloon.Rewards['xpBreakdown'];
  readonly newRollingBest: boolean;
}

export interface BalloonPlay {
  readonly view: BalloonView | null;
  /** Current time on the session's clock (server time when remote). */
  readonly clock: number;
  /** An action is in flight (remote only); buttons wait for it. */
  readonly busy: boolean;
  readonly error: string | null;
  readonly verified: boolean;
  readonly report: BalloonReport | null;
  /** Server-computed rewards (remote); local practice computes its own. */
  readonly rewards: ServerRewards | null;
  readonly config: balloon.BalloonConfig;
  pump(): void;
  bank(): void;
}

export function apiUrl(): string | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const url = env?.['VITE_API_URL'];
  return url ? url.replace(/\/$/, '') : null;
}

/** Local practice: the real engine in the browser. */
export function useLocalBalloon(preset: balloon.Preset, opts: SessionOptions = {}): BalloonPlay {
  const config = useMemo(() => balloon.presetConfig(preset), [preset]);
  const { view, result, error, clock, send } = useEngineSession(balloon.balloonPop, config, opts);
  const pump = useCallback(() => {
    if (!view.done) send({ type: 'pump', j: view.j });
  }, [send, view.done, view.j]);
  const bank = useCallback(() => {
    if (!view.done) send({ type: 'bank', j: view.j });
  }, [send, view.done, view.j]);
  return {
    view,
    clock,
    busy: false,
    error: error ? error.message : null,
    verified: false,
    report: result?.report ?? null,
    rewards: null,
    config,
    pump,
    bank,
  };
}

/** Stable per-browser player id for the dev API (auth replaces it). */
function playerId(): string {
  const key = 'ta.player.v1';
  let id = localStorage.getItem(key);
  if (!id) {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    id = `web_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
    localStorage.setItem(key, id);
  }
  return id;
}

interface ApiError {
  error: { code: string; message: string; details?: { view?: BalloonView } };
}

class ApiFailure extends Error {
  readonly view: BalloonView | undefined;
  constructor(e: ApiError) {
    super(e.error.message);
    this.view = e.error.details?.view;
  }
}

/** Remote play against the referee API. */
export function useRemoteBalloon(preset: balloon.Preset, base: string): BalloonPlay {
  const config = useMemo(() => balloon.presetConfig(preset), [preset]);
  const [view, setView] = useState<BalloonView | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<BalloonReport | null>(null);
  const [rewards, setRewards] = useState<ServerRewards | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const offset = useRef(0);
  const sid = useRef<string | null>(null);
  const seq = useRef(0);
  const inFlight = useRef(false);
  const completed = useRef(false);

  const request = useCallback(
    async (method: 'GET' | 'POST', path: string, body?: unknown) => {
      const res = await fetch(`${base}${path}`, {
        method,
        headers: {
          'x-player-id': playerId(),
          ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      const json = (await res.json()) as Record<string, unknown>;
      if (typeof json['serverTime'] === 'number') offset.current = json['serverTime'] - Date.now();
      if (!res.ok) throw new ApiFailure(json as unknown as ApiError);
      return json;
    },
    [base],
  );

  const complete = useCallback(async () => {
    if (completed.current || !sid.current) return;
    completed.current = true;
    const out = await request('POST', `/v1/sessions/${sid.current}/complete`);
    const result = out['result'] as { report: BalloonReport };
    setReport(result.report);
    setRewards(out['rewards'] as ServerRewards);
  }, [request]);

  useEffect(() => {
    let live = true;
    request('POST', '/v1/balloon/sessions', { preset })
      .then((out) => {
        if (!live) return;
        sid.current = out['sessionId'] as string;
        setView(out['view'] as BalloonView);
        setBusy(false);
      })
      .catch((e: unknown) => {
        if (live) setError((e as Error).message);
      });
    return () => {
      live = false;
    };
  }, [preset, request]);

  // Clock + resync when a server deadline has passed (the server fires it lazily).
  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now() + offset.current;
      setNow(t);
      if (
        view &&
        !view.done &&
        view.idleDeadline !== null &&
        t > view.idleDeadline + 150 &&
        !inFlight.current &&
        sid.current
      ) {
        inFlight.current = true;
        request('GET', `/v1/sessions/${sid.current}`)
          .then((out) => {
            setView(out['view'] as BalloonView);
          })
          .catch(() => undefined)
          .finally(() => {
            inFlight.current = false;
          });
      }
    }, 200);
    return () => {
      clearInterval(id);
    };
  }, [request, view]);

  useEffect(() => {
    if (view?.done)
      void complete().catch((e: unknown) => {
        setError((e as Error).message);
      });
  }, [complete, view?.done]);

  const send = useCallback(
    (type: 'pump' | 'bank') => {
      if (!view || view.done || inFlight.current || !sid.current) return;
      inFlight.current = true;
      setBusy(true);
      const s = ++seq.current;
      request('POST', `/v1/sessions/${sid.current}/actions`, {
        seq: s,
        action: { type, j: view.j },
      })
        .then((out) => {
          setView(out['view'] as BalloonView);
          setError(null);
        })
        .catch((e: unknown) => {
          seq.current = s - 1; // rejected actions do not consume a seq on the server
          if (e instanceof ApiFailure && e.view) setView(e.view);
          setError((e as Error).message);
        })
        .finally(() => {
          inFlight.current = false;
          setBusy(false);
        });
    },
    [request, view],
  );

  return {
    view,
    clock: now,
    busy,
    error,
    verified: true,
    report,
    rewards,
    config,
    pump: () => {
      send('pump');
    },
    bank: () => {
      send('bank');
    },
  };
}

/** Last balloon that ended, for the burst/bank animation. */
export function lastEnded(view: BalloonView | null): balloon.BalloonRecord | null {
  return view?.history.at(-1) ?? null;
}

export type { GameEvent };
