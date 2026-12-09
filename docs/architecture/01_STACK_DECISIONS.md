# 01 · Stack decisions (challenged)

Status: **Proposed**, v1, 9 Dec 2026. Each decision is written as a short ADR: what the brief proposed, what we checked, the verdict, and what would change our mind. Tags: **[F]** checked against a cited source, **[M]** measured by us, **[E]** our engineering judgement.

## Summary

| Area | Brief proposed | Verdict | One-line reason |
|---|---|---|---|
| Mobile app | Expo + React Native + TypeScript | **Keep** | Turn-based 2D UI, one codebase for Android first and iOS, OTA updates, web build for campus events |
| Navigation | Expo Router | **Keep** | File-based routes, deep links for parent-consent and daily-challenge links |
| Client state | Zustand + TanStack Query | **Keep, narrowly** | TanStack Query for server data; game screens use a small reducer driven by server responses, not a big Zustand store |
| Database | Supabase Postgres | **Keep** (Mumbai region) | Managed Postgres, backups, auth in one bill; `ap-south-1` exists |
| Auth | Supabase Auth | **Keep for login only** | Age gate and parental consent are our domain logic, not an auth-provider feature |
| Game logic backend | Edge Functions *or* Node API | **One Node.js (Fastify) API service** | Fits a modular monolith; one runtime (Node) for engine, tests, API and jobs; no per-request CPU cap |
| Supabase Data API (PostgREST) from the app | implied | **Do not use from the app** | One contract, one validation point, one place that enforces minors' rules; RLS stays on as a backstop |
| Realtime | not specified | **Not in MVP** | All three MVP games are request/response; add SSE/WebSocket when duels or tick-driven games ship |
| Admin | Next.js + Tailwind | **Defer, then keep small** | Beta admin needs are few; use the API's admin endpoints + Supabase Studio first, Next.js when flag review and content editing need a UI |
| Validation | Zod | **Keep, shared** | One `contracts` package used by app, API and admin; OpenAPI generated from it |
| Testing | Vitest, RNTL, Playwright, property tests | **Keep, swap one** | Playwright cannot drive a native app: use **Maestro** for mobile E2E, Playwright only for admin and Expo web |
| CI/CD | GitHub Actions | **Keep** | Plus EAS Build/Submit/Update for the app |
| Monitoring | Sentry, PostHog | **Keep, with privacy rules** | PostHog never loads for under-18 accounts; Sentry scrubbed, opaque ids only |
| Repo | pnpm monorepo | **Keep** | Turborepo optional; engine is a shared package |
| Job queue / cache | not specified | **Postgres only (pg-boss)** | No Redis, no queue service at this scale |
| API hosting | not specified | **Google Cloud Run, `asia-south1` (Mumbai)** | Same metro as the database, containers, scale-to-zero for staging |

## ADR-01 · Mobile: Expo + React Native + TypeScript (keep)

