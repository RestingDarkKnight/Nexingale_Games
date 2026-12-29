# Balloon Risk: architecture, integration, API, UI and test plan

Status: proposed, awaiting approval (9 Dec 2026). Covers items 1, 2, 4, 5 and 6 of Part 7 of the task;
item 3 (maths) is BALLOON_MATHEMATICS.md, the choices are BALLOON_DESIGN_DECISIONS.md.

## 1. Existing architecture relevant to this game (inspected on `claude/project-thread-nb4zev` @ 77294a4)

| Area           | What exists                                                                                                                                                                                                                                                                                                                                      | What it means for Balloon Risk                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Engine         | `packages/engine`: pure, deterministic TS. `GameDefinition` (init / validate / apply / onDeadline / view / score), generic session runner `core/session.ts` (seq ordering, lazy-clock deadlines, replay with tamper detection), HMAC-SHA256 named RNG streams `core/rng.ts`, canonical hashing, Zod schemas.                                     | Reuse as is. All new rules live here.                                                                     |
| Balloon engine | `games/balloon-pop`: 3 levels (Steady, Uniform 1–32, Two kinds), 20 balloons, pump/bank, 30 s idle auto-bank, DP benchmark, regret-based skill; 206 engine tests incl. oracle fixtures `balloon.json`.                                                                                                                                           | Generalise (D1). Keep `classic` mode byte-identical.                                                      |
| Oracle         | `oracle/verify_gdd.py` emits fixtures the engine must match; CI checks freshness.                                                                                                                                                                                                                                                                | Add `oracle/balloon_risk_analysis.py` (written for this review) and fixture emission for the new configs. |
| Web app        | `apps/web` (Vite + React 19 + Tailwind 4, motion, lucide), dark-terminal tokens in `styles.css`, `Setup`/`GameBar`/`Panel`/`Segmented`/`TimerRing`/`NumberTicker` components, `useEngineSession` hook (runs the engine locally), hash routes `/play/:gameId`, lazy game chunks. 3 games playable; Balloon listed as not playable (classic link). | New `games/balloon/` folder using the same components; flip `playable`.                                   |
| Progress       | `apps/web/src/lib/progress.ts`: local XP (`xpFor` = 20 + 30q), levels, day streak, per-game best, in `localStorage`.                                                                                                                                                                                                                             | Reuse; pass quality = DQS². Add local achievements/coins/bests behind the same store.                     |
| Mobile         | `apps/mobile` Expo build with the old Balloon screen, served at /classic/.                                                                                                                                                                                                                                                                       | Untouched (classic mode).                                                                                 |
| Backend        | **None.** No `apps/api`, no auth, no deployed DB. Baseline Supabase migration only; full schema in `docs/architecture/schema_sketch.sql` (play, scoring, progression, leaderboards schemas).                                                                                                                                                     | See D10: build the referee and a thin API, don't deploy.                                                  |
| CI / Pages     | `ci.yml` (format, lint, typecheck, test, build, oracle, Supabase lint); `pages.yml` deploys apps/web + /classic from nb4zev.                                                                                                                                                                                                                     | New tests run in CI automatically. No deploy from the feature branch.                                     |

## 2. Integration plan (incremental, one PR stacked on `claude/project-thread-nb4zev`)

