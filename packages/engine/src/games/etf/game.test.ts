import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { Rng } from '../../core/rng';
import { replay, sessionHash, startSession, submitAction, type Session } from '../../core/session';
import { ms, type LogEntry } from '../../types';
import {
  defaultEtfConfig,
  etfArbitrage as def,
  exposure,
  markToMarket,
  navWealth,
  opportunity,
  type EtfAction,
  type EtfConfig,
  type EtfState,
  type Ledger,
} from './game';
import { band, createProfit, drawPath, nav, redeemProfit, TICK } from './market';

type S = Session<EtfState, EtfAction>;
const SEED = 'e7'.repeat(32);
const T0 = ms(5_000_000);
const std = defaultEtfConfig(2);

function act(cfg: EtfConfig, s: S, action: unknown, at: number) {
  return submitAction(def, cfg, SEED, s, { seq: s.lastSeq + 1, action }, ms(at));
}
function ok(cfg: EtfConfig, s: S, action: unknown, at: number = T0): S {
  const out = act(cfg, s, action, at);
  if (!out.ok) throw new Error(`${out.error.code}: ${out.error.message}`);
  return out.session;
}
/** A session whose current tick has the given mids and ETF mid. */
function withPrices(cfg: EtfConfig, mids: number[], etfMid: number): S {
  const s = startSession(def, cfg, SEED, T0);
  const path = {
    mids: s.state.path.mids.map(() => mids),
    etf: s.state.path.etf.map(() => etfMid),
  };
  return { ...s, state: { ...s.state, path } };
}

const ACCOUNTS = ['player', 'mm', 'issuer'] as const;
const totalCash = (l: Ledger) => ACCOUNTS.reduce((s, a) => s + l[a].cash, 0);
const totalPos = (l: Ledger, j: number) => ACCOUNTS.reduce((s, a) => s + (l[a].pos[j] ?? 0), 0);

describe('market maths, GDD 04 §3 worked example', () => {
  const mids = [50_000, 120_000, 30_000];

  it('NAV = (4·50 + 2·120 + 5·30 + 20)/10 = 61.00', () => {
    expect(nav(std, mids)).toBe(61_000);
  });

  it('no-arbitrage band is [60.59, 61.41]', () => {
    expect(band(std, mids)).toEqual({ lower: 60_590, upper: 61_410 });
  });

  it('ETF bid 61.50 → create profit +0.90 per CU; ETF ask 60.40 → redeem profit +1.90 per CU', () => {
    expect(createProfit(std, mids, 61_550)).toBe(900);
    expect(redeemProfit(std, mids, 60_350)).toBe(1_900);
  });

  it('inside the band neither package pays', () => {
    expect(createProfit(std, mids, 61_000)).toBeLessThan(0);
    expect(redeemProfit(std, mids, 61_000)).toBeLessThan(0);
  });
});

describe('price path', () => {
  it('is deterministic per seed, on the 0.05 tick, floored at 1.00, and 30 ticks long', () => {
    const a = drawPath(std, new Rng(SEED, 'etf_arbitrage'));
    const b = drawPath(std, new Rng(SEED, 'etf_arbitrage'));
    expect(a).toEqual(b);
    expect(a.etf).toHaveLength(30);
    for (const row of a.mids) for (const m of row) expect(m % TICK).toBe(0);
    for (const e of a.etf) expect(e % TICK).toBe(0);
    for (const row of a.mids) for (const m of row) expect(m).toBeGreaterThanOrEqual(1_000);
  });

  it('starts at the GDD mids and differs between seeds', () => {
    const a = drawPath(std, new Rng(SEED, 'etf_arbitrage'));
    const b = drawPath(std, new Rng('01'.repeat(32), 'etf_arbitrage'));
    expect(a.mids[0]).toEqual([50_000, 120_000, 30_000]);
    expect(a.etf).not.toEqual(b.etf);
  });

  it('component step sd and mispricing roughly match the GDD parameters', () => {
    const steps: number[] = [];
    let arbTicks = 0;
    let total = 0;
    for (let k = 0; k < 150; k++) {
      const p = drawPath(std, new Rng(k.toString(16).padStart(64, '0'), 'etf_arbitrage'));
      for (let t = 1; t < p.mids.length; t++) {
        steps.push((p.mids[t]?.[0] ?? 0) - (p.mids[t - 1]?.[0] ?? 0));
      }
      for (let t = 0; t < p.etf.length; t++) {
        total++;
        if (opportunity(std, p, t).kind !== null) arbTicks++;
      }
    }
    const sd = Math.sqrt(steps.reduce((s, x) => s + x * x, 0) / steps.length);
    expect(sd).toBeGreaterThan(170);
    expect(sd).toBeLessThan(230);
    // Shocks create most opportunities: some ticks, far from all.
    expect(arbTicks / total).toBeGreaterThan(0.03);
    expect(arbTicks / total).toBeLessThan(0.5);
  });
});

