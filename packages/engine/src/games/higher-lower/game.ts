/**
 * Higher or Lower (Play track): one shuffled 52-card deck, the next card is higher or lower than the
 * face-up one. Cards are dealt without replacement, so counting what has gone pays.
 *
 * Points: a right call scores 10 × multiplier, where the multiplier is the run of right calls so far
 * plus one, capped. A wrong call resets the run. A tie (same rank) is a push: no points, run kept.
 * Skill (luck-reduced): Σ P(win | your call) / Σ P(win | best call), from the cards still unseen.
 * Points only: session-local, never purchasable, never carried over, never redeemable.
 */
import { z } from 'zod';

import type { Rng } from '../../core/rng';
import { engineError, type GameDefinition, type GameEvent, type Step } from '../../types';

export const HIGHER_LOWER_ENGINE_VERSION = '1.0.0';

export const higherLowerConfigSchema = z
  .object({
    /** Calls per round; the deck allows at most 51. */
    calls: z.number().int().min(1).max(51),
    /** Easy shows how many unseen cards are higher, lower and equal. */
    showCounts: z.boolean(),
    /** Highest streak multiplier. */
    multiplierCap: z.number().int().min(1).max(10),
    /** 'full' = 52 cards; 'suit' = one suit of 13 (2..A), where counting matters most. */
    deck: z.enum(['full', 'suit']),
  })
  .strict();
export type HigherLowerConfig = z.infer<typeof higherLowerConfigSchema>;

/** Easy shows the counts; Standard is a full deck; Counter is one suit, so every card seen matters. */
export type HigherLowerLevel = 'easy' | 'standard' | 'counter';

export function defaultHigherLowerConfig(level: HigherLowerLevel = 'standard'): HigherLowerConfig {
  return level === 'counter'
    ? { calls: 12, showCounts: false, multiplierCap: 5, deck: 'suit' }
    : { calls: 20, showCounts: level === 'easy', multiplierCap: 5, deck: 'full' };
}

export const higherLowerActionSchema = z
  .object({
    type: z.literal('call'),
    i: z.number().int().nonnegative(),
    dir: z.enum(['higher', 'lower']),
  })
  .strict();
export type HigherLowerAction = z.infer<typeof higherLowerActionSchema>;
export type Direction = HigherLowerAction['dir'];

/** Card 0..51: rank = c % 13 + 2 (2..14, ace high), suit = ⌊c / 13⌋ (♠ ♥ ♦ ♣). */
export type Card = number;
export const rankOf = (c: Card): number => (c % 13) + 2;
export const suitOf = (c: Card): number => Math.floor(c / 13);
const RANK_LABEL = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
export const rankLabel = (rank: number): string => RANK_LABEL[rank - 2] ?? '?';

export interface Counts {
  readonly higher: number;
  readonly lower: number;
  readonly equal: number;
  readonly unseen: number;
}

/** How many unseen cards are higher, lower or equal in rank to `rank`. */
export function countsFor(rank: number, unseen: readonly Card[]): Counts {
  let higher = 0;
  let lower = 0;
  let equal = 0;
  for (const c of unseen) {
    const r = rankOf(c);
    if (r > rank) higher++;
    else if (r < rank) lower++;
    else equal++;
  }
  return { higher, lower, equal, unseen: unseen.length };
}

/** P(win | call) and the best call; ties between calls pick 'higher'. */
export function callOdds(k: Counts): {
  readonly pHigher: number;
  readonly pLower: number;
  readonly best: Direction;
  readonly pBest: number;
} {
  const n = k.unseen || 1;
  const pHigher = k.higher / n;
  const pLower = k.lower / n;
  return pHigher >= pLower
    ? { pHigher, pLower, best: 'higher', pBest: pHigher }
    : { pHigher, pLower, best: 'lower', pBest: pLower };
}

export interface Call {
  readonly i: number;
  readonly dir: Direction;
  readonly from: Card;
  readonly to: Card;
  readonly outcome: 'win' | 'loss' | 'push';
  readonly points: number;
  readonly multiplier: number;
  /** Chance the call would win, given the unseen cards at the time. */
  readonly pWin: number;
  readonly pBest: number;
  readonly best: Direction;
}

export interface HigherLowerState {
  /** The whole shuffled deck; deck[pos] is face up. Hidden by view(). */
  readonly deck: readonly Card[];
  readonly pos: number;
  readonly run: number;
  readonly calls: readonly Call[];
  /** cfg.calls, kept so isTerminal needs only the state. */
  readonly limit: number;
}

export interface HigherLowerView {
  readonly i: number;
  readonly calls: number;
  readonly card: Card;
  readonly run: number;
  readonly multiplier: number;
  readonly points: number;
  readonly counts: Counts | null;
  readonly last: Call | null;
  readonly history: readonly Call[];
  readonly done: boolean;
}

