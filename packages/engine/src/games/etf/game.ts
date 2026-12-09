/**
 * ETF Arbitrage Challenge (GDD 04), implemented as a GameDefinition (architecture/03 §3).
 *
 * Tick-driven: each tick has a deadline (the lazy clock); the player can also end a tick early.
 * The price path is drawn at start (see market.ts) and the view only reveals ticks ≤ the current
 * one. Every operation is a balanced double entry between the player, the market maker (MM) and
 * the issuer, so identities E1–E5 hold by construction and are checked in tests.
 *
 * Units: prices and cash are integer milli (1 = 0.001); quantities are whole shares.
 */
import { z } from 'zod';

import {
  engineError,
  ms,
  type EngineError,
  type GameDefinition,
  type GameEvent,
  type ServerMs,
  type Step,
} from '../../types';
import {
  at,
  band,
  compQuote,
  createProfit,
  drawPath,
  etfQuote,
  nav,
  redeemProfit,
  type Component,
  type PricePath,
} from './market';

export const ETF_ENGINE_VERSION = '0.1.0';

// ------------------------------------------------------------------ config

const componentSchema = z
  .object({
    id: z.string().regex(/^[A-Z]$/),
    q: z.number().int().positive(),
    start: z.number().int().positive().multipleOf(50),
    sigma: z.number().int().nonnegative(),
  })
  .strict();

export const etfConfigSchema = z
  .object({
    level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    components: z.array(componentSchema).min(1).max(8),
    cu: z.number().int().positive(),
    cashK: z.number().int().nonnegative(),
    feeCreate: z.number().int().nonnegative(),
    feeRedeem: z.number().int().nonnegative(),
    compHalfSpread: z.number().int().nonnegative().multipleOf(50),
    etfHalfSpread: z.number().int().nonnegative().multipleOf(50),
    displaySize: z.number().int().positive(),
    ticks: z.number().int().min(1).max(200),
    tickMs: z.number().int().positive(),
    rho: z.number().min(0).max(1),
    epsSd: z.number().int().nonnegative(),
    shockBp: z.number().int().min(0).max(10_000),
    shockSize: z.number().int().nonnegative(),
    limitComponent: z.number().int().positive(),
    limitEtf: z.number().int().positive(),
    /** Risk-charge weight κ (GDD 04 §6). */
    kappa: z.number().min(0),
    /** Short-borrow fee per share per tick, milli (Expert: 10). */
    borrowFee: z.number().int().nonnegative(),
    showBand: z.boolean(),
    showNav: z.boolean(),
    packages: z.boolean(),
  })
  .strict();

export type EtfConfig = z.infer<typeof etfConfigSchema>;
export type EtfLevel = EtfConfig['level'];

const BASE_COMPONENTS: Component[] = [
  { id: 'A', q: 4, start: 50_000, sigma: 200 },
  { id: 'B', q: 2, start: 120_000, sigma: 400 },
  { id: 'C', q: 5, start: 30_000, sigma: 150 },
];
/** Expert's extra two components are not in the GDD; proposal (KNOWN_LIMITATIONS.md). */
const EXPERT_EXTRA: Component[] = [
  { id: 'D', q: 3, start: 40_000, sigma: 250 },
  { id: 'E', q: 1, start: 200_000, sigma: 500 },
];

/** GDD 04 §2 and §8 defaults by level. */
export function defaultEtfConfig(level: EtfLevel): EtfConfig {
  const row = {
    1: { shockBp: 1200, showBand: true, showNav: true, packages: true, kappa: 0, tickMs: 8000 },
    2: { shockBp: 800, showBand: true, showNav: true, packages: true, kappa: 0.5, tickMs: 6000 },
    3: { shockBp: 600, showBand: false, showNav: true, packages: false, kappa: 1, tickMs: 5000 },
    4: { shockBp: 500, showBand: false, showNav: false, packages: false, kappa: 1, tickMs: 4000 },
  }[level];
  return {
    level,
    components: level === 4 ? [...BASE_COMPONENTS, ...EXPERT_EXTRA] : BASE_COMPONENTS,
    cu: 10,
    cashK: 20_000,
    feeCreate: 3_000,
    feeRedeem: 3_000,
    compHalfSpread: 100,
    etfHalfSpread: 50,
    displaySize: 20,
    ticks: 30,
    rho: 0.7,
    epsSd: 150,
    shockSize: 600,
    limitComponent: 200,
    limitEtf: 100,
    borrowFee: level === 4 ? 10 : 0,
    ...row,
  };
}

