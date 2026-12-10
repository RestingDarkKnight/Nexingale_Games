import { readFileSync, writeFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { Rng } from '../../core/rng';
import { replay, sessionHash, startSession, submitAction, type Session } from '../../core/session';
import { ms } from '../../types';
import {
  applyOp,
  closestTile,
  dailyNumber as def,
  dailySeed,
  defaultDailyNumberConfig,
  generatePuzzle,
  type DailyNumberAction,
  type DailyNumberState,
} from './game';
import { solveAll } from './solver';

type S = Session<DailyNumberState, DailyNumberAction>;
const T0 = ms(5_000_000);
const cfg = defaultDailyNumberConfig();

/** Independent check: evaluates a solver expression (× ÷ −) with integer-only steps. */
function evaluate(expr: string): { value: number; tiles: number[] } {
  const tokens =
    expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .match(/\d+|[-+*/()]/g) ?? [];
  let i = 0;
  const tiles: number[] = [];
  const step = (a: number, op: string, b: number) => {
    const v = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
    if (!Number.isInteger(v) || v <= 0) throw new Error(`bad step ${a} ${op} ${b}`);
    return v;
  };
  const atom = (): number => {
    const t = tokens[i++];
    if (t === '(') {
      const v = sum();
      i++; // ')'
      return v;
    }
    const n = Number(t);
    tiles.push(n);
    return n;
  };
  const prod = (): number => {
    let v = atom();
    while (tokens[i] === '*' || tokens[i] === '/') {
      const op = tokens[i++] ?? '*';
      v = step(v, op, atom());
    }
    return v;
  };
  const sum = (): number => {
    let v = prod();
    while (tokens[i] === '+' || tokens[i] === '-') {
      const op = tokens[i++] ?? '+';
      v = step(v, op, prod());
    }
    return v;
  };
  return { value: sum(), tiles };
}

const isSubMultiset = (sub: number[], of: readonly number[]) => {
  const left = [...of];
  return sub.every((x) => {
    const k = left.indexOf(x);
    if (k < 0) return false;
    left.splice(k, 1);
    return true;
  });
};

/** Days from 2026-12-10, as YYYY-MM-DD (test-side date arithmetic only). */
const day = (k: number) => new Date(Date.UTC(2026, 11, 10 + k)).toISOString().slice(0, 10);

describe('Daily Number: solver', () => {
  it('finds small cases exactly', () => {
    const r = solveAll([2, 3, 7]);
    expect(r.get(5)?.tiles).toBe(2);
    expect(r.get(23)?.tiles).toBe(3); // 3 × 7 + 2
    expect(r.has(1000)).toBe(false);
    expect(r.get(7)?.tiles).toBe(1);
  });

  it('never uses a negative, zero or fractional intermediate', () => {
    expect(applyOp(3, '-', 5)).toBeNull();
    expect(applyOp(3, '-', 3)).toBeNull();
    expect(applyOp(7, '/', 2)).toBeNull();
    expect(applyOp(8, '/', 2)).toBe(4);
  });

  it('every expression it reports evaluates to its value with the tiles it claims', () => {
    const tiles = [1, 4, 6, 9, 75];
    for (const [v, r] of solveAll(tiles)) {
      const e = evaluate(r.expr);
      expect(e.value).toBe(v);
      expect(e.tiles.length).toBe(r.tiles);
      expect(isSubMultiset(e.tiles, tiles)).toBe(true);
    }
  });
});

describe('Daily Number: one year of daily puzzles (backtest)', () => {
  const year = Array.from({ length: 365 }, (_, k) => {
    const d = day(k);
    const p = generatePuzzle(cfg, new Rng(dailySeed(d), 'daily_number'));
    return { day: d, ...p };
  });

  it('every puzzle is solvable, in range, at least par 3, and its solution checks out', () => {
    for (const p of year) {
      expect(p.target).toBeGreaterThanOrEqual(cfg.min);
      expect(p.target).toBeLessThanOrEqual(cfg.max);
      expect(p.par).toBeGreaterThanOrEqual(cfg.minPar);
      const e = evaluate(p.solution);
      expect(e.value).toBe(p.target);
      expect(e.tiles.length).toBe(p.par);
      expect(isSubMultiset(e.tiles, p.tiles)).toBe(true);
      // Par is the minimum: no subset of fewer tiles reaches the target.
      expect(solveAll(p.tiles).get(p.target)?.tiles).toBe(p.par);
    }
    const pars = year.reduce<Record<number, number>>(
      (m, p) => ({ ...m, [p.par]: (m[p.par] ?? 0) + 1 }),
      {},
    );
    console.info(
      'daily_number year',
      JSON.stringify({
        pars,
        unique: new Set(year.map((p) => `${p.tiles.join(',')}>${p.target}`)).size,
      }),
    );
  });

  it('is the same puzzle for everyone on a day and differs between days', () => {
    expect(dailySeed('2026-12-10')).toBe(dailySeed('2026-12-10'));
    expect(dailySeed('2026-12-10')).not.toBe(dailySeed('2026-12-11'));
    expect(() => dailySeed('10/12/2026')).toThrow();
    const unique = new Set(year.map((p) => `${p.tiles.join(',')}>${p.target}`));
    expect(unique.size).toBeGreaterThan(355);
  });

  it('generates a puzzle fast enough for a phone', () => {
    const t = performance.now();
    for (let k = 0; k < 30; k++) generatePuzzle(cfg, new Rng(dailySeed(day(k)), 'daily_number'));
    expect((performance.now() - t) / 30).toBeLessThan(150);
  });

  it('matches the committed fixture the Python oracle re-solves (UPDATE_FIXTURES=1 rewrites it)', () => {
    const url = new URL('../../../fixtures/oracle/daily_number_puzzles.json', import.meta.url);
    const data = { version: 1, puzzles: year.slice(0, 120) };
    if (process.env['UPDATE_FIXTURES'] === '1')
      writeFileSync(url, JSON.stringify(data, null, 1) + '\n');
    expect(JSON.parse(readFileSync(url, 'utf8'))).toEqual(data);
  });
});

describe('Daily Number: play', () => {
  const seed = dailySeed('2026-12-10');
  const send = (s: S, action: DailyNumberAction, t = 1) =>
    submitAction(def, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(T0 + t * 1000));

  it('combines, undoes, rejects bad moves, and replays', () => {
    let s: S = startSession(def, cfg, seed, T0);
    const v0 = def.view(cfg, s.state);
    expect(v0.solution).toBeNull();
    const [a, b] = [0, 1];
    const bad = send(s, { type: 'combine', n: 0, a, b: a, op: '+' });
    expect(bad.ok).toBe(false);
    let out = send(s, { type: 'combine', n: 0, a, b, op: '+' });
    expect(out.ok).toBe(true);
    s = out.session;
    expect(s.state.tiles.filter((t) => !t.used)).toHaveLength(4);
    out = send(s, { type: 'undo', n: 1 }, 2);
    s = out.session;
    expect(s.state.tiles.filter((t) => !t.used)).toHaveLength(5);
    const close = closestTile(def.view(cfg, s.state));
    out = send(s, { type: 'submit', n: 2, tile: close?.id ?? 0 }, 3);
    s = out.session;
    expect(s.status).toBe('COMPLETED');
    const r = def.score(cfg, s.state, s.log);
    expect(r.elapsedMs).toBe(3000);
    expect(r.points).toBe(Math.max(0, 100 - 10 * Math.abs((close?.value ?? 0) - r.target)));
    expect(def.view(cfg, s.state).solution).toBe(r.solution);
    expect(sessionHash(replay(def, cfg, seed, T0, s.log))).toBe(sessionHash(s));
  });

  it('ends at once with 3 stars when the target is made at par', () => {
    // Build a session whose target is reachable as a × b + c, by searching seeds.
    for (let k = 0; k < 400; k++) {
      const sd = dailySeed(day(k));
      const s0: S = startSession(def, cfg, sd, T0);
      const { start, target, par } = s0.state;
      if (par !== 3) continue;
      for (let x = 0; x < 5; x++)
        for (let y = 0; y < 5; y++)
          for (let z = 0; z < 5; z++) {
            if (x === y || y === z || x === z) continue;
            const [vx, vy, vz] = [start[x] ?? 0, start[y] ?? 0, start[z] ?? 0];
            if (vx * vy + vz !== target) continue;
            let s = s0;
            let o = submitAction(
              def,
              cfg,
              sd,
              s,
              { seq: 1, action: { type: 'combine', n: 0, a: x, b: y, op: '*' } },
              ms(T0 + 1),
            );
            s = o.session;
            o = submitAction(
              def,
              cfg,
              sd,
              s,
              { seq: 2, action: { type: 'combine', n: 1, a: 5, b: z, op: '+' } },
              ms(T0 + 2),
            );
            s = o.session;
            expect(s.status).toBe('COMPLETED');
            const r = def.score(cfg, s.state, s.log);
            expect(r).toMatchObject({ distance: 0, points: 100, stars: 3, tilesUsed: 3 });
            return;
          }
    }
    throw new Error('no a × b + c puzzle found in 400 days');
  });

  it('giving up scores 0 and shows the solution', () => {
    const s0: S = startSession(def, cfg, seed, T0);
    const o = submitAction(
      def,
      cfg,
      seed,
      s0,
      { seq: 1, action: { type: 'give_up', n: 0 } },
      ms(T0 + 5),
    );
    const r = def.score(cfg, o.session.state, o.session.log);
    expect(r).toMatchObject({ points: 0, stars: 0, gaveUp: true, answer: null });
  });
});
