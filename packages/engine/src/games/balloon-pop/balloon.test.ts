import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../../test/fixtures';
import { canonicalJson } from '../../core/hash';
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
  balloonPop as def,
  defaultBalloonConfig,
  type BalloonAction,
  type BalloonConfig,
  type BalloonState,
} from './game';
import { LEVELS, benchmark, posteriorTough, regret, type BalloonLevel } from './model';

type S = Session<BalloonState, BalloonAction>;
const T0 = ms(9_000_000);
const seedOf = (k: number) => k.toString(16).padStart(64, '0');

interface LevelFixture {
  v0: number;
  optimalStop: number;
  myopicStop: number;
  value: number[];
}
type BalloonFixture = Record<'1' | '2' | '3', LevelFixture> & {
  bankAt10Level2: { vPi: number; expectedRegret: number; skill: number };
};
const fx = loadOracleFixture<BalloonFixture>('balloon.json');

describe('benchmark (GDD 06 §3–4, oracle differential)', () => {
  it.each([1, 2, 3] as BalloonLevel[])(
    'level %i: V*(0), optimal stop and V*(n) match the oracle DP',
    (level) => {
      const o = fx[String(level) as '1' | '2' | '3'];
      const b = benchmark(level);
      expect(Math.abs((b.value[0] ?? 0) - o.v0)).toBeLessThan(1e-9);
      expect(b.optimalStop).toBe(o.optimalStop);
      o.value.forEach((v, n) => {
        expect(Math.abs((b.value[n] ?? 0) - v)).toBeLessThan(1e-9);
      });
      const spec = LEVELS[level];
      let myopic = 0;
      while (myopic < spec.nMax && (1 - spec.hazard(myopic)) * (myopic + 1) > myopic) myopic++;
      expect(myopic).toBe(o.myopicStop);
    },
  );

  it('GDD numbers: L1 stop 9 (E 3.487 r), L2 stop 16 (E 8 r), L3 myopic 3 but optimal 33 (E 1.208 r)', () => {
    expect(benchmark(1).optimalStop).toBe(9);
    expect((benchmark(1).value[0] ?? 0).toFixed(3)).toBe('3.487');
    expect(benchmark(2).value[0]).toBeCloseTo(8, 12);
    expect(benchmark(3).optimalStop).toBe(33);
    expect((benchmark(3).value[0] ?? 0).toFixed(3)).toBe('1.208');
    expect(posteriorTough(0)).toBeCloseTo(0.1, 12);
    expect(regret(2, 16, 'bank')).toBe(0);
    expect(regret(1, 9, 'pump')).toBeLessThan(1e-12); // break-even tie
  });

  it('expected regret of "always bank at 10" on level 2 is 1.125 r (performance-difference identity, MC)', () => {
    const cfg = { ...defaultBalloonConfig(2), balloons: 50 };
    const per: number[] = [];
    for (let k = 0; k < 120; k++) {
      let s: S = startSession(def, cfg, seedOf(k), T0);
      let t: number = T0;
      while (s.status === 'ACTIVE') {
        const a = s.state.n < 10 ? 'pump' : 'bank';
        s = submitAction(
          def,
          cfg,
          seedOf(k),
          s,
          { seq: s.lastSeq + 1, action: { type: a, j: s.state.j } },
          ms((t += 10)),
        ).session;
      }
      per.push(s.state.regretSum / cfg.balloons);
    }
    const m = per.reduce((a, b) => a + b, 0) / per.length;
    const sd = Math.sqrt(per.reduce((a, b) => a + (b - m) ** 2, 0) / (per.length - 1));
    expect(Math.abs(m - fx.bankAt10Level2.expectedRegret)).toBeLessThan(
      4.5 * (sd / Math.sqrt(per.length)) + 1e-9,
    );
    expect(fx.bankAt10Level2.skill).toBe(0.859375);
  });

  it('draws pop points with the disclosed distributions', () => {
    const draws = { 1: [] as number[], 2: [] as number[], 3: [] as number[] };
    for (const level of [1, 2, 3] as BalloonLevel[]) {
      for (let k = 0; k < 60; k++)
        draws[level].push(
          ...startSession(def, defaultBalloonConfig(level), seedOf(1000 + k), T0).state.popPoints,
        );
    }
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    expect(Math.abs(mean(draws[2]) - 16.5)).toBeLessThan(0.8); // U{1..32}
    expect(Math.min(...draws[2])).toBeGreaterThanOrEqual(1);
    expect(Math.max(...draws[2])).toBeLessThanOrEqual(32);
    expect(Math.abs(mean(draws[1].map((x) => Math.min(x, 61))) - 10)).toBeLessThan(1); // ≈ 1/h, cap barely binds
    const fragileShare = draws[3].filter((x) => x <= 5).length / draws[3].length;
    expect(fragileShare).toBeGreaterThan(0.75);
  });
});

