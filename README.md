# Trading Arena

Mobile learning games for quant, probability and trading. **No real money, no purchasable or redeemable currency.**

This repository is the pnpm monorepo for the app, the admin console and the shared game engine. The engine core and five games (Probability Arena, Mental Math Blitz, Balloon Pop, Beat the Odds, Fermi Estimation) are implemented as a pure library and are playable in the app's web build; there is no API yet. See [docs/STATUS.md](docs/STATUS.md).

**Play in the browser:** https://restingdarkknight.github.io/Nexingale_Games/ (local practice build, published by `.github/workflows/pages.yml`).

## Layout

```
apps/
  mobile/        Expo (SDK 58) + Expo Router app, Android first
  admin/         Next.js 16 admin console (scaffold only)
packages/
  engine/        Pure, deterministic game engine (core + games). No I/O, no clock, no Math.random
  contracts/     Zod schemas and API error codes shared by app, API and admin
  tsconfig/      Shared strict TypeScript configs
oracle/          Python oracle: re-derives the GDD maths and emits the engine's test fixtures
supabase/        Local Supabase config, migrations, seed
docs/            Architecture (proposed v1), status, known limitations
```

The Node (Fastify) API from the architecture is not scaffolded yet: it waits on decision D1 (Node API vs Edge Functions) in [docs/architecture/README.md](docs/architecture/README.md).

## Requirements

- Node 22.13+ (see `.nvmrc`) and pnpm 10 (`corepack enable`)
- Docker, only for the local Supabase database

## Getting started

```bash
pnpm install
cp apps/mobile/.env.example apps/mobile/.env.local
cp apps/admin/.env.example apps/admin/.env.local

pnpm dev:mobile        # Expo dev server (press a for Android, w for web)
pnpm dev:admin         # Next.js admin on http://localhost:3001
pnpm --filter @trading-arena/mobile build:web   # static web build in apps/mobile/dist-web
pnpm supabase:start    # local Supabase (Docker); prints local URL and anon key
```

## Checks

| Command          | What it runs                                                                       |
| ---------------- | ---------------------------------------------------------------------------------- |
| `pnpm lint`      | ESLint (typescript-eslint strict, type-aware) across the repo                      |
| `pnpm typecheck` | `tsc` in every workspace                                                           |
| `pnpm test`      | Vitest (engine, contracts, admin) and Jest + React Native Testing Library (mobile) |
| `pnpm build`     | Next.js production build, Expo Android + web export, package builds                |
| `pnpm check`     | All of the above plus Prettier                                                     |

CI (`.github/workflows/ci.yml`) runs the same checks on every pull request, plus `expo-doctor`, the Python oracle (76 GDD checks, and a check that the engine's fixtures match what it emits), and a job that applies the Supabase migrations to a fresh local database and lints it.

## Rules

- **Engine purity is enforced by lint**: `packages/engine` may not use `Math.random`, `Date.now`, `new Date`, timers, `fetch`, `process` or Node/React imports. Time and randomness are inputs.
- **Secrets never go in the repo.** Only `.env.example` templates are committed. `EXPO_PUBLIC_*` and `NEXT_PUBLIC_*` values are visible to users, so they never hold a service-role key.
- **The app talks only to our API** (plus Supabase for sign-in). Tables live in per-module schemas with RLS on.
- Work on feature branches with pull requests. Nothing is pushed to `main`, merged or deployed without the owner's approval.
