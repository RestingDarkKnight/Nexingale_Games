/**
 * Beat the Odds (GDD 07): stake a fraction of a session-local bankroll on events with offered odds.
 * Scored by log-growth regret against Kelly, so luck does not decide the skill score.
 * Points only: session-local, never purchasable, never carried over, never redeemable.
 */
import { z } from 'zod';

import {
  ONE,
  add,
  cmp,
  fromString,
  mul,
  rat,
  sub,
  toFixed,
  toNumber,
  toString,
  type Rat,
} from '../../core/rational';
import type { Rng } from '../../core/rng';
import {
  engineError,
  ms,
  type GameDefinition,
  type GameEvent,
  type ServerMs,
  type Step,
} from '../../types';
import { TEMPLATES, type Params, type TemplateId } from '../probability-arena/templates';
import { bestGrowth, growth, kellyFraction, roundPoints } from './kelly';

export const BEAT_THE_ODDS_ENGINE_VERSION = '0.1.0';

export type OddsLevel = 1 | 2 | 3 | 4;

export const oddsConfigSchema = z
  .object({
    level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    rounds: z.number().int().min(1).max(30),
    /** Starting bankroll in points (session-local). */
    bankroll: z.number().int().positive(),
    roundMs: z.number().int().positive(),
    /** Regret scale in round points = 100·exp(−ρ/scale) (GDD 07 §5: 0.02). */
    regretScale: z.number().positive(),
  })
  .strict();
export type OddsConfig = z.infer<typeof oddsConfigSchema>;

export function defaultOddsConfig(level: OddsLevel): OddsConfig {
  return {
    level,
    rounds: 15,
    bankroll: 1000,
    roundMs: level === 2 ? 90_000 : 45_000,
    regretScale: 0.02,
  };
}

export const oddsActionSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('bet'),
      i: z.number().int().nonnegative(),
      /** Stake as a whole percentage of the current bankroll; 0 = pass. */
      pct: z.number().int().min(0).max(100),
      /** Level 3: which outcome to back. */
      outcome: z.number().int().min(0).max(2).optional(),
    })
    .strict(),
  z.object({ type: z.literal('next'), i: z.number().int().nonnegative() }).strict(),
]);
export type OddsAction = z.infer<typeof oddsActionSchema>;

export interface Outcome {
  readonly label: string;
  /** True probability "n/d". Hidden before the bet on levels 2 and 4. */
  readonly p: string;
  /** Decimal odds in tenths, e.g. 22 = 2.2. */
  readonly oddsTenths: number;
}

export interface Round {
  readonly event: string;
  readonly outcomes: readonly Outcome[];
  /** Level 4: past evidence shown to the player. */
  readonly evidence: { readonly k: number; readonly n: number } | null;
  /** Probability the player should use: the truth (1–3) or the posterior mean (4). */
  readonly pBelief: readonly string[];
  /** Hidden draw deciding the result: uniform integer in [0, rollOf). */
  readonly roll: number;
  readonly rollOf: number;
}

export interface Resolved {
  readonly i: number;
  readonly pct: number;
  readonly outcome: number | null;
  readonly won: boolean | null;
  /** Index of the outcome that happened (level 3), or 0 = event happened / 1 = did not. */
  readonly happened: number;
  readonly points: number;
  readonly kellyPct: number;
  readonly kellyOutcome: number | null;
  readonly bankrollAfter: string;
  readonly timedOut: boolean;
}

export interface OddsState {
  readonly rounds: readonly Round[];
  readonly i: number;
  readonly phase: 'ROUND' | 'RESOLVED' | 'DONE';
  readonly phaseAt: ServerMs;
  readonly bankroll: string;
  /** A full-Kelly bettor on the same outcomes, for the comparison chart. */
  readonly kellyBankroll: string;
  readonly results: readonly Resolved[];
  readonly bust: boolean;
}

// ------------------------------------------------------------------ round generation

const b = (o: Outcome): Rat => rat(o.oddsTenths - 10, 10);
const pct = (r: Rat): string => `${toFixed(mul(r, rat(100)), 0)}%`;
const PUZZLES: readonly TemplateId[] = ['T1', 'T2', 'T9', 'T12'];

