# Balloon Risk: design decisions

Status: proposed, awaiting Pravir's approval (9 Dec 2026). Research: BALLOON_RESEARCH.md. Maths and
evidence: BALLOON_MATHEMATICS.md. Build plan: BALLOON_IMPLEMENTATION_PLAN.md.

Each decision says what we chose, why, and what we rejected. **[Ours]** throughout: none of this is a
claim about Optiver's game.

## D1. One game, two modes, built on the existing Balloon Pop engine

- The platform card is **Balloon Risk**, with **Balloon Pop** (Basic) and **Trader's Balloon** (Advanced).
- The existing `balloon_pop` engine (packages/engine, GDD 06) is generalised, not copied: its model
  becomes a configurable distribution + penalty + DP module, and the game definition gains a `mode`
  (`classic` | `basic` | `trader`). `classic` keeps today's behaviour and oracle fixtures byte-for-byte,
  so the /classic Expo build is unaffected. Engine version 0.1.0 → 1.0.0.
- Rejected: a separate `balloon_risk` game (two DP implementations to keep in sync).

## D2. Probability model: hidden threshold, documented distributions

- One hidden threshold T per balloon, drawn on the server from a seeded stream (model A). Conditional
  hazards are derived from it for scoring and teaching (MATHEMATICS §1).
- Distributions are disclosed in the rules (Basic in plain words; Trader with the formula). Act III
  discloses a prior and hides one parameter.
- Rejected: undisclosed distributions everywhere (like BART). The optimum would then depend on a prior
  we invent and never tell the player, and DQS would be unfair.

## D3. Basic mode (Balloon Pop)

| Setting         | Choice                                                                                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Balloons        | 5, 10, 15 or 20, chosen before start, locked for the session (in the server-built config)                                                                                            |
| Points per pump | 10                                                                                                                                                                                   |
| Burst           | lose the balloon's unbanked points; no penalty                                                                                                                                       |
| Easy            | first 3 pumps are always safe, then risk rises (U{4..24}); best stop 12                                                                                                              |
| Normal          | risk rises from the first pump (U{1..20}); best stop 10                                                                                                                              |
| Risky           | every pump has the same 1-in-8 chance (Geometric 1/8); best stop 7                                                                                                                   |
| Timer           | Relaxed (none) or Timed: 3, 5 (default) or 8 s per decision                                                                                                                          |
| Results         | final score, balloons survived (banked), total pumps, banking rate (banked / balloons), best streak (most consecutive banked balloons), plus a 1–3 star "smart play" rating from DQS |

The rules sheet says "Easy balloons never pop on the first 3 pumps…", never "hazard". Difficulty
changes the **shape** of risk (safe zone, rising, constant), not just a number.

## D4. Advanced mode (Trader's Balloon): exactly 18 balloons in three acts

| Balloons | Act                 | Process                                                                     | Teaches                                         | Optimal stop (no penalty / penalty) |
| -------- | ------------------- | --------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------- |
| 1–6      | I · Memoryless      | Geometric, 10 % every pump                                                  | EV of one more pump; past survival doesn't help | 9 / 6                               |
| 7–12     | II · Rising         | Burst point uniform 1–32                                                    | rising conditional risk; the half-way rule      | 16 / 13                             |
| 13–18    | III · Unknown batch | Capacity N ∈ {12, 24, 48} hidden, same for the act; burst point uniform 1–N | Bayesian updating from revealed burst points    | depends on evidence                 |

- 18 is a constant in the engine's trader schema (`z.literal(18)`), and the server builds the config
  from a preset id, so a client cannot send another count.
- Complexity rises through calibrated parameters (constant → rising → learned hazard), each with a
  provable optimum, not through arbitrary "harder" numbers.
- The display shows balloon j/18, the act, banked score, unbanked value, balloons remaining and a
  running "tape" of finished balloons.

## D5. Penalty variant (Trader only)

- Options: **Off** (default) or **Half**: on a burst you lose the balloon's points and half that amount
  again from your bank (α = ½). Modelled on reported Optiver round-2 rules; the engine supports any
  α ≥ 0 and flat c ≥ 0.
