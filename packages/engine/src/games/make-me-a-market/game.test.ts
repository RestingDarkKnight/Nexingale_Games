import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../../test/fixtures';
import { fromString, toNumber, toString } from '../../core/rational';
import {
  replay,
  sessionHash,
  startSession,
  submitAction,
  advance,
  type Session,
} from '../../core/session';
import { ms } from '../../types';
import {
  analyseRound,
  defaultMarketConfig,
  makeMeAMarket as def,
  posteriorAt,
  type MarketAction,
  type MarketConfig,
  type MarketState,
} from './game';
import {
  bestQuote,
  cardInfo,
  cardValue,
  reweight,
  likelihood,
  pmfMean,
  roundEv,
  valuePmf,
  type Market,
  type Outcome,
} from './math';

interface Fixture {
  info: {
    revealed: number[];
    fair: string;
    variance: string;
    u: number;
    pmf: Record<string, string>;
  }[];
  info8: { fair: string; variance: string; u: number };
  roundEv: {
    revealed: number[];
    bid: number;
    ask: number;
    inv0: number;
    limit: number;
    alphaTenths: number;
    arrivals: number;
    u: number;
    ev: string;
  }[];
  round1: { bid: number; ask: number; ev: string }[];
  benchmarkRound1: { bid: number; ask: number; ev: number };
  benchmarkLimit: {
    revealed: number[];
    inv0: number;
    limit: number;
    alphaTenths: number;
    arrivals: number;
    bid: number;
    ask: number;
    ev: number;
  };
  flow: {
    cards: number[];
    limit: number;
    alphaTenths: number;
    arrivals: number;
    history: {
      t: number;
      bid: number;
      ask: number;
      obs: { outcome: Outcome; invBefore: number }[];
    }[];
    rounds: { t: number; flowFair: number; inv0: number; bid: number; ask: number; ev: number }[];
  };
  games: {
    seed: string;
    deal: number[];
    value: number;
    outcomes: Outcome[];
    cash: string;
    inv: number;
    pnl: string;
    spreadCapture: string;
    adverseSelection: string;
    inventoryPnl: string;
    evScore: number;
  }[];
}

const fx = loadOracleFixture<Fixture>('make_me_a_market.json');
const N = 5;
const mkt = (alphaTenths: number, limit: number, arrivals: number): Market => ({
  alpha: alphaTenths / 10,
  limit,
  arrivals,
});
const near = (x: number, y: number, tol = 1e-9) => {
  expect(Math.abs(x - y)).toBeLessThan(tol);
};

type S = Session<MarketState, MarketAction>;
const T0 = ms(5_000_000);
const std = defaultMarketConfig(2);

function act(cfg: MarketConfig, seed: string, s: S, action: MarketAction, at: number) {
  return submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(at));
}
function ok(cfg: MarketConfig, seed: string, s: S, action: MarketAction, at: number): S {
  const out = act(cfg, seed, s, action, at);
  if (!out.ok) throw new Error(`${out.error.code}: ${out.error.message}`);
  return out.session;
}

/** The oracle's policy: F ± 3 skewed by −0.5·I, rounded outwards to the tick. */
function policyQuote(state: MarketState) {
  const F = toNumber(cardInfo(state.deal.slice(0, state.round).map(cardValue), N).fair);
  const skew = -0.5 * state.inv;
  return { bid: Math.floor((F + skew - 3) * 2) / 2, ask: Math.ceil((F + skew + 3) * 2) / 2 };
}

function playPolicy(cfg: MarketConfig, seed: string): S {
  let s = startSession(def, cfg, seed, T0);
  let now: number = T0;
  while (s.status === 'ACTIVE') {
    now += 1000;
    const round = s.state.round;
    if (s.state.phase === 'QUOTING') {
      s = ok(cfg, seed, s, { type: 'quote', round, ...policyQuote(s.state) }, now);
      s = ok(cfg, seed, s, { type: 'lock', round }, now + 10);
    } else {
      s = ok(cfg, seed, s, { type: 'next', round }, now);
    }
  }
  return s;
}