export interface HigherLowerResult {
  readonly points: number;
  readonly wins: number;
  readonly losses: number;
  readonly pushes: number;
  readonly bestRun: number;
  /** 0..1: Σ pWin / Σ pBest. 1 = every call was the better side. */
  readonly skill: number;
  /** Calls that picked the better side (or an equal one). */
  readonly bestCalls: number;
  readonly meanPWin: number;
  readonly meanPBest: number;
}

const multiplierFor = (cfg: HigherLowerConfig, run: number) => Math.min(run + 1, cfg.multiplierCap);

function resolveCall(
  cfg: HigherLowerConfig,
  s: HigherLowerState,
  dir: Direction,
): HigherLowerState {
  const from = s.deck[s.pos];
  const to = s.deck[s.pos + 1];
  if (from === undefined || to === undefined) throw new Error('higher_lower: deck exhausted');
  const k = countsFor(rankOf(from), s.deck.slice(s.pos + 1));
  const odds = callOdds(k);
  const rf = rankOf(from);
  const rt = rankOf(to);
  const outcome: Call['outcome'] =
    rt === rf ? 'push' : rt > rf === (dir === 'higher') ? 'win' : 'loss';
  const multiplier = multiplierFor(cfg, s.run);
  const points = outcome === 'win' ? 10 * multiplier : 0;
  const run = outcome === 'win' ? s.run + 1 : outcome === 'push' ? s.run : 0;
  const call: Call = {
    i: s.calls.length,
    dir,
    from,
    to,
    outcome,
    points,
    multiplier,
    pWin: dir === 'higher' ? odds.pHigher : odds.pLower,
    pBest: odds.pBest,
    best: odds.best,
  };
  return { ...s, pos: s.pos + 1, run, calls: [...s.calls, call] };
}

export const higherLower: GameDefinition<
  HigherLowerConfig,
  HigherLowerState,
  HigherLowerAction,
  HigherLowerView,
  HigherLowerResult
> = {
  id: 'higher_lower',
  engineVersion: HIGHER_LOWER_ENGINE_VERSION,
  configSchema: higherLowerConfigSchema,
  actionSchema: higherLowerActionSchema,

  init(cfg, rng: Rng) {
    const size = cfg.deck === 'suit' ? 13 : 52;
    const deck = rng.shuffle(
      'deck',
      Array.from({ length: size }, (_, c) => c),
    );
    return { deck, pos: 0, run: 0, calls: [], limit: Math.min(cfg.calls, size - 1) };
  },

  nextDeadline: () => null,
  onDeadline: (_cfg, s) => ({ state: s, events: [] }),

  validate(_cfg, s, a) {
    if (s.calls.length >= s.limit) return engineError('E_PHASE', 'round is over');
    if (a.i !== s.calls.length) return engineError('E_STALE', `current call is ${s.calls.length}`);
    return null;
  },

  apply(cfg, s, a): Step<HigherLowerState> {
    const state = resolveCall(cfg, s, a.dir);
    const last = state.calls.at(-1);
    const events: GameEvent[] = [
      { type: 'called', i: a.i, outcome: last?.outcome, points: last?.points } as GameEvent,
    ];
    return { state, events };
  },

  isTerminal: (s) => s.calls.length >= s.limit,

  view(cfg, s) {
    const card = s.deck[s.pos] ?? 0;
    const done = s.calls.length >= s.limit;
    return {
      i: s.calls.length,
      calls: s.limit,
      card,
      run: s.run,
      multiplier: multiplierFor(cfg, s.run),
      points: s.calls.reduce((n, c) => n + c.points, 0),
      counts: cfg.showCounts && !done ? countsFor(rankOf(card), s.deck.slice(s.pos + 1)) : null,
      last: s.calls.at(-1) ?? null,
      history: s.calls,
      done,
    };
  },

  score(_cfg, s) {
    let wins = 0;
    let losses = 0;
    let pushes = 0;
    let bestRun = 0;
    let run = 0;
    let sumP = 0;
    let sumBest = 0;
    let bestCalls = 0;
    for (const c of s.calls) {
      if (c.outcome === 'win') {
        wins++;
        run++;
        bestRun = Math.max(bestRun, run);
      } else if (c.outcome === 'loss') {
        losses++;
        run = 0;
      } else pushes++;
      sumP += c.pWin;
      sumBest += c.pBest;
      if (c.pWin >= c.pBest - 1e-12) bestCalls++;
    }
    const n = s.calls.length || 1;
    return {
      points: s.calls.reduce((t, c) => t + c.points, 0),
      wins,
      losses,
      pushes,
      bestRun,
      skill: sumBest > 0 ? sumP / sumBest : 1,
      bestCalls,
      meanPWin: sumP / n,
      meanPBest: sumBest / n,
    };
  },
};