Branch: `claude/project-thread-n1kk11` (this thread's branch, already at 77294a4). Each step is a
commit with tests, in this order:

1. **Model** (`games/balloon-pop/model.ts`): `Distribution` (pmf + cap, built from uniform / geometric /
   mixture / hazard list), `hazard`, `survival`, `dp(dist, penalty)` → V, Q, optimal stop; Act III
   posterior + predictive. Existing `LEVELS` re-expressed on top; `classic` outputs unchanged.
2. **Config & presets** (`config.ts`): Zod discriminated union on `mode`:
   `classic` (old schema) · `basic` {difficulty, balloons ∈ {5,10,15,20}, decisionMs | null} ·
   `trader` {balloons: 18 literal, penalty: 'off' | 'half', decisionMs | null}. `presetConfig(id)` is the
   only way the referee builds configs.
3. **Game definition** (`game.ts`): per-balloon process (act schedule, Act III capacity drawn on stream
   `capacity`, thresholds on stream `pop`), penalty payoffs, decision deadline with grace, expiry =
   bank, reveal T in history, regret per decision with the right benchmark (posterior in Act III),
   redacted view. Engine version 1.0.0.
4. **Scoring & report** (`report.ts`): realised, benchmark, skill cost, luck, DQS, risk bias,
   consistency, tilt, learning, timeouts, latency; per-balloon rows with optimal stop and notes; Basic
   summary (score, survived, pumps, banking rate, best streak, stars).
5. **Rewards** (`rewards.ts`, pure): XP rule, daily cap, improvement bonus, achievements, coins, bests,
   leaderboard entries, all from a scored result + prior progress.
6. **Oracle**: emit fixtures for the new configs (DP tables, Act III values, a scripted session's
   report) from Python; engine tests compare.
7. **Referee** (`packages/referee`, Node, transport-agnostic): `create`, `act`, `get`, `complete`,
   store interface (in-memory now, Postgres later), CSPRNG seeds, seed commitment and reveal,
   idempotency, rate limit, abandonment, single reward claim.
8. **API** (`apps/api`, Fastify): the endpoints in §3, Zod contracts in `packages/contracts`,
   in-memory store; dev-only anonymous player id header until auth exists. Not deployed.
9. **Web**: `games/balloon/` (setup, Basic screen, Trader screen, tear sheet), `Referee` adapters
   (`LocalReferee` default, `RemoteReferee` when `VITE_API_URL` is set), progress integration,
   accessibility, reduced motion. `GAMES` entry → playable, new name "Balloon Risk".
10. **Docs**: GDD 06 v2 pointer, STATUS, KNOWN_LIMITATIONS, final report.

## 3. Database / API changes

### 3.1 API (all JSON, Zod-validated; mirrors architecture/05)

| Method & path                    | Body                                                                                      | Returns                               | Notes                                                                                                                                    |
| -------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /v1/balloon/sessions`      | `{preset: 'basic' \| 'trader', difficulty?, balloons?, timer, penalty?, daily?: boolean}` | `{sessionId, seedHash, config, view}` | Server builds config from preset; rejects any other count for trader (`E_SCHEMA`). Max 3 open sessions per player.                       |
| `POST /v1/sessions/:id/actions`  | `{seq, action: {type: 'pump' \| 'bank', j}}`                                              | `{view, events}`                      | Same seq + same payload → stored response (safe retry). Different payload → `E_SEQ`. ≤ 8 actions/s (`E_RATE`).                           |
| `GET /v1/sessions/:id`           | –                                                                                         | `{view, status}`                      | Resume after reload. Fires due deadlines first.                                                                                          |
| `POST /v1/sessions/:id/complete` | –                                                                                         | `{report, rewards, seed}`             | Replays from seed + log, scores, writes rewards once (unique key), reveals seed. Repeat calls return the same result, award nothing new. |
| `GET /v1/leaderboards/:board`    | –                                                                                         | top N + own rank                      | `balloon_basic_daily`, `balloon_basic_weekly`, `balloon_trader_daily`, `balloon_trader_weekly`, `balloon_trader_pressure`                |

The view **never** contains thresholds or the Act III capacity for unfinished balloons/acts (the
capacity is revealed at the end of the session). Errors use the existing envelope in
`packages/contracts`.

### 3.2 Database (when deployed; all tables already in `schema_sketch.sql` except one)

| Table                                                   | Use                                                                                                |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `catalog.game_configs`                                  | rows for `balloon_pop` modes `basic` (levels 1–3 = Easy/Normal/Risky) and `trader` (level 1)       |
| `play.sessions` / `play.session_actions`                | session, secret seed, append-only log (idempotent `response`)                                      |
| `scoring.results`                                       | `score` = realised, `skill` = DQS, `benchmark`, `breakdown` = report JSON                          |
| `scoring.integrity_flags`                               | `replay_mismatch`, `human_speed`, `likelihood_ratio` (banking exactly one pump before T too often) |
| `progression.xp_ledger`                                 | `unique (session_id, reason)` makes awards idempotent                                              |
| `progression.achievements`, `user_achievements`         | achievement catalogue + unlocks                                                                    |
| `leaderboards.daily_challenges`, `leaderboards.entries` | shared daily seeds and board rows                                                                  |
| **new** `progression.coin_ledger`                       | `(user_id, amount ≥ 0 for grants / < 0 for cosmetic spends, reason, ref, unique (ref, reason))`    |

No migration ships in this PR (the schema lands in its own reviewed PR, per the baseline migration's
note); the Postgres store is written against these tables and tested only if you want the local
Supabase run.

## 4. UI screen plan (mobile-first, 360 px up; reuses Setup, GameBar, Panel, Segmented, TimerRing)

1. **Balloon Risk landing** (`/play/balloon_pop`): two big mode cards. _Balloon Pop_: "Pump it up, bank
   before it pops". _Trader's Balloon_: "18 balloons. Three regimes. Prove your edge."
2. **Basic setup**: balloon count (5/10/15/20 segmented, locked once started), difficulty
   (Easy/Normal/Risky with a one-line plain rule each), timer (Relaxed / Timed 3·5·8 s), Start.
3. **Basic play**: score and "at risk" counters on top, balloon j/N dots, the balloon centre-stage
   (grows ~6 % per pump, eases with a spring), big **Pump** (thumb zone, left) and **Bank** (right)
   buttons ≥ 56 px, timer ring around Bank when Timed. Burst/bank animations play on a separate layer
   and never block the next balloon's input; buttons are disabled only while an action is in flight.
4. **Basic results**: score (big), balloons survived, total pumps, banking rate, best streak, stars,
   personal best badge, XP earned, "Play again" (same settings) and "Change settings".
5. **Trader setup**: rules sheet with the three acts and their formulas, penalty (Off/Half), timer
   (Practice / Pressure 4 s), Coach toggle (Practice only, unrated), Start.
6. **Trader play**: header `BALLOON 07/18 · ACT II`, bank, at risk, remaining; the tape (18 cells, bars
   with revealed burst ticks); act transition card between 6→7 and 12→13 ("Act III: an unknown batch.
   Capacity is 12, 24 or 48. Every burst point you see is evidence.").
7. **Tear sheet**: waterfall (benchmark → skill cost → luck → realised), DQS gauge, risk-bias dial,
   consistency, tilt, learning, pressure, per-balloon chart and expandable reasoning per balloon,
   Act III posterior evolution, XP/achievements earned.
8. **States**: loading, resume prompt ("You have an unfinished session: Resume / Abandon"), offline
   banner (remote mode), "Practice: not verified" chip when running locally, error toast on rejected
   actions (state re-synced from the server view).

Accessibility: keyboard (Space = pump, Enter = bank), `aria-live` announcements ("Pumped. 7 pumps, 70
points at risk." / "Popped. Lost 70 points."), colour never the only signal (icons + text), focus
management between balloons, `prefers-reduced-motion`, optional vibration on burst.

## 5. Testing plan

**Engine (Vitest + fast-check), alongside each step**

| Area                 | Tests                                                                                                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Burst probabilities  | hazard = f(k+1)/S(k) for every distribution; f→h→f round trip exact; uniform hazard 1/(N−k); geometric constant; probabilities sum to 1                                                 |
| Threshold generation | seeded draws reproducible; distribution matches pmf (χ² on 100k draws per config); Act III capacity drawn once per session; streams independent (`pop` vs `capacity`)                   |
| EV & DP              | V, Q and optimal stop vs oracle fixtures (exact to 1e-12); closed forms (geometric, uniform, with α); DP = best fixed plan; OLA = DP for monotone hazards and ≠ for the falling mixture |
| Reward accounting    | bank adds r·k; burst loses r·k and applies −α·r·k − c; totals = Σ records; integer state                                                                                                |
| Penalty handling     | α = 0, ½, 1 and flat c; negative totals allowed; optimum shifts as predicted                                                                                                            |
| Timer                | expiry auto-banks with regret charged; grace honoured; pump after deadline → `E_STALE`; relaxed has no deadline; late processing of deadlines changes nothing (property)                |
| Session completion   | exactly N balloons then COMPLETED; actions after completion → `E_STATE`; cap auto-bank                                                                                                  |
| Counts               | trader config accepts only 18 (schema + preset); basic only 5/10/15/20; other values rejected                                                                                           |
| Scoring              | optimal bot DQS = 1; regret ≥ 0; E[Σρ] = V* − V^π (MC, 3 SE); luck has mean 0 (MC); realised = benchmark − skill cost + luck exactly; metrics bounded                                   |
| Monte Carlo          | per-config mean and variance of the optimal plan within 3 SE of exact; Act III Bayes value within tolerance of exact enumeration                                                        |
| Replay               | live == replay hash (property); tampered log → `ReplayError`                                                                                                                            |
| Rewards              | XP rule bounds; DQS < 0.3 → 5 XP; daily cap; improvement bonus; achievements fire once; no reward increases with pumps holding DQS fixed                                                |

**Referee / API (Vitest + Fastify inject)**

- Seeds come from `node:crypto` (spy), never from the request; seed hash committed at create and matches
  the revealed seed.
- No response before completion contains a threshold, the capacity or the seed (deep scan of every
  response body in scripted sessions).
- Client-supplied config fields beyond the preset are rejected; trader with `balloons: 20` → `E_SCHEMA`.
- Replayed `seq` with the same payload returns the stored response; different payload → `E_SEQ`;
  out-of-order seq rejected.
- `complete` twice → same result, XP ledger has one row; concurrent completes → one award.
- Forged score/XP fields in any request are ignored (schemas are strict).
- Rate limit, max open sessions, abandonment after 30 min, resume after reconnect.

**Web (Vitest + Testing Library; Playwright smoke at 390×844)**

- Setup locks the balloon count; trader shows 7/18 style counter and cannot change count.
- Pump/bank flows, burst and bank animations do not block input, double taps send one action.
- Timer ring visible only in timed modes; expiry shows auto-bank.
- Results and tear sheet render every metric; keyboard and aria-live announcements.
- Screenshots of each screen for your review.

**Regression**: the whole existing suite (engine 206+, web 24, mobile Jest) and `oracle/verify_gdd.py`
must still pass; classic fixtures unchanged.