describe('accounting (GDD 04 §4)', () => {
  it('buying and selling move cash at the ask / bid and use up displayed size', () => {
    let s = withPrices(std, [50_000, 120_000, 30_000], 61_000);
    s = ok(std, s, { type: 'trade', tick: 0, instrument: 'A', side: 'buy', qty: 8 });
    expect(s.state.ledger.player.cash).toBe(-8 * 50_100);
    expect(s.state.ledger.player.pos[0]).toBe(8);
    expect(s.state.askSize[0]).toBe(12);
    s = ok(std, s, { type: 'trade', tick: 0, instrument: 'ETF', side: 'sell', qty: 5 });
    expect(s.state.ledger.player.cash).toBe(-8 * 50_100 + 5 * 60_950);
    expect(s.state.ledger.player.pos[3]).toBe(-5);
  });

  it('create-arb package at ETF bid 61.50 realises +0.90 per CU and leaves the player flat (E5)', () => {
    let s = withPrices(std, [50_000, 120_000, 30_000], 61_550);
    s = ok(std, s, { type: 'package', tick: 0, kind: 'create', units: 2 });
    expect(s.state.ledger.player.cash).toBe(1_800);
    expect(s.state.ledger.player.pos.every((p) => p === 0)).toBe(true);
    expect(totalCash(s.state.ledger)).toBe(0);
    // Flat, so later marks cannot change the profit.
    expect(markToMarket(std, s.state, s.state.ledger.player, 29)).toBe(1_800);
  });

  it('redeem-arb package at ETF ask 60.40 realises +1.90 per CU and leaves the player flat', () => {
    let s = withPrices(std, [50_000, 120_000, 30_000], 60_350);
    s = ok(std, s, { type: 'package', tick: 0, kind: 'redeem', units: 1 });
    expect(s.state.ledger.player.cash).toBe(1_900);
    expect(s.state.ledger.player.pos.every((p) => p === 0)).toBe(true);
    // The issuer took 10 ETF shares back in (shares outstanding fell by 10); E2 still holds.
    expect(s.state.ledger.issuer.pos[3]).toBe(10);
    expect(totalPos(s.state.ledger, 3)).toBe(0);
  });

  it('a hedged book (k baskets long, k·CU ETF short) has zero exposure', () => {
    expect(exposure(std, [8, 4, 10, -20])).toEqual([0, 0, 0]);
    expect(exposure(std, [0, 0, 0, 10])).toEqual([4, 2, 5]);
  });
});

describe('validation (GDD 04 §10)', () => {
  const s0 = withPrices(std, [50_000, 120_000, 30_000], 61_000);
  const code = (s: S, a: unknown, cfg = std) => {
    const out = act(cfg, s, a, T0);
    return out.ok ? 'ok' : out.error.code;
  };

  it('quantity must be a positive integer', () => {
    expect(code(s0, { type: 'trade', tick: 0, instrument: 'A', side: 'buy', qty: 0 })).toBe(
      'E_SCHEMA',
    );
    expect(code(s0, { type: 'trade', tick: 0, instrument: 'A', side: 'buy', qty: 1.5 })).toBe(
      'E_SCHEMA',
    );
    expect(code(s0, { type: 'trade', tick: 0, instrument: 'Z', side: 'buy', qty: 1 })).toBe(
      'E_SCHEMA',
    );
  });

  it('cannot trade more than the displayed size', () => {
    expect(code(s0, { type: 'trade', tick: 0, instrument: 'A', side: 'buy', qty: 21 })).toBe(
      'E_SIZE',
    );
  });

  it('position limits: 200 per component, 100 ETF', () => {
    const big = { ...std, displaySize: 500 };
    const s = withPrices(big, [50_000, 120_000, 30_000], 61_000);
    expect(code(s, { type: 'trade', tick: 0, instrument: 'A', side: 'buy', qty: 201 }, big)).toBe(
      'E_LIMIT',
    );
    expect(
      code(s, { type: 'trade', tick: 0, instrument: 'ETF', side: 'sell', qty: 101 }, big),
    ).toBe('E_LIMIT');
  });

  it('create needs the basket, redeem needs the ETF', () => {
    expect(code(s0, { type: 'create', tick: 0, units: 1 })).toBe('E_NO_BASKET');
    expect(code(s0, { type: 'redeem', tick: 0, units: 1 })).toBe('E_NO_ETF');
  });

  it('actions must name the current tick', () => {
    expect(code(s0, { type: 'end_tick', tick: 3 })).toBe('E_STALE_TICK');
  });

  it('a package too big for the displayed size fails atomically and changes nothing', () => {
    const out = act(std, s0, { type: 'package', tick: 0, kind: 'create', units: 3 }, T0);
    expect(out.ok).toBe(false);
    if (!out.ok) expect(out.error.code).toBe('E_PACKAGE_FAILED');
    expect(out.session.state).toEqual(s0.state);
  });

  it('package orders are off at Hard and Expert', () => {
    const hard = defaultEtfConfig(3);
    const s = withPrices(hard, [50_000, 120_000, 30_000], 61_000);
    expect(code(s, { type: 'package', tick: 0, kind: 'create', units: 1 }, hard)).toBe('E_MODE');
  });
});

