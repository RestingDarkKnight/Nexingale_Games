# Trading Arena · Technical architecture (v1, 9 Dec 2026)

Phase 4 deliverable. **Design only: no feature code, no repository yet.** Status: proposed, for Pravir's review.

## Inputs (and what counts as the PRD)
There is no separate PRD file. This architecture treats the following together as the PRD:
- the brief, `Context one.pdf` (product, MVP scope, proposed stack, working rules);
- the research pack, `research/` (MVP scope changes in MARKET_RESEARCH.md, DPDP and PROGA constraints in REGULATORY_REVIEW.md, audit notes);
- the game design, `design/` (GDD v1: shared systems + 7 games, 76/76 verification checks).

Requirements taken from them: three MVP games (Mental Math Blitz, Probability Arena, Make Me a Market); auth, profiles, XP, achievements, per-game ratings, global/daily/campus leaderboards, basic admin and analytics; server-side verification of every score; synthetic data only; no real money, no purchasable or redeemable currency; under-18 users allowed with an age gate, verifiable parental consent and no tracking of minors; India first.

## Documents
| File | What it answers |
|---|---|
| [01_STACK_DECISIONS.md](01_STACK_DECISIONS.md) | Each proposed technology challenged; Edge Functions vs Node API; hosting |
| [02_SYSTEM_ARCHITECTURE.md](02_SYSTEM_ARCHITECTURE.md) | Modular monolith, module boundaries, key flows, repo layout, targets, how open decisions stay open |
| [03_GAME_ENGINE.md](03_GAME_ENGINE.md) | Pure deterministic engine, game contract, lazy clock, RNG, replay and scoring pipeline, per-game notes |
| [04_DATA_MODEL.md](04_DATA_MODEL.md) + [schema_sketch.sql](schema_sketch.sql) | Schema (26 tables, 11 schemas), rules enforced in SQL, retention, sizing |
| [05_API_CONTRACTS.md](05_API_CONTRACTS.md) | REST endpoints, payloads, error codes, rate limits |
| [06_SECURITY_PRIVACY.md](06_SECURITY_PRIVACY.md) | Threats, auth, parental consent design (DPDP Rule 10), fair play, processors |
| [07_TESTING_STRATEGY.md](07_TESTING_STRATEGY.md) | Test layers, property tests, the Python oracle as a second implementation |
| [08_DEPLOYMENT_OPERATIONS.md](08_DEPLOYMENT_OPERATIONS.md) | Environments, CI/CD with approval gates, EAS, observability, cost, scale triggers |

## The short version
1. **Keep most of the proposed stack**: Expo + React Native + TypeScript, Expo Router, Supabase Postgres and Auth (Mumbai region), Zod, TanStack Query, GitHub Actions, EAS, Sentry, PostHog, pnpm monorepo.
2. **Game logic runs in one Node.js (Fastify) API, not in Edge Functions.** Edge Functions would fit today's CPU needs (our cost model: ~35–60 ms per Make Me a Market round vs a 2 s CPU cap) but a single Node service *is* the modular monolith, keeps one runtime for engine, tests, API and jobs, and avoids per-function sprawl. Host on Cloud Run in Mumbai next to the database.
3. **The app talks only to our API** (plus Supabase for sign-in). No direct table access, so every rule (hidden information, server clock, consent, minors' analytics) lives in one place. RLS stays on as a deny-all backstop.
4. **The engine is a pure, deterministic TypeScript package**: `(config, seed, timed action log) → state, score`. The server replays every rated session before scoring. Timers are deadlines checked on each request (a "lazy clock"), so there are no in-memory timers and no realtime infrastructure in the MVP.
5. **Postgres does everything else** at this scale: job queue (pg-boss), leaderboards, ledgers. No Redis, no queues, no microservices.
6. **Two changes to the brief's tools:** Playwright can't test a native app, so mobile E2E uses Maestro; the Next.js admin is deferred until flag review or content editing needs a UI (admin API from day one).
7. **The GDD's Python verification script becomes a test oracle**: the TypeScript engine must reproduce its fixtures, so game maths is checked by two independent implementations.
8. **Parental consent is a pluggable verifier** (DigiLocker token, declared identity/age, or existing verified adult account), because DPDP Rule 10 names the options but the lawyer must choose.

## What was checked, and how
- Current limits and prices: Supabase Edge Function limits, Supabase regions and Pro pricing, Expo SDK 58, DPDP Rule 10 text, Fly.io Mumbai status, Sentry/PostHog data regions (links in each doc, accessed 9 Dec 2026).
- **Measured:** a throwaway cost model of the Make Me a Market EV/benchmark loop (not game code) on Node 22: ~34 ms/round Standard, ~59 ms/round Expert.
- **Applied:** `schema_sketch.sql` on a clean PostgreSQL 16: 26 tables created, RLS enabled on all 26.
- Not yet tested (needs the real code): API latency, scoring time with the real posterior, mobile performance, costs at load.

## Decisions for Pravir
| # | Decision | Recommendation |
|---|---|---|
| D1 | Node API on Cloud Run vs Supabase Edge Functions | Node API (01 ADR-02) |
| D2 | App reads data only via our API (no PostgREST) | Yes (01 ADR-03) |
| D3 | Defer the Next.js admin until after the three games | Yes (01 ADR-05) |
| D4 | Maestro instead of Playwright for mobile E2E | Yes (07 §1) |
| D5 | Android first, iOS from the same codebase after beta stabilises | Yes (08 §3) |

Still open from the GDD, and kept open by design (02 §6): Mental Math warm-up vs ranked; Make Me a Market quote size; which later game ships first. Architecture input to the last one: Balloon Pop, Beat the Odds and Fermi fit without new infrastructure; ETF Arbitrage needs server push.

Lawyer items added by this work (append to REGULATORY_REVIEW §6): acceptable guardian-verification method and its cost; whether anonymous crash reports for minors count as operational; retention of consent proof after erasure; DPAs and transfer position for Sentry/PostHog/email provider.

## Next phase
Phase 5 (repository setup) after review: create the monorepo skeleton, CI, local Supabase, migrations from the schema sketch, the engine core (RNG, rationals, session lifecycle) with the oracle wired in, and STATUS.md / KNOWN_LIMITATIONS.md, on a feature branch with a PR.