// ------------------------------------------------------------------ actions

const tickField = z.number().int().nonnegative();
const qty = z.number().int().positive().max(1_000_000);

export const etfActionSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('trade'),
      tick: tickField,
      instrument: z.string().min(1).max(8),
      side: z.enum(['buy', 'sell']),
      qty,
    })
    .strict(),
  z.object({ type: z.literal('create'), tick: tickField, units: qty }).strict(),
  z.object({ type: z.literal('redeem'), tick: tickField, units: qty }).strict(),
  z
    .object({
      type: z.literal('package'),
      tick: tickField,
      kind: z.enum(['create', 'redeem']),
      units: qty,
    })
    .strict(),
  z.object({ type: z.literal('end_tick'), tick: tickField }).strict(),
]);

export type EtfAction = z.infer<typeof etfActionSchema>;

// ------------------------------------------------------------------ state

/** Positions are indexed by instrument: components in config order, then the ETF last. */
export interface Account {
  readonly cash: number;
  readonly pos: readonly number[];
}

export interface Ledger {
  readonly player: Account;
  readonly mm: Account;
  readonly issuer: Account;
}

export interface TickRecord {
  readonly tick: number;
  /** One-tick risk r_t at the close of the tick (price units, not milli). */
  readonly risk: number;
  readonly created: number;
  readonly redeemed: number;
  readonly borrowPaid: number;
}

export interface EtfState {
  readonly path: PricePath;
  readonly tick: number;
  readonly phase: 'OPEN' | 'DONE';
  readonly tickAt: ServerMs;
  /** Remaining displayed size this tick, per instrument. */
  readonly bidSize: readonly number[];
  readonly askSize: readonly number[];
  readonly ledger: Ledger;
  /** CUs created / redeemed during the current tick. */
  readonly created: number;
  readonly redeemed: number;
  readonly closed: readonly TickRecord[];
  readonly trades: number;
}

// ------------------------------------------------------------------ helpers

const etfIndex = (cfg: EtfConfig): number => cfg.components.length;
const instrumentIds = (cfg: EtfConfig): string[] => [...cfg.components.map((c) => c.id), 'ETF'];

const midsAt = (state: EtfState, t = state.tick): readonly number[] => {
  const m = state.path.mids[t];
  if (!m) throw new RangeError(`etf: no tick ${t}`);
  return m;
};
const etfMidAt = (state: EtfState, t = state.tick): number => at(state.path.etf, t);

function flatAccount(n: number): Account {
  return { cash: 0, pos: new Array<number>(n).fill(0) };
}

type Draft = {
  -readonly [K in keyof EtfState]: EtfState[K];
};

/** Moves `q` of instrument j and `cash` (milli) between two ledger accounts: a balanced entry. */
function transfer(
  ledger: Ledger,
  from: keyof Ledger,
  to: keyof Ledger,
  j: number,
  q: number,
  cash: number,
): Ledger {
  const move = (a: Account, dq: number, dc: number): Account => ({
    cash: a.cash + dc,
    pos: a.pos.map((p, k) => (k === j ? p + dq : p)),
  });
  const next = { ...ledger };
  // `to` receives q of j and pays `cash`; `from` delivers q and receives `cash`.
  next[from] = move(next[from], -q, cash);
  next[to] = move(next[to], q, -cash);
  return next;
}

function cashOnly(ledger: Ledger, from: keyof Ledger, to: keyof Ledger, cash: number): Ledger {
  return {
    ...ledger,
    [from]: { ...ledger[from], cash: ledger[from].cash - cash },
    [to]: { ...ledger[to], cash: ledger[to].cash + cash },
  };
}

// ------------------------------------------------------------------ execution

type Result = { ok: true; state: Draft } | { ok: false; error: EngineError };
const fail = (code: `E_${string}`, message: string): Result => ({
  ok: false,
  error: engineError(code, message),
});

function checkLimit(cfg: EtfConfig, j: number, newPos: number): EngineError | null {
  const lim = j === etfIndex(cfg) ? cfg.limitEtf : cfg.limitComponent;
  return Math.abs(newPos) > lim
    ? engineError('E_LIMIT', `position limit is ${lim} shares in ${instrumentIds(cfg)[j] ?? ''}`)
    : null;
}

