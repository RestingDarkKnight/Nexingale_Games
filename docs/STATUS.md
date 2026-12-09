# Status

_Updated 9 Dec 2026._

## Done

**Scaffold**

- pnpm monorepo with strict TypeScript, ESLint, Prettier.
- `apps/mobile`: Expo SDK 58 + Expo Router placeholder screen; Jest + RNTL tests; Android and web export build.
- `apps/admin`: Next.js 16 + Tailwind 4 placeholder page; Vitest; production build.
- `packages/contracts`: error codes and error envelope (Zod); health schema.
- `supabase/`: CLI config (project `trading-arena`), baseline migration, empty seed.
- GitHub Actions CI: format, lint, typecheck, test, build, expo-doctor, migrations apply + db lint.

**Engine core and first game** (`packages/engine`, engine 0.1.0)

- Core: synchronous SHA-256/HMAC, named RNG streams with persisted counters, exact rationals, shared answer parser, canonical state hashing, Elo helpers, generic session runner (lazy clock, seq ordering, replay with tamper detection).
- **Probability Arena** (GDD 02): templates T1–T12 with finite parameter spaces, named-misconception distractors, Quick (multiple choice, 10 questions) and Exact (numeric entry, 8 questions) rounds, per-question timer with grace, 8 s feedback auto-advance, GDD scoring, per-item Elo inputs, misconception tags, human-speed flag, redacted views.
- `oracle/`: the GDD verification script, moved into the repo; emits JSON fixtures that the engine must reproduce. CI job runs its 76 checks and fails on stale fixtures.
- Tests: 135 engine tests (unit, oracle differential, fast-check properties: live == replay, late deadline processing changes nothing, redaction, score bounds).
- Measured: replay + score of a full Probability Arena round, 300 rounds on Node 22: p50 0.85 ms, p95 2.5 ms.

**Playable web build**

- `apps/mobile`: Probability Arena is playable (mode and level picker, timer, feedback with worked solutions, results). It runs the real engine on the device; this is local practice, nothing is saved or rated.
- `.github/workflows/pages.yml` publishes the Expo web build to GitHub Pages at https://restingdarkknight.github.io/Nexingale_Games/ on pushes to `main` (and the engine branch while it is in review). Needs Settings → Pages → Source: GitHub Actions once.

## Not started

- Fastify API (`apps/api`), waiting on decision D1. Nothing calls the engine yet.
- Schema migrations from `docs/architecture/schema_sketch.sql`.
- Probability Arena practice mode (untimed, by topic) and Maestro flow.
- Mental Math Blitz (waits on warm-up vs ranked) and Make Me a Market (waits on quote size); both can reuse the core and parser.
- Auth, onboarding, age gate and parental consent.
- EAS project, Sentry, PostHog, Maestro E2E.