describe('fair value and uncertainty (GDD 03 §6, oracle)', () => {
  it('matches F, Var, U and the exact pmf of V in every information state', () => {
    for (const row of fx.info) {
      const info = cardInfo(row.revealed, N);
      expect(toString(info.fair)).toBe(row.fair);
      expect(toString(info.variance)).toBe(row.variance);
      expect(info.u).toBe(row.u);
      const pmf = valuePmf(row.revealed, N);
      expect(pmf.values.map(String)).toEqual(Object.keys(row.pmf).sort((a, b) => +a - +b));
      pmf.values.forEach((v, i) => {
        near(pmf.probs[i] ?? 0, toNumber(fromString(row.pmf[String(v)] ?? '0')), 1e-12);
      });
    }
    const e = cardInfo([], 8);
    expect(toString(e.fair)).toBe(fx.info8.fair);
    expect(toString(e.variance)).toBe(fx.info8.variance);
    expect(e.u).toBe(fx.info8.u);
  });
});

describe('expected value of a quote (GDD 03 §7, oracle)', () => {
  it('equals the exact DP with a binding inventory limit', () => {
    for (const c of fx.roundEv) {
      const info = cardInfo(c.revealed, N);
      const ev = roundEv(
        valuePmf(c.revealed, N),
        toNumber(info.fair),
        c.u,
        { bid: c.bid, ask: c.ask },
        c.inv0,
        mkt(c.alphaTenths, c.limit, c.arrivals),
      );
      near(ev, toNumber(fromString(c.ev)));
    }
  });

  it('reproduces the round-1 Standard table (34/36 loses, 30.5/39.5 best)', () => {
    const info = cardInfo([], N);
    for (const r of fx.round1) {
      near(roundEv(valuePmf([], N), 35, info.u, r, 0, mkt(2, 5, 3)), toNumber(fromString(r.ev)));
    }
  });

  it('finds the benchmark quote over the full tick grid', () => {
    const info = cardInfo([], N);
    const best = bestQuote(valuePmf([], N), 35, info.u, 0, mkt(2, 5, 3), N);
    expect({ bid: best.bid, ask: best.ask }).toEqual({
      bid: fx.benchmarkRound1.bid,
      ask: fx.benchmarkRound1.ask,
    });
    near(best.ev, fx.benchmarkRound1.ev);

    const b = fx.benchmarkLimit;
    const bi = cardInfo(b.revealed, N);
    const bl = bestQuote(
      valuePmf(b.revealed, N),
      toNumber(bi.fair),
      bi.u,
      b.inv0,
      mkt(b.alphaTenths, b.limit, b.arrivals),
      N,
    );
    expect({ bid: bl.bid, ask: bl.ask }).toEqual({ bid: b.bid, ask: b.ask });
    near(bl.ev, b.ev);
  });

  it('updates beliefs from order flow: posterior mean and EV after a scripted history', () => {
    const f = fx.flow;
    const mk = mkt(f.alphaTenths, f.limit, f.arrivals);
    for (const r of f.rounds) {
      const cards = f.cards.slice(0, r.t);
      const info = cardInfo(cards, N);
      const post = reweight(valuePmf(cards, N), (v) => {
        let w = 1;
        for (const h of f.history.filter((x) => x.t < r.t)) {
          const hi = cardInfo(f.cards.slice(0, h.t), N);
          for (const o of h.obs) {
            w *= likelihood(v, o.outcome, h, o.invBefore, toNumber(hi.fair), hi.u, mk);
          }
        }
        return w;
      });
      near(pmfMean(post), r.flowFair);
      near(roundEv(post, toNumber(info.fair), info.u, r, r.inv0, mk), r.ev);
    }
  });
});

describe('seeded games end to end (oracle)', () => {
  it('deals the same cards, customers, fills, P&L decomposition and EV score', () => {
    for (const g of fx.games) {
      const s = playPolicy(std, g.seed);
      expect(s.state.deal).toEqual(g.deal);
      const outcomes = s.state.rounds.flatMap((r) => r.arrivals.map((a) => a.outcome));
      expect(outcomes).toEqual(g.outcomes);
      const res = def.score(std, s.state, s.log);
      expect(res.value).toBe(g.value);
      expect(res.pnlExact).toBe(g.pnl);
      expect(res.cash).toBe(toNumber(fromString(g.cash)));
      expect(res.inv).toBe(g.inv);
      near(res.spreadCapture, toNumber(fromString(g.spreadCapture)));
      near(res.adverseSelection, toNumber(fromString(g.adverseSelection)));
      near(res.inventoryPnl, toNumber(fromString(g.inventoryPnl)));
      near(res.evScore, g.evScore, 1e-4);
      // EV score uses the same posterior the engine exposes per round
      const direct = s.state.rounds.reduce(
        (acc, _, t) => acc + analyseRound(std, s.state, t).ev,
        0,
      );
      near(direct, g.evScore, 1e-9);
    }
  });
});

