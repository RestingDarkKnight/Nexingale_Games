/**
 * Balloon Risk (basic + trader modes): maths, accounting, timer, integrity and rewards.
 * Oracle: oracle/balloon_risk_analysis.py --emit (exact rational DP, then floats).
 */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../../test/fixtures';
import { canonicalJson } from '../../core/hash';
import { Rng } from '../../core/rng';
import {
  advance,
  replay,
  sessionHash,
  startSession,
  submitAction,
  type Session,
} from '../../core/session';
import { ms } from '../../types';
import {
  ACT3_CAPACITIES,
  capacityPosterior,
  capacityProcess,
  geometricProcess,
  qValue,
  regretOf,
  solve,
  uniformProcess,
  type Process,
} from './dist';
import {
  balloonPop as def,
  balloonConfigSchema,
  type BalloonAction,
  type BalloonConfig,
  type BalloonState,
} from './game';
import {
  ACT1_PROCESS,
  ACT2_PROCESS,
  ACT_INTRO_MS,
  BALLOON_INTRO_MS,
  DEADLINE_GRACE_MS,
  DIFFICULTIES,
  POINTS_PER_PUMP,
  TRADER_BALLOONS,
  drawSession,
  policyFor,
  presetConfig,
  type BasicConfig,
  type TraderConfig,
} from './modes';
import { ACHIEVEMENTS, boardEntries, rewardsFor, type RewardContext } from './rewards';

type S = Session<BalloonState, BalloonAction>;
const T0 = ms(50_000_000);
const seedOf = (k: number) => (k + 0xba11).toString(16).padStart(64, '0');

interface Table {
  stop: number;
  value: number[];
  cap: number;
}
interface Fixture {
  configs: Record<string, Record<'0.0' | '0.5', Table>>;
  act3: {
    states: {
      alpha: number;
      m: number;
      maxT: number;
      v0: number;
      stop: number;
      hazard: number[];
    }[];
    bayesValue: Record<'0.0' | '0.5', number>;
  };
  sessionBenchmark: Record<'0.0' | '0.5', number>;
}
const fx = loadOracleFixture<Fixture>('balloon_risk.json');

const basic = (
  difficulty: BasicConfig['difficulty'],
  balloons: BasicConfig['balloons'] = 10,
  timer: 'relaxed' | 3 | 5 | 8 = 'relaxed',
) => presetConfig({ mode: 'basic', difficulty, balloons, timer }) as BasicConfig;
const trader = (
  penalty: 'off' | 'half' = 'off',
  timer: 'practice' | 'pressure' = 'practice',
  coach = false,
) => presetConfig({ mode: 'trader', penalty, timer, coach }) as TraderConfig;

/** Plays a whole session with `target(state)` = pumps to reach before banking. */
function play(
  cfg: BalloonConfig,
  seed: string,
  target: (s: BalloonState) => number,
  step = 200,
): S {
  let s: S = startSession(def, cfg, seed, T0);
  let t: number = T0;
  while (s.status === 'ACTIVE') {
    const st = s.state;
    const a: BalloonAction =
      st.n < target(st) ? { type: 'pump', j: st.j } : { type: 'bank', j: st.j };
    const out = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action: a }, ms((t += step)));
    if (!out.ok) throw new Error(`${out.error.code} ${out.error.message}`);
    s = out.session;
  }
  return s;
}

const optimal = (cfg: BalloonConfig) => (st: BalloonState) =>
  'mode' in cfg ? policyFor(cfg, st.j, st.popPoints).stop : 0;

const tableValue = (p: Process, a: number) => solve(p, { alpha: a, flat: 0 });

// ─── 1. Probability model ────────────────────────────────────────────────────────────────────

