# Known limitations

- The architecture in `docs/architecture/` is **proposed v1**; decisions D1 to D5 are not yet confirmed.
- `apps/api` exists for Balloon Risk only (Fastify + in-memory store, dev-only `x-player-id` header instead of auth). It is **not deployed**; the Postgres store, auth and Cloud Run deploy wait on decision D1.
- The Next.js admin is a static placeholder with no authentication. Do not deploy it.
- Mobile E2E (Maestro) and admin E2E (Playwright) are not set up.
- CI builds JavaScript bundles only (`expo export`); native binaries need EAS, which is not configured.
- The baseline migration only enables `pgcrypto`; no tables exist.

- The GitHub Pages build plays games **entirely on the device** (answers included). Fine for practice; rated play must go through the API, which does not exist yet.

## Engine / Probability Arena

Choices the GDD left open, made in code and **awaiting review**:

- **Question content.** Prompts, solution wording, parameter ranges (for example dice with 4–20 faces in T6/T10, 3-child families in T12) and most misconception names are proposals. The GDD names three (T2 `n/6`, T4 `(4/52)²`, T5 `s`); the rest were written for this PR. When a template has fewer than three distinct named errors, generic distractors (complement, half, double…) fill in, tagged `generic_*`.
- **Level 4 has one template (T11, 11 instances).** A level-4 Quick round is 8 coupon-collector questions plus 2 level-3 ones. More level-4 templates are needed before ranked level 4 is interesting.
- **Exact round mix.** The GDD gives 2 / 6 / 2 for a 10-question round only; the 8-question Exact round uses 2 below / 4 at / 2 above.
- **Question weight `w`** is the question's own level (a level-1 question in a level-2 round is worth 1), and questions are served easiest first.
- **Timeouts.** "No answer" is graded at `T_q + grace` (1.5 s), so a late-but-within-grace answer still counts, with no time bonus. The client's countdown shows `T_q` only.
- **Unparseable or wrongly-typed answers** are rejected with `E_SCHEMA` (player may retry), like out-of-range ones (`E_RANGE`), rather than counted wrong.
- **Validation order.** The runner checks the payload schema before the game's phase/late checks, so a malformed action in the wrong phase reports `E_SCHEMA` instead of `E_PHASE`. Either way it is rejected and changes nothing.
- **The parser accepts ASCII only.** The minus sign must be `-` (U+002D), not `−` (U+2212); the app keypad must emit ASCII.

Not built yet:

- Practice mode (untimed, by topic), the adaptive staircase, item voiding and rating replay.
- Item Elo `K` before calibration (under 200 attempts) is not specified in the GDD, so only the player K schedule is implemented.
- `ABANDONED`, `EXPIRED`, idempotent retries and device locks are API concerns and live nowhere yet. Probability Arena rounds cannot stall: deadlines always drive them to `COMPLETED`.
- Integrity rule 3 (likelihood ratio) does not apply to Probability Arena; rule 2 is reported as `humanSpeedFlag`, and the API must turn it into `REJECTED`.

## Mental Math, Balloon Pop, Beat the Odds, Fermi

Choices made in code and **awaiting review**:

- **Mental Math.** Shipped as a 60 s Warm-up mode alongside Sprint and Test (open GDD question: warm-up vs full game). Question generators and per-type weights are proposals.
- **Balloon Pop.** Level distributions, 20 balloons, 10 points per pump and the 30 s idle auto-bank are proposals; a balloon that reaches the pump cap banks itself with no regret charged.
- **Beat the Odds.** Level-2 events reuse Probability Arena templates T1, T2, T9 and T12; the round-points scale (0.02 log-growth) and 45 s / 90 s timers are proposals.
- **Fermi question bank needs a second reviewer.** Each answer has a source and a retrieval date (9 Dec 2026), and bands are kept wide where sources differ (for example Indian Railways passengers: 2.03 crore/day from the annual total vs 2.3 crore reported). Some source links (AHA, World Aquatics, UN WPP, NASA fact sheets) were cited from their well-known pages and not re-fetched this session; check them before launch. 16 questions is enough for a demo, not for ranked play (items repeat quickly).
- **Fermi reveal has no timer.** The answer timer is the only deadline; a session left on a reveal waits for the player. Guided-practice mode and the 50-question calibration chart are not built.

## Balloon Risk (Balloon Pop + Trader's Balloon)

Design: `docs/game-design/BALLOON_*.md` (approved 9 Dec 2026). Built as proposed, with these limits:

- **Server verification needs the API to be deployed.** GitHub Pages runs the engine in the browser and labels every session "Practice: not verified"; anyone with devtools can read the burst points there. Rewards, bests and achievements on Pages are local only.
- **The referee lives in `apps/api/src/referee.ts`**, not a separate `packages/referee` as the plan said: it is the only consumer, and it stays transport-agnostic (Fastify is a thin layer in `server.ts`).
- **In-memory store only.** Sessions, progress and leaderboards are lost on restart. The Postgres store (tables from `schema_sketch.sql` plus a new `progression.coin_ledger`) is not written yet; no migration ships.
- **No auth.** The player id is a random per-browser id sent as `x-player-id`. Anyone can claim any id until Supabase Auth lands. Do not deploy as is.
- **Leaderboards have no UI yet**; the API serves them (`GET /v1/leaderboards/:board`). Daily-challenge entry points and coin spending (cosmetic skins) are also API-only for now.
- **Likelihood-ratio flag** (banking one pump before the burst point, past the optimal stop, on 4+ balloons) withholds leaderboard rows but still awards XP; there is no admin review queue yet.
- **Tuning is a proposal:** decision-timer intro bonuses (+1 s per balloon, +6 s per act), 300 ms network grace, 8 actions/s rate limit, XP 20 + 30·DQS² with a 5 XP floor below DQS 0.3 and a 20 % rate after 5 sessions a day.
