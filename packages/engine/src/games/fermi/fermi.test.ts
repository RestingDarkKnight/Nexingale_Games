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
import { FERMI_BANK, questionById, questionsAtLevel } from './bank';
import {
  defaultFermiConfig,
  fermi as def,
  fermiConfigSchema,
  intervalScore,
  pointScore,
  type FermiAction,
  type FermiConfig,
  type FermiState,
} from './game';

type S = Session<FermiState, FermiAction>;
const T0 = ms(7_000_000);
const seedOf = (k: number) => k.toString(16).padStart(64, '0');

interface FermiFixture {
  point: { x: number; lo: number; hi: number; e: number; points: number }[];
  interval: {
    L: number;
    U: number;
    lo: number;
    hi: number;
    is: number;
    points: number;
    hit: boolean;
  }[];
}
const fx = loadOracleFixture<FermiFixture>('fermi.json');

describe('scoring (GDD 05 §5–6, oracle differential)', () => {
  it('point score matches the oracle: factor 2 → 79.9, factor 10 → 33.3, inside band → 100', () => {
    for (const c of fx.point) {
      const r = pointScore(c.x, c.lo, c.hi);
      expect(Math.abs(r.e - c.e)).toBeLessThan(1e-9);
      expect(Math.abs(r.points - c.points)).toBeLessThan(1e-6);
    }
    expect(pointScore(2e6, 1e6, 1e6).points).toBeCloseTo(pointScore(5e5, 1e6, 1e6).points, 12);
  });

  it('interval score matches the oracle: [1e6, 1e7] → 66.7, [3e5, 3e6] → 0', () => {
    for (const c of fx.interval) {
      const r = intervalScore(c.L, c.U, c.lo, c.hi);
      expect(Math.abs(r.is - c.is)).toBeLessThan(1e-9);
      expect(Math.abs(r.points - c.points)).toBeLessThan(1e-6);
      expect(r.hit).toBe(c.hit);
    }
  });
});

describe('question bank (GDD 05 §4)', () => {
  it('every question has a positive band, a unit, a factor tree, sources and a date', () => {
    const ids = new Set<string>();
    for (const q of FERMI_BANK) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.lo).toBeGreaterThan(0);
      expect(q.hi).toBeGreaterThanOrEqual(q.lo);
      expect(q.hi).toBeLessThanOrEqual(1e18);
      expect(q.unit.length).toBeGreaterThan(0);
      expect(q.factors.length).toBeGreaterThanOrEqual(3);
      expect(q.sources.length).toBeGreaterThan(0);
      expect(q.retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const s of q.sources) if (s.url) expect(s.url).toMatch(/^https:\/\//);
      if (q.region !== 'synthetic' && !q.sources[0]?.title.startsWith('Exact arithmetic'))
        expect(q.sources.some((s) => s.url.length > 0)).toBe(true);
    }
    for (const level of [1, 2, 3, 4] as const)
      expect(questionsAtLevel(level).length).toBeGreaterThanOrEqual(3);
  });

  it('level 4 synthetic answers equal the arithmetic in the question', () => {
    expect(questionById('synthetic-notional')?.lo).toBe(2_000 * 50_000 * 100 * 500);
    expect(questionById('synthetic-quotes')?.lo).toBe(10 * 40 * 22_500);
    expect(questionById('synthetic-trades')?.lo).toBe(Math.round(1_200 * 22_500 * 0.03));
    expect(questionById('seconds-year')?.lo).toBe(60 * 60 * 24 * 365);
  });

  it('config refuses more questions than the level has', () => {
    expect(
      fermiConfigSchema.safeParse({ ...defaultFermiConfig('point', 4), questions: 9 }).success,
    ).toBe(false);
    expect(fermiConfigSchema.safeParse(defaultFermiConfig('interval')).success).toBe(true);
  });
});

function play(cfg: FermiConfig, seed: string, answer: (s: S) => FermiAction): S {
  let s: S = startSession(def, cfg, seed, T0);
  let t: number = T0;
  while (s.status === 'ACTIVE') {
    t += 2_000;
    const out = submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action: answer(s) }, ms(t));
    if (!out.ok) throw new Error(out.error.message);
    s = out.session;
  }
  return s;
}

const truthOf = (s: S) => questionById(s.state.order[s.state.i] ?? '');

