# 07 · Testing strategy

Status: Proposed, v1, 9 Dec 2026. The brief's rule "never claim something works unless it has been tested" is the design goal: the riskiest code (game maths and scoring) gets the most and the strongest tests.

## 1. Layers

| Layer | Tool | What | Runs |
|---|---|---|---|
| Engine unit | Vitest | Each rule, generator, parser case, state transition table row from the GDD | every PR |
| Engine properties | Vitest + fast-check | Invariants over random seeds and random valid action sequences (§2) | every PR (fast budget), nightly (large budget) |
| Oracle differential | Python oracle → JSON fixtures; Vitest compares | TS engine reproduces every **[V]** number and table from the GDD | every PR |
| Statistical | Vitest (nightly job) | Monte Carlo checks: EV score unbiased vs realised P&L, staircase → 70.7 %, coupon collector, etc. | nightly; thresholds at 4.5 standard errors like the oracle |
| Replay determinism | Vitest | Live apply vs full replay give identical state hashes; replay across Node versions in CI matrix | every PR |
| API integration | Vitest + local Supabase Postgres (Docker) | Endpoints end-to-end through the DB: lifecycle, idempotent retries, deadlines, locks, consent refusals, scoring transaction | every PR |
| Contract | Zod + OpenAPI snapshot | Generated OpenAPI diffed in PR; breaking change fails unless the path is `/v2` | every PR |
| Database | pgTAP | Every table has RLS on; constraints (one daily attempt, XP idempotency) | every PR |
| Mobile components | Jest + React Native Testing Library | Keypad input, slider quoting, views render from fixture `view` objects, privacy flags hide analytics | every PR |
| Mobile E2E | **Maestro** (EAS Workflows supports it) | Sign-in → onboarding (adult and minor paths) → play one session of each game → result | nightly on Android emulator; before each store build |
| Admin/web E2E | Playwright | Guardian consent page; admin flag review (when built) | every PR touching them |
| Load | k6 | Action endpoint at 2,000 concurrent players; scoring lag under load | before beta, then per release |
| Security | CI scanners + manual | dependency audit, secret scan, authz matrix tests | every PR / before beta |

**Change from the brief:** Playwright drives browsers, not native apps, so it cannot test the Expo app on Android/iOS. Use Maestro for the native app [F: [Expo E2E docs](https://docs.expo.dev/eas/workflows/examples/e2e-tests/)]; keep Playwright for web surfaces. RN Testing Library runs under Jest in the Expo ecosystem (Vitest for everything that isn't React Native).

## 2. Property-based tests (the important list)

Generated from the GDD's identities so a bug in any game fails loudly.

**All games**
- Determinism: same `(config, seed, log)` → same final state hash, always.
- Replay equality: applying actions live == replaying the stored log.
- Idempotency: re-sending any already-accepted `seq` returns the stored response and changes nothing.
- Rejected actions never change state and never enter the log.
- Deadlines: processing a deadline late (any delay) gives the same state as processing it on time.
- Redaction: for every reachable state, `view(state)` contains no unrevealed hidden field (checked by a per-game "secret fields" list and a deep scan of the JSON).
- Score is a pure function: computed twice → equal; independent of the order jobs run.

**Mental Math** – parser round-trips (any rational's canonical forms parse back to it); `--1`, `1.2.5`, `1/0` rejected; exact-division generator always gives integers; no repeated question in a session.

**Probability Arena** – every template's closed form equals brute-force enumeration for random valid parameters; distractors never equal the answer; numeric-equivalence rule accepts exactly the GDD's cases; random guessing EV = 0 for MC scoring.

**Make Me a Market** – identities A1–A6 hold after every fill with exact rationals; `|inventory| ≤ L` always; at most one side blocked; fair value and variance equal exact enumeration; exact round EV equals the closed form when the limit can't bind; benchmark ≥ EV of any valid quote; the best quote has positive EV in every round at α = 0.3 (as the oracle found).

**Ratings/XP** – Elo zero-sum with equal K; XP never exceeds the daily cap; rebuilding `player_ratings` from `rating_events` gives the cached values.

## 3. The oracle (two independent implementations)

`design/verify/verify_gdd.py` (76 checks, stdlib only) moves to `oracle/` in the repo:
1. It is refactored to also emit fixtures: worked examples, EV tables, F/Var for given card states, accepted/rejected parser strings, and N seeded random MMM games with their actions and expected P&L/EV.
2. A CI job runs `python3 -I oracle/verify_gdd.py --emit fixtures/` and fails if any of its own checks fail.
3. Engine tests load the fixtures and require exact equality (rationals) or tolerance 1e-9 (floats).
When the GDD changes, the parameter changes in the GDD, the oracle and the engine together, as VERIFICATION.md already prescribes. RNG note: fixtures carry explicit card orders and arrivals, so the oracle doesn't need to reproduce our HMAC streams; a separate test checks the HMAC stream against published test vectors.

## 4. Test data and environments
- Local Supabase (Docker) seeded with games, configs, a few users (adult, minor pending, minor consented, admin).
- Deterministic seeds in tests; never `Math.random`.
- No production data in tests; staging uses synthetic accounts only.

## 5. Definition of done for a game
1. Every GDD state-machine row and action-validation row has a test.
2. Every **[V]** item passes the oracle differential test.
3. Property suite green at the nightly budget (e.g. 10,000 random sessions).
4. Maestro flow plays one full session.
5. Performance: scoring p95 measured and recorded in STATUS.md.
6. KNOWN_LIMITATIONS.md updated (e.g. Expert parameters not simulated yet, per VERIFICATION.md).

## 6. CI time budget
PR pipeline target < 10 minutes: lint + typecheck (Turborepo cache), engine unit + properties (small budget) + oracle, API integration against a Postgres service container, contract diff, pgTAP, mobile component tests. Nightly: large property budgets, statistical tests, Maestro E2E, k6 smoke.