describe('rules and state machine (GDD 03 §10–§12)', () => {
  const seed = 'ab'.repeat(32);

  it('validates quotes: tick, crossed, too wide, range, stale round, lock without quote', () => {
    const s = startSession(def, std, seed, T0);
    const code = (a: MarketAction) => {
      const out = act(std, seed, s, a, T0 + 100);
      return out.ok ? 'ok' : out.error.code;
    };
    expect(code({ type: 'quote', round: 0, bid: 33.2, ask: 37 })).toBe('E_TICK');
    expect(code({ type: 'quote', round: 0, bid: 37, ask: 37 })).toBe('E_CROSSED');
    expect(code({ type: 'quote', round: 0, bid: 26, ask: 44.5 })).toBe('E_TOO_WIDE'); // W = 16
    expect(code({ type: 'quote', round: 0, bid: 27, ask: 43 })).toBe('ok');
    expect(code({ type: 'quote', round: 0, bid: -1, ask: 3 })).toBe('E_RANGE');
    expect(code({ type: 'quote', round: 1, bid: 33, ask: 37 })).toBe('E_STALE_ROUND');
    expect(code({ type: 'lock', round: 0 })).toBe('E_NO_QUOTE');
    expect(code({ type: 'next', round: 0 })).toBe('E_PHASE');
    const one = submitAction(
      def,
      std,
      seed,
      s,
      { seq: 1, action: { type: 'quote', round: 0, bid: 33 } },
      ms(T0),
    );
    expect(one.ok ? 'ok' : one.error.code).toBe('E_SCHEMA');
  });

  it('limits amends to 5 per second', () => {
    let s = startSession(def, std, seed, T0);
    for (let k = 0; k < 5; k++)
      s = ok(std, seed, s, { type: 'quote', round: 0, bid: 33, ask: 37 }, T0 + k);
    const out = act(std, seed, s, { type: 'quote', round: 0, bid: 33, ask: 37 }, T0 + 10);
    expect(out.ok ? 'ok' : out.error.code).toBe('E_RATE');
    expect(act(std, seed, s, { type: 'quote', round: 0, bid: 33, ask: 37 }, T0 + 1001).ok).toBe(
      true,
    );
  });

  it('timer locks the last valid quote; no quote means no trading and EV 0', () => {
    let s = startSession(def, std, seed, T0);
    s = ok(std, seed, s, { type: 'quote', round: 0, bid: 31, ask: 39 }, T0 + 100);
    s = advance(def, std, seed, s, ms(T0 + std.quoteMs + std.graceMs)).session;
    expect(s.state.phase).toBe('REVEAL');
    expect(s.state.rounds[0]?.quote).toEqual({ bid: 31, ask: 39 });
    // round 2: let the clock run with no quote
    s = advance(def, std, seed, s, ms(T0 + 400_000)).session;
    const r1 = s.state.rounds[1];
    expect(r1?.quote).toBeNull();
    expect(r1?.arrivals.every((a) => a.outcome === 'pass')).toBe(true);
    expect(s.status).toBe('COMPLETED');
    const res = def.score(std, s.state, s.log);
    expect(res.rounds[1]?.ev).toBe(0);
    expect(res.rounds[1]?.best.ev).toBeGreaterThan(0);
  });

  it('greys out the side that would breach the inventory limit', () => {
    // L = 1 and a bid far above fair: noise sellers always hit it, so inventory reaches +1 and stops
    const cfg = { ...std, limit: 1, alphaTenths: 0 };
    let s = startSession(def, cfg, seed, T0);
    s = ok(cfg, seed, s, { type: 'quote', round: 0, bid: 42, ask: 42.5 }, T0 + 1);
    s = ok(cfg, seed, s, { type: 'lock', round: 0 }, T0 + 2);
    const r = s.state.rounds[0];
    expect(Math.abs(s.state.inv)).toBeLessThanOrEqual(1);
    for (const a of r?.arrivals ?? []) {
      if (a.invBefore === 1) expect(a.outcome).not.toBe('sell');
      if (a.invBefore === -1) expect(a.outcome).not.toBe('buy');
    }
  });

  it('redacts the deal and the informed flags until settlement', () => {
    let s = startSession(def, std, seed, T0);
    let v = def.view(std, s.state);
    expect(v.revealed).toEqual([]);
    expect(JSON.stringify(v)).not.toContain('deal');
    expect(v.value).toBeNull();
    s = ok(std, seed, s, { type: 'quote', round: 0, bid: 31, ask: 39 }, T0 + 1);
    s = ok(std, seed, s, { type: 'lock', round: 0 }, T0 + 2);
    v = def.view(std, s.state);
    expect(v.revealed).toEqual(s.state.deal.slice(0, 1));
    expect(v.tape[0]?.arrivals.some((a) => 'informed' in a)).toBe(false);
    const done = playPolicy(std, seed);
    const dv = def.view(std, done.state);
    expect(dv.value).toBe(done.state.deal.reduce((x, i) => x + cardValue(i), 0));
    expect(dv.tape[0]?.arrivals.every((a) => typeof a.informed === 'boolean')).toBe(true);
  });

  it('shows hints at level 1 only, with the flow-adjusted fair value', () => {
    const easy = defaultMarketConfig(1);
    const s = startSession(def, easy, seed, T0);
    expect(def.view(easy, s.state).hints?.fair).toBe(35);
    expect(def.view(std, startSession(def, std, seed, T0).state).hints).toBeNull();
  });
});