describe('threshold ↔ hazard (MATHEMATICS §1)', () => {
  /** f(t) from hazards: f(t) = h_{t−1}·∏_{i<t−1}(1 − h_i). */
  const pmf = (p: Process) => {
    const f: number[] = [];
    let surv = 1;
    for (let k = 0; k < p.cap; k++) {
      f.push(surv * p.hazard(k));
      surv *= 1 - p.hazard(k);
    }
    return { f, tail: surv };
  };

  it('uniform threshold has rising hazard 1/(N−k), not constant 1/N', () => {
    const u = uniformProcess(1, 32);
    for (let k = 0; k < 32; k++) expect(u.hazard(k)).toBeCloseTo(1 / (32 - k), 15);
    const { f, tail } = pmf(u);
    f.forEach((x) => {
      expect(x).toBeCloseTo(1 / 32, 14);
    });
    expect(tail).toBeCloseTo(1 / 32, 14); // T = 32: auto-bank at the cap of 31
  });

  it('safe zone: Easy U{4..24} has zero hazard for 3 pumps and a pmf of 1/21 after', () => {
    const { f } = pmf(DIFFICULTIES.easy.process);
    expect(f.slice(0, 3)).toEqual([0, 0, 0]);
    f.slice(3).forEach((x) => {
      expect(x).toBeCloseTo(1 / 21, 14);
    });
  });

  it('geometric is the constant-hazard (memoryless) model', () => {
    const g = geometricProcess(100, 60);
    const { f } = pmf(g);
    f.forEach((x, i) => {
      expect(x).toBeCloseTo(0.1 * 0.9 ** i, 14);
    });
  });

  it('the conditional/unconditional pitfall costs 7 r on U{1..32}', () => {
    const correct = solve(uniformProcess(1, 32));
    const wrong = solve({ cap: 31, hazard: () => 1 / 32 }); // unconditional 1/32 used as h_k
    expect(correct.stop).toBe(16);
    expect(wrong.stop).toBe(31);
    // true EV of the wrong plan: bank at 31 with P(T > 31) = 1/32
    expect((31 * 1) / 32).toBeCloseTo(0.96875, 12);
    expect(correct.value[0]).toBeCloseTo(8, 12);
  });

  it('Act III posterior and predictive (examples in MATHEMATICS §4)', () => {
    const near = (a: readonly number[], b: number[]) => {
      a.forEach((x, i) => {
        expect(x).toBeCloseTo(b[i] ?? NaN, 14);
      });
    };
    near(capacityPosterior(0, 0), [1 / 3, 1 / 3, 1 / 3]);
    near(capacityPosterior(1, 5), [4 / 7, 2 / 7, 1 / 7]);
    near(capacityPosterior(1, 18), [0, 2 / 3, 1 / 3]);
    near(capacityPosterior(1, 30), [0, 0, 1]);
    expect(capacityProcess(0, 0).cap).toBe(47);
  });
});

// ─── 2. DP vs oracle and closed forms ──────────────────────────────────────────────────────

describe('optimal stopping (MATHEMATICS §3, oracle differential)', () => {
  const procs: Record<string, Process> = {
    basic_easy: DIFFICULTIES.easy.process,
    basic_normal: DIFFICULTIES.normal.process,
    basic_risky: DIFFICULTIES.risky.process,
    trader_act1: ACT1_PROCESS,
    trader_act2: ACT2_PROCESS,
  };
  for (const [name, proc] of Object.entries(procs)) {
    for (const a of ['0.0', '0.5'] as const) {
      it(`${name} α=${a}: V(k) and the optimal stop match the exact oracle DP`, () => {
        const o = fx.configs[name]?.[a];
        if (!o) throw new Error('fixture missing');
        const p = tableValue(proc, Number(a));
        expect(p.stop).toBe(o.stop);
        expect(proc.cap).toBe(o.cap);
        o.value.forEach((v, k) => {
          expect(Math.abs((p.value[k] ?? NaN) - v)).toBeLessThan(1e-9);
        });
      });
    }
  }

  it('closed forms: geometric ⌈(1−h)/(h(1+α))⌉ and uniform ⌈(N−1)/(2+α)⌉', () => {
    expect(tableValue(ACT1_PROCESS, 0).stop).toBe(9);
    expect(tableValue(ACT1_PROCESS, 0.5).stop).toBe(6);
    expect(tableValue(ACT2_PROCESS, 0).stop).toBe(16);
    expect(tableValue(ACT2_PROCESS, 0.5).stop).toBe(13);
    expect(tableValue(ACT2_PROCESS, 0.5).value[0]).toBeCloseTo(6.5, 12);
    expect(tableValue(DIFFICULTIES.risky.process, 0).stop).toBe(7);
    // E(m) = m(N−m)/N − α·m(m−1)/(2N) on U{1..32}
    const p = tableValue(ACT2_PROCESS, 0.5);
    expect(p.value[0]).toBeCloseTo((13 * 19) / 32 - (0.5 * 13 * 12) / 64, 12);
  });

  it('DP value equals the best fixed plan "pump to m then bank"', () => {
    for (const proc of Object.values(procs)) {
      for (const a of [0, 0.5]) {
        const p = tableValue(proc, a);
        let best = -Infinity;
        for (let m = 0; m <= proc.cap; m++) {
          let surv = 1;
          let e = 0;
          for (let k = 0; k < m; k++) {
            e += surv * proc.hazard(k) * (-a * k);
            surv *= 1 - proc.hazard(k);
          }
          best = Math.max(best, e + m * surv);
        }
        expect(Math.abs(best - (p.value[0] ?? NaN))).toBeLessThan(1e-9);
      }
    }
  });

  it('one-step lookahead equals the DP for monotone (rising/constant) hazards', () => {
    for (const proc of Object.values(procs)) {
      for (const a of [0, 0.5]) {
        const p = tableValue(proc, a);
        let k = 0;
        while (k < proc.cap && (1 - proc.hazard(k)) * (k + 1) + proc.hazard(k) * (-a * k) > k) k++;
        expect(k).toBe(p.stop);
      }
    }
  });

  it('Act III predictive DP matches the oracle for every posterior state', () => {
    for (const st of fx.act3.states) {
      const proc = capacityProcess(st.m, st.maxT);
      const p = solve(proc, { alpha: st.alpha, flat: 0 });
      expect(p.stop).toBe(st.stop);
      expect(Math.abs((p.value[0] ?? NaN) - st.v0)).toBeLessThan(1e-9);
      st.hazard.forEach((h, k) => {
        expect(Math.abs(proc.hazard(k) - h)).toBeLessThan(1e-12);
      });
    }
  });

  it('regret is ≥ 0 everywhere and 0 exactly on optimal actions', () => {
    for (const proc of Object.values(procs)) {
      const p = tableValue(proc, 0.5);
      for (let k = 0; k < proc.cap; k++) {
        expect(regretOf(p, k, 'pump')).toBeGreaterThanOrEqual(0);
        expect(regretOf(p, k, 'bank')).toBeGreaterThanOrEqual(0);
        expect(regretOf(p, k, p.pump[k] ? 'pump' : 'bank')).toBe(0);
        expect(Math.max(qValue(p, k, 'pump'), k)).toBeCloseTo(p.value[k] ?? NaN, 12);
      }
    }
  });
});