describe('ticks and lazy clock', () => {
  it('a tick deadline refills sizes and moves to the next tick; 30 ticks complete the session', () => {
    let s = startSession(def, std, SEED, T0);
    s = ok(std, s, { type: 'trade', tick: 0, instrument: 'A', side: 'buy', qty: 5 });
    const out = act(std, s, { type: 'end_tick', tick: 1 }, T0 + std.tickMs);
    expect(out.ok).toBe(true);
    s = out.ok ? out.session : s;
    expect(s.state.tick).toBe(2);
    expect(s.state.askSize[0]).toBe(20);
    for (let t = 2; t < 30; t++) s = ok(std, s, { type: 'end_tick', tick: t }, T0 + std.tickMs);
    expect(s.status).toBe('COMPLETED');
    expect(def.score(std, s.state, s.log).pnl).toBe(
      markToMarket(std, s.state, s.state.ledger.player, 29),
    );
  });

  it('view never shows future ticks and hides NAV / band by level', () => {
    const s = startSession(def, std, SEED, T0);
    const v = def.view(std, s.state);
    expect(v.history).toHaveLength(1);
    expect(JSON.stringify(v)).not.toContain('"path"');
    expect(v.band).not.toBeNull();
    const hard = defaultEtfConfig(3);
    expect(def.view(hard, startSession(def, hard, SEED, T0).state).band).toBeNull();
    const expert = defaultEtfConfig(4);
    const ve = def.view(expert, startSession(def, expert, SEED, T0).state);
    expect(ve.nav).toBeNull();
    expect(ve.components).toHaveLength(5);
    expect(ve.history.every((h) => h.nav === null)).toBe(true);
  });
});

describe('scoring (GDD 04 §6–7)', () => {
  it('score = P&L − κ·Σ r_t, skill = score / A', () => {
    let s = startSession(def, std, SEED, T0);
    s = ok(std, s, { type: 'trade', tick: 0, instrument: 'B', side: 'buy', qty: 10 });
    for (let t = 0; t < 30; t++) s = ok(std, s, { type: 'end_tick', tick: t });
    const r = def.score(std, s.state, s.log);
    // Holding 10 B open for 30 ticks: r_t = 10·0.40 = 4 each tick, RC = 0.5·30·4 = 60.
    expect(r.riskCharge).toBe(60_000);
    expect(r.score).toBe(r.pnl - 60_000);
    if (r.available > 0) expect(r.skill).toBeCloseTo(r.score / r.available, 4);
    expect(r.flatAtEnd).toBe(false);
  });

  it('taking every available package earns exactly A at Easy (κ = 0, flat book)', () => {
    const easy = defaultEtfConfig(1);
    for (let k = 0; k < 20; k++) {
      const seed = (k + 7).toString(16).padStart(64, 'a');
      let s = startSession(def, easy, seed, T0);
      for (let t = 0; t < 30; t++) {
        const o = opportunity(easy, s.state.path, t);
        if (o.kind !== null && o.units > 0) {
          const out = submitAction(
            def,
            easy,
            seed,
            s,
            {
              seq: s.lastSeq + 1,
              action: { type: 'package', tick: t, kind: o.kind, units: o.units },
            },
            T0,
          );
          if (!out.ok) throw new Error(out.error.code);
          s = out.session;
        }
        const out = submitAction(
          def,
          easy,
          seed,
          s,
          { seq: s.lastSeq + 1, action: { type: 'end_tick', tick: t } },
          T0,
        );
        if (!out.ok) throw new Error(out.error.code);
        s = out.session;
      }
      const r = def.score(easy, s.state, s.log);
      expect(r.score).toBe(r.available);
      if (r.available > 0) expect(r.skill).toBe(1);
      expect(r.opportunities.every((o) => o.taken)).toBe(true);
    }
  });

  it('Expert charges a borrow fee on shorts, paid to the market maker', () => {
    const expert = defaultEtfConfig(4);
    let s = startSession(def, expert, SEED, T0);
    s = ok(expert, s, { type: 'trade', tick: 0, instrument: 'A', side: 'sell', qty: 10 });
    s = ok(expert, s, { type: 'end_tick', tick: 0 });
    expect(s.state.closed[0]?.borrowPaid).toBe(100);
    expect(totalCash(s.state.ledger)).toBe(0);
  });
});