function trade(cfg: EtfConfig, s: Draft, j: number, side: 'buy' | 'sell', q: number): Result {
  const isEtf = j === etfIndex(cfg);
  const mid = isEtf ? etfMidAt(s) : at(midsAt(s), j);
  const quote = isEtf ? etfQuote(cfg, mid) : compQuote(cfg, mid);
  const sizes = side === 'buy' ? s.askSize : s.bidSize;
  if (q > at(sizes, j)) return fail('E_SIZE', `only ${at(sizes, j)} shares shown at that price`);
  const newPos = at(s.ledger.player.pos, j) + (side === 'buy' ? q : -q);
  const lim = checkLimit(cfg, j, newPos);
  if (lim) return { ok: false, error: lim };
  const price = side === 'buy' ? quote.ask : quote.bid;
  const ledger =
    side === 'buy'
      ? transfer(s.ledger, 'mm', 'player', j, q, q * price)
      : transfer(s.ledger, 'player', 'mm', j, q, q * price);
  const left = sizes.map((v, k) => (k === j ? v - q : v));
  return {
    ok: true,
    state: {
      ...s,
      ledger,
      trades: s.trades + 1,
      ...(side === 'buy' ? { askSize: left } : { bidSize: left }),
    },
  };
}

function create(cfg: EtfConfig, s: Draft, k: number): Result {
  const e = etfIndex(cfg);
  if (cfg.components.some((c, i) => at(s.ledger.player.pos, i) < k * c.q)) {
    return fail('E_NO_BASKET', `creating ${k} unit(s) needs the whole basket in inventory`);
  }
  const lim = checkLimit(cfg, e, at(s.ledger.player.pos, e) + k * cfg.cu);
  if (lim) return { ok: false, error: lim };
  let ledger = s.ledger;
  cfg.components.forEach((c, i) => (ledger = transfer(ledger, 'player', 'issuer', i, k * c.q, 0)));
  ledger = cashOnly(ledger, 'player', 'issuer', k * (cfg.cashK + cfg.feeCreate));
  ledger = transfer(ledger, 'issuer', 'player', e, k * cfg.cu, 0);
  return { ok: true, state: { ...s, ledger, created: s.created + k } };
}

function redeem(cfg: EtfConfig, s: Draft, k: number): Result {
  const e = etfIndex(cfg);
  if (at(s.ledger.player.pos, e) < k * cfg.cu) {
    return fail('E_NO_ETF', `redeeming ${k} unit(s) needs ${k * cfg.cu} ETF shares`);
  }
  for (const [i, c] of cfg.components.entries()) {
    const lim = checkLimit(cfg, i, at(s.ledger.player.pos, i) + k * c.q);
    if (lim) return { ok: false, error: lim };
  }
  let ledger = transfer(s.ledger, 'player', 'issuer', e, k * cfg.cu, 0);
  cfg.components.forEach((c, i) => (ledger = transfer(ledger, 'issuer', 'player', i, k * c.q, 0)));
  // Issuer pays K and keeps the fee: player cash += k(K − F_r).
  ledger = cashOnly(ledger, 'issuer', 'player', k * (cfg.cashK - cfg.feeRedeem));
  return { ok: true, state: { ...s, ledger, redeemed: s.redeemed + k } };
}

/** All legs at this tick's quotes, or nothing (GDD 04 §9). */
function runPackage(cfg: EtfConfig, s: Draft, kind: 'create' | 'redeem', k: number): Result {
  const e = etfIndex(cfg);
  const steps: ((d: Draft) => Result)[] =
    kind === 'create'
      ? [
          ...cfg.components.map((c, i) => (d: Draft) => trade(cfg, d, i, 'buy', k * c.q)),
          (d: Draft) => create(cfg, d, k),
          (d: Draft) => trade(cfg, d, e, 'sell', k * cfg.cu),
        ]
      : [
          (d: Draft) => trade(cfg, d, e, 'buy', k * cfg.cu),
          (d: Draft) => redeem(cfg, d, k),
          ...cfg.components.map((c, i) => (d: Draft) => trade(cfg, d, i, 'sell', k * c.q)),
        ];
  let d = s;
  for (const step of steps) {
    const r = step(d);
    if (!r.ok) return fail('E_PACKAGE_FAILED', `package not executed: ${r.error.message}`);
    d = r.state;
  }
  return { ok: true, state: d };
}