// ─── 3. Threshold generation (server-side seeded draws) ─────────────────────────────────────

describe('threshold generation', () => {
  it('basic draws follow the disclosed distributions (χ², 99.9%)', () => {
    const chi = (counts: number[], probs: number[], n: number) =>
      counts.reduce((a, c, i) => a + (c - n * (probs[i] ?? 0)) ** 2 / (n * (probs[i] ?? 1)), 0);
    const n = 3_000;
    // Normal U{1..20}: bins of 4
    const rngN = new Rng(seedOf(1), 'balloon_pop');
    const binsN = [0, 0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const t = DIFFICULTIES.normal.process.draw(rngN);
      expect(t).toBeGreaterThanOrEqual(1);
      expect(t).toBeLessThanOrEqual(20);
      binsN[Math.floor((t - 1) / 4)] = (binsN[Math.floor((t - 1) / 4)] ?? 0) + 1;
    }
    expect(chi(binsN, [0.2, 0.2, 0.2, 0.2, 0.2], n)).toBeLessThan(18.47); // 4 dof
    // Easy U{4..24}: never below 4
    const rngE = new Rng(seedOf(2), 'balloon_pop');
    for (let i = 0; i < 1_000; i++)
      expect(DIFFICULTIES.easy.process.draw(rngE)).toBeGreaterThanOrEqual(4);
    // Risky geometric 1/8: P(T ≤ 1), P(2..4), P(5..8), P(> 8)
    const rngR = new Rng(seedOf(3), 'balloon_pop');
    const binsR = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) {
      const t = DIFFICULTIES.risky.process.draw(rngR);
      const b = t <= 1 ? 0 : t <= 4 ? 1 : t <= 8 ? 2 : 3;
      binsR[b] = (binsR[b] ?? 0) + 1;
    }
    const q = 7 / 8;
    expect(chi(binsR, [1 / 8, q - q ** 4, q ** 4 - q ** 8, q ** 8], n)).toBeLessThan(16.27); // 3 dof
  });

  it('trader sessions draw one Act III capacity, uniform over {12, 24, 48}', () => {
    const cfg = trader();
    const seen = { 12: 0, 24: 0, 48: 0 } as Record<number, number>;
    const n = 600;
    for (let k = 0; k < n; k++) {
      const { capacity, pops } = drawSession(cfg, new Rng(seedOf(10_000 + k), 'balloon_pop'));
      expect(ACT3_CAPACITIES).toContain(capacity);
      seen[capacity ?? 0] = (seen[capacity ?? 0] ?? 0) + 1;
      expect(pops).toHaveLength(18);
      pops.slice(12).forEach((t) => {
        expect(t).toBeLessThanOrEqual(capacity ?? 0);
      });
      pops.slice(6, 12).forEach((t) => {
        expect(t).toBeLessThanOrEqual(32);
      });
    }
    const chi = Object.values(seen).reduce((a, c) => a + (c - n / 3) ** 2 / (n / 3), 0);
    expect(chi).toBeLessThan(13.82); // 2 dof
  });

  it('the same seed gives the same balloons; different seeds differ', () => {
    const a = startSession(def, trader(), seedOf(5), T0).state;
    const b = startSession(def, trader(), seedOf(5), T0).state;
    const c = startSession(def, trader(), seedOf(6), T0).state;
    expect(a.popPoints).toEqual(b.popPoints);
    expect(a.capacity).toBe(b.capacity);
    expect(c.popPoints).not.toEqual(a.popPoints);
  });
});

