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
- **Mental Math Blitz** (GDD 01): 7 question types × 4 levels with weighted mix; Warm-up (60 s, levels 1–2), Sprint (120 s) and Test (80 questions / 8 min) modes; answer or skip; GDD acceptance rules (exact, fixed-decimal, approximate).
- **Balloon Pop** (GDD 06): three pop-point distributions (Steady, Uniform 1–32, mixture), 20 balloons, pump or bank, 30 s idle auto-bank; skill = 1 − regret / optimal value, computed by dynamic programming, so luck does not move it.
- **Beat the Odds** (GDD 07): 15 rounds, 1,000-point bankroll; levels Given, Puzzle (Probability Arena templates), Pick one, Estimate (Bayesian evidence); round points from log-growth regret against the Kelly stake.
- **Fermi Estimation** (GDD 05): Point (5 × 90 s) and 80 % Range (5 × 120 s) modes, log-error and interval-score (Gneiting–Raftery) scoring against truth bands, calibration hit rate; 16-question sourced bank (levels 1–4, level 4 computed synthetic-market questions).
- `oracle/`: the GDD verification script, moved into the repo; emits JSON fixtures that the engine must reproduce. CI job runs its 76 checks and fails on stale fixtures.
- Tests: 206 engine tests (unit, oracle differential, fast-check properties: live == replay, late deadline processing changes nothing, redaction, score bounds).
- Measured: replay + score of a full Probability Arena round, 300 rounds on Node 22: p50 0.85 ms, p95 2.5 ms.

**Playable web build**

- `apps/mobile`: Probability Arena, Mental Math Blitz, Balloon Pop, Beat the Odds and Fermi Estimation are playable (Make Me a Market and ETF Arbitrage come from their own PRs). It runs the real engine on the device; this is local practice, nothing is saved or rated.
- `.github/workflows/pages.yml` publishes the Expo web build to GitHub Pages at https://restingdarkknight.github.io/Nexingale_Games/ on pushes to `main` (and the engine branch while it is in review). Needs Settings → Pages → Source: GitHub Actions once.

**Balloon Risk** (9 Dec 2026, design in `docs/game-design/BALLOON_*.md`)

- Engine 1.0.0 of `balloon_pop`: classic levels unchanged, plus `basic` (Balloon Pop: 5/10/15/20 balloons, Easy/Normal/Risky, optional 3/5/8 s timer) and `trader` (Trader's Balloon: exactly 18 balloons in three acts, Off/Half burst penalty, Practice/Pressure timer, coach). Exact DP benchmark, Bayesian Act III, DQS, luck decomposition, risk bias, consistency, tilt, rewards and achievements.
- `oracle/balloon_risk_analysis.py`: 79 checks and the `balloon_risk.json` fixture (CI).
- `apps/api`: referee + Fastify API (server seeds, seq idempotency, replay verification, rewards once, daily seeds, leaderboards). Not deployed.
- `apps/web`: Balloon Risk playable (local practice on Pages; server-verified when `VITE_API_URL` is set).

**Play track** (10 Dec 2026, checklist in `docs/FEATURES.md`)

- Home split into Play and Prep tabs; shared XP, level and a daily-goal streak (3 rounds a day, one free freeze per week).
- New engines and screens: Higher or Lower (`higher_lower`), Price Guess (`price_guess`, 22 sourced Indian prices), Daily Number Puzzle (`daily_number`, same puzzle for everyone each day, share card). Balloon Pop listed in Play.
- Simulations and an independent oracle (`oracle/play_track_check.py`, 11 checks, CI): see `docs/game-design/PLAY_TRACK_SIMULATIONS.md`.

## Not started

- Deploying `apps/api` (waiting on decision D1), its Postgres store and auth.
- Schema migrations from `docs/architecture/schema_sketch.sql`.
- Probability Arena practice mode (untimed, by topic) and Maestro flow.
- Fermi guided practice (factor tree) mode and the profile calibration chart.
- Auth, onboarding, age gate and parental consent.
- EAS project, Sentry, PostHog, Maestro E2E.