- The bank can go negative. Clamping at 0 would make the optimal policy depend on the bank balance,
  which is a different (path-dependent) game and harder to explain.

## D6. Reveal each balloon's burst point after it ends

- After a bank or burst, the tape shows where that balloon would have burst. This teaches calibration,
  and it makes the Act III Bayesian benchmark exactly optimal (MATHEMATICS §4).
- It leaks nothing about future balloons except through the documented Act III prior, which is the point.

## D7. Timer

- **Optional.** Relaxed / Practice: no decision timer. Timed (Basic) 3/5/8 s; Pressure (Trader) 4 s.
- **Expiry = automatic bank** of the current balloon (the safe action: it can never lose banked points).
  It is logged as a bank decision and charged its regret, so timing out is never a free pass. The
  countdown restarts on every accepted pump.
- Server enforcement: the deadline is lastActionAt + decision time + 300 ms network grace, on the server
  clock. A pump arriving after the deadline finds the balloon already banked and is rejected (`E_STALE`).
- Untimed sessions left alone for 30 min are closed as **abandoned**: no score, no XP, no streak credit;
  the open balloon is not banked. Within 30 min the session resumes exactly where it was (reload, app
  switch, network loss).

## D8. Scoring: keep money and decision quality apart

- **Realised score** (points): shown big, used for the Basic daily challenge (everyone gets the same
  balloons) and personal bests.
- **DQS** = 1 − Σ regret / Σ V_j(0) (MATHEMATICS §5): used for XP, the Trader leaderboards and rating.
- Trader report also shows benchmark EV, skill cost, luck, risk bias, consistency, tilt, learning
  (Act III), timeouts and median decision time.
- Rating input S = clip(DQS, 0, 1), the existing GDD 00 §7.3 rule.

## D9. Rewards and progression

What exists today: the web app keeps **local** XP (20 + up to 30 per session), levels and a day streak
(apps/web/src/lib/progress.ts). Coins, achievements, leaderboards, daily challenges and accounts exist
only in the architecture schema sketch. So: the reward **rules** below are implemented in the engine
(pure, testable, shared by client and server); persistence is local now and server-side once the API
is deployed (D10).

| Reward            | Rule                                                                                                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| XP                | 20 + round(30·DQS²) per **completed** session (Basic and Trader); 5 XP if DQS < 0.3 (blocks "bank at 0" farming). Full XP for the first 5 balloon sessions per IST day, then 20 %. |
| Improvement bonus | +15 XP when your rolling DQS (last 5 sessions of that mode) sets a new best                                                                                                        |
| Coins (cosmetic)  | From achievements and daily challenges only (never from points or risk). Not purchasable, not transferable, not redeemable. Spent on balloon skins and tape themes.                |
| Personal bests    | Basic: best score per difficulty × balloon count. Trader: best DQS, best rolling DQS                                                                                               |
| Streaks           | In-game best banked streak; platform day streak (existing)                                                                                                                         |
| Daily challenges  | One shared seed per mode per IST day. Basic: Normal, 10 balloons, Relaxed. Trader: penalty off, Practice. One rated attempt per day.                                               |

**Achievements** (none rewards raw risk or balloon size):
Textbook (Act I DQS ≥ 0.95) · Halfway hero (Act II DQS ≥ 0.95) · Bayesian (Act III DQS ≥ 0.90) ·
Ice in the veins (tilt ≥ −0.02 with at least 3 bursts) · Steady hand (consistency ≥ 0.85) ·
Under pressure (Pressure DQS ≥ 0.90) · Penalty-aware (penalty-session DQS ≥ 0.90) ·
Improver (rolling DQS +0.10 over 2 weeks) · Smart popper (3 stars in Basic on every difficulty) ·
Regular (7-day streak).

**Leaderboards**