// ─── 4. Configs: counts are fixed by the server ─────────────────────────────────────────────

describe('configs and presets', () => {
  it('trader is always exactly 18 balloons', () => {
    expect(trader().balloons).toBe(TRADER_BALLOONS);
    for (const n of [1, 5, 17, 19, 20, 50])
      expect(balloonConfigSchema.safeParse({ ...trader(), balloons: n }).success).toBe(false);
    expect(() =>
      presetConfig({ mode: 'trader', penalty: 'off', timer: 'practice', balloons: 20 }),
    ).toThrow();
  });

  it('basic accepts only 5, 10, 15 or 20 balloons chosen up front', () => {
    for (const n of [5, 10, 15, 20] as const) expect(basic('normal', n).balloons).toBe(n);
    for (const n of [1, 6, 18, 25])
      expect(() =>
        presetConfig({ mode: 'basic', difficulty: 'easy', balloons: n, timer: 'relaxed' }),
      ).toThrow();
  });

  it('rejects extra fields (no client-chosen rewards, distributions or seeds)', () => {
    expect(balloonConfigSchema.safeParse({ ...basic('easy'), pointsPerPump: 1000 }).success).toBe(
      false,
    );
    expect(balloonConfigSchema.safeParse({ ...basic('easy'), popPoints: [99] }).success).toBe(
      false,
    );
    expect(() =>
      presetConfig({ mode: 'basic', difficulty: 'easy', balloons: 5, timer: 'relaxed', seed: 'x' }),
    ).toThrow();
  });

  it('coach is Practice-only', () => {
    expect(trader('off', 'pressure', true).coach).toBe(false);
    expect(
      balloonConfigSchema.safeParse({ ...trader(), decisionMs: 4000, coach: true }).success,
    ).toBe(false);
  });

  it('a session has exactly the configured number of balloons', () => {
    for (const cfg of [basic('normal', 5), basic('risky', 20), trader()]) {
      const s = play(cfg, seedOf(42), () => 2);
      expect(s.state.records).toHaveLength(cfg.balloons);
      expect(s.status).toBe('COMPLETED');
      const late = submitAction(
        def,
        cfg,
        seedOf(42),
        s,
        { seq: s.lastSeq + 1, action: { type: 'pump', j: s.state.j } },
        ms(T0 + 9e9),
      );
      expect(late.ok ? 'ok' : late.error.code).toBe('E_STATE');
    }
  });
});

// ─── 5. Accounting: banking, bursting, penalty ──────────────────────────────────────────────

describe('reward accounting', () => {
  it('bank adds r·k; a burst loses it; totals equal the sum of balloons', () => {
    const cfg = basic('normal', 20);
    const s = play(cfg, seedOf(7), () => 8);
    for (const rec of s.state.records) {
      if (rec.outcome === 'banked') expect(rec.points).toBe(rec.n * POINTS_PER_PUMP);
      else {
        expect(rec.points).toBe(0);
        expect(rec.n).toBe(rec.popPoint - 1);
      }
    }
    expect(s.state.banked).toBe(s.state.records.reduce((a, r) => a + r.points, 0));
  });

  it('penalty Half: a burst while holding k costs 5k points from the bank, which can go negative', () => {
    const cfg = trader('half');
    let negative = false;
    for (let k = 0; k < 30 && !negative; k++) {
      const s = play(cfg, seedOf(300 + k), () => 40);
      for (const rec of s.state.records)
        if (rec.outcome === 'popped') expect(rec.points).toBe(0 - 5 * rec.n);
      expect(s.state.banked).toBe(s.state.records.reduce((a, r) => a + r.points, 0));
      negative = s.state.banked < 0;
    }
    expect(negative).toBe(true);
  });

  it('auto-banks at the cap with no regret charged for it', () => {
    const cfg = basic('risky', 5);
    for (let k = 0; k < 4000; k++) {
      const st = startSession(def, cfg, seedOf(20_000 + k), T0).state;
      if ((st.popPoints[0] ?? 0) <= 40) continue;
      let s: S = startSession(def, cfg, seedOf(20_000 + k), T0);
      for (let i = 0; i < 40; i++)
        s = submitAction(
          def,
          cfg,
          seedOf(20_000 + k),
          s,
          { seq: s.lastSeq + 1, action: { type: 'pump', j: 0 } },
          ms(T0 + 200 * (i + 1)),
        ).session;
      expect(s.state.records[0]).toMatchObject({
        outcome: 'banked',
        n: 40,
        auto: true,
        timeout: false,
        points: 400,
      });
      expect(s.state.decisions).toBe(40);
      return;
    }
    throw new Error('no seed with T > 40 found');
  });
});

