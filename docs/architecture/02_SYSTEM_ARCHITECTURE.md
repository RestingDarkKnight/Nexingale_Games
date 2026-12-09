# 02 · System architecture (modular monolith)

Status: Proposed, v1, 9 Dec 2026.

## 1. Context

```
   Players (Android first, iOS)            Parent/guardian (web link)        Admin (Pravir)
   ┌──────────────────────┐                ┌──────────────────┐              ┌─────────────────┐
   │ Expo app (RN + TS)   │                │ Consent web page │              │ Admin (later:   │
   │ renders, collects    │                │ served by the API│              │ Next.js)        │
   │ input, never decides │                └────────┬─────────┘              └────────┬────────┘
   └───┬──────────────┬───┘                         │ HTTPS                           │ HTTPS + MFA
       │ sign-in only │ HTTPS JSON /v1              │                                 │
       ▼              ▼                             ▼                                 ▼
 ┌──────────┐   ┌──────────────────────────────────────────────────────────────────────────────┐
 │ Supabase │   │ Trading Arena API  (Node 24, Fastify, one container, Cloud Run asia-south1)  │
 │ Auth     │──▶│  verifies JWT via JWKS · modules below · in-process job worker (pg-boss)     │
 └──────────┘   └───────────────┬───────────────────────────────────────────┬──────────────────┘
                                │ SQL (pooler)                              │ outbound
                                ▼                                           ▼
                   ┌───────────────────────────┐         Sentry (errors) · PostHog (adults only)
                   │ Supabase Postgres (Mumbai)│         Email provider (OTP is Supabase's;
                   │ schemas per module        │         parent-consent mail is ours)
                   └───────────────────────────┘
```

Everything that decides an outcome runs inside the API. The phone is a renderer with an input device.

## 2. Modules

One deployable, ten modules. Each module owns its tables (its own Postgres schema), exposes a TypeScript interface to other modules, and never reads another module's tables. Lint rules enforce the import boundaries (dependency-cruiser or eslint-plugin-boundaries).

| Module | Owns | Responsibilities | Talks to |
|---|---|---|---|
| `identity` | `identity.profiles`, `identity.colleges` | JWT verification, profile, handle, college | privacy |
| `privacy` | `privacy.age_records`, `privacy.parental_consents`, `privacy.consent_records`, `privacy.data_requests` | Age gate, verifiable parental consent, purpose consents, export/erasure, the `PrivacyContext` every request carries | identity, platform |
| `catalog` | `catalog.games`, `catalog.game_configs`, `catalog.feature_flags` | Game list, modes, levels, immutable config versions, entitlements check hook | entitlements |
| `play` | `play.sessions`, `play.session_actions` | Session lifecycle (GDD 00 §2), action pipeline (00 §3), hosts the engine, lazy deadlines | catalog, privacy, engine |
| `scoring` | `scoring.results`, `scoring.integrity_flags` | Replay, integrity rules, score, benchmark, then commits results through ratings/progression/leaderboards | play, ratings, progression, leaderboards |
| `ratings` | `ratings.player_ratings`, `ratings.item_ratings`, `ratings.rating_events`, `ratings.item_attempts` | Elo vs items and benchmarks, item calibration, voiding and replay of rating history | – |
| `progression` | `progression.xp_ledger`, `progression.achievements`, `progression.user_achievements`, `progression.streaks` | XP with daily caps, achievements, streaks | – |
| `leaderboards` | `leaderboards.daily_challenges`, `leaderboards.entries` | Daily seeds, global/daily/campus boards | identity (handles, colleges) |
| `entitlements` | `entitlements.grants` | Free vs premium access; no billing in MVP (pricing not validated) | – |
| `admin` | `admin.audit_log`, `admin.roles` | Flag review, item voiding, config publishing, user lookup, DPDP requests; every action audited | all, via their interfaces |
| `platform` (shared kernel) | `platform.jobs` (pg-boss), `platform.outbox` | DB pool, transactions, job runner, rate limiting, telemetry gateway, error envelope | – |

`engine` is **not** a module of the API: it is a separate pure package (`packages/engine`) with no I/O, used by `play` and `scoring` (and partly by the app). See 03.

### Why schemas per module
It makes ownership visible in SQL, lets us grant the API role per schema, keeps every table out of Supabase's exposed `public` schema, and makes a later extraction (e.g. `scoring` into a worker service) a mechanical move.

### Cross-module rules
- Synchronous calls through interfaces for anything that must be consistent (the scoring commit writes results, rating events, XP and leaderboard entries in **one database transaction**).
- Outbox table for side effects outside Postgres (PostHog events for adults, emails, push notifications later), sent by a job, so a failed send never rolls back a score.
- No shared "utils" that reach into data. Shared types come from `packages/contracts`.

## 3. Key flows

