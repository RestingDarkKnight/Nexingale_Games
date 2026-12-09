# 08 · Deployment and operations

Status: Proposed, v1, 9 Dec 2026. Respects the brief's rule: no push to main, merge, public deploy or destructive production change without Pravir's approval.

## 1. Environments

| Env | Database | API | App | Who |
|---|---|---|---|---|
| Local | Supabase CLI (Docker) | `pnpm dev` | Expo dev client / Expo Go | developer |
| Staging | Supabase project "staging" (Mumbai, Free or Pro) | Cloud Run `api-staging`, min instances 0 | EAS Update channel `staging`, internal builds | developer, testers |
| Production | Supabase project "prod" (Mumbai, Pro) | Cloud Run `api`, min instances 1 | Play internal → closed → open testing; TestFlight | players |

## 2. Branching and CI (GitHub Actions)
- Feature branches → PR → CI (07 §6) → review → merge to `main` (merge needs Pravir's approval, per the brief).
- On merge to `main`: build API container (tagged with git SHA), run migrations on **staging**, deploy staging, publish EAS Update to `staging`.
- Production: a manually triggered workflow using a GitHub **environment with required reviewer = Pravir**. It runs migrations (expand-only by default), deploys the same image SHA that passed staging, then shifts traffic gradually (Cloud Run revisions 10 % → 100 %).
- Rollback: route traffic back to the previous revision (seconds); migrations are backward compatible so rollback needs no DB change.

## 3. Mobile releases (EAS)
- **EAS Build** for store binaries; **EAS Submit** to Play internal testing and TestFlight.
- **EAS Update** for JS-only changes, with `runtimeVersion` policy tied to the native fingerprint so an update never reaches an incompatible binary.
- The API's `GET /config/client` returns the minimum supported app version; older apps show an update screen (`426`).
- Android first (India market share), iOS in the same codebase once the beta stabilises [E].

## 4. Database changes
- Migrations live in `supabase/migrations`, generated and reviewed as SQL.
- Expand/contract: add columns/tables first, deploy code that writes both, backfill by job, then remove old in a later release.
- Destructive migrations (drop/rename) need an explicit approval note in the PR and run only via the production workflow.

## 5. Configuration and feature flags
- Game configs are data (`catalog.game_configs`), published through the admin API with an audit entry, never by migration.
- Feature flags (`catalog.feature_flags`) for things like Mental Math ranked mode, MMM quote size, a new game. Server-evaluated; the client gets only the result.

## 6. Observability
| Signal | Tool | Key items |
|---|---|---|
| Errors | Sentry (API + app) | release tagged with SHA / EAS update id; PII scrubbing; minors without user id |
| Logs | Cloud Logging (pino JSON) | request id, user id (opaque), route, latency, error code |
| Metrics | Cloud Monitoring + a `/metrics`-style log-based metrics | action latency p50/p95, scoring lag (completed → scored), replay mismatches (should be 0), integrity flags per day, job queue depth, DB connections |
| Product analytics | PostHog (EU), adults with consent only | funnel: install → onboarding → first session → day-7 return; per-game completion |
| Uptime | Cloud Monitoring uptime check on `/readyz` | alert to Pravir's email/phone |

**Alerts (initial):** any replay mismatch; scoring lag p95 > 30 s for 10 min; 5xx rate > 2 % for 5 min; job queue depth > 1,000; consent-email failures.

## 7. Runbooks (to write in phase 5)
Deploy and rollback · restore from backup into a new project and verify · rotate keys · handle a DPDP data request · review an integrity flag · void a bad question and replay ratings · incident and breach response.

## 8. Cost estimate at closed beta [E, recheck before launch]
| Item | Monthly |
|---|---|
| Supabase Pro (prod), Micro compute included [F: pricing] | US$25 |
| Supabase staging (Free; pauses when idle) | US$0 |
| Cloud Run prod, 1 min instance small CPU/RAM + requests | roughly US$15–40 |
| Cloud Run staging (scale to zero) | ~US$0 |
| Sentry, PostHog, EAS | free tiers at beta volume |
| Apple developer program | US$99/year; Google Play US$25 once |
| **Total** | **≈ US$40–70/month + store fees** |
Biggest future cost risks: PITR (US$100/month per 7 days, add when paying users exist), larger DB compute if action logs aren't compacted (04 §8), EAS build minutes.

## 9. When to revisit the "no extra infrastructure" stance
| Trigger | Then |
|---|---|
| Duels / private rooms ship | WebSocket gateway (same API process first; separate service only if it scales differently) |
| ETF Arbitrage (tick game) ships | SSE from the API |
| Leaderboard rank p95 > 50 ms after indexing | materialised views; Redis only after that |
| Scoring CPU starves the API (p95 action latency rises during scoring) | run the worker as a second Cloud Run service from the **same image** with `ROLE=worker` |
| > 10× beta scale or second country | read replica, region review, revisit data residency |
| Recruiter assessments (B2B) | proctoring, stronger client integrity, separate consent flows; new ADR |