/** Odds near fair, with an edge from −15% to +30%, in tenths, always > 1.0. */
function offeredOdds(rng: Rng, p: Rat): number {
  const edge = rng.int('rounds', -15, 30);
  const fair = toNumber(p) > 0 ? 1 / toNumber(p) : 50;
  return Math.max(11, Math.min(500, Math.round(fair * (1 + edge / 100) * 10)));
}

function makeRound(rng: Rng, level: OddsLevel): Round {
  const s = 'rounds';
  if (level === 1) {
    const p = rat(5 * rng.int(s, 6, 14), 100);
    return single(rng, `An event happens with probability ${pct(p)}.`, p, p, null);
  }
  if (level === 2) {
    const id = rng.pick(s, PUZZLES);
    const t = TEMPLATES[id];
    for (;;) {
      const params: Params = rng.pick(s, t.params as readonly Params[]);
      const p = t.answer(params);
      if (cmp(p, rat(1, 20)) >= 0 && cmp(p, rat(19, 20)) <= 0) {
        const event = t
          .prompt(params)
          .replace(/ What is the probability (that |of )?/, ' Event: ')
          .replace(/\?$/, '.');
        return single(rng, event, p, p, null);
      }
    }
  }
  if (level === 3) {
    // Three mutually exclusive outcomes; probabilities are multiples of 5% summing to 100%.
    const a = rng.int(s, 1, 17);
    const bb = rng.int(s, 1, 18 - a);
    const parts = [a, bb, 20 - a - bb];
    const outcomes = parts.map((k, idx) => {
      const p = rat(k, 20);
      return {
        label: ['A', 'B', 'C'][idx] ?? '?',
        p: toString(p),
        oddsTenths: offeredOdds(rng, p),
      };
    });
    return {
      event: 'Exactly one of A, B or C will happen. Back at most one.',
      outcomes,
      evidence: null,
      pBelief: outcomes.map((o) => o.p),
      roll: rng.below('outcome', 20),
      rollOf: 20,
    };
  }
  // Level 4: p from a uniform prior (to 10^-6), then n past trials, then the outcome.
  const pMicro = rng.below(s, 1_000_000);
  const p = rat(pMicro, 1_000_000);
  const n = rng.int(s, 5, 20);
  let k = 0;
  for (let t = 0; t < n; t++) if (rng.below('past', 1_000_000) < pMicro) k++;
  const pBar = rat(k + 1, n + 2);
  const odds = Math.max(
    11,
    Math.min(60, Math.round((1 / toNumber(pBar)) * (1 + rng.int(s, -15, 30) / 100) * 10)),
  );
  return {
    event: `The same process happened ${k} times in ${n} past trials. Will it happen next time?`,
    outcomes: [{ label: 'Happens', p: toString(p), oddsTenths: odds }],
    evidence: { k, n },
    pBelief: [toString(pBar)],
    roll: rng.below('outcome', 1_000_000),
    rollOf: 1_000_000,
  };
}

function single(rng: Rng, event: string, p: Rat, belief: Rat, evidence: Round['evidence']): Round {
  return {
    event,
    outcomes: [{ label: 'Happens', p: toString(p), oddsTenths: offeredOdds(rng, p) }],
    evidence,
    pBelief: [toString(belief)],
    roll: rng.below('outcome', Number(p.d)),
    rollOf: Number(p.d),
  };
}

/** Which outcome happened: index into outcomes for level 3; for single events 0 = happened, 1 = not. */
function happenedIndex(round: Round): number {
  let cum = rat(0);
  for (const [idx, o] of round.outcomes.entries()) {
    cum = add(cum, fromString(o.p));
    if (cmp(rat(round.roll, round.rollOf), cum) < 0) return idx;
  }
  return round.outcomes.length === 1 ? 1 : round.outcomes.length - 1;
}

// ------------------------------------------------------------------ resolution

