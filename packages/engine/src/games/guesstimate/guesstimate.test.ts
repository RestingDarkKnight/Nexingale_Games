import { describe, expect, it } from 'vitest';

import { Rng } from '../../core/rng';
import { replay, startSession, submitAction, type Session } from '../../core/session';
import { ms } from '../../types';
import { questionById } from '../fermi/bank';
import { itemById } from '../price-guess/game';
import {
  buildClimb,
  defaultGuesstimateConfig,
  guesstimate as def,
  LEVELS,
  PASS_MARK,
  type GuesstimateAction,
  type GuesstimateState,
  type QRef,
} from './game';
import { combine, LAYERED_BANK, layeredById } from './layered';

const SEED = '3c'.repeat(32);
const cfg = defaultGuesstimateConfig();

/** The middle of the truth band (a perfect answer), per question. */
function perfect(ref: QRef): GuesstimateAction['value'] | number[] {
  if (ref.kind === 'price') return (itemById(ref.id)?.paise ?? 0) / 100;
  if (ref.kind === 'fermi') {
    const q = questionById(ref.id);
    return Math.sqrt((q?.lo ?? 1) * (q?.hi ?? 1));
  }
  return layeredById(ref.id)?.steps.map((s) => Math.sqrt(s.lo * s.hi)) ?? [];
}

function act(s: Session<GuesstimateState, GuesstimateAction>, a: GuesstimateAction) {
  const out = submitAction(def, cfg, SEED, s, { seq: s.lastSeq + 1, action: a }, ms(1));
  if (!out.ok) throw new Error(out.error.message);
  return out.session;
}

describe('guesstimate climb', () => {
  it('builds 3 + 3 + 2 + 2 questions, level by level, with no repeats', () => {
    const qs = buildClimb(cfg, new Rng(SEED, 'guesstimate'));
    expect(qs.map((q) => q.level)).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 4, 4]);
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    expect(LEVELS.reduce((n, L) => n + L.count, 0)).toBe(10);
  });

  it('never centres the slider on the answer: truth lands at varied spots across the window', () => {
    const spots: number[] = [];
    for (let k = 0; k < 40; k++) {
      const seed = k.toString(16).padStart(2, '0').repeat(32);
      for (const q of buildClimb(cfg, new Rng(seed, 'guesstimate'))) {
        const v = perfect(q);
        const x = Array.isArray(v) ? 1 : (v ?? 1);
        if (q.kind === 'layered') continue;
        const t = (Math.log10(x) - q.range[0]) / (q.range[1] - q.range[0]);
        expect(t).toBeGreaterThan(0.1);
        expect(t).toBeLessThan(0.9);
        spots.push(t);
      }
    }
    const mean = spots.reduce((a, b) => a + b, 0) / spots.length;
    const sd = Math.sqrt(spots.reduce((a, b) => a + (b - mean) ** 2, 0) / spots.length);
    expect(sd).toBeGreaterThan(0.08);
  });

  it('a perfect player clears every level with full marks, and replay agrees', () => {
    let s = startSession(def, cfg, SEED, ms(0));
    for (let i = 0; i < s.state.questions.length; i++) {
      const ref = s.state.questions[i];
      if (!ref) throw new Error('q');
      const v = perfect(ref);
      s = act(
        s,
        Array.isArray(v) ? { type: 'answer', i, steps: v } : { type: 'answer', i, value: v ?? 1 },
      );
    }
    expect(s.status).toBe('COMPLETED');
    const r = def.score(cfg, s.state, s.log);
    expect(r.cleared).toBe(4);
    expect(r.fellAt).toBeNull();
    // Layered finals are scored on the combined steps, which may sit outside a sourced band.
    for (const a of r.answers.filter((x) => x.ref.kind !== 'layered')) expect(a.points).toBe(100);
    const again = replay(def, cfg, SEED, ms(0), s.log);
    expect(again.state).toEqual(s.state);
  });

  it('a wild guesser falls off at level 1', () => {
    let s = startSession(def, cfg, SEED, ms(0));
    for (let i = 0; i < 3; i++) s = act(s, { type: 'answer', i, value: 1e15 });
    expect(s.status).toBe('COMPLETED');
    expect(s.state.fellAt).toBe(1);
    expect(def.view(cfg, s.state).levelDone).toMatchObject({ level: 1, cleared: false });
    expect(def.score(cfg, s.state, s.log).cleared).toBe(0);
    expect(PASS_MARK).toBe(40);
  });

  it('layered answers need one value per step and shares of at most 100 %', () => {
    let s = startSession(def, cfg, SEED, ms(0));
    for (let i = 0; i < 8; i++) {
      const ref = s.state.questions[i];
      if (!ref) throw new Error('q');
      const v = perfect(ref);
      s = act(s, { type: 'answer', i, value: Array.isArray(v) ? 1 : (v ?? 1) });
    }
    const bad = submitAction(
      def,
      cfg,
      SEED,
      s,
      { seq: s.lastSeq + 1, action: { type: 'answer', i: 8, value: 5 } },
      ms(1),
    );
    expect(bad.ok ? 'OK' : bad.error.code).toBe('E_SCHEMA');
  });
});

describe('layered bank', () => {
  it('combines steps with × and ÷ (shares as %)', () => {
    const q = layeredById('smartphones-year');
    if (!q) throw new Error('missing');
    expect(combine(q, [1.4e9, 50, 4])).toBeCloseTo(1.75e8);
  });

  it('every question has 2+ steps, valid bands, and a final band within reach of its steps', () => {
    for (const q of LAYERED_BANK) {
      expect(q.steps.length).toBeGreaterThanOrEqual(2);
      expect(q.steps[0]?.op).toBe('mul');
      for (const s of q.steps) {
        expect(s.lo).toBeGreaterThan(0);
        expect(s.hi).toBeGreaterThanOrEqual(s.lo);
        if (s.scale === 'pct') expect(s.hi).toBeLessThanOrEqual(100);
      }
      expect(q.hi).toBeGreaterThanOrEqual(q.lo);
      // Mid-band steps land within one decade of the final band.
      const mid = combine(
        q,
        q.steps.map((s) => Math.sqrt(s.lo * s.hi)),
      );
      expect(Math.abs(Math.log10(mid / Math.sqrt(q.lo * q.hi)))).toBeLessThan(1);
    }
  });
});