describe('state machine (GDD 06 §6)', () => {
  const cfg: BalloonConfig = { ...defaultBalloonConfig(2), balloons: 3 };
  const seed = seedOf(77);
  const act = (s: S, action: unknown, at: number) =>
    submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(at));

  it('pump adds a pump; bank moves value into the total; popping loses it', () => {
    let s: S = startSession(def, cfg, seed, T0);
    const T = s.state.popPoints[0] ?? 0;
    let t: number = T0;
    for (let i = 1; i < Math.min(T, 4); i++) s = act(s, { type: 'pump', j: 0 }, (t += 100)).session;
    const n = s.state.n;
    s = act(s, { type: 'bank', j: 0 }, (t += 100)).session;
    expect(s.state.banked).toBe(n * cfg.pointsPerPump);
    expect(s.state.j).toBe(1);
    const T1 = s.state.popPoints[1] ?? 0;
    for (let i = 0; i < T1; i++) s = act(s, { type: 'pump', j: 1 }, (t += 100)).session;
    expect(s.state.records[1]).toMatchObject({ outcome: 'popped', points: 0, n: T1 - 1 });
    expect(s.state.j).toBe(2);
  });

  it('idle for 30 s auto-banks, logged as a bank decision at the deadline', () => {
    let s: S = startSession(def, cfg, seed, T0);
    s = act(s, { type: 'pump', j: 0 }, T0 + 1_000).session;
    if (s.state.j !== 0) return; // popped on the first pump with this seed
    s = advance(def, cfg, seed, s, ms(T0 + 1_000 + cfg.idleMs)).session;
    expect(s.state.records[0]).toMatchObject({ outcome: 'banked', auto: true, n: 1 });
    expect(s.log.at(-1)).toEqual({ kind: 'deadline', at: T0 + 1_000 + cfg.idleMs });
  });

  it('rejects a stale balloon id and finishes after the last balloon', () => {
    const s0: S = startSession(def, cfg, seed, T0);
    const bad = act(s0, { type: 'pump', j: 1 }, T0 + 10);
    expect(bad.ok ? 'OK' : bad.error.code).toBe('E_STALE');
    let s = s0;
    for (let j = 0; j < 3; j++) s = act(s, { type: 'bank', j }, T0 + 10 * (j + 1)).session;
    expect(s.status).toBe('COMPLETED');
    const r = def.score(cfg, s.state, s.log);
    expect(r.banked).toBe(0);
    expect(r.skill).toBeCloseTo(0, 12); // banking at 0 forfeits all of V*(0)
  });

  it('auto-banks at the cap', () => {
    for (let k = 0; k < 400; k++) {
      const sd = seedOf(5000 + k);
      const one: BalloonConfig = { ...defaultBalloonConfig(2), balloons: 1 };
      let s: S = startSession(def, one, sd, T0);
      if (s.state.popPoints[0] !== 32) continue;
      for (let i = 0; i < 31; i++)
        s = submitAction(
          def,
          one,
          sd,
          s,
          { seq: s.lastSeq + 1, action: { type: 'pump', j: 0 } },
          ms(T0 + i),
        ).session;
      expect(s.state.records[0]).toMatchObject({
        outcome: 'banked',
        n: 31,
        auto: true,
        points: 310,
      });
      return;
    }
    throw new Error('no seed with T = 32 found');
  });

  it('never reveals the current pop point in the view', () => {
    const s: S = startSession(def, cfg, seed, T0);
    const json = canonicalJson(def.view(cfg, s.state));
    expect(json).not.toContain('popPoint');
  });
});

describe('determinism and replay', () => {
  it('live play and replay agree for random play on every level', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(1 as const, 2 as const, 3 as const),
        fc.integer({ min: 0, max: 1e6 }),
        fc.array(fc.tuple(fc.integer({ min: 0, max: 40_000 }), fc.boolean()), { maxLength: 120 }),
        (level, k, script) => {
          const cfg = { ...defaultBalloonConfig(level), balloons: 5 };
          let s: S = startSession(def, cfg, seedOf(k), T0);
          let t: number = T0;
          for (const [d, pump] of script) {
            t += d;
            s = submitAction(
              def,
              cfg,
              seedOf(k),
              s,
              { seq: s.lastSeq + 1, action: { type: pump ? 'pump' : 'bank', j: s.state.j } },
              ms(t),
            ).session;
          }
          s = advance(def, cfg, seedOf(k), s, ms(t + 3_600_000)).session;
          expect(s.status).toBe('COMPLETED');
          expect(sessionHash(replay(def, cfg, seedOf(k), T0, s.log))).toBe(sessionHash(s));
          const r = def.score(cfg, s.state, s.log);
          expect(r.skill).toBeLessThanOrEqual(1 + 1e-12);
        },
      ),
      { numRuns: 80 },
    );
  });
});