function resolve(
  cfg: OddsConfig,
  s: OddsState,
  pctStake: number,
  outcome: number | null,
  at: ServerMs,
  timedOut: boolean,
  events: GameEvent[],
): OddsState {
  const round = s.rounds[s.i];
  if (!round) throw new Error('beat_the_odds: no round');
  const opts = round.outcomes.map((o, idx) => ({
    p: toNumber(fromString(round.pBelief[idx] ?? o.p)),
    b: toNumber(b(o)),
  }));
  const best = bestGrowth(opts);
  const f = pctStake / 100;
  const backed = pctStake === 0 ? null : (outcome ?? 0);
  const backedOpt = backed === null ? null : opts[backed];
  const g = backedOpt ? growth(f, backedOpt.p, backedOpt.b) : 0;
  const points = roundPoints(best.g - g, cfg.regretScale);
  const happened = happenedIndex(round);
  const won = backed === null ? null : happened === backed;
  const stake = rat(pctStake, 100);
  const w = fromString(s.bankroll);
  const backedOutcome = backed === null ? null : round.outcomes[backed];
  const nextW =
    backedOutcome === undefined || backedOutcome === null
      ? w
      : won
        ? mul(w, add(ONE, mul(b(backedOutcome), stake)))
        : mul(w, sub(ONE, stake));
  // Kelly bettor at the exact f* (not rounded to 1%).
  const kw = fromString(s.kellyBankroll);
  const kOut = best.index === null ? null : round.outcomes[best.index];
  const kf = rat(Math.round(best.f * 1e6), 1e6);
  const nextKw =
    kOut === null || kOut === undefined
      ? kw
      : happened === best.index
        ? mul(kw, add(ONE, mul(b(kOut), kf)))
        : mul(kw, sub(ONE, kf));
  const result: Resolved = {
    i: s.i,
    pct: pctStake,
    outcome: backed,
    won,
    happened,
    points,
    kellyPct: Math.round(best.f * 1000) / 10,
    kellyOutcome: best.index,
    bankrollAfter: toString(nextW),
    timedOut,
  };
  events.push({ type: 'resolved', i: s.i, won, points } as GameEvent);
  const bust = cmp(nextW, ONE) < 0;
  const last = s.i + 1 >= s.rounds.length;
  return {
    ...s,
    phase: bust || last ? 'DONE' : 'RESOLVED',
    phaseAt: at,
    bankroll: toString(nextW),
    kellyBankroll: toString(nextKw),
    results: [...s.results, result],
    bust,
  };
}

// ------------------------------------------------------------------ view and result

export interface OddsView {
  readonly level: OddsLevel;
  readonly i: number;
  readonly rounds: number;
  readonly phase: OddsState['phase'];
  readonly deadline: ServerMs | null;
  readonly bankroll: string;
  readonly round: {
    readonly event: string;
    readonly outcomes: readonly {
      readonly label: string;
      readonly odds: string;
      readonly p: string | null;
    }[];
    readonly evidence: Round['evidence'];
  } | null;
  readonly last:
    (Resolved & { readonly p: readonly string[]; readonly pBelief: readonly string[] }) | null;
  readonly history: readonly Resolved[];
}

export interface OddsResult {
  /** Mean round points / 100; rounds lost to a bust count as 0. */
  readonly skill: number;
  readonly meanPoints: number;
  readonly finalBankroll: number;
  readonly kellyBankroll: number;
  readonly bust: boolean;
  readonly path: readonly { readonly you: number; readonly kelly: number }[];
}