function execute(cfg: EtfConfig, state: EtfState, action: EtfAction): Result {
  if (state.phase === 'DONE') return fail('E_PHASE', 'session is over');
  if (action.tick !== state.tick) return fail('E_STALE_TICK', `current tick is ${state.tick}`);
  const s: Draft = { ...state };
  switch (action.type) {
    case 'trade': {
      const j = instrumentIds(cfg).indexOf(action.instrument);
      if (j < 0) return fail('E_SCHEMA', `unknown instrument ${action.instrument}`);
      return trade(cfg, s, j, action.side, action.qty);
    }
    case 'create':
      return create(cfg, s, action.units);
    case 'redeem':
      return redeem(cfg, s, action.units);
    case 'package':
      if (!cfg.packages) return fail('E_MODE', 'package orders are off at this level');
      return runPackage(cfg, s, action.kind, action.units);
    case 'end_tick':
      return { ok: true, state: s };
  }
}

// ------------------------------------------------------------------ risk, P&L

/** Exposure to component i: x_i = pos_i + pos_ETF·Q_i/CU (GDD 04 §6). */
export function exposure(cfg: EtfConfig, pos: readonly number[]): number[] {
  const etf = at(pos, etfIndex(cfg));
  return cfg.components.map((c, i) => at(pos, i) + (etf * c.q) / cfg.cu);
}

/** One-tick risk r = sqrt(Σ (x_i·σ_i)²), in price units. */
export function oneTickRisk(cfg: EtfConfig, pos: readonly number[]): number {
  const x = exposure(cfg, pos);
  let s = 0;
  cfg.components.forEach((c, i) => {
    const v = (at(x, i) * c.sigma) / 1000;
    s += v * v;
  });
  return Math.sqrt(s);
}

/** Mark-to-market value of an account at tick t's mids (milli). */
export function markToMarket(cfg: EtfConfig, state: EtfState, a: Account, t = state.tick): number {
  const mids = midsAt(state, t);
  let v = a.cash;
  cfg.components.forEach((_, i) => (v += at(a.pos, i) * at(mids, i)));
  return v + at(a.pos, etfIndex(cfg)) * etfMidAt(state, t);
}

/** Player wealth marking components at mids and the ETF at NAV (identity E3), milli. */
export function navWealth(cfg: EtfConfig, state: EtfState, a: Account): number {
  const mids = midsAt(state);
  let v = a.cash;
  cfg.components.forEach((_, i) => (v += at(a.pos, i) * at(mids, i)));
  return v + at(a.pos, etfIndex(cfg)) * nav(cfg, mids);
}

/** Best arbitrage at tick t with fresh sizes and a flat book (GDD 04 §7, available edge A). */
export function opportunity(
  cfg: EtfConfig,
  path: PricePath,
  t: number,
): { kind: 'create' | 'redeem' | null; perCu: number; units: number; edge: number } {
  const mids = path.mids[t];
  if (!mids) throw new RangeError(`etf: no tick ${t}`);
  const etfMid = at(path.etf, t);
  const c = createProfit(cfg, mids, etfMid);
  const r = redeemProfit(cfg, mids, etfMid);
  const best = Math.max(c, r);
  if (best <= 0) return { kind: null, perCu: best, units: 0, edge: 0 };
  let units = Math.min(
    Math.floor(cfg.displaySize / cfg.cu),
    Math.floor(cfg.limitEtf / cfg.cu),
    ...cfg.components.map((x) =>
      Math.min(Math.floor(cfg.displaySize / x.q), Math.floor(cfg.limitComponent / x.q)),
    ),
  );
  units = Math.max(0, units);
  return { kind: c >= r ? 'create' : 'redeem', perCu: best, units, edge: best * units };
}

// ------------------------------------------------------------------ ticks

function closeTick(cfg: EtfConfig, state: EtfState, at_: ServerMs, events: GameEvent[]): EtfState {
  let ledger = state.ledger;
  let borrowPaid = 0;
  if (cfg.borrowFee > 0) {
    for (const p of ledger.player.pos) if (p < 0) borrowPaid += -p * cfg.borrowFee;
    if (borrowPaid > 0) ledger = cashOnly(ledger, 'player', 'mm', borrowPaid);
  }
  const record: TickRecord = {
    tick: state.tick,
    risk: oneTickRisk(cfg, ledger.player.pos),
    created: state.created,
    redeemed: state.redeemed,
    borrowPaid,
  };
  const closed = [...state.closed, record];
  if (state.tick + 1 >= cfg.ticks) {
    events.push({ type: 'session_complete' });
    return { ...state, ledger, closed, phase: 'DONE', tickAt: at_ };
  }
  const n = cfg.components.length + 1;
  events.push({ type: 'tick', tick: state.tick + 1 } as GameEvent);
  return {
    ...state,
    ledger,
    closed,
    tick: state.tick + 1,
    tickAt: at_,
    bidSize: new Array<number>(n).fill(cfg.displaySize),
    askSize: new Array<number>(n).fill(cfg.displaySize),
    created: 0,
    redeemed: 0,
  };
}

