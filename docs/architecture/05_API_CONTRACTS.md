# 05 · API contracts

Status: Proposed, v1, 9 Dec 2026. All schemas will live in `packages/contracts` as Zod and generate an OpenAPI 3.1 document; the examples here are the contract in prose.

## 1. Conventions
- Base: `https://api.<domain>/v1`. JSON only. HTTPS only.
- Auth: `Authorization: Bearer <Supabase access token>`; verified locally against Supabase's JWKS. Admin endpoints also require an `admin.roles` row and a token with MFA (`aal2`).
- Every request: `X-App-Version` (e.g. `1.3.0+42`) and `X-Request-Id` (client-generated UUID, echoed). The API can answer `426 E_UPGRADE_REQUIRED` with the minimum version when a contract breaks.
- Times are ISO 8601 UTC from the server. Countdown fields also give `msRemaining` so clocks on phones don't matter.
- Pagination: cursor-based, `?limit=&cursor=`.
- Idempotency: game actions use `seq`; other POSTs that create things accept `Idempotency-Key`.
- Versioning: additive changes within `/v1` (new optional fields, new error codes, new game ids); breaking changes → `/v2` with `/v1` kept until the minimum supported app version passes it.

## 2. Error envelope

```json
{ "error": { "code": "E_CROSSED", "message": "Bid must be below ask.", "retryable": false,
             "details": { "bid": 36, "ask": 35.5 } }, "requestId": "…" }
```

| HTTP | Codes |
|---|---|
| 400 | `E_SCHEMA`, `E_TICK`, `E_CROSSED`, `E_TOO_WIDE`, `E_RANGE`, `E_ONE_SIDED`, `E_STALE_Q`, `E_ALREADY_ANSWERED` (game codes from the GDD) |
| 401 | `E_AUTH` |
| 403 | `E_CONSENT` (minor without verified consent), `E_ENTITLEMENT` (premium game), `E_FORBIDDEN` |
| 404 | `E_NOT_FOUND`, `E_SESSION` |
| 409 | `E_STATE`, `E_SEQ`, `E_PHASE`, `E_SESSION_LOCKED`, `E_LATE` |
| 426 | `E_UPGRADE_REQUIRED` |
| 429 | `E_RATE` (with `Retry-After`) |
| 5xx | `E_INTERNAL` (`retryable: true`) |

Game rule rejections are normal gameplay, not failures: the state is unchanged and the action is not logged (GDD 00 §3).

## 3. Me, onboarding, privacy

| Method & path | Purpose |
|---|---|
| `GET /me` | Profile, status, `privacy` block, ratings summary, XP, streak |
| `POST /me/onboarding` | `{handle, birthYearMonth: "2008-07", collegeId?}` → status `active` or `consent_pending` |
| `PATCH /me` | handle, display name, college |
| `POST /me/guardian` | `{guardianEmail}` → sends the consent link (minors only; max 3/day) |
| `GET /me/consents` · `PUT /me/consents/{purpose}` | Purpose consents (`product_analytics`, `marketing_email`); refused for minors with `E_FORBIDDEN` |
| `POST /me/data-export` | Queues an export; emailed link when ready |
| `DELETE /me` | Queues erasure (requires recent sign-in) |

`GET /me` privacy block (the app obeys it; the server enforces it anyway):
```json
"privacy": { "minor": true, "consentStatus": "verified", "analytics": false,
             "crashReports": "anonymous", "publicProfile": "handle_only" }
```

Guardian web flow (served by the API, not the app): `GET /guardian/consent/{token}` (page), `POST /guardian/consent/{token}/verify` (method-specific verification step), `POST /guardian/consent/{token}/decision {approve|refuse}`, `POST /guardian/withdraw` (from a link in the confirmation email).

## 4. Catalogue

`GET /games` →
```json
[{ "id": "make_me_a_market", "title": "Make Me a Market", "tier": "free",
   "modes": [{ "mode": "ranked", "levels": [1,2,3], "rated": true, "unlocked": [1,2] },
             { "mode": "practice", "levels": [1,2,3,4], "rated": false }],
   "daily": { "challengeId": "…", "closesAt": "2026-12-10T18:29:59Z", "played": false } }]
```
`GET /games/{gameId}` adds rules text, level parameters that are public (timers, limits, α shown as "informed share"), and the player's best scores.

## 5. Sessions (the core contract)

### Create
`POST /sessions` `{gameId, mode, level, dailyChallengeId?}` →
```json
{ "sessionId": "…", "state": "created", "configVersion": 7, "engineVersion": "mmm@1.0.0",
  "seedHash": "9f2c…", "expiresAt": "…", "config": { "rounds": 5, "tick": 0.5, "inventoryLimit": 5, "arrivals": 3, "roundMs": 20000 } }
```
Refusals: `E_CONSENT`, `E_ENTITLEMENT`, `E_RATE` (more than 3 open sessions), `E_STATE` (daily already played).

### Start
`POST /sessions/{id}/start` → `{ lockToken, view, deadlines: { phaseEndsAt, msRemaining } }`

