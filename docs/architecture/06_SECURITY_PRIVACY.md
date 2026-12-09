# 06 · Security, privacy and fair play

Status: Proposed, v1, 9 Dec 2026. Not legal advice: items marked **[LAWYER]** join the question list in `research/REGULATORY_REVIEW.md` §6 (gate C5).

## 1. What we protect, from whom

| Asset | Threat | Main control |
|---|---|---|
| Fair rankings and ratings | Scripted clients, memory reading, answer sharing on daily challenges, multi-accounting | Server is referee; hidden info never sent early; replay; integrity rules; daily never feeds ratings |
| Children's personal data | Processing without valid parental consent; tracking minors | Consent gate in the API before any game data; `PrivacyContext`; analytics SDK never initialised for minors |
| All personal data | Breach via API bug, leaked keys, admin compromise | Single API boundary, least-privilege DB role, deny-all RLS, MFA for admins, audit log, secret manager |
| Service availability | Abuse, scraping, accidental load | Rate limits, Cloud Run concurrency caps, Cloudflare (or Cloud Armor) in front if abused |
| Legal category (PROGA "social game") | Feature creep into stakes or redeemable value | Architecture has no wallet, no purchasable currency, points are session-local (GDD 00 §1.3); any prize feature needs a new ADR + lawyer |

## 2. Authentication and authorisation
- Supabase Auth issues short-lived access tokens (1 h) and refresh tokens; the app stores them in `expo-secure-store` (Keychain/Keystore), never AsyncStorage.
- The API verifies tokens with Supabase's asymmetric signing keys (JWKS cached, rotation-safe). It trusts only `sub`, `aal`, `exp`; roles come from our tables, not from token claims the user could influence.
- Every request builds a `RequestContext {userId, privacy: PrivacyContext, roles, appVersion}` once; modules receive it explicitly.
- Session-level authorisation: a session belongs to one user and is driven by one device (`lockToken`).
- Admin: separate role table, MFA (`aal2`) required, all actions in `admin.audit_log`; the owner role is the only one that can publish configs or touch user data.

## 3. Children: age gate and verifiable parental consent (DPDP)

