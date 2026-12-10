# Build-phase feature list

_Started 10 Dec 2026. Scope from the resources plan (Build phase, months 0–6): puzzles, polished games,
streaks and leaderboards, in two tracks on one account._

**How an item gets ticked.** An item is `[x]` only when it is built, covered by automated tests, and,
where it has game maths, backtested or simulated (simulation or oracle results are linked in the
item). `[~]` means in progress or built but not yet verified. `[ ]` means not started.
`(decision)` marks items waiting on Pravir's choice; they are not built until he picks.

- **Play** = casual games for the general public: 1–2 minute rounds that quietly teach a trading idea.
- **Prep** = the seven GDD games and interview-level puzzles for trading aspirants.
- Both tracks share one profile: XP, levels, streaks and leaderboards.

## 1. Shell and tracks

- [x] Home page split into **Play** and **Prep** tabs; the last tab used is remembered (`?track=` links too)
- [x] Every game card says which track it belongs to; the home hero changes per track
- [x] "Try the trader version" link after a Play round (Balloon Pop → Trader's Balloon,
      Price Guess → Fermi, Higher or Lower → Probability Arena)
- [x] Shared XP, level, streak and today's rounds (n/3) shown in the header on both tracks

## 2. Play track games

- [x] **Higher or Lower**: one shuffled deck, guess if the next card is higher or lower; streak
      multiplier; skill score from the true odds of each guess; Easy / Standard / Counter (one suit,
      where counting is worth ~4 points of win rate) ([sims](game-design/PLAY_TRACK_SIMULATIONS.md))
- [x] **Price Guess**: guess the price of everyday Indian items; log-error scoring; every price has a
      source and an as-of date; monthly refresh flagged; 22 items ([sims](game-design/PLAY_TRACK_SIMULATIONS.md))
- [x] **Daily Number Puzzle**: reach the target from five tiles with + − × ÷; same puzzle for
      everyone each day, shareable result card, practice puzzles on demand; solver-checked par
      ([sims](game-design/PLAY_TRACK_SIMULATIONS.md))
- [x] **Balloon Pop (basic)** listed in Play, opens straight into basic mode (game shipped in PR 7)
- [ ] Bid or Fold (Grow phase)
- [ ] Spot the Deal (Grow phase)

## 3. Prep track games

- [x] Make Me a Market (PR 5; simulated in the GDD oracle)
- [x] Probability Arena (PR 3; oracle fixtures)
- [x] Mental Math Blitz (PR 3)
- [x] Balloon Risk: Balloon Pop + Trader's Balloon (PR 7; 79 oracle checks)
- [ ] ETF Arbitrage in the redesigned site (engine in PR 4) (later, Pravir 10 Dec)
- [ ] Fermi Estimation in the redesigned site (engine done) (later, Pravir 10 Dec)
- [ ] Beat the Odds in the redesigned site (engine done) (later, Pravir 10 Dec)
- ~~Mental Math trader-maths pack~~: not doing (Pravir 10 Dec: keep Mental Math as is)
- [ ] Probability Arena untimed practice by topic

## 4. Puzzles

- [~] Public puzzle bank: the Daily Number generator gives unlimited checked puzzles; written puzzles not started
- [ ] Trader / interview-level puzzle bank, original wording only, tagged by topic and firm style
- [ ] Puzzle screen: hint, reveal, explanation, mark solved
- [x] 30 days of daily puzzles queued and checked by the solver (365 days backtested)

## 5. Streaks, XP and goals

- [x] Day streak and XP on this device (redesigned site)
- [x] Daily goal: 3 finished rounds (any track) keep the streak alive (Pravir 10 Dec)
- [x] One free streak freeze per week, used automatically on a missed day (Pravir 10 Dec)
- [x] Shareable result text (Wordle-style, no spoilers): Daily Number and the Daily Challenge

## 6. Leaderboards

- [x] Personal leaderboard screen (`/leaderboard`): per game, today / this week / all time, from
      your rounds on this device (Pravir 10 Dec: personal boards now). Reads through a
      `BoardSource`, so server boards can replace it without UI changes
- [x] Daily Challenge for Make Me a Market, Balloon Risk (Trader's Balloon) and Probability Arena:
      same seed and fixed settings for everyone each day, first finished try counts, share text
      (Pravir 10 Dec: flagship 3 only)
- [ ] Server-verified global and college boards (needs the API deployed; deferred by Pravir 10 Dec)

## 7. Quality gates

- [ ] `pnpm check` green on the branch (format, lint, typecheck, tests, build)
- [x] Each new game: engine tests (replay = live, score bounds) and a simulation report ([sims](game-design/PLAY_TRACK_SIMULATIONS.md))
- [x] Python oracle cross-check for new game maths, wired into CI (`oracle/play_track_check.py`, 11/11)
- [x] Browser test of each new screen on a phone-size viewport (Pixel 7, no console errors)

## Later phases (not in Build)

Battlegrounds, custom multiplayer competitions, content hub (newsletters, news, paper breakdowns),
chess puzzles and variants, coding exercises, mock OAs, AI parody bots.