// ------------------------------------------------------------------ view

export interface InstrumentView {
  readonly id: string;
  /** Shares per CU (null for the ETF). */
  readonly q: number | null;
  readonly mid: number;
  readonly bid: number;
  readonly ask: number;
  readonly bidSize: number;
  readonly askSize: number;
  readonly pos: number;
}

export interface EtfView {
  readonly level: EtfLevel;
  readonly tick: number;
  readonly ticks: number;
  readonly phase: EtfState['phase'];
  readonly deadline: ServerMs | null;
  readonly cu: number;
  readonly cashK: number;
  readonly feeCreate: number;
  readonly feeRedeem: number;
  readonly packages: boolean;
  readonly components: readonly InstrumentView[];
  readonly etf: InstrumentView;
  /** Null when hidden at this level. */
  readonly nav: number | null;
  readonly band: { readonly lower: number; readonly upper: number } | null;
  /** Live per-CU package profits (only when the band is shown). */
  readonly createPerCu: number | null;
  readonly redeemPerCu: number | null;
  readonly cash: number;
  readonly pnl: number;
  readonly exposure: readonly number[];
  readonly risk: number;
  readonly riskCharge: number;
  /** Past and current ticks only. */
  readonly history: readonly {
    readonly tick: number;
    readonly etf: number;
    readonly nav: number | null;
  }[];
  readonly result: EtfResult | null;
}

function nextDeadline(cfg: EtfConfig, state: EtfState): ServerMs | null {
  return state.phase === 'OPEN' ? ms(state.tickAt + cfg.tickMs) : null;
}

function riskChargeOf(cfg: EtfConfig, closed: readonly TickRecord[]): number {
  return cfg.kappa * closed.reduce((s, r) => s + r.risk, 0) * 1000;
}

function view(cfg: EtfConfig, state: EtfState): EtfView {
  const t = state.tick;
  const mids = midsAt(state, t);
  const pos = state.ledger.player.pos;
  const inst = (j: number, id: string, q: number | null, mid: number): InstrumentView => {
    const qt = q === null ? etfQuote(cfg, mid) : compQuote(cfg, mid);
    return {
      id,
      q,
      mid,
      bid: qt.bid,
      ask: qt.ask,
      bidSize: state.phase === 'OPEN' ? at(state.bidSize, j) : 0,
      askSize: state.phase === 'OPEN' ? at(state.askSize, j) : 0,
      pos: at(pos, j),
    };
  };
  const history: { tick: number; etf: number; nav: number | null }[] = [];
  for (let k = 0; k <= t; k++) {
    history.push({ tick: k, etf: etfMidAt(state, k), nav: nav(cfg, midsAt(state, k)) });
  }
  return {
    level: cfg.level,
    tick: t,
    ticks: cfg.ticks,
    phase: state.phase,
    deadline: nextDeadline(cfg, state),
    cu: cfg.cu,
    cashK: cfg.cashK,
    feeCreate: cfg.feeCreate,
    feeRedeem: cfg.feeRedeem,
    packages: cfg.packages,
    components: cfg.components.map((c, i) => inst(i, c.id, c.q, at(mids, i))),
    etf: inst(etfIndex(cfg), 'ETF', null, etfMidAt(state)),
    nav: cfg.showNav ? nav(cfg, mids) : null,
    band: cfg.showBand ? band(cfg, mids) : null,
    createPerCu: cfg.showBand ? createProfit(cfg, mids, etfMidAt(state)) : null,
    redeemPerCu: cfg.showBand ? redeemProfit(cfg, mids, etfMidAt(state)) : null,
    cash: state.ledger.player.cash,
    pnl: markToMarket(cfg, state, state.ledger.player),
    exposure: exposure(cfg, pos),
    risk: oneTickRisk(cfg, pos),
    riskCharge: riskChargeOf(cfg, state.closed),
    history: cfg.showNav ? history : history.map((h) => ({ ...h, nav: null })),
    result: state.phase === 'DONE' ? score(cfg, state) : null,
  };
}

