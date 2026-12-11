/** Local entry point: `pnpm --filter @trading-arena/api dev`. Not deployed (needs decision D1). */
import { Referee } from './referee';
import { buildServer } from './server';
import { MemoryStore } from './store';

const port = Number(process.env['PORT'] ?? 8787);
const secret = process.env['DAILY_SECRET'];
if (!secret && process.env['NODE_ENV'] === 'production')
  throw new Error('DAILY_SECRET is required');

const referee = new Referee({
  store: new MemoryStore(),
  dailySecret: secret ?? 'dev-only-daily-secret',
});
const origins = (process.env['CORS_ORIGINS'] ?? 'http://localhost:5173').split(',');
const app = buildServer({ referee, corsOrigins: origins });

await app.listen({ port, host: '0.0.0.0' });
console.log(`Trading Arena API (in-memory store) on :${port}`);