// ------------------------------------------------------------------ properties

const instruments = ['A', 'B', 'C', 'ETF'];
const actionArb = fc.oneof(
  fc.record({
    type: fc.constant('trade'),
    instrument: fc.constantFrom(...instruments),
    side: fc.constantFrom('buy', 'sell'),
    qty: fc.integer({ min: 1, max: 25 }),
  }),
  fc.record({ type: fc.constantFrom('create', 'redeem'), units: fc.integer({ min: 1, max: 3 }) }),
  fc.record({
    type: fc.constant('package'),
    kind: fc.constantFrom('create', 'redeem'),
    units: fc.integer({ min: 1, max: 3 }),
  }),
  fc.record({ type: fc.constant('end_tick') }),
  fc.record({ type: fc.constant('wait'), ms: fc.integer({ min: 0, max: 9_000 }) }),
);

describe('identities E1–E5 and replay (fast-check)', () => {
  it('hold after every operation in random sessions, and replay reproduces the live session', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 4 }),
        fc.uint8Array({ minLength: 32, maxLength: 32 }),
        fc.array(actionArb, { maxLength: 80 }),
        (level, seedRaw, script) => {
          const cfg = defaultEtfConfig(level as 1 | 2 | 3 | 4);
          const seed = Array.from(seedRaw, (b) => b.toString(16).padStart(2, '0')).join('');
          let s = startSession(def, cfg, seed, T0);
          let now = T0 as number;
          const n = cfg.components.length + 1;
          for (const step of script) {
            if (s.status !== 'ACTIVE') break;
            if (step.type === 'wait') {
              now += step.ms;
              continue;
            }
            const action = { ...step, tick: s.state.tick };
            const before = s;
            const out = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(now));
            s = out.session;
            const l = s.state.ledger;
            // E1, E2
            expect(totalCash(l)).toBe(0);
            for (let j = 0; j < n; j++) expect(totalPos(l, j)).toBe(0);
            // E4: system-wide MTM P&L is zero at common marks.
            const mtm = ACCOUNTS.reduce((v, a) => v + markToMarket(cfg, s.state, l[a]), 0);
            expect(mtm).toBe(0);
            if (!out.ok) continue;
            // E3: create / redeem change NAV-marked wealth by exactly −k·fee.
            if (
              (step.type === 'create' || step.type === 'redeem') &&
              before.state.tick === s.state.tick
            ) {
              const fee = step.type === 'create' ? cfg.feeCreate : cfg.feeRedeem;
              const d =
                navWealth(cfg, s.state, l.player) -
                navWealth(cfg, s.state, before.state.ledger.player);
              expect(d).toBe(-step.units * fee);
            }
            // E5: a package leaves the player's position unchanged and its cash moves by k·profit.
            if (step.type === 'package' && before.state.tick === s.state.tick) {
              expect(l.player.pos).toEqual(before.state.ledger.player.pos);
              const mids = s.state.path.mids[s.state.tick] ?? [];
              const etfMid = s.state.path.etf[s.state.tick] ?? 0;
              const per =
                step.kind === 'create'
                  ? createProfit(cfg, mids, etfMid)
                  : redeemProfit(cfg, mids, etfMid);
              expect(l.player.cash - before.state.ledger.player.cash).toBe(step.units * per);
            }
          }
          const again = replay(def, cfg, seed, T0, s.log as LogEntry<EtfAction>[]);
          expect(sessionHash(again)).toBe(sessionHash(s));
        },
      ),
      { numRuns: 120 },
    );
  }, 60_000);
});