// ------------------------------------------------------------------ result

export interface EtfResult {
  /** Final P&L at the last tick's mids, milli. */
  readonly pnl: number;
  /** κ·Σ r_t, milli. */
  readonly riskCharge: number;
  readonly borrowFees: number;
  /** Π_final − RC, milli. */
  readonly score: number;
  /** Available edge A, milli. */
  readonly available: number;
  /** Score / A, or null when A = 0 (unrated). */
  readonly skill: number | null;
  /** clip(skill, 0, 1) for the rating (GDD 00 §7.3), null when unrated. */
  readonly ratingS: number | null;
  readonly flatAtEnd: boolean;
  readonly trades: number;
  readonly opportunities: readonly {
    readonly tick: number;
    readonly kind: 'create' | 'redeem';
    readonly perCu: number;
    readonly units: number;
    readonly taken: boolean;
  }[];
}

const round4 = (x: number): number => Math.round(x * 10_000) / 10_000;

function score(cfg: EtfConfig, state: EtfState): EtfResult {
  if (state.phase !== 'DONE') throw new Error('etf: score() needs a finished session');
  const pnl = markToMarket(cfg, state, state.ledger.player, cfg.ticks - 1);
  const riskCharge = round4(riskChargeOf(cfg, state.closed));
  const sc = round4(pnl - riskCharge);
  const opportunities: EtfResult['opportunities'][number][] = [];
  let available = 0;
  for (let t = 0; t < cfg.ticks; t++) {
    const o = opportunity(cfg, state.path, t);
    if (o.kind === null || o.units === 0) continue;
    available += o.edge;
    const rec = state.closed[t];
    opportunities.push({
      tick: t,
      kind: o.kind,
      perCu: o.perCu,
      units: o.units,
      taken: o.kind === 'create' ? (rec?.created ?? 0) > 0 : (rec?.redeemed ?? 0) > 0,
    });
  }
  const skill = available > 0 ? round4(sc / available) : null;
  return {
    pnl,
    riskCharge,
    borrowFees: state.closed.reduce((s, r) => s + r.borrowPaid, 0),
    score: sc,
    available,
    skill,
    ratingS: skill === null ? null : Math.min(1, Math.max(0, skill)),
    flatAtEnd: state.ledger.player.pos.every((p) => p === 0),
    trades: state.trades,
    opportunities,
  };
}

// ------------------------------------------------------------------ definition

export const etfArbitrage: GameDefinition<EtfConfig, EtfState, EtfAction, EtfView, EtfResult> = {
  id: 'etf_arbitrage',
  engineVersion: ETF_ENGINE_VERSION,
  configSchema: etfConfigSchema,
  actionSchema: etfActionSchema,

  init(cfg, rng, startedAt) {
    const n = cfg.components.length + 1;
    return {
      path: drawPath(cfg, rng),
      tick: 0,
      phase: 'OPEN',
      tickAt: startedAt,
      bidSize: new Array<number>(n).fill(cfg.displaySize),
      askSize: new Array<number>(n).fill(cfg.displaySize),
      ledger: { player: flatAccount(n), mm: flatAccount(n), issuer: flatAccount(n) },
      created: 0,
      redeemed: 0,
      closed: [],
      trades: 0,
    };
  },

  nextDeadline,

  onDeadline(cfg, state, at_): Step<EtfState> {
    const events: GameEvent[] = [];
    if (state.phase === 'DONE') return { state, events };
    return { state: closeTick(cfg, state, at_, events), events };
  },

  validate(cfg, state, action) {
    const r = execute(cfg, state, action);
    return r.ok ? null : r.error;
  },

  apply(cfg, state, action, now): Step<EtfState> {
    const events: GameEvent[] = [];
    const r = execute(cfg, state, action);
    if (!r.ok) throw new Error(`etf: apply() on invalid action: ${r.error.code}`);
    if (action.type === 'end_tick') return { state: closeTick(cfg, r.state, now, events), events };
    events.push({ type: 'filled', action: action.type } as GameEvent);
    return { state: r.state, events };
  },

  isTerminal: (state) => state.phase === 'DONE',
  view,
  score,
};