**What the rules require [F].** Anyone under 18 is a child; processing needs verifiable consent of a parent or lawful guardian, and tracking, behavioural monitoring and targeted advertising directed at children are barred (DPDP Act s.9). Rule 10 of the DPDP Rules 2025 requires the fiduciary to check that the person consenting is an identifiable adult, by reference to reliable identity and age details it already holds, or details voluntarily provided, or a virtual token issued by an authorised entity, including through a Digital Locker service provider [F: [Rule 10 text](https://www.dpdpa.com/dpdparules/rule10.html)]. Core duties apply from 13 May 2027 (research pack), so the beta can launch before then, but we should build to the rule from the start.

**Design.**
1. Neutral age screen at onboarding (year and month of birth, no pre-filled adult default). Stored as year-month only.
2. Under 18 → `consent_pending`. Until consent: no gameplay, no analytics, nothing stored beyond email, handle, birth year-month and the guardian's email.
3. Guardian receives a one-time link (token hashed in DB, 7-day expiry) to a web page served by the API.
4. Guardian verification is behind a `GuardianVerifier` interface with pluggable methods:
   - `digilocker_token`: age/identity token via a DigiLocker-based provider (named in Rule 10; needs a provider contract) [LAWYER + vendor research].
   - `id_and_age_declaration`: guardian provides identity and age details voluntarily (Rule 10(1)(b)(i)); weaker; may be acceptable at beta [LAWYER].
   - `existing_account`: the guardian already has a verified adult account with us (Rule 10 illustration).
   The lawyer picks which methods are acceptable at gate C5; the interface means the choice doesn't touch the rest of the system. We store only the verification outcome and a reference id, never ID documents.
5. On approval: `consent_records` row (`granted_by: guardian`, notice version) and account `active` with `minor=true`.
6. Withdrawal link in the guardian's confirmation email → account suspended and erasure queued.
7. No consent in 7 days → automatic deletion.

**What "minor" switches off (enforced server-side).**
| Feature | Adult | Minor |
|---|---|---|
| PostHog product analytics | only with `product_analytics` consent | never initialised; server drops any event |
| Sentry crash reports | yes, opaque user id, PII scrubbed | yes (operational), no user id at all, `sendDefaultPii=false` [LAWYER: confirm "operational" carve-out] |
| Marketing email / push | opt-in | off |
| Public leaderboard | handle + optional college | handle only; can opt out entirely |
| Recruiter visibility (future) | explicit opt-in | not available |
| Personalised recommendations (premium) | yes | based on the player's own results only, no cross-user profiling [LAWYER] |

**Open, flagged by the audit:** cost per verification and expected drop-off of the guardian step are unknown; add both to the C5 lawyer/vendor questions.

## 4. Fair play (anti-cheat)
We cannot prevent cheating on a phone we don't control; we make it not pay (GDD 00 §6).
- **Information:** hidden values stay server-side (Probability answers, MMM card order and V, pop points). The exception is Mental Math's batch answers, by design; integrity there relies on server-measured speed.
- **Timing:** server clock only; `client_ts` is analytics.
- **Replay:** every rated result is recomputed from seed and log; mismatch → rejected.
- **Statistics:** human-speed floor (auto-reject), likelihood-ratio test for "knows hidden value", rating velocity (review queue).
- **Daily challenge:** 24 h window, one attempt, seed revealed after close, never feeds ratings.
- **Multi-accounting:** one rating per account; campus boards require verified college email; suspicious clusters (same device install id across accounts) reviewed manually. No device fingerprinting for minors.
- **Client integrity:** Play Integrity / App Attest are possible later for ranked play; not in MVP (cost and complexity vs a points-only game).

## 5. Application security
- Input: every request body validated by the Zod contract before any logic; strict mode rejects unknown fields; size limit 16 KB.
- SQL: parameterised queries only (Kysely or Drizzle query builder); no string-built SQL.
- Secrets: Google Secret Manager → env at runtime; nothing secret in the app bundle (the app only holds Supabase's publishable key, which is designed to be public). GitHub secret scanning and push protection on.
- Dependencies: Renovate/Dependabot weekly; `pnpm audit` in CI; lockfile committed.
- Transport: HTTPS everywhere, HSTS on the API domain; no certificate pinning in MVP (operational risk outweighs benefit for this data).
- Headers and CORS: CORS only for the admin origin and the guardian page; mobile app doesn't need CORS.
- Logging: structured JSON (pino) with request id; never log tokens, emails, guardian emails or answers payloads of minors; log user ids as opaque UUIDs.
- Mobile: follow OWASP MASVS basics: secure storage, no secrets, no sensitive data in logs, disable screenshots only if needed later.
- Backups and restore drill once before public beta.

## 6. Breach and incident handling
- Runbook in `docs/runbooks/` (08 §7): contain, assess, notify affected users without delay and the Data Protection Board as the Rules require (detailed report reportedly within 72 h) [F/LAWYER], record.
- Key rotation procedures for Supabase JWT keys, DB password, Sentry/PostHog keys.

## 7. Processors and data location
| Processor | Data | Location choice |
|---|---|---|
| Supabase | everything | `ap-south-1` Mumbai |
| Google Cloud Run | in transit, logs | `asia-south1` Mumbai |
| Sentry | errors, opaque ids | US or EU data region (Sentry offers both) [F: [Sentry docs](https://docs.sentry.io/organization/data-storage-location/)] |
| PostHog | adult product analytics with consent | EU cloud [F: [PostHog EU](https://posthog.com/blog/posthog-cloud-eu)] |
| Email (guardian mail) | guardian email address | provider TBD; DPA required |
DPAs with each, and the cross-border transfer position, are on the lawyer list [LAWYER].

## 8. Security review checkpoints
Phase 7 of the brief. Before beta: dependency and secret scan clean, authz tests for every endpoint (each user can only reach their own sessions), RLS pgTAP test, a manual review of the guardian flow, and a short external pentest if budget allows.
