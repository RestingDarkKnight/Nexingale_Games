/**
 * Generic session runner (GDD 00 §2–3, architecture/03 §3–7) for any GameDefinition.
 *
 * Pure functions over a JSON session document. What stays in the API: ownership, device lock,
 * idempotent retries (a repeated seq with the same payload returns the stored response),
 * CREATED/EXPIRED/ABANDONED and the scoring transaction. What lives here: the ACTIVE → COMPLETED
 * part of the state machine, seq ordering, the lazy clock and replay.
 */
import { hashValue } from './hash';
import { Rng, type RngCounters } from './rng';
import {
  engineError,
  type EngineError,
  type GameDefinition,
  type GameEvent,
  type LogEntry,
  type ServerMs,
} from '../types';

export type SessionStatus = 'ACTIVE' | 'COMPLETED';

export interface Session<S, A> {
  readonly gameId: string;
  readonly engineVersion: string;
  readonly status: SessionStatus;
  readonly startedAt: ServerMs;
  /** Last accepted client seq (0 before the first action). */
  readonly lastSeq: number;
  readonly rng: RngCounters;
  readonly state: S;
  readonly log: readonly LogEntry<A>[];
}

export type Outcome<S, A> =
  | { readonly ok: true; readonly session: Session<S, A>; readonly events: readonly GameEvent[] }
  | {
      readonly ok: false;
      readonly error: EngineError;
      readonly session: Session<S, A>;
      readonly events: readonly GameEvent[];
    };

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- variance: any game definition
type AnyDef<Cfg, S, A> = GameDefinition<Cfg, S, A, any, any>;

export class EngineConfigError extends Error {}
export class ReplayError extends Error {}

export function parseConfig<Cfg, S, A>(def: AnyDef<Cfg, S, A>, cfg: unknown): Cfg {
  const r = def.configSchema.safeParse(cfg);
  if (!r.success) throw new EngineConfigError(`${def.id}: invalid config: ${r.error.message}`);
  return r.data;
}

/** CREATED → ACTIVE: builds the first state at server time `startedAt`. */
export function startSession<Cfg, S, A>(
  def: AnyDef<Cfg, S, A>,
  cfg: Cfg,
  seedHex: string,
  startedAt: ServerMs,
): Session<S, A> {
  const rng = new Rng(seedHex, def.id);
  const state = def.init(parseConfig(def, cfg), rng, startedAt);
  return {
    gameId: def.id,
    engineVersion: def.engineVersion,
    status: def.isTerminal(state) ? 'COMPLETED' : 'ACTIVE',
    startedAt,
    lastSeq: 0,
    rng: rng.counters(),
    state,
    log: [],
  };
}

function withState<S, A>(
  def: AnyDef<unknown, S, A>,
  session: Session<S, A>,
  state: S,
  rng: Rng,
  log: readonly LogEntry<A>[],
  lastSeq = session.lastSeq,
): Session<S, A> {
  return {
    ...session,
    status: def.isTerminal(state) ? 'COMPLETED' : 'ACTIVE',
    lastSeq,
    rng: rng.counters(),
    state,
    log,
  };
}

/** Fires every deadline due at or before `now`, each logged at its own time (03 §4). */
export function advance<Cfg, S, A>(
  def: AnyDef<Cfg, S, A>,
  cfg: Cfg,
  seedHex: string,
  session: Session<S, A>,
  now: ServerMs,
): { readonly session: Session<S, A>; readonly events: readonly GameEvent[] } {
  const rng = new Rng(seedHex, def.id, session.rng);
  let state = session.state;
  const log = session.log.slice();
  const events: GameEvent[] = [];
  for (
    let d = def.nextDeadline(cfg, state);
    !def.isTerminal(state) && d !== null && d <= now;
    d = def.nextDeadline(cfg, state)
  ) {
    const step = def.onDeadline(cfg, state, d, rng);
    state = step.state;
    events.push(...step.events);
    log.push({ kind: 'deadline', at: d });
  }
  if (log.length === session.log.length) return { session, events };
  return { session: withState(def as AnyDef<unknown, S, A>, session, state, rng, log), events };
}