**Checked.** Current Expo is SDK 58 (15 Oct 2026, React Native 0.88, Node 22.13+/24.3+ required for tooling) [F: [Expo SDK 58 changelog](https://expo.dev/changelog/sdk-58)]. Our games are 2D, turn-based, and mostly forms with animation: a numeric keypad, multiple-choice cards, two sliders, a trade tape. Nothing needs a game engine (Unity, Godot) or a GPU canvas.

**Why keep.** One TypeScript codebase shared with the server (the Mental Math answer parser runs on both, see 03). EAS Update lets us ship JS-only fixes without store review, which matters for a game whose rules we expect to tune. Expo web gives a free desktop build for campus events and recruiters demos.

**Libraries we expect.** Reanimated + Gesture Handler for sliders and keypad feel; `expo-secure-store` for tokens; `react-native-svg` for dice/cards; Skia only if charts need it. Avoid native modules outside the Expo SDK unless necessary: each one complicates upgrades.

**What would change our mind.** A real-time, physics-heavy arcade game (not on the roadmap) or a store policy blocking OTA updates.

## ADR-02 · Game logic: one Node.js API, not Edge Functions

This is the most important decision. Both options were evaluated as the brief asked.

| Criterion | Supabase Edge Functions | Node.js API (Fastify) on Cloud Run |
|---|---|---|
| Runtime | Deno (Supabase Edge Runtime) | Node 24 LTS |
| CPU per request | **2 s CPU cap**, 256 MB memory, 150 s idle timeout [F: [limits](https://supabase.com/docs/guides/functions/limits)] | No cap beyond the instance |
| Make Me a Market scoring cost | Fits today, with limited headroom (see below) | Fits easily |
| Shape | One function per endpoint or a "fat function" router | One process with modules: the modular monolith the brief asks for |
| Shared engine package | Workspace package must be bundled for Deno (npm specifiers, import maps); tests run under Node (Vitest) but code runs under Deno, so two runtimes to trust | Same runtime for tests, API, jobs and the verification oracle harness |
| Background jobs (session sweeper, async scoring, deletion requests, daily seeds) | Cron + more functions, or pg_cron calling functions | In-process worker (pg-boss) in the same codebase |
| Local dev and integration tests | `supabase functions serve` | `pnpm dev` + local Supabase Postgres |
| Cold start | Usually small | Avoid with min instances = 1 in production |
| Vendor lock-in | Higher (Supabase-specific runtime) | Lower: a plain container; Postgres is portable |
| Ops burden | Lowest | Slightly higher: one container service, one more deploy target |
| Cost at beta scale | 2 M invocations included in Pro [F: [pricing](https://supabase.com/pricing)] | Cloud Run free tier covers staging; one always-on small instance in production [E] |

**Cost of the heaviest computation [M].** Make Me a Market computes the exact expected value of a quote by conditioning on every possible card sum and running an inventory Markov chain over the arrivals, and the benchmark repeats this over every valid quote on the tick grid (GDD 03 §7–8). We wrote a throwaway cost model (not game code) with the same loop shape: about 3,200 candidate quotes × 61 possible values × 3 arrivals × 11 inventory states. On this container's CPU under Node 22 it took **about 34 ms per round at Standard and 59 ms per round at Expert** (97 values, 4 arrivals, 7 states). A Standard game (5 rounds) is about 0.2 s; an Expert game (8 rounds) about 0.5 s, and replay verification roughly doubles that. So Edge Functions would fit under the 2 s CPU cap today, but with only 2–4× headroom, before the flow posterior, quote-size choice (open question) or a duel variant. Real numbers come in phase 6; treat these as order-of-magnitude.

**Verdict.** The CPU cap is not a blocker by itself. The decisive reasons are structural: the brief asks for a modular monolith, and a single Node service is that by construction; one runtime for engine, tests, API and jobs removes a class of "works in tests, differs in production" bugs in the part of the system that must be exactly right (scoring); and jobs live next to the code they serve.

**Where Edge Functions still fit.** Optional glue that is Supabase-shaped, e.g. an Auth hook. Not game logic.

**What would change our mind.** If running one container becomes the main operational pain for a solo founder and measured scoring costs stay far below 2 s, moving the API into a single "fat" Edge Function is possible because the engine is runtime-agnostic (03 §2).

## ADR-03 · Supabase: keep Postgres and Auth, skip the Data API for the app

**Keep.** Managed Postgres with daily backups (7 days on Pro), Auth with email OTP / Google / Apple, MFA for admins, a Mumbai region (`ap-south-1`) [F: [regions](https://supabase.com/docs/guides/platform/regions)]. Pro is from $25/month including $10 compute credit (one Micro, 1 GB) and 100,000 MAU; PITR is $100/month per 7 days [F: [pricing](https://supabase.com/pricing)]. Use Pro from public beta (Free projects pause after a week of inactivity).

**Challenge: don't let the app talk to tables directly.** The usual Supabase pattern (app → PostgREST with RLS) would split our rules between SQL policies and the API. Our hardest rules (hidden information, server clock, consent state, minors' analytics, rate limits) live in the API anyway. So: the app uses Supabase **only for sign-in** (it gets a JWT), and calls our API for everything else. Tables live in non-exposed schemas, and RLS is enabled with deny-all as defence in depth (04 §6).

**Auth specifics.**
- Use Supabase's asymmetric JWT signing keys so the API verifies tokens locally against the JWKS endpoint, with no network call per request [F: [JWT signing keys](https://supabase.com/docs/guides/auth/signing-keys)].
- Login methods: email OTP (default, works for students and minors), Google, and Sign in with Apple on iOS (Apple's guideline 4.8 requires an equivalent privacy-focused option when third-party logins are offered [E, confirm at iOS submission]). Skip SMS OTP in MVP: India's DLT registration and per-SMS cost are avoidable.
- Age, parental consent and privacy flags are **our tables**, not Auth metadata (06 §3).

**What would change our mind.** Supabase pricing or region changes; then Postgres moves to any managed Postgres in Mumbai (RDS, Cloud SQL, Neon) and Auth to another provider, because nothing else depends on Supabase-specific features.

## ADR-04 · No realtime in MVP

Mental Math, Probability Arena and Make Me a Market are request/response: the player acts, the server answers with the next state. Timers are enforced on the server with deadlines (03 §5), not with live pushes. HTTPS keeps the client simple, works on flaky campus Wi-Fi, and makes retries safe through `seq` idempotency.

**Add realtime when:** duels/private rooms (post-MVP), or a tick-driven game such as ETF Arbitrage (price ticks every 6 s). Preferred first step: Server-Sent Events from the same API; WebSockets only for duels. Supabase Realtime is an option for lobby presence.

## ADR-05 · Admin: defer Next.js

Beta admin needs: review flagged sessions, void a disputed question, look up or delete a user (DPDP request), publish a config version, see a few metrics. The API exposes `/v1/admin/*` endpoints (05 §8) from day one; Supabase Studio (read-only role) and PostHog dashboards cover the rest for the closed beta. Build the Next.js admin when flag review volume or content editing (Fermi questions, Probability templates) makes a UI worth it. When built, it calls the same admin API; it never gets the database service key.

## ADR-06 · Client state

TanStack Query for server data (profile, catalogue, leaderboards). Game screens: a `useReducer` per game fed by server responses (`view` objects), plus local UI state (typed digits, slider positions). Zustand for the few cross-screen bits (settings, privacy flags). The server owns game state; a large client store would invite the client to become a second source of truth.

## ADR-07 · Hosting the API: Cloud Run in Mumbai

| Option | Mumbai? | Notes |
|---|---|---|
| **Google Cloud Run** | Yes (`asia-south1`) | Containers, scale-to-zero for staging, min instances for prod, managed TLS, secrets manager |
| Fly.io | Yes (`bom` kept in its region consolidation [F: [Fly.io blog](https://fly.io/blog/the-region-consolidation-project/)]) | Good DX; community reports of capacity issues in `bom` [E] |
| Render / Railway | Singapore nearest [E] | Extra 30–60 ms round trip to a Mumbai database on every query |
| AWS (App Runner / ECS) | Yes (`ap-south-1`, same as Supabase) | Most control, most setup |

**Verdict:** Cloud Run `asia-south1`, one service, min instances 1 in production, 0 in staging. API and database in the same metro keeps the several queries per action cheap. Fly.io `bom` is the fallback. The container is portable, so this is a reversible choice.

## ADR-08 · Background work in Postgres

pg-boss (a Node job queue stored in Postgres) for: async scoring and replay, the sweeper that closes expired or idle sessions, daily challenge creation and seed reveal, leaderboard refresh, data export/erasure, consent-pending cleanup. No Redis or external queue. The worker connects directly or in session mode (Supabase's transaction pooler doesn't keep session features the queue may use) [E].

## Things we deliberately are not adding
Microservices, Kubernetes, Redis, Kafka, GraphQL, a CMS, a separate analytics warehouse, multi-region. Each has a trigger written in 08 §9 for when to revisit.