// ─── 6. Timer ───────────────────────────────────────────────────────────────────────────────

describe('decision timer (D7)', () => {
  it('relaxed and practice sessions have no decision deadline', () => {
    expect(
      def.nextDeadline(basic('easy'), startSession(def, basic('easy'), seedOf(1), T0).state),
    ).toBeNull();
    expect(
      def.view(trader(), startSession(def, trader(), seedOf(1), T0).state).decisionDeadline,
    ).toBeNull();
  });

  it('expiry auto-banks the balloon as a timed-out bank decision with its regret charged', () => {
    const cfg = basic('normal', 5, 5);
    const seed = seedOf(11);
    let s: S = startSession(def, cfg, seed, T0);
    const first = def.nextDeadline(cfg, s.state);
    expect(first).toBe(T0 + 5_000 + DEADLINE_GRACE_MS + BALLOON_INTRO_MS + ACT_INTRO_MS);
    s = advance(def, cfg, seed, s, ms(first ?? 0)).session;
    expect(s.state.records[0]).toMatchObject({
      outcome: 'banked',
      n: 0,
      auto: true,
      timeout: true,
    });
    expect(s.state.regretSum).toBeCloseTo(fx.configs['basic_normal']?.['0.0'].value[0] ?? NaN, 9);
    // Balloon 2: intro bonus but no act bonus.
    expect(def.nextDeadline(cfg, s.state)).toBe(
      (first ?? 0) + 5_000 + DEADLINE_GRACE_MS + BALLOON_INTRO_MS,
    );
  });

  it('countdown restarts on every pump; the view shows the deadline without the grace', () => {
    const cfg = trader('off', 'pressure');
    const seed = seedOf(12);
    let s: S = startSession(def, cfg, seed, T0);
    s = submitAction(
      def,
      cfg,
      seed,
      s,
      { seq: 1, action: { type: 'pump', j: 0 } },
      ms(T0 + 2_000),
    ).session;
    if (s.state.j !== 0) return; // burst on the first pump with this seed
    expect(def.nextDeadline(cfg, s.state)).toBe(T0 + 2_000 + 4_000 + DEADLINE_GRACE_MS);
    expect(def.view(cfg, s.state).decisionDeadline).toBe(T0 + 2_000 + 4_000);
  });

  it('a pump that arrives after the deadline is rejected (the balloon was already banked)', () => {
    const cfg = basic('easy', 5, 3);
    const seed = seedOf(13);
    const s: S = startSession(def, cfg, seed, T0);
    const due = def.nextDeadline(cfg, s.state) ?? 0;
    const out = submitAction(
      def,
      cfg,
      seed,
      s,
      { seq: 1, action: { type: 'pump', j: 0 } },
      ms(due + 1),
    );
    expect(out.ok ? 'ok' : out.error.code).toBe('E_STALE');
    expect(out.session.state.records[0]?.timeout).toBe(true);
    // ...but within the grace it is accepted.
    const ok = submitAction(
      def,
      cfg,
      seed,
      s,
      { seq: 1, action: { type: 'pump', j: 0 } },
      ms(due - 1),
    );
    expect(ok.ok).toBe(true);
  });

  it('a session left alone completes by timeouts in Pressure mode', () => {
    const cfg = trader('off', 'pressure');
    const s = advance(
      def,
      cfg,
      seedOf(14),
      startSession(def, cfg, seedOf(14), T0),
      ms(T0 + 3_600_000),
    ).session;
    expect(s.status).toBe('COMPLETED');
    const r = def.score(cfg, s.state, s.log).report;
    expect(r.timeouts).toBe(18);
    expect(r.dqs).toBeCloseTo(0, 9);
  });
});

