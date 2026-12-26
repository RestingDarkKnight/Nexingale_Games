/**
 * Fastify transport for the referee. Auth is not built yet: until Supabase Auth lands, the player
 * id comes from the `x-player-id` header, which is for local development and tests only.
 */
import { ERROR_HTTP_STATUS, type ErrorCode } from '@trading-arena/contracts';
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';

import { RefereeError, type Referee } from './referee';

const PLAYER_RE = /^[a-zA-Z0-9_-]{6,64}$/;
const BOARDS = new Set([
  'balloon_basic_daily',
  'balloon_basic_weekly',
  'balloon_trader_daily',
  'balloon_trader_weekly',
  'balloon_trader_pressure',
]);

function playerOf(req: FastifyRequest): string {
  const id = req.headers['x-player-id'];
  if (typeof id !== 'string' || !PLAYER_RE.test(id))
    throw new RefereeError('E_AUTH', 'missing player id');
  return id;
}

function statusFor(code: string): number {
  return (ERROR_HTTP_STATUS as Record<string, number>)[code] ?? 409;
}

function envelope(code: string, message: string, extra: Record<string, unknown> = {}) {
  const known = code in ERROR_HTTP_STATUS;
  return {
    error: {
      code: (known ? code : 'E_STATE') as ErrorCode,
      message,
      retryable: code === 'E_RATE' || code === 'E_INTERNAL',
      details: { engineCode: code, ...extra },
    },
  };
}

export interface ServerOptions {
  readonly referee: Referee;
  /** Origins allowed to call the API from a browser (the web app). */
  readonly corsOrigins?: readonly string[];
}

export function buildServer({ referee, corsOrigins = [] }: ServerOptions): FastifyInstance {
  const app = Fastify({ logger: false, bodyLimit: 16 * 1024 });

  app.addHook('onRequest', async (req, reply) => {
    const origin = req.headers.origin;
    if (origin && corsOrigins.includes(origin)) {
      reply.header('access-control-allow-origin', origin);
      reply.header('vary', 'origin');
      reply.header('access-control-allow-headers', 'content-type, x-player-id');
      reply.header('access-control-allow-methods', 'GET, POST, OPTIONS');
    }
    if (req.method === 'OPTIONS') await reply.code(204).send();
  });

  app.setErrorHandler(async (err, _req, reply) => {
    if (err instanceof RefereeError) {
      const extra: Record<string, unknown> = {};
      if (err.events.length) extra['events'] = err.events;
      if (err.view !== undefined) extra['view'] = err.view;
      return reply.code(statusFor(err.code)).send(envelope(err.code, err.message, extra));
    }
    const e = err as { statusCode?: number; message?: string };
    if (e.statusCode && e.statusCode < 500)
      return reply.code(400).send(envelope('E_SCHEMA', e.message ?? 'bad request'));
    return reply.code(500).send(envelope('E_INTERNAL', 'internal error'));
  });

  app.get('/v1/health', () => ({ ok: true }));

  app.post('/v1/balloon/sessions', async (req, reply) => {
    const out = await referee.create(playerOf(req), req.body ?? {});
    return reply.code(201).send(out);
  });

  app.get<{ Params: { id: string } }>('/v1/sessions/:id', async (req) =>
    referee.get(playerOf(req), req.params.id),
  );

  app.post<{ Params: { id: string } }>('/v1/sessions/:id/actions', async (req) =>
    referee.act(playerOf(req), req.params.id, req.body),
  );

  app.post<{ Params: { id: string } }>('/v1/sessions/:id/complete', async (req) =>
    referee.complete(playerOf(req), req.params.id),
  );

  app.get('/v1/me/progress', async (req) => referee.progress(playerOf(req)));

  app.get<{ Params: { board: string } }>('/v1/leaderboards/:board', async (req) => {
    if (!BOARDS.has(req.params.board)) throw new RefereeError('E_NOT_FOUND', 'no such board');
    return { board: req.params.board, entries: await referee.leaderboard(req.params.board) };
  });

  return app;
}