### 3.1 Play one session (Make Me a Market, Standard)
```
App                          API (play)                         Engine                Postgres
 │ POST /v1/sessions  ──────▶ privacy.assertCanPlay(user)
 │                            catalog.config(game, mode, level)
 │                            seed σ ← CSPRNG(32 bytes)
 │                            state ← engine.init(config, σ) ───▶ pure
 │                            INSERT session (CREATED, H(σ)) ──────────────────────────▶
 │ ◀── {sessionId, config, seedHash}
 │ POST …/start ────────────▶ CREATED→ACTIVE, t_start, lockToken
 │ ◀── {view(state), deadlines, lockToken}
 │ POST …/actions {seq:1, quote} ▶ BEGIN; SELECT … FOR UPDATE
 │                            catch up overdue timeouts (lazy clock)
 │                            validate → apply ─────────────────▶ pure (σ, state, action, now)
 │                            INSERT action(seq, payload, response); UPDATE state; COMMIT
 │ ◀── {view, events}
 │  … lock, fills, reveal × 5 rounds …
 │                            ACTIVE→COMPLETED; enqueue score job
 │ ◀── {view: settled, provisional result}
 │ GET …/result (poll 1 s) ─▶ 202 until SCORED, then result
                              scoring job: replay(σ, log) ─────▶ pure
                              compare final hash, integrity rules
                              BEGIN; results + rating_events + xp + leaderboard; state SCORED; COMMIT
```

### 3.2 Sign-up with age gate
1. App: Supabase email OTP → JWT.
2. `POST /v1/me/onboarding {handle, birthYearMonth}`. The API stores the age record. Adults continue; consent for optional analytics asked separately.
3. Under 18: account set to `consent_pending`. App collects a parent/guardian email. API sends the parent a link to the consent web page, where the parent verifies identity and age through the method the lawyer approves (06 §3). Nothing beyond the minimum (email, handle, birth year-month, parent email) is stored before consent; play is refused with `E_CONSENT`.
4. Parent approves → `consent_granted`; the child's `PrivacyContext` is `minor=true` forever-until-18 (analytics off, public profile reduced).
5. No consent in 7 days → account and data deleted automatically.

### 3.3 Daily challenge
A job at 00:00 IST creates one `daily_challenges` row per game with a fresh secret seed and publishes its hash. Every session in that challenge uses the same seed (shared luck). The board ranks realised results; the seed is revealed after the window closes at 23:59 IST; nothing from the daily feeds ratings (GDD 00 §5).

## 4. Repository layout (pnpm monorepo)

```
trading-arena/
├─ apps/
│  ├─ mobile/            Expo app (Expo Router)
│  ├─ api/               Fastify modular monolith
│  │  └─ src/modules/{identity,privacy,catalog,play,scoring,ratings,progression,leaderboards,entitlements,admin}/
│  │     each: index.ts (public interface) · routes.ts · service.ts · repo.ts · schema.sql refs · __tests__/
│  └─ admin/             Next.js (later)
├─ packages/
│  ├─ engine/            pure TS: rng, rational, money ticks, session core, games/{mental-math,probability,mmm}
│  ├─ contracts/         Zod schemas, error codes, OpenAPI generator
│  └─ tsconfig/, eslint-config/
├─ supabase/
│  ├─ migrations/        SQL migrations (one per change, expand/contract)
│  ├─ tests/             pgTAP: RLS deny-all, constraints
│  └─ seed.sql           local dev data
├─ oracle/               Python verification oracle (from design/verify), produces JSON fixtures
├─ docs/                 these architecture docs + ADRs, STATUS.md, KNOWN_LIMITATIONS.md
└─ .github/workflows/
```

## 5. Non-functional targets (MVP)

| Target | Value | Note |
|---|---|---|
| Action round trip (India, 4G) | p95 < 300 ms; server time p95 < 80 ms | Measured server-side; network dominates |
| Result available after completion | p95 < 3 s | Async scoring job, polled |
| Availability | 99.5 % monthly (beta) | Single region; documented in KNOWN_LIMITATIONS |
| Data loss | RPO 24 h (daily backups), RTO 4 h | Add PITR when paying users exist |
| Scale | 50 k registered, 2 k concurrent players | Postgres comfortably handles this; revisit at 10× |
| Cost | < US$100/month at beta (Supabase Pro + Cloud Run + free tiers) [E] | Re-check before launch |

## 6. How the open product decisions stay open

| Open decision (GDD) | How the architecture keeps it flexible |
|---|---|
| Mental Math: warm-up only or ranked? | Modes are rows in `catalog.game_configs` with a `rated` flag. Both modes are built; enabling ranked is a config publish, not a release |
| Make Me a Market: quote size choice? | The `quote` action schema has an optional `size` (default 1) from v1. Engine validates `size ≤ config.maxQuoteSize` (1 at launch). Turning it on for Expert is a config change plus UI, no API break |
| Which later game ships first? | Games are plugins to the engine registry (03 §3). Balloon Pop, Beat the Odds and Fermi are turn-based and fit the current request/response design with no new infrastructure. ETF Arbitrage is tick-driven (30 ticks × 6 s) and is the one that needs server push (SSE). That cost difference is an input to the choice, which stays Pravir's |