### Act
`POST /sessions/{id}/actions`, header `X-Session-Lock: <lockToken>`
```json
{ "seq": 4, "clientTs": "…", "type": "quote", "payload": { "bid": 30.5, "ask": 39.5 } }
```
→ `200`
```json
{ "seq": 4, "accepted": true, "view": { … }, "events": [ … ], "deadlines": { … }, "state": "active" }
```
A retry of `seq: 4` with the same payload returns the same body. `seq: 4` with a different payload → `409 E_SEQ`.

**Action types per MVP game**

| Game | `type` | `payload` |
|---|---|---|
| Mental Math | `answer` | `{ qIndex, text }` (text ≤ 16 chars, parsed server-side) |
| | `skip` | `{ qIndex }` |
| Probability Arena | `answer` | `{ questionId, option }` or `{ questionId, text }` |
| | `next` | `{ questionId }` |
| Make Me a Market | `quote` | `{ bid, ask, size? }` (size optional, default 1, allowed only if config permits) |
| | `lock` | `{}` |
| | `ack_reveal` | `{ round }` (optional, lets the player skip the reveal pause) |

**View examples (what the client may see)**

Make Me a Market, round 2 after fills:
```json
{ "round": 2, "phase": "reveal", "revealedCards": ["K", "2"], "cash": 45.5, "inventory": -1,
  "quote": { "bid": 33, "ask": 41.5 },
  "tape": [ { "round": 2, "arrival": 1, "side": "buy", "price": 41.5 }, { "round": 2, "arrival": 2, "side": "pass" } ],
  "hints": null, "provisional": { "roundEv": [2.97, 1.10] } }
```
No `V`, no unrevealed cards, no informed/noise labels. Hints (Easy level only) include card-based `F`, `σ` and the flow-adjusted fair value (GDD 03 §9).

Mental Math batch (answers included by design, GDD 01 §6):
```json
{ "qIndex": 10, "batch": [ { "qIndex": 10, "prompt": "18% of 250", "answerKind": "exact", "answer": "45", "unit": null }, … ],
  "score": 22, "msRemaining": 61200 }
```

Probability Arena question (no answer on the device):
```json
{ "i": 3, "questionId": "…", "template": "T5", "prompt": "…", "options": ["2/13","9/10","1/20","…"], "msRemaining": 60000 }
```

### Read, result, replay
- `GET /sessions/{id}` → current view after catching up deadlines (resync after reconnect).
- `GET /sessions/{id}/result` → `202 {state:"completed"}` while scoring, then:
```json
{ "state": "scored", "score": 2.41, "skill": 0.71, "benchmark": 3.39,
  "realised": { "pnl": 1.5 }, "breakdown": { "spreadCapture": 6.0, "inventoryPnl": -4.5, "bestQuotes": [ … ] },
  "rating": { "before": 1312.0, "after": 1329.4 }, "xp": 17, "achievements": ["first_market"],
  "leaderboard": { "board": "global:make_me_a_market:ranked:2:S1", "rank": 214 } }
```
or `{ "state": "rejected", "reason": "integrity_review" }` (never "you were caught cheating" wording; a review can clear it).
- `GET /sessions/{id}/replay` → `{ seed, configVersion, engineVersion, actions[] }`, only after reveal.
- `GET /me/sessions?gameId=&cursor=` → history.

## 6. Progress and boards
| Method & path | Purpose |
|---|---|
| `GET /me/stats?gameId=` | Ratings, best scores, per-topic accuracy/latency (premium analytics later) |
| `GET /me/achievements` | Earned and available |
| `GET /leaderboards/{boardKey}?limit=50&cursor=` | Top entries `{rank, handle, value, college?}` (college omitted for minors) |
| `GET /leaderboards/{boardKey}/me` | My rank and neighbours |
| `GET /daily` | Today's challenges and my status |

## 7. Platform
`GET /healthz` (liveness), `GET /readyz` (DB reachable, job worker alive), `GET /config/client` (minimum app version, feature flags safe for the client).

## 8. Admin (`/v1/admin`, MFA, role-checked, every call audited)
| Method & path | Role |
|---|---|
| `GET /admin/flags?status=open` · `POST /admin/flags/{id}/resolve {cleared|upheld, note}` | reviewer |
| `GET /admin/sessions/{id}` (includes seed and full log) | reviewer |
| `POST /admin/items/{gameId}/{itemKey}/void` → queues rating replay | content_editor |
| `POST /admin/configs` (publish a new version; validated by the engine's `configSchema`) | owner |
| `GET /admin/users?handle=` · `POST /admin/users/{id}/suspend` | owner |
| `GET /admin/data-requests` · `POST /admin/data-requests/{id}/complete` | owner |
| `GET /admin/metrics/daily` (DAU, sessions, completion, scoring lag, flags) | read_only |

## 9. Rate limits (initial)
| Scope | Limit |
|---|---|
| Per user, all endpoints | 20 req/s burst, 300/min |
| Game actions per session | as GDD (MMM amend ≤ 5/s, Mental Math answers ≤ 10/s) |
| Session create | 3 open sessions, 60 creates/hour |
| Guardian emails | 3/day per child, 10/day per guardian address |
| Unauthenticated (guardian pages) | per IP 30/min |

In-memory token buckets per instance are enough at one or two instances; move counters to Postgres if we scale out further.