// ─── 7. Scoring, luck and the Monte Carlo checks ────────────────────────────────────────────

describe('decision quality vs luck (MATHEMATICS §5–6)', () => {
  it('the optimal bot scores DQS = 1 in every session, whatever its luck', () => {
    for (const cfg of [basic('easy'), basic('normal'), basic('risky'), trader(), trader('half')]) {
      for (let k = 0; k < 4; k++) {
        const s = play(cfg, seedOf(500 + k), optimal(cfg));
        const r = def.score(cfg, s.state, s.log);
        expect(Math.abs(r.skill - 1)).toBeLessThan(1e-12);
        expect(r.report.riskBias).toBeCloseTo(0, 12);
      }
    }
  });

  it('realised = benchmark − skill cost + luck, exactly', () => {
    const cfg = trader('half');
    const s = play(cfg, seedOf(600), () => 11);
    const r = def.score(cfg, s.state, s.log).report;
    expect(r.realised).toBe(s.state.banked);
    expect(r.benchmark - r.skillCost + r.luck).toBeCloseTo(r.realised, 9);
    expect(r.rows).toHaveLength(18);
    expect(r.summary.balloons).toBe(18);
  });

  it('MC: the optimal trader policy earns the exact benchmark; E[Σρ] = V* − V^π for a cautious policy', () => {
    const cfg = trader();
    const n = 240;
    const opt: number[] = [];
    const v0: number[] = [];
    const gap: number[] = [];
    for (let k = 0; k < n; k++) {
      const seed = seedOf(70_000 + k);
      const so = play(cfg, seed, optimal(cfg));
      opt.push(so.state.banked / POINTS_PER_PUMP);
      v0.push(so.state.v0.reduce((a, b) => a + b, 0));
      const sc = play(cfg, seed, (st) => Math.round(0.6 * optimal(cfg)(st)));
      // performance difference: realised_c − realised_opt ≈ −Σρ_c  (same balloons; E[diff + Σρ] = 0)
      gap.push(
        sc.state.banked / POINTS_PER_PUMP - so.state.banked / POINTS_PER_PUMP + sc.state.regretSum,
      );
    }
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const se = (xs: number[]) =>
      Math.sqrt(xs.reduce((a, b) => a + (b - mean(xs)) ** 2, 0) / (xs.length - 1) / xs.length);
    const bench = fx.sessionBenchmark['0.0'];
    expect(Math.abs(mean(opt) - bench)).toBeLessThan(4 * se(opt));
    expect(Math.abs(mean(v0) - bench)).toBeLessThan(4 * se(v0) + 1e-9);
    expect(Math.abs(mean(gap))).toBeLessThan(4 * se(gap));
  });

  it('MC: realised score is a noisy skill signal; DQS is not', () => {
    const cfg = trader();
    let wins = 0;
    const dqs: number[] = [];
    const n = 120;
    for (let k = 0; k < n; k++) {
      const so = play(cfg, seedOf(80_000 + k), optimal(cfg));
      const sc = play(cfg, seedOf(90_000 + k), (st) => Math.round(0.7 * optimal(cfg)(st)));
      if (sc.state.banked > so.state.banked) wins++;
      dqs.push(def.score(cfg, sc.state, sc.log).skill);
    }
    expect(wins / n).toBeGreaterThan(0.2); // ≈ 0.42 in the oracle
    const m = dqs.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(dqs.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1));
    expect(m).toBeGreaterThan(0.85);
    expect(m).toBeLessThan(0.96);
    expect(sd).toBeLessThan(0.05);
  });

  it('risk bias is positive for over-pumping and negative for early banking', () => {
    const cfg = trader();
    const over = play(cfg, seedOf(1), (st) => 2 * optimal(cfg)(st));
    const under = play(cfg, seedOf(1), () => 2);
    expect(def.score(cfg, over.state, over.log).report.riskBias).toBeGreaterThan(0);
    expect(def.score(cfg, under.state, under.log).report.riskBias).toBeLessThan(0);
  });

  it('Act III benchmark follows the evidence and is exact in expectation', () => {
    const cfg = trader();
    const vals: number[] = [];
    for (let k = 0; k < 300; k++) {
      const s = startSession(def, cfg, seedOf(40_000 + k), T0);
      // V_j(0) for balloons 13..18 given the revealed burst points so far
      let sum = 0;
      for (let j = 12; j < 18; j++) sum += policyFor(cfg, j, s.state.popPoints).value[0] ?? 0;
      vals.push(sum);
    }
    const m = vals.reduce((a, b) => a + b, 0) / vals.length;
    const se = Math.sqrt(
      vals.reduce((a, b) => a + (b - m) ** 2, 0) / (vals.length - 1) / vals.length,
    );
    expect(Math.abs(m - fx.act3.bayesValue['0.0'])).toBeLessThan(4 * se);
  });

  it('report metrics are bounded and the basic summary adds up', () => {
    const cfg = basic('normal', 15);
    const s = play(cfg, seedOf(77), () => 9);
    const r = def.score(cfg, s.state, s.log).report;
    expect(r.summary.survived + r.rows.filter((x) => x.outcome === 'popped').length).toBe(15);
    expect(r.summary.totalPumps).toBe(
      r.rows.reduce((a, x) => a + x.n + (x.outcome === 'popped' ? 1 : 0), 0),
    );
    expect(r.summary.bankingRate).toBeCloseTo(r.summary.survived / 15, 12);
    expect(r.consistency).toBeGreaterThanOrEqual(0);
    expect(r.consistency).toBeLessThanOrEqual(1);
    expect(r.riskBias).toBeGreaterThanOrEqual(-1);
    expect(r.riskBias).toBeLessThanOrEqual(1);
    expect(r.learning).toBeNull();
    expect([0, 1, 2, 3]).toContain(r.summary.stars);
    r.rows.forEach((row) => {
      expect(row.note.length).toBeGreaterThan(10);
    });
  });
});