describe('state machine (GDD 05 §9–11)', () => {
  it('draws distinct questions; a perfect point player scores 100 each', () => {
    const cfg = defaultFermiConfig('point');
    const s = play(cfg, seedOf(1), (s) =>
      s.state.phase === 'REVEALED'
        ? { type: 'next', i: s.state.i }
        : { type: 'point', i: s.state.i, x: truthOf(s)?.lo ?? 1 },
    );
    expect(new Set(s.state.order).size).toBe(cfg.questions);
    const r = def.score(cfg, s.state, s.log);
    expect(r.points).toBe(500);
    expect(r.s).toBe(1);
    expect(r.hitRate).toBeNull();
  });

  it('interval mode: hit rate counts intervals that touch the band', () => {
    const cfg = defaultFermiConfig('interval');
    let k = 0;
    const s = play(cfg, seedOf(2), (s) => {
      if (s.state.phase === 'REVEALED') return { type: 'next', i: s.state.i };
      const q = truthOf(s);
      const lo = q?.lo ?? 1;
      // Alternate: a decade around the truth (hit), then a decade far below it (miss).
      return k++ % 2 === 0
        ? { type: 'interval', i: s.state.i, l: lo / 3, u: lo * 3 }
        : { type: 'interval', i: s.state.i, l: lo / 1e4, u: lo / 1e3 };
    });
    const r = def.score(cfg, s.state, s.log);
    expect(r.hits).toBe(3);
    expect(r.hitRate).toBeCloseTo(0.6, 12);
  });

  it('the truth never reaches the view before the answer', () => {
    for (let k = 0; k < 20; k++) {
      const cfg = defaultFermiConfig(k % 2 ? 'point' : 'interval');
      const s = startSession(def, cfg, seedOf(k), T0);
      const v = def.view(cfg, s.state);
      expect(v.reveal).toBeNull();
      const q = truthOf(s);
      const json = canonicalJson(v);
      expect(json).not.toContain('"lo"');
      expect(json).not.toContain(q?.answer ?? '§');
      expect(json).not.toContain('"order"');
    }
  });

  it('validation: E_RANGE, E_ORDER (L = U allowed), E_ALREADY_ANSWERED, wrong mode', () => {
    const cfg = defaultFermiConfig('interval');
    const s0 = startSession(def, cfg, seedOf(3), T0);
    const send = (s: S, action: unknown) =>
      submitAction(def, cfg, seedOf(3), s, { seq: s.lastSeq + 1, action }, ms(T0 + 1000));
    const bad = (action: unknown) => {
      const out = send(s0, action);
      return out.ok ? null : out.error.code;
    };
    expect(bad({ type: 'interval', i: 0, l: 0, u: 5 })).toBe('E_RANGE');
    expect(bad({ type: 'interval', i: 0, l: 1, u: 1e19 })).toBe('E_RANGE');
    expect(bad({ type: 'interval', i: 0, l: 10, u: 5 })).toBe('E_ORDER');
    expect(bad({ type: 'point', i: 0, x: 5 })).toBe('E_SCHEMA');
    expect(bad({ type: 'next', i: 0 })).toBe('E_PHASE');
    expect(bad({ type: 'interval', i: 1, l: 1, u: 2 })).toBe('E_STALE');
    const ok = send(s0, { type: 'interval', i: 0, l: 5, u: 5 });
    expect(ok.ok).toBe(true);
    const again = send(ok.session, { type: 'interval', i: 0, l: 5, u: 6 });
    expect(again.ok ? null : again.error.code).toBe('E_ALREADY_ANSWERED');
  });

  it('timer expiry scores 0 and counts as a miss; reveal then waits for the player', () => {
    const cfg = defaultFermiConfig('interval');
    const s0 = startSession(def, cfg, seedOf(4), T0);
    const timed = advance(def, cfg, seedOf(4), s0, ms(T0 + cfg.timeMs)).session;
    expect(timed.state.phase).toBe('REVEALED');
    expect(timed.state.answers[0]).toMatchObject({ timedOut: true, points: 0, hit: false });
    const later = advance(def, cfg, seedOf(4), timed, ms(T0 + 100 * cfg.timeMs)).session;
    expect(later.state).toEqual(timed.state);
    expect(def.view(cfg, timed.state).reveal).not.toBeNull();
  });
});

describe('determinism and replay', () => {
  it('live play and replay agree, with timeouts in the log', () => {
    for (let k = 0; k < 10; k++) {
      const cfg = defaultFermiConfig(k % 2 ? 'point' : 'interval', (k % 5) as 0 | 1 | 2 | 3 | 4);
      let s: S = startSession(def, cfg, seedOf(k), T0);
      let t: number = T0;
      let n = 0;
      while (s.status === 'ACTIVE') {
        n++;
        // Every third question: let the timer run out.
        t += n % 3 === 0 && s.state.phase === 'SHOWN' ? cfg.timeMs + 1 : 1_500;
        const action: FermiAction =
          s.state.phase === 'REVEALED'
            ? { type: 'next', i: s.state.i }
            : cfg.mode === 'point'
              ? { type: 'point', i: s.state.i, x: 10 ** (n % 9) }
              : { type: 'interval', i: s.state.i, l: 10 ** (n % 5), u: 10 ** ((n % 5) + 2) };
        const out = submitAction(def, cfg, seedOf(k), s, { seq: s.lastSeq + 1, action }, ms(t));
        s = out.session;
      }
      const rep = replay(def, cfg, seedOf(k), T0, s.log);
      expect(sessionHash(rep)).toBe(sessionHash(s));
      expect(s.log.some((e) => e.kind === 'deadline')).toBe(true);
    }
  });
});