export const beatTheOdds: GameDefinition<OddsConfig, OddsState, OddsAction, OddsView, OddsResult> =
  {
    id: 'beat_the_odds',
    engineVersion: BEAT_THE_ODDS_ENGINE_VERSION,
    configSchema: oddsConfigSchema,
    actionSchema: oddsActionSchema,

    init(cfg, rng, startedAt) {
      const rounds = Array.from({ length: cfg.rounds }, () => makeRound(rng, cfg.level));
      const w = toString(rat(cfg.bankroll));
      return {
        rounds,
        i: 0,
        phase: 'ROUND',
        phaseAt: startedAt,
        bankroll: w,
        kellyBankroll: w,
        results: [],
        bust: false,
      };
    },

    nextDeadline: (cfg, s) => (s.phase === 'ROUND' ? ms(s.phaseAt + cfg.roundMs) : null),

    onDeadline(cfg, s, at): Step<OddsState> {
      const events: GameEvent[] = [];
      return { state: resolve(cfg, s, 0, null, at, true, events), events };
    },

    validate(cfg, s, a) {
      if (s.phase === 'DONE') return engineError('E_PHASE', 'session is over');
      if (a.i !== s.i) return engineError('E_STALE', `current round is ${s.i}`);
      if (a.type === 'next')
        return s.phase === 'RESOLVED'
          ? null
          : engineError('E_PHASE', 'place a stake (or pass) first');
      if (s.phase !== 'ROUND') return engineError('E_ALREADY_BET', 'one stake per round');
      const n = s.rounds[s.i]?.outcomes.length ?? 1;
      if (cfg.level === 3 && a.pct > 0 && (a.outcome === undefined || a.outcome >= n)) {
        return engineError('E_OUTCOME', 'choose A, B or C');
      }
      if (cfg.level !== 3 && a.outcome !== undefined && a.outcome !== 0)
        return engineError('E_OUTCOME', 'single outcome');
      return null;
    },

    apply(cfg, s, a, now): Step<OddsState> {
      const events: GameEvent[] = [];
      if (a.type === 'next') {
        events.push({ type: 'round_served', i: s.i + 1 } as GameEvent);
        return { state: { ...s, i: s.i + 1, phase: 'ROUND', phaseAt: now }, events };
      }
      return {
        state: resolve(cfg, s, a.pct, a.pct === 0 ? null : (a.outcome ?? 0), now, false, events),
        events,
      };
    },

    isTerminal: (s) => s.phase === 'DONE',

    view(cfg, s) {
      const round = s.rounds[s.i];
      const showP = cfg.level === 1 || cfg.level === 3;
      const lastResult = s.results.at(-1);
      const lastRound = lastResult ? s.rounds[lastResult.i] : undefined;
      return {
        level: cfg.level,
        i: s.i,
        rounds: cfg.rounds,
        phase: s.phase,
        deadline: s.phase === 'ROUND' ? ms(s.phaseAt + cfg.roundMs) : null,
        bankroll: s.bankroll,
        round:
          round && s.phase === 'ROUND'
            ? {
                event: round.event,
                outcomes: round.outcomes.map((o) => ({
                  label: o.label,
                  odds: (o.oddsTenths / 10).toFixed(1),
                  p: showP ? o.p : null,
                })),
                evidence: round.evidence,
              }
            : null,
        last:
          lastResult && lastRound && s.phase !== 'ROUND'
            ? { ...lastResult, p: lastRound.outcomes.map((o) => o.p), pBelief: lastRound.pBelief }
            : null,
        history: s.results,
      };
    },

    score(cfg, s) {
      const total = s.results.reduce((n, r) => n + r.points, 0);
      const meanPoints = total / cfg.rounds;
      let kw = cfg.bankroll;
      const path = [{ you: cfg.bankroll, kelly: kw }];
      // Recompute the Kelly path for the chart from the stored results.
      let kellyW = rat(cfg.bankroll);
      for (const r of s.results) {
        const round = s.rounds[r.i];
        if (!round) continue;
        if (r.kellyOutcome !== null) {
          const o = round.outcomes[r.kellyOutcome];
          if (o) {
            const kf = rat(
              Math.round(
                kellyFraction(
                  toNumber(fromString(round.pBelief[r.kellyOutcome] ?? o.p)),
                  toNumber(b(o)),
                ) * 1e6,
              ),
              1e6,
            );
            kellyW =
              r.happened === r.kellyOutcome
                ? mul(kellyW, add(ONE, mul(b(o), kf)))
                : mul(kellyW, sub(ONE, kf));
          }
        }
        kw = toNumber(kellyW);
        path.push({ you: toNumber(fromString(r.bankrollAfter)), kelly: kw });
      }
      return {
        skill: meanPoints / 100,
        meanPoints,
        finalBankroll: toNumber(fromString(s.bankroll)),
        kellyBankroll: toNumber(fromString(s.kellyBankroll)),
        bust: s.bust,
        path,
      };
    },
  };