// ─── 8. Integrity: redaction, rate limit, replay ────────────────────────────────────────────

describe('integrity', () => {
  it('the view never contains an unfinished balloon’s burst point or the Act III capacity', () => {
    const cfg = trader();
    const seed = seedOf(31);
    let s: S = startSession(def, cfg, seed, T0);
    let t: number = T0;
    while (s.status === 'ACTIVE') {
      const v = def.view(cfg, s.state);
      expect(v.capacity).toBeNull();
      expect(v.history.every((h) => h.j < s.state.j)).toBe(true);
      const json = canonicalJson(v);
      expect(json).not.toContain('popPoints');
      expect(json).not.toContain('"capacity":' + String(s.state.capacity));
      s = submitAction(
        def,
        cfg,
        seed,
        s,
        { seq: s.lastSeq + 1, action: { type: s.state.n < 3 ? 'pump' : 'bank', j: s.state.j } },
        ms((t += 300)),
      ).session;
    }
    expect(def.view(cfg, s.state).capacity).toBe(s.state.capacity);
  });

  it('coach hints appear only in coached practice, and coached sessions are unrated', () => {
    const c = trader('off', 'practice', true);
    const v = def.view(c, startSession(def, c, seedOf(1), T0).state);
    expect(v.coach?.burstChance).toBeCloseTo(0.1, 12);
    expect(def.view(trader(), startSession(def, trader(), seedOf(1), T0).state).coach).toBeNull();
    const s = play(c, seedOf(1), () => 3);
    expect(def.score(c, s.state, s.log).report.rated).toBe(false);
  });

  it('rate limit: at most 8 actions per second', () => {
    const cfg = basic('easy', 20);
    const seed = seedOf(8);
    let s: S = startSession(def, cfg, seed, T0);
    let rejected = false;
    for (let i = 0; i < 12; i++) {
      const out = submitAction(
        def,
        cfg,
        seed,
        s,
        { seq: s.lastSeq + 1, action: { type: 'bank', j: s.state.j } },
        ms(T0 + 10 * (i + 1)),
      );
      if (!out.ok) {
        expect(out.error.code).toBe('E_RATE');
        rejected = true;
        break;
      }
      s = out.session;
    }
    expect(rejected).toBe(true);
  });

  it('live play and replay agree; a tampered log is refused', () => {
    fc.assert(
      fc.property(
        fc.constantFrom<BalloonConfig>(
          basic('easy', 5, 3),
          basic('risky', 10),
          trader('half', 'pressure'),
          trader(),
        ),
        fc.integer({ min: 0, max: 1e6 }),
        fc.array(fc.tuple(fc.integer({ min: 130, max: 9_000 }), fc.boolean()), { maxLength: 80 }),
        (cfg, k, script) => {
          const seed = seedOf(k);
          let s: S = startSession(def, cfg, seed, T0);
          let t: number = T0;
          for (const [d, pump] of script) {
            t += d;
            s = submitAction(
              def,
              cfg,
              seed,
              s,
              { seq: s.lastSeq + 1, action: { type: pump ? 'pump' : 'bank', j: s.state.j } },
              ms(t),
            ).session;
          }
          expect(sessionHash(replay(def, cfg, seed, T0, s.log))).toBe(sessionHash(s));
          const first = s.log.findIndex((e) => e.kind === 'action');
          if (first >= 0) {
            const forged = s.log.map((e, i) =>
              i === first && e.kind === 'action'
                ? { ...e, action: { ...e.action, j: e.action.j + 1 } }
                : e,
            );
            expect(() => replay(def, cfg, seed, T0, forged)).toThrow();
          }
        },
      ),
      { numRuns: 60 },
    );
  });
});