/**
 * Validates and applies one client action at server time `now`, after catching up deadlines.
 * Rejected actions never change the game state and never enter the log (deadlines that were
 * due are still fired, because they happened regardless of the action).
 */
export function submitAction<Cfg, S, A>(
  def: AnyDef<Cfg, S, A>,
  cfg: Cfg,
  seedHex: string,
  session: Session<S, A>,
  input: { readonly seq: number; readonly action: unknown },
  now: ServerMs,
): Outcome<S, A> {
  const caught = advance(def, cfg, seedHex, session, now);
  const reject = (code: EngineError['code'], message: string): Outcome<S, A> => ({
    ok: false,
    error: engineError(code, message),
    session: caught.session,
    events: caught.events,
  });
  const s = caught.session;
  if (s.status !== 'ACTIVE') return reject('E_STATE', 'session is not active');
  if (input.seq !== s.lastSeq + 1) return reject('E_SEQ', `expected seq ${s.lastSeq + 1}`);
  // Schema is checked before the game's phase/late checks: either way the action is rejected unchanged.
  const parsed = def.actionSchema.safeParse(input.action);
  if (!parsed.success)
    return reject('E_SCHEMA', parsed.error.issues[0]?.message ?? 'invalid action');
  const action = parsed.data;
  const err = def.validate(cfg, s.state, action, now);
  if (err) return { ok: false, error: err, session: s, events: caught.events };
  const rng = new Rng(seedHex, def.id, s.rng);
  const step = def.apply(cfg, s.state, action, now, rng);
  const log = [...s.log, { kind: 'action' as const, seq: input.seq, at: now, action }];
  return {
    ok: true,
    session: withState(def as AnyDef<unknown, S, A>, s, step.state, rng, log, input.seq),
    events: [...caught.events, ...step.events],
  };
}

/**
 * Rebuilds a session from (config, seed, start time, log) alone (03 §7 step 2). Throws ReplayError
 * if the log could not have been produced live: an action that fails validation, a deadline that
 * was not due, or a due deadline that is missing before an action.
 */
export function replay<Cfg, S, A>(
  def: AnyDef<Cfg, S, A>,
  cfg: Cfg,
  seedHex: string,
  startedAt: ServerMs,
  log: readonly LogEntry<A>[],
): Session<S, A> {
  let session = startSession(def, cfg, seedHex, startedAt);
  for (const [i, entry] of log.entries()) {
    if (entry.kind === 'deadline') {
      const due = def.nextDeadline(cfg, session.state);
      if (session.status !== 'ACTIVE' || due !== entry.at) {
        throw new ReplayError(
          `log[${i}]: deadline at ${entry.at} but next deadline is ${String(due)}`,
        );
      }
      const rng = new Rng(seedHex, def.id, session.rng);
      const step = def.onDeadline(cfg, session.state, entry.at, rng);
      session = withState(def as AnyDef<unknown, S, A>, session, step.state, rng, [
        ...session.log,
        entry,
      ]);
      continue;
    }
    const due = def.nextDeadline(cfg, session.state);
    if (due !== null && due <= entry.at)
      throw new ReplayError(`log[${i}]: deadline ${due} missing before action`);
    const out = submitAction(
      def,
      cfg,
      seedHex,
      session,
      { seq: entry.seq, action: entry.action },
      entry.at,
    );
    if (!out.ok) throw new ReplayError(`log[${i}]: ${out.error.code} ${out.error.message}`);
    session = out.session;
  }
  return session;
}

/** Hash used for replay equality (GDD 00 §6 rule 1). */
export function sessionHash<S, A>(session: Session<S, A>): string {
  return hashValue(session);
}
