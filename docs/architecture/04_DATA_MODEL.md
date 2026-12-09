# 04 · Data model

Status: Proposed, v1, 9 Dec 2026. Full DDL sketch: [schema_sketch.sql](schema_sketch.sql). It was applied to a clean PostgreSQL 16 database (with a stub `auth.users`) and creates **26 tables in 11 schemas, all with row-level security enabled**. It is a design artefact; real migrations come in phase 5.

## 1. Principles
- **One schema per API module** (02 §2). Nothing in `public`, so Supabase's Data API exposes nothing by default.
- **Append-only where history matters:** action logs, rating events, XP ledger, consent records, audit log. Current values (rating, XP total) are caches that can be rebuilt.
- **Immutable configuration:** a game config version is never edited; sessions point at the exact version they used.
- **Minimum personal data:** email (in Supabase Auth), handle, birth year-month (not the full date), optional college, parent email for minors. No phone, contacts, location or device fingerprint.
- **Integers for money-like values**, `numeric(12,4)` for scores (GDD 00 §9 says 4 decimals), exact rationals stay inside engine JSON.

## 2. Entity overview

```
auth.users (Supabase) 1──1 identity.profiles ──* identity.colleges
        │ 1──1 privacy.age_records          1──* privacy.parental_consents
        │ 1──* privacy.consent_records (purpose, append-only)
        │
        ├─* play.sessions ──1 catalog.game_configs ──* catalog.games
        │        │ 1──* play.session_actions (append-only log)
        │        │ 1──1 scoring.results          1──* scoring.integrity_flags
        │        │ 1──* ratings.item_attempts ──* ratings.item_ratings
        │        └ *──1 leaderboards.daily_challenges (daily mode only)
        ├─* ratings.player_ratings (per game)  ──* ratings.rating_events (append-only)
        ├─* progression.xp_ledger · user_achievements · streaks
        ├─* leaderboards.entries (one row per board per user: best value)
        └─* entitlements.grants
admin.roles · admin.audit_log · platform.outbox · pgboss.* (job queue)
```

## 3. Tables that carry the important rules

| Table | Rule it enforces | How |
|---|---|---|
| `play.sessions` | Hidden seed never leaks | `seed` lives in a non-exposed schema; API serialisers never include it until reveal; only `seed_hash` is returned |
| `play.sessions` | One daily attempt per player (our proposal; the GDD implies but doesn't state it) | partial unique index `(user_id, daily_challenge_id)` |
| `play.sessions` | Sweeper finds overdue sessions cheaply | partial index on `next_deadline_at` where state is created/active |
| `play.session_actions` | Idempotent retries, gap-free client sequence | `unique (session_id, seq)`; server `ord` orders client actions and deadline events together; stored `response` returned on retry |
| `catalog.game_configs` | One live config per (game, mode, level) | partial unique index on `active` |
| `progression.xp_ledger` | No double XP on job retry; daily cap | `unique (session_id, reason)`; cap checked against `(user_id, game_id, ist_day)` in the scoring transaction |
| `ratings.rating_events` | Ratings can be rebuilt after an item is voided | append-only; `player_ratings` is a cache |
| `leaderboards.entries` | Fast top-N, hide under review | `(board, value desc)` partial index on `not hidden` |
| `privacy.parental_consents` | Consent expires if parent doesn't act | `expires_at` default 7 days; cleanup job deletes the child account |
| `privacy.data_requests` | 90-day DPDP response clock | `due_at`; no FK so the record survives erasure |

## 4. Leaderboards without Redis
- **Global** (per game/mode/level/season): one row per user holding their best verified skill. Upsert in the scoring transaction when the new value is better. Top 100 and "my rank" are index queries; rank uses `count(*) where value > mine`, fine up to hundreds of thousands of rows.
- **Daily:** one row per player per challenge (one attempt), realised result.
- **Campus:** same as global, board key includes `college_id`; shown only for verified college membership.
- If rank queries get slow (> 50 ms p95) add a materialised view refreshed every minute before reaching for Redis.

## 5. Minors' data
- `privacy.age_records.is_minor` drives the request-scoped `PrivacyContext` (06 §3); a daily job flips it on the 18th birthday month.
- For minors: no `product_analytics` or `marketing_email` consent rows can be set to granted (API rule); leaderboard entries show handle only, college hidden; no recruiter visibility, ever, while a minor.
- Telemetry for learning analytics (GDD 00 §10) is stored only as aggregate counters for minors (`scoring.results.breakdown` per session is needed to show the player their own results, which is service delivery, not profiling) [E, confirm with lawyer].

## 6. Access control
- The API uses a dedicated Postgres role `arena_api` with `USAGE` on module schemas and table grants only as needed (the admin module's reads go through other modules' interfaces, not grants).
- Supabase `service_role` key is not deployed to the API; it stays in the owner's password manager for emergencies.
- RLS enabled, no policies, on all tables (deny-all for `anon` and `authenticated` roles). pgTAP test asserts this for every table so a new table can't slip through (07 §5).

## 7. Retention and erasure

| Data | Kept | On account deletion |
|---|---|---|
| Profile, age, consents | while account exists | deleted (consent records kept 1 year as proof, keyed by a hash) [LAWYER: confirm] |
| Session action logs | 180 days, then compacted to results only | deleted |
| Results, rating events | while account exists | deleted; leaderboards recomputed |
| Integrity flags | 1 year | anonymised (user id removed) |
| Audit log | 2 years | actor ids kept, targets anonymised |
| Backups | 7 days (Supabase Pro) | erased data ages out of backups within 7 days; documented in the privacy notice |

Deletion runs as a job: mark `deleting`, revoke sessions, delete per module through each module's `eraseUser(userId)` interface, delete the Auth user last, close the `data_requests` row.

## 8. Rough sizing [E]
A Make Me a Market session logs ~15–25 actions (~1 KB each with responses); Mental Math up to ~90. At 10,000 weekly active players × 20 sessions/week × ~40 KB ≈ 8 GB/week of action logs before compaction, so the 180-day compaction (or keeping `response` only for the last N actions) matters by month two. The Micro instance's disk and the Pro plan's included storage should be checked against this in phase 6.

## 9. Migrations
- Supabase CLI migrations in `supabase/migrations`, reviewed in PRs, applied by CI to staging, and to production only through the approval-gated deploy (08 §4).
- Expand → migrate → contract for any breaking change, so the previous API version keeps working during a rollout.
