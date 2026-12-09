# Status

_Updated 9 Dec 2026._

## Done (scaffold)

- pnpm monorepo with strict TypeScript, ESLint, Prettier.
- `apps/mobile`: Expo SDK 58 + Expo Router placeholder screen; Jest + RNTL tests; Android and web export build.
- `apps/admin`: Next.js 16 + Tailwind 4 placeholder page; Vitest; production build.
- `packages/engine`: game ids and engine contract types only; purity lint rules.
- `packages/contracts`: error codes and error envelope (Zod); health schema.
- `supabase/`: CLI config (project `trading-arena`), baseline migration, empty seed.
- GitHub Actions CI: format, lint, typecheck, test, build, expo-doctor, migrations apply + db lint.

## Not started

- Fastify API (`apps/api`), waiting on decision D1.
- Schema migrations from `docs/architecture/schema_sketch.sql`.
- Engine core (RNG streams, rationals, session lifecycle) and the Python oracle fixtures.
- Auth, onboarding, age gate and parental consent.
- Any game.
- EAS project, Sentry, PostHog, Maestro E2E.
