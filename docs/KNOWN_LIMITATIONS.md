# Known limitations

- The architecture in `docs/architecture/` is **proposed v1**; decisions D1 to D5 are not yet confirmed.
- No API service exists yet, so the app and admin have nothing to call.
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

## Engine / ETF Arbitrage Challenge

Choices the GDD left open, made in code and **awaiting review** (GDD VERIFICATION.md already flags ETF tuning as unverified):

- **Units.** Prices and cash are integer milli-units, so every amount is exact and identical on every JS engine.
- **Normal draws** use the Irwin–Hall sum of 12 uniforms (sd 1, tails cut at ±6), not Box–Muller, because `Math.log`/`Math.cos` are not guaranteed bit-identical across engines. The mispricing μ is kept in whole milli.
- **The price path is drawn at start** (it never depends on the player). The view only shows ticks up to the current one, but a local build holds the whole path in memory; rated play must run on the server.
- **Expert's extra components** (D: 3 per CU at 40.00, σ 0.25; E: 1 per CU at 200.00, σ 0.50) are proposals. Expert's second price level of depth is not built; the borrow fee (0.01 per short share per tick, paid to the market maker) is.
- **Available edge A** uses fresh displayed sizes and a flat book: at Standard that is at most 2 units per tick (20 ETF shown ÷ 10 per unit).
- **"Taken"** means the player created (for a create-arb tick) or redeemed (for a redeem-arb tick) at least one unit during that tick.
- **Rejected orders** (size, limit, missing basket) are shown to the player and change nothing; packages fail whole with `E_PACKAGE_FAILED`. Package orders at Hard/Expert return `E_MODE`.
- Players can end a tick early with "Next tick" (`end_tick`), which the GDD's state machine allows.
- **Tuning (simulated, 400 seeds per level):** sessions average about 5.3 arbitrage ticks at Easy, 4.0 at Standard, 3.2 at Hard and 2.2 at Expert; 4% / 8% / 13% / 23% of sessions have none and are unrated. Needs playtesting.