describe('properties', () => {
  const seedArb = fc.stringMatching(/^[0-9a-f]{64}$/);
  const quoteArb = fc.record({
    half: fc.integer({ min: 1, max: 8 }),
    skew: fc.integer({ min: -6, max: 6 }),
  });

  it('live play equals replay, P&L identities hold, |I| ≤ L', () => {
    fc.assert(
      fc.property(
        seedArb,
        fc.array(quoteArb, { minLength: 5, maxLength: 5 }),
        fc.integer({ min: 1, max: 3 }),
        (seed, qs, level) => {
          const cfg = defaultMarketConfig(level as 1 | 2 | 3);
          let s = startSession(def, cfg, seed, T0);
          let now: number = T0;
          while (s.status === 'ACTIVE') {
            now += 700;
            const round = s.state.round;
            if (s.state.phase === 'QUOTING') {
              const info = cardInfo(s.state.deal.slice(0, round).map(cardValue), cfg.cards);
              const q = qs[round] ?? { half: 2, skew: 0 };
              const F = Math.round(toNumber(info.fair) * 2) / 2;
              const half = Math.min(q.half / 2, info.u);
              s = ok(
                cfg,
                seed,
                s,
                { type: 'quote', round, bid: F + q.skew / 2 - half, ask: F + q.skew / 2 + half },
                now,
              );
              s = ok(cfg, seed, s, { type: 'lock', round }, now + 5);
            } else s = ok(cfg, seed, s, { type: 'next', round }, now);
            expect(Math.abs(s.state.inv)).toBeLessThanOrEqual(cfg.limit);
          }
          const r = def.score(cfg, s.state, s.log);
          expect(
            Math.abs(r.spreadCapture + r.adverseSelection - toNumber(fromString(r.pnlExact))),
          ).toBeLessThan(1e-9);
          expect(
            Math.abs(r.spreadCapture + r.inventoryPnl - toNumber(fromString(r.pnlExact))),
          ).toBeLessThan(1e-9);
          expect(r.evScore).toBeLessThanOrEqual(r.benchmark + 1e-9);
          const re = replay(def, cfg, seed, T0, s.log);
          expect(sessionHash(re)).toBe(sessionHash(s));
        },
      ),
      { numRuns: 25 },
    );
  });

  it('posterior with no flow is the cards-only distribution', () => {
    const s = startSession(def, std, 'cd'.repeat(32), T0);
    expect(posteriorAt(std, s.state, 0)).toEqual(valuePmf([], N));
  });
});