// ─── 9. Rewards ─────────────────────────────────────────────────────────────────────────────

describe('rewards (D9)', () => {
  const ctx = (over: Partial<RewardContext> = {}): RewardContext => ({
    sessionsToday: 0,
    recentDqs: [],
    rollingBestDqs: null,
    unlocked: [],
    basicStars: {},
    dayStreak: 1,
    daily: false,
    ...over,
  });
  const reportOf = (cfg: BalloonConfig, target: (s: BalloonState) => number, seed = seedOf(3)) => {
    const s = play(cfg, seed, target);
    return def.score(cfg, s.state, s.log).report;
  };

  it('XP = 20 + 30·DQS² for a completed session; 5 for DQS < 0.3; 20% after 5 a day', () => {
    const cfg = trader();
    const best = reportOf(cfg, optimal(cfg));
    expect(rewardsFor(cfg, best, ctx()).xp).toBe(50);
    const lazy = reportOf(cfg, () => 0);
    expect(rewardsFor(cfg, lazy, ctx()).xp).toBe(5);
    expect(rewardsFor(cfg, best, ctx({ sessionsToday: 5 })).xp).toBe(10);
  });

  it('XP depends on decision quality, not on how much risk was taken', () => {
    const cfg = trader();
    const best = reportOf(cfg, optimal(cfg));
    const pumpedMore = {
      ...best,
      summary: { ...best.summary, totalPumps: best.summary.totalPumps * 3 },
      realised: best.realised * 3,
    };
    expect(rewardsFor(cfg, pumpedMore, ctx()).xp).toBe(rewardsFor(cfg, best, ctx()).xp);
    const reckless = reportOf(cfg, (st) => 2 * optimal(cfg)(st));
    expect(rewardsFor(cfg, reckless, ctx()).xp).toBeLessThan(rewardsFor(cfg, best, ctx()).xp);
  });

  it('improvement bonus on a new rolling best; achievements unlock once and pay coins', () => {
    const cfg = trader();
    const best = reportOf(cfg, optimal(cfg));
    const r1 = rewardsFor(cfg, best, ctx({ recentDqs: [0.8, 0.8, 0.8, 0.8], rollingBestDqs: 0.8 }));
    expect(r1.newRollingBest).toBe(true);
    expect(r1.xpBreakdown.improvement).toBe(15);
    expect(r1.achievements).toContain('balloon.textbook');
    expect(r1.coins).toBe(20 * r1.achievements.length);
    const r2 = rewardsFor(cfg, best, ctx({ unlocked: r1.achievements }));
    expect(r2.achievements.filter((a) => r1.achievements.includes(a))).toEqual([]);
  });

  it('coached sessions earn 5 XP, no achievements and no leaderboard rows', () => {
    const c = trader('off', 'practice', true);
    const r = reportOf(c, optimal(c));
    expect(rewardsFor(c, r, ctx()).xp).toBe(5);
    expect(rewardsFor(c, r, ctx()).achievements).toEqual([]);
    expect(boardEntries(c, r, false)).toEqual([]);
  });

  it('boards: basic daily ranks realised score; trader boards rank DQS', () => {
    const b = basic('normal', 10);
    const rb = reportOf(b, () => 9);
    expect(
      boardEntries(b, rb, true)
        .map((x) => x.board)
        .sort(),
    ).toEqual(['balloon_basic_daily', 'balloon_basic_weekly']);
    expect(boardEntries(b, rb, true).find((x) => x.board === 'balloon_basic_daily')?.value).toBe(
      rb.realised,
    );
    const t = trader('off', 'pressure');
    const rt = reportOf(t, () => 9);
    expect(boardEntries(t, rt, false)).toEqual([
      { board: 'balloon_trader_pressure', value: rt.dqs, tiebreak: rt.realised },
    ]);
  });

  it('no achievement rewards raw risk', () => {
    expect(ACHIEVEMENTS.map((a) => a.id)).not.toContain('balloon.biggest');
    expect(ACHIEVEMENTS.every((a) => !/pump|biggest|bravery/i.test(a.title))).toBe(true);
  });
});
