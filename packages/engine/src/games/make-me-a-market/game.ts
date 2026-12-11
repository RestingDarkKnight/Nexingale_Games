/**
 * Make Me a Market (GDD 03), implemented as a GameDefinition (architecture/03 §3).
 *
 * Fixed quote size s = 1 (GDD 03 §13 Q1 is still open; size choice would be an Expert option).
 * Random streams: `cards` (Fisher–Yates over the 52-card deck, first N dealt), `arrivals`
 * (per arrival: informed? then buyer/seller) and `noise_tolerance` (per arrival: u = raw/2^256·U).
 * Every arrival draws from all three in the same order whatever the player quoted, so a shared
 * seed gives every player the same cards and the same customers (GDD 03 §4).
 *
 * Phases: QUOTING(t) → lock or timer → fills processed at once → REVEAL(t) (card t shown) →
 * next or timer → QUOTING(t+1) … REVEAL(N) → DONE (settled at V).
 */
import { z } from 'zod';

import {
  add,
  fromString,
  mul,
  rat,
  sub,
  sum,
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
import {
  bestQuote,
  cardInfo,
  cardValue,
  likelihood,
  pmfMean,
  quoteError,
  ratOf,
  reweight,
  roundEv,
  valuePmf,
  type Best,
  type Market,
  type Outcome,
  type Pmf,
  type Quote,
} from './math';

export const MAKE_ME_A_MARKET_ENGINE_VERSION = '0.1.0';

// ------------------------------------------------------------------ config

const levelSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
export type MarketLevel = z.infer<typeof levelSchema>;

export const marketConfigSchema = z
  .object({
    level: levelSchema,
    /** N cards in V (5, Expert 8). */
    cards: z.number().int().min(2).max(10),
    /** α, the informed share, in tenths (0.2 → 2) so draws stay exact. */
    alphaTenths: z.number().int().min(0).max(10),
    /** Inventory limit L. */
    limit: z.number().int().min(1).max(20),
    /** Customers per round m. */
    arrivals: z.number().int().min(1).max(10),
    quoteMs: z.number().int().positive(),
    /** REVEAL auto-advances after this long. */
    revealMs: z.number().int().positive(),
    graceMs: z.number().int().nonnegative(),
    /** Level 1 shows F_t, σ_t and the flow-adjusted fair value. */
    hints: z.boolean(),
  })
  .strict();

export type MarketConfig = z.infer<typeof marketConfigSchema>;

/** GDD 03 §9. */
export function defaultMarketConfig(level: MarketLevel): MarketConfig {
  const base = { level, revealMs: 20_000, graceMs: 1_500 };
  switch (level) {
    case 1:
      return {
        ...base,
        cards: 5,
        alphaTenths: 1,
        limit: 10,
        arrivals: 3,
        quoteMs: 30_000,
        hints: true,
      };
    case 2:
      return {
        ...base,
        cards: 5,
        alphaTenths: 2,
        limit: 5,
        arrivals: 3,
        quoteMs: 20_000,
        hints: false,
      };
    case 3:
      return {
        ...base,
        cards: 5,
        alphaTenths: 3,
        limit: 5,
        arrivals: 3,
        quoteMs: 15_000,
        hints: false,
      };
    case 4:
      return {
        ...base,
        cards: 8,
        alphaTenths: 3,
        limit: 3,
        arrivals: 4,
        quoteMs: 10_000,
        hints: false,
      };
  }
}

export const marketOf = (cfg: MarketConfig): Market => ({
  alpha: cfg.alphaTenths / 10,
  limit: cfg.limit,
  arrivals: cfg.arrivals,
});

// ------------------------------------------------------------------ actions

const price = z.number();

export const marketActionSchema = z.discriminatedUnion('type', [
  /** Sets or amends the pending quote. Both sides are required (E_ONE_SIDED is a schema error). */
  z
    .object({
      type: z.literal('quote'),
      round: z.number().int().nonnegative(),
      bid: price,
      ask: price,
    })
    .strict(),
  z.object({ type: z.literal('lock'), round: z.number().int().nonnegative() }).strict(),
  z.object({ type: z.literal('next'), round: z.number().int().nonnegative() }).strict(),
]);

export type MarketAction = z.infer<typeof marketActionSchema>;

// ------------------------------------------------------------------ state

export type MarketPhase = 'QUOTING' | 'REVEAL' | 'DONE';

export interface Arrival {
  readonly informed: boolean;
  /** What the customer wanted to do. */
  readonly wants: 'buy' | 'sell';
  /** What happened: "buy" = customer bought at the ask (player sold). */
  readonly outcome: Outcome;
  /** Trade price, or null on a pass. */
  readonly price: number | null;
  readonly invBefore: number;
}

export interface RoundRecord {
  readonly t: number;
  /** The locked quote, or null when the timer ran out with no quote (no trading). */
  readonly quote: Quote | null;
  /** Card-based F_t "n/d" and U_t at the time of quoting. */
  readonly fair: string;
  readonly u: number;
  readonly invStart: number;
  readonly invEnd: number;
  readonly cashEnd: number;
  readonly arrivals: readonly Arrival[];
}

export interface MarketState {
  /** Deck indices 0..51 of the N dealt cards (value = ⌊i/4⌋ + 1). Secret until revealed. */
  readonly deal: readonly number[];
  /** Current round t, 0-based. */
  readonly round: number;
  readonly phase: MarketPhase;
  readonly phaseAt: ServerMs;
  readonly pending: Quote | null;
  /** Times of quote actions in the last second, for the amend-rate check. */
  readonly amends: readonly ServerMs[];
  readonly cash: number;
  readonly inv: number;
  readonly rounds: readonly RoundRecord[];
}

// ------------------------------------------------------------------ rules

const values = (state: MarketState, k: number) => state.deal.slice(0, k).map(cardValue);
export const settlementValue = (state: MarketState): number =>
  state.deal.reduce((s, i) => s + cardValue(i), 0);

/** Card information before round t. */
export const infoAt = (cfg: MarketConfig, state: MarketState, t: number) =>
  cardInfo(values(state, t), cfg.cards);

const TWO_256 = 1n << 256n;

/** Noise customer trades iff the price is within their tolerance u = raw/2^256·U, exactly. */
function withinTolerance(gap: Rat, u: number, raw: bigint): boolean {
  // gap ≤ raw·U/2^256  ⇔  gap.n·2^256·2 ≤ raw·(2U)·gap.d
  return gap.n * TWO_256 * 2n <= raw * BigInt(Math.round(u * 2)) * gap.d;
}

function closeRound(
  cfg: MarketConfig,
  state: MarketState,
  quote: Quote | null,
  at: ServerMs,
  rng: Rng,
  events: GameEvent[],
): MarketState {
  const t = state.round;
  const info = infoAt(cfg, state, t);
  const V = settlementValue(state);
  let inv = state.inv;
  let cash = state.cash;
  const arrivals: Arrival[] = [];
  for (let k = 0; k < cfg.arrivals; k++) {
    const informed = rng.below('arrivals', 10) < cfg.alphaTenths;
    const wants = rng.below('arrivals', 2) === 0 ? ('buy' as const) : ('sell' as const);
    const tol = rng.raw('noise_tolerance');
    const invBefore = inv;
    let outcome: Outcome = 'pass';
    if (quote) {
      const canSell = inv - 1 >= -cfg.limit;
      const canBuy = inv + 1 <= cfg.limit;
      if (informed) {
        if (V > quote.ask && canSell) outcome = 'buy';
        else if (V < quote.bid && canBuy) outcome = 'sell';
      } else if (wants === 'buy') {
        if (canSell && withinTolerance(sub(ratOf(quote.ask), info.fair), info.u, tol))
          outcome = 'buy';
      } else if (canBuy && withinTolerance(sub(info.fair, ratOf(quote.bid)), info.u, tol)) {
        outcome = 'sell';
      }
    }
    let px: number | null = null;
    if (quote && outcome === 'buy') {
      px = quote.ask;
      inv -= 1;
      cash += quote.ask;
    } else if (quote && outcome === 'sell') {
      px = quote.bid;
      inv += 1;
      cash -= quote.bid;
    }
    arrivals.push({ informed, wants, outcome, price: px, invBefore });
  }
  events.push({ type: 'round_closed', round: t, card: state.deal[t], inv, cash } as GameEvent);
  return {
    ...state,
    phase: 'REVEAL',
    phaseAt: at,
    pending: null,
    amends: [],
    inv,
    cash,
    rounds: [
      ...state.rounds,
      {
        t,
        quote,
        fair: toString(info.fair),
        u: info.u,
        invStart: state.inv,
        invEnd: inv,
        cashEnd: cash,
        arrivals,
      },
    ],
  };
}

function advanceRound(cfg: MarketConfig, state: MarketState, at: ServerMs, events: GameEvent[]) {
  if (state.round + 1 >= cfg.cards) {
    events.push({ type: 'settled', value: settlementValue(state) } as GameEvent);
    return { ...state, phase: 'DONE' as const, phaseAt: at };
  }
  events.push({ type: 'round_open', round: state.round + 1 } as GameEvent);
  return { ...state, round: state.round + 1, phase: 'QUOTING' as const, phaseAt: at };
}

/**
 * Distribution of V before round t given the cards AND the order flow seen in rounds < t
 * (GDD 03 §7, "order flow is information").
 */
export function posteriorAt(cfg: MarketConfig, state: MarketState, t: number): Pmf {
  const mk = marketOf(cfg);
  const cardsPmf = valuePmf(values(state, t), cfg.cards);
  const past = state.rounds.filter((r) => r.t < t && r.quote !== null);
  if (past.length === 0) return cardsPmf;
  return reweight(cardsPmf, (v) => {
    let w = 1;
    for (const r of past) {
      const fair = toNumber(fromString(r.fair));
      for (const a of r.arrivals) {
        w *= likelihood(v, a.outcome, r.quote as Quote, a.invBefore, fair, r.u, mk);
      }
    }
    return w;
  });
}

export interface RoundAnalysis {
  readonly t: number;
  readonly fair: number;
  readonly sigma: number;
  readonly u: number;
  /** E[V | cards and flow so far]. */
  readonly flowFair: number;
  readonly quote: Quote | null;
  /** EV_t of the player's quote from their information and inventory (0 with no quote). */
  readonly ev: number;
  readonly best: Best;
}

/** EV and benchmark of round t (needs round t closed; deterministic, safe for the client). */
export function analyseRound(cfg: MarketConfig, state: MarketState, t: number): RoundAnalysis {
  const rec = state.rounds[t];
  if (!rec) throw new Error(`make_me_a_market: round ${t} is not closed`);
  const info = infoAt(cfg, state, t);
  const pmf = posteriorAt(cfg, state, t);
  const fair = toNumber(info.fair);
  const mk = marketOf(cfg);
  return {
    t,
    fair,
    sigma: info.sigma,
    u: info.u,
    flowFair: pmfMean(pmf),
    quote: rec.quote,
    ev: rec.quote ? roundEv(pmf, fair, info.u, rec.quote, rec.invStart, mk) : 0,
    best: bestQuote(pmf, fair, info.u, rec.invStart, mk, cfg.cards),
  };
}

// ------------------------------------------------------------------ view

export interface MarketView {
  readonly level: MarketLevel;
  readonly cards: number;
  readonly round: number;
  readonly phase: MarketPhase;
  /** Advisory countdown target (server clock). */
  readonly deadline: ServerMs | null;
  /** Deck indices revealed so far. */
  readonly revealed: readonly number[];
  readonly pending: Quote | null;
  readonly cash: number;
  readonly inv: number;
  readonly limit: number;
  readonly arrivalsPerRound: number;
  /** Max width W_t = 2U_t for the current round. */
  readonly maxWidth: number;
  readonly maxPrice: number;
  /** Level 1 only. */
  readonly hints: {
    readonly fair: number;
    readonly sigma: number;
    readonly flowFair: number;
  } | null;
  /** The tape; `informed` is shown only once the game is settled. */
  readonly tape: readonly (Omit<RoundRecord, 'arrivals'> & {
    readonly arrivals: readonly (Omit<Arrival, 'informed'> & { readonly informed?: boolean })[];
  })[];
  /** Settlement value, once DONE. */
  readonly value: number | null;
}

function nextDeadline(cfg: MarketConfig, state: MarketState): ServerMs | null {
  switch (state.phase) {
    case 'QUOTING':
      return ms(state.phaseAt + cfg.quoteMs + cfg.graceMs);
    case 'REVEAL':
      return ms(state.phaseAt + cfg.revealMs);
    case 'DONE':
      return null;
  }
}

function view(cfg: MarketConfig, state: MarketState): MarketView {
  const t = state.round;
  const shown = state.phase === 'QUOTING' ? t : Math.min(cfg.cards, t + 1);
  const info = infoAt(cfg, state, Math.min(t, cfg.cards - 1));
  const done = state.phase === 'DONE';
  return {
    level: cfg.level,
    cards: cfg.cards,
    round: t,
    phase: state.phase,
    deadline:
      state.phase === 'QUOTING' ? ms(state.phaseAt + cfg.quoteMs) : nextDeadline(cfg, state),
    revealed: state.deal.slice(0, shown),
    pending: state.pending,
    cash: state.cash,
    inv: state.inv,
    limit: cfg.limit,
    arrivalsPerRound: cfg.arrivals,
    maxWidth: 2 * info.u,
    maxPrice: 13 * cfg.cards + 5,
    hints:
      cfg.hints && state.phase === 'QUOTING'
        ? {
            fair: toNumber(info.fair),
            sigma: info.sigma,
            flowFair: pmfMean(posteriorAt(cfg, state, t)),
          }
        : null,
    tape: state.rounds.map((r) => ({
      ...r,
      arrivals: r.arrivals.map(({ informed, ...a }) => (done ? { ...a, informed } : a)),
    })),
    value: done ? settlementValue(state) : null,
  };
}

// ------------------------------------------------------------------ result

export interface MarketResult {
  /** Realised P&L Π = C + I·V, rounded to 4 dp (GDD 00 §9). */
  readonly pnl: number;
  readonly pnlExact: string;
  readonly value: number;
  readonly cash: number;
  readonly inv: number;
  readonly trades: number;
  /** A5: Σ d(F_τ − p). */
  readonly spreadCapture: number;
  /** A5: Σ d(V − F_τ). */
  readonly adverseSelection: number;
  /** A6: Σ I_t(F_{t+1} − F_t). */
  readonly inventoryPnl: number;
  readonly evScore: number;
  readonly benchmark: number;
  /** EV score / benchmark (can be negative). */
  readonly skill: number;
  /** clip(skill, 0, 1) for the rating. */
  readonly ratingS: number;
  readonly rounds: readonly RoundAnalysis[];
}

const round4 = (x: number) => Math.round(x * 1e4) / 1e4;

function score(cfg: MarketConfig, state: MarketState): MarketResult {
  if (state.phase !== 'DONE') throw new Error('make_me_a_market: score() needs a settled game');
  const V = settlementValue(state);
  const Vr = rat(V);
  const pnl = add(ratOf(state.cash), mul(rat(state.inv), Vr));
  const fairs = state.rounds.map((r) => fromString(r.fair));
  const spread: Rat[] = [];
  const adverse: Rat[] = [];
  let trades = 0;
  for (const r of state.rounds) {
    const F = fromString(r.fair);
    for (const a of r.arrivals) {
      if (a.price === null) continue;
      trades += 1;
      const d = rat(a.outcome === 'sell' ? 1 : -1);
      spread.push(mul(d, sub(F, ratOf(a.price))));
      adverse.push(mul(d, sub(Vr, F)));
    }
  }
  const invPnl = sum(
    state.rounds.map((r, t) => mul(rat(r.invEnd), sub(fairs[t + 1] ?? Vr, fairs[t] ?? Vr))),
  );
  const rounds = state.rounds.map((_, t) => analyseRound(cfg, state, t));
  const evScore = rounds.reduce((s, r) => s + r.ev, 0);
  const benchmark = rounds.reduce((s, r) => s + r.best.ev, 0);
  const skill = benchmark > 0 ? evScore / benchmark : 0;
  return {
    pnl: Number(toFixed(pnl, 4)),
    pnlExact: toString(pnl),
    value: V,
    cash: state.cash,
    inv: state.inv,
    trades,
    spreadCapture: toNumber(sum(spread)),
    adverseSelection: toNumber(sum(adverse)),
    inventoryPnl: toNumber(invPnl),
    evScore: round4(evScore),
    benchmark: round4(benchmark),
    skill: round4(skill),
    ratingS: round4(Math.min(1, Math.max(0, skill))),
    rounds,
  };
}

// ------------------------------------------------------------------ definition

const DECK = Array.from({ length: 52 }, (_, i) => i);

export const makeMeAMarket: GameDefinition<
  MarketConfig,
  MarketState,
  MarketAction,
  MarketView,
  MarketResult
> = {
  id: 'make_me_a_market',
  engineVersion: MAKE_ME_A_MARKET_ENGINE_VERSION,
  configSchema: marketConfigSchema,
  actionSchema: marketActionSchema,

  init(cfg, rng, startedAt) {
    const deal = rng.shuffle('cards', DECK).slice(0, cfg.cards);
    return {
      deal,
      round: 0,
      phase: 'QUOTING',
      phaseAt: startedAt,
      pending: null,
      amends: [],
      cash: 0,
      inv: 0,
      rounds: [],
    };
  },

  nextDeadline,

  onDeadline(cfg, state, at, rng): Step<MarketState> {
    const events: GameEvent[] = [];
    if (state.phase === 'QUOTING')
      return { state: closeRound(cfg, state, state.pending, at, rng, events), events };
    if (state.phase === 'REVEAL') return { state: advanceRound(cfg, state, at, events), events };
    return { state, events };
  },

  validate(cfg, state, action, now) {
    if (state.phase === 'DONE') return engineError('E_PHASE', 'the market has settled');
    if (action.round !== state.round)
      return engineError('E_STALE_ROUND', `current round is ${state.round}`);
    if (action.type === 'next')
      return state.phase === 'REVEAL' ? null : engineError('E_PHASE', 'lock a quote first');
    if (state.phase !== 'QUOTING') return engineError('E_PHASE', 'quotes are closed this round');
    if (now > state.phaseAt + cfg.quoteMs + cfg.graceMs)
      return engineError('E_LATE', 'time ran out for this round');
    if (action.type === 'lock')
      return state.pending ? null : engineError('E_NO_QUOTE', 'set a bid and an ask first');
    const err = quoteError(action, infoAt(cfg, state, state.round).u, cfg.cards);
    if (err) {
      const msg: Record<string, string> = {
        E_TICK: 'prices must be multiples of 0.5',
        E_CROSSED: 'the bid must be below the ask',
        E_TOO_WIDE: 'the spread is wider than this round allows',
        E_RANGE: 'price out of range',
      };
      return engineError(err as `E_${string}`, msg[err] ?? err);
    }
    if (state.amends.filter((x) => now - x < 1000).length >= 5)
      return engineError('E_RATE', 'too many amends per second');
    return null;
  },

  apply(cfg, state, action, now, rng): Step<MarketState> {
    const events: GameEvent[] = [];
    switch (action.type) {
      case 'quote':
        return {
          state: {
            ...state,
            pending: { bid: action.bid, ask: action.ask },
            amends: [...state.amends.filter((x) => now - x < 1000), now],
          },
          events,
        };
      case 'lock':
        return { state: closeRound(cfg, state, state.pending, now, rng, events), events };
      case 'next':
        return { state: advanceRound(cfg, state, now, events), events };
    }
  },

  isTerminal: (state) => state.phase === 'DONE',
  view,
  score,
};