| Board                     | Metric                                             | Why                                                     |
| ------------------------- | -------------------------------------------------- | ------------------------------------------------------- |
| Basic · Daily             | realised score on the shared seed                  | same balloons for everyone, so score compares decisions |
| Basic · Weekly smart play | mean DQS of your last 5 sessions this week (min 5) | rewards consistency, not one lucky run                  |
| Trader · Daily            | DQS on the shared seed (tie-break realised)        |                                                         |
| Trader · Weekly           | mean DQS of your last 5 ranked sessions            | stops best-of-many luck fishing                         |
| Trader · Pressure         | same, Pressure sessions only                       | time-pressure skill separately                          |

## D10. What "server-side" means today, and the minimum we propose

**Today there is no backend.** The web app runs the engine in the browser with a seed made by
`crypto.getRandomValues`. Anyone with devtools can read every threshold. No result is verified.

Minimum to meet the brief:

1. **Referee module** (new, transport-agnostic, Node): create session (server CSPRNG seed, commit
   H(seed), config built from a preset id), accept actions (seq, idempotent retries), lazy deadlines,
   redacted views, complete (replay from seed + log, score, award once), reveal seed after scoring.
2. **`apps/api`**: a thin Fastify layer over it (the architecture's recommended Node API; this does
   choose D1 = Node unless you say otherwise), with an in-memory store for tests and a Postgres store
   matching `schema_sketch.sql` (play.sessions, play.session_actions, scoring.results,
   progression.xp_ledger with unique (session_id, reason), achievements, leaderboards; one new
   `progression.coin_ledger`).
3. **Web client** talks to a `Referee` interface with two adapters: `RemoteReferee` (HTTP) when an API
   URL is configured, and `LocalReferee` (current in-browser behaviour) for the GitHub Pages site,
   labelled **"Practice: not verified"**, with local XP only and no leaderboard.

Deploying the API (Cloud Run, Supabase project, auth, secrets) needs your approval, credentials and
decision D1, so it is out of this PR's scope unless you say otherwise. Everything up to deployment is
built and tested.

## D11. Visual identity: "Pressure desk" (unique to this game, native to the terminal look)

- Same tokens as the redesign (ink background, Geist, emerald = bank/gain, rose = burst/loss, lime accent).
- **Balloon Pop**: a glossy, gradient balloon (difficulty colour: Easy emerald, Normal sky, Risky
  amber) inflating over a faint grid, with a "pressure gauge" ring around the pump button that fills
  with each pump (cosmetic, not the hazard). Bank: the balloon floats up and turns into a coin-stack
  counter ticking into the score. Burst: rose shard particles and a short shake; the lost points drop
  away in red. Respects `prefers-reduced-motion` (fades only).
- **Trader's Balloon**: the balloon sits on a **tape**, a strip of 18 cells like a price ladder. Each
  finished balloon becomes a bar: height = pumps survived, a tick at the revealed burst point, colour =
  banked or burst. Act separators I | II | III. Header: `BALLOON 07/18 · ACT II · BANK 412 · AT RISK 80`.
- **Post-game tear sheet** (Trader): laid out like a fund report: realised vs benchmark vs luck
  waterfall, DQS gauge, risk-bias dial, consistency and tilt, a per-balloon chart (your stop, the
  optimal stop, the burst point), and plain-English notes ("Balloon 9: at 18 pumps the next pump
  had a 1-in-14 chance to burst and was worth −0.7 points; banking was better").
- Coach toggle (Practice only, unrated): shows the current burst chance and the EV of one more pump.

## D12. Things we chose not to do

- No reward for pumps, balloon size or "bravery".
- No real-money language (cents, dollars, cash out). "Points", "bank", "at risk".
- No difficulty that silently changes during a session. Acts are announced.

## Open questions for Pravir

1. Approve the three-act structure and parameters for Trader's Balloon (D4), or prefer one process for
   all 18 with only the penalty changing (closer to the reported Optiver rounds, but less to teach)?
2. Penalty default Off, with Half as the variant (D5)?
3. Build the referee + `apps/api` now (not deployed), with Pages staying practice-only (D10)?
