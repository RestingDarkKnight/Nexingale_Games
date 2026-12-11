/**
 * Referee + HTTP integrity tests (BALLOON_IMPLEMENTATION_PLAN §5): the client can never see a
 * future burst point, choose its config, alter its score or claim rewards twice.
 */
import { balloon, sha256Hex } from '@trading-arena/engine';
import type { FastifyInstance } from 'fastify';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ABANDON_AFTER_MS, Referee, istDay, likelihoodFlag } from './referee';
import { buildServer } from './server';
import { MemoryStore } from './store';

const P = 'player_one';
const Q = 'player_two';

interface View {
  j: number;
  n: number;
  done: boolean;
  balloons: number;
  capacity: number | null;
  history: { j: number; popPoint: number }[];
}

let clock = 1_800_000_000_000;
let store: MemoryStore;
let referee: Referee;
let app: FastifyInstance;

beforeEach(() => {
  clock = 1_800_000_000_000;
  store = new MemoryStore();
  referee = new Referee({ store, now: () => clock, dailySecret: 'test-secret' });
  app = buildServer({ referee, corsOrigins: ['http://localhost:5173'] });
});

async function call(method: 'GET' | 'POST', url: string, body?: unknown, player = P) {
  const res = await app.inject({
    method,
    url,
    headers: {
      'x-player-id': player,
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    ...(body === undefined ? {} : { payload: JSON.stringify(body) }),
  });
  return { status: res.statusCode, body: res.json<Record<string, unknown>>(), raw: res.body };
}

async function create(preset: unknown, player = P) {
  const r = await call('POST', '/v1/balloon/sessions', { preset }, player);
  return r;
}

/** Plays to the end with a fixed target, returning every raw response body. */
async function playOut(id: string, target: number, player = P) {
  const bodies: string[] = [];
  let seq = 0;
  let view = (await call('GET', `/v1/sessions/${id}`, undefined, player)).body['view'] as View;
  while (!view.done) {
    clock += 200;
    const action = { type: view.n < target ? 'pump' : 'bank', j: view.j };
    const r = await call('POST', `/v1/sessions/${id}/actions`, { seq: ++seq, action }, player);
    bodies.push(r.raw);
    expect(r.status).toBe(200);
    view = r.body['view'] as View;
  }
  return bodies;
}

const TRADER = { mode: 'trader', penalty: 'off', timer: 'practice' };
const BASIC = { mode: 'basic', difficulty: 'normal', balloons: 5, timer: 'relaxed' };

describe('create', () => {
  it('builds the config on the server from a preset, with a server CSPRNG seed and a commitment', async () => {
    const spy = vi.fn(() => 'ab'.repeat(32));
    referee = new Referee({ store, now: () => clock, dailySecret: 's', randomSeed: spy });
    app = buildServer({ referee });
    const r = await create(TRADER);
    expect(r.status).toBe(201);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(r.body['seedHash']).toBe(sha256Hex('ab'.repeat(32)));
    expect((r.body['config'] as { balloons: number }).balloons).toBe(18);
    expect(r.raw).not.toContain('ab'.repeat(32));
  });

  it('uses real random seeds by default (no two sessions share one)', async () => {
    const a = await create(BASIC);
    const b = await create(BASIC);
    expect(a.body['seedHash']).not.toBe(b.body['seedHash']);
  });

  it('rejects client attempts to set the balloon count, seed or rewards', async () => {
    for (const preset of [
      { ...TRADER, balloons: 20 },
      { ...TRADER, seed: '00'.repeat(32) },
      { ...BASIC, balloons: 7 },
      { ...BASIC, pointsPerPump: 1000 },
      {
        mode: 'trader',
        balloons: 18,
        pointsPerPump: 10,
        penalty: 'off',
        decisionMs: null,
        coach: false,
      },
    ]) {
      const r = await create(preset);
      expect(r.status).toBe(400);
      expect((r.body['error'] as { code: string }).code).toBe('E_SCHEMA');
    }
    const extra = await call('POST', '/v1/balloon/sessions', {
      preset: BASIC,
      config: { balloons: 3 },
    });
    expect(extra.status).toBe(400);
  });

  it('requires a player id and limits open sessions to 3', async () => {
    const anon = await app.inject({
      method: 'POST',
      url: '/v1/balloon/sessions',
      payload: { preset: BASIC },
    });
    expect(anon.statusCode).toBe(401);
    for (let i = 0; i < 3; i++) expect((await create(BASIC)).status).toBe(201);
    const r = await create(BASIC);
    expect(r.status).toBe(429);
    expect((r.body['error'] as { code: string }).code).toBe('E_LIMIT');
  });
});

describe('play', () => {
  it('never sends a future burst point, the seed or the Act III capacity before the end', async () => {
    const c = await create(TRADER);
    const id = c.body['sessionId'] as string;
    const s = await store.getSession(id);
    const secretSeed = s?.seed ?? '';
    const pops = s?.session.state.popPoints ?? [];
    const bodies = [c.raw, ...(await playOut(id, 5))];
    bodies.forEach((raw, i) => {
      expect(raw).not.toContain(secretSeed);
      expect(raw).not.toContain('popPoints');
      const body = JSON.parse(raw) as { view: View };
      // Burst points are only present for balloons that have ended.
      for (const h of body.view.history)
        expect(h.j).toBeLessThan(body.view.done ? 18 : body.view.j);
      if (!body.view.done) expect(body.view.capacity).toBeNull();
      if (i === 0) expect(body.view.history).toEqual([]);
    });
    const last = JSON.parse(bodies.at(-1) ?? '{}') as { view: View };
    expect(last.view.history.map((h) => h.popPoint)).toEqual(pops);
  });

  it('only accepts actions for the owner; others get E_SESSION', async () => {
    const id = (await create(BASIC)).body['sessionId'] as string;
    const r = await call(
      'POST',
      `/v1/sessions/${id}/actions`,
      { seq: 1, action: { type: 'bank', j: 0 } },
      Q,
    );
    expect(r.status).toBe(404);
    expect((r.body['error'] as { code: string }).code).toBe('E_SESSION');
  });

  it('a retried seq with the same payload returns the stored response; a different payload is refused', async () => {
    const id = (await create(BASIC)).body['sessionId'] as string;
    clock += 500;
    const a = await call('POST', `/v1/sessions/${id}/actions`, {
      seq: 1,
      action: { type: 'bank', j: 0 },
    });
    clock += 500;
    const again = await call('POST', `/v1/sessions/${id}/actions`, {
      seq: 1,
      action: { type: 'bank', j: 0 },
    });
    expect(again.raw).toBe(a.raw);
    const forged = await call('POST', `/v1/sessions/${id}/actions`, {
      seq: 1,
      action: { type: 'pump', j: 0 },
    });
    expect((forged.body['error'] as { code: string }).code).toBe('E_SEQ');
    const skip = await call('POST', `/v1/sessions/${id}/actions`, {
      seq: 5,
      action: { type: 'bank', j: 1 },
    });
    expect((skip.body['error'] as { code: string }).code).toBe('E_SEQ');
  });

  it('ignores forged score fields in actions (strict schemas)', async () => {
    const id = (await create(BASIC)).body['sessionId'] as string;
    const r = await call('POST', `/v1/sessions/${id}/actions`, {
      seq: 1,
      action: { type: 'bank', j: 0, points: 99999 },
    });
    expect(r.status).toBe(400);
    const r2 = await call('POST', `/v1/sessions/${id}/actions`, {
      seq: 1,
      action: { type: 'bank', j: 0 },
      banked: 5,
    });
    expect(r2.status).toBe(400);
  });

  it('the timer is enforced on the server clock: a late pump finds the balloon auto-banked', async () => {
    const id = (await create({ mode: 'basic', difficulty: 'easy', balloons: 5, timer: 3 })).body[
      'sessionId'
    ] as string;
    clock += 11_000; // first deadline: 3 s + 0.3 s grace + 1 s balloon intro + 6 s act intro
    const r = await call('POST', `/v1/sessions/${id}/actions`, {
      seq: 1,
      action: { type: 'pump', j: 0 },
    });
    expect(r.status).toBe(409);
    const err = r.body['error'] as { details: { engineCode: string; view: View } };
    expect(err.details.engineCode).toBe('E_STALE');
    expect(err.details.view.j).toBeGreaterThan(0);
  });

  it('resumes after an interruption and abandons untimed sessions idle for 30 min', async () => {
    const id = (await create(BASIC)).body['sessionId'] as string;
    clock += 1_000;
    await call('POST', `/v1/sessions/${id}/actions`, { seq: 1, action: { type: 'bank', j: 0 } });
    clock += 10 * 60_000;
    const resumed = await call('GET', `/v1/sessions/${id}`);
    expect(resumed.body['status']).toBe('ACTIVE');
    expect((resumed.body['view'] as View).j).toBe(1);
    clock += ABANDON_AFTER_MS + 1;
    const gone = await call('GET', `/v1/sessions/${id}`);
    expect(gone.body['status']).toBe('ABANDONED');
    const done = await call('POST', `/v1/sessions/${id}/complete`);
    expect(done.status).toBe(409);
    expect((await store.getProgress(P)).xp).toBe(0);
  });
});

describe('complete and rewards', () => {
  it('replays, scores and awards exactly once; repeat and concurrent completes award nothing new', async () => {
    const id = (await create(TRADER)).body['sessionId'] as string;
    await playOut(id, 8);
    const [a, b] = await Promise.all([
      call('POST', `/v1/sessions/${id}/complete`),
      call('POST', `/v1/sessions/${id}/complete`),
    ]);
    expect(a.status).toBe(200);
    expect(b.raw).toBe(a.raw);
    const c = await call('POST', `/v1/sessions/${id}/complete`);
    expect(c.raw).toBe(a.raw);
    const progress = await store.getProgress(P);
    const rewards = a.body['rewards'] as { xp: number };
    expect(progress.xp).toBe(rewards.xp);
    expect(progress.awarded).toEqual([`${id}|session`]);
    // the seed is revealed after scoring and matches the commitment
    expect(sha256Hex(a.body['seed'] as string)).toBe(a.body['seedHash']);
    const result = a.body['result'] as {
      report: { rows: unknown[]; summary: { balloons: number } };
    };
    expect(result.report.rows).toHaveLength(18);
  });

  it('cannot complete an unfinished session', async () => {
    const id = (await create(BASIC)).body['sessionId'] as string;
    const r = await call('POST', `/v1/sessions/${id}/complete`);
    expect(r.status).toBe(409);
  });

  it('rejects a session whose stored log was tampered with', async () => {
    const id = (await create(BASIC)).body['sessionId'] as string;
    await playOut(id, 3);
    const s = await store.getSession(id);
    if (!s) throw new Error('missing');
    // An attacker with write access to the live state bumps the bank: replay disagrees.
    s.session = {
      ...s.session,
      state: { ...s.session.state, banked: s.session.state.banked + 500 },
    };
    const r = await call('POST', `/v1/sessions/${id}/complete`);
    expect(r.status).toBe(409);
    expect((await store.getSession(id))?.status).toBe('REJECTED');
    expect((await store.getProgress(P)).xp).toBe(0);
  });

  it('daily challenge: same balloons for everyone, one attempt per day, realised-score board', async () => {
    const a = await call('POST', '/v1/balloon/sessions', { daily: 'basic' }, P);
    const b = await call('POST', '/v1/balloon/sessions', { daily: 'basic' }, Q);
    expect(a.body['seedHash']).toBe(b.body['seedHash']);
    const again = await call('POST', '/v1/balloon/sessions', { daily: 'basic' }, P);
    expect(again.status).toBe(429);
    await playOut(a.body['sessionId'] as string, 9, P);
    await playOut(b.body['sessionId'] as string, 2, Q);
    const ca = await call(
      'POST',
      `/v1/sessions/${a.body['sessionId'] as string}/complete`,
      undefined,
      P,
    );
    await call('POST', `/v1/sessions/${b.body['sessionId'] as string}/complete`, undefined, Q);
    expect(ca.body['seed']).toBeNull(); // shared seed stays secret until the window closes
    const board = await call('GET', '/v1/leaderboards/balloon_basic_daily');
    const entries = board.body['entries'] as { playerId: string; value: number }[];
    expect(entries).toHaveLength(2);
    expect(entries[0]?.value).toBeGreaterThanOrEqual(entries[1]?.value ?? Infinity);
  });

  it('weekly trader board needs 5 sessions and ranks mean DQS', async () => {
    for (let i = 0; i < 5; i++) {
      const id = (await create(TRADER)).body['sessionId'] as string;
      await playOut(id, 9);
      await call('POST', `/v1/sessions/${id}/complete`);
    }
    const board = await call('GET', '/v1/leaderboards/balloon_trader_weekly');
    const entries = board.body['entries'] as { playerId: string; value: number }[];
    expect(entries).toHaveLength(1);
    expect(entries[0]?.value).toBeGreaterThan(0.5);
    expect(entries[0]?.value).toBeLessThanOrEqual(1);
    expect((await call('GET', '/v1/leaderboards/nope')).status).toBe(404);
  });

  it('daily XP cap applies after 5 sessions in an IST day', async () => {
    const xp: number[] = [];
    for (let i = 0; i < 6; i++) {
      const id = (await create(BASIC)).body['sessionId'] as string;
      await playOut(id, 10);
      const r = await call('POST', `/v1/sessions/${id}/complete`);
      xp.push(
        (r.body['rewards'] as { xpBreakdown: { dailyCapApplied: boolean } }).xpBreakdown
          .dailyCapApplied
          ? 1
          : 0,
      );
    }
    expect(xp).toEqual([0, 0, 0, 0, 0, 1]);
    expect(istDay(clock)).toMatch(/^\d{4}-\d\d-\d\d$/);
  });
});

describe('likelihood flag', () => {
  it('flags a player who banks one pump before the hidden burst point too often', () => {
    const cfg = balloon.presetConfig(TRADER);
    const records = Array.from({ length: 6 }, (_, j) => ({
      j,
      outcome: 'banked' as const,
      n: 20,
      popPoint: 21,
      points: 200,
      auto: false,
      timeout: false,
    }));
    const state = {
      records,
      optimalStops: new Array(18).fill(9),
    } as unknown as balloon.BalloonState;
    expect(cfg.balloons).toBe(18);
    expect(likelihoodFlag(state)).toMatch(/likelihood_ratio/);
  });
});

describe('http', () => {
  it('CORS allows only configured origins', async () => {
    const ok = await app.inject({
      method: 'OPTIONS',
      url: '/v1/health',
      headers: { origin: 'http://localhost:5173' },
    });
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const bad = await app.inject({
      method: 'OPTIONS',
      url: '/v1/health',
      headers: { origin: 'https://evil.example' },
    });
    expect(bad.headers['access-control-allow-origin']).toBeUndefined();
  });
});
