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
- [x] ~~**Price Guess**~~ grew into **Guesstimate** (Pravir 10 Dec: prices are level 1). Old
      `/play/price_guess` links redirect. The Price Guess engine and oracle checks stay.
- [x] **Guesstimate**: a 4-level climb (Prices → Counts → Big numbers → Layered), answer with a
      log-scale slider or by typing (k / lakh / crore / e-notation); average 40+ on a level to climb.
      Layered questions are consulting-style: estimate each step, steps combine with × and ÷,
      scored 60% on the result and 40% on the steps. The slider window is placed at random around
      the truth so it never gives the answer away (tested over 40 seeds). Layered bank: 4 questions,
      2 with sourced finals (IDC smartphones 2025, SIAM two-wheelers FY26), 2 reference estimates;
      needs a second reviewer before launch
- [x] **Mental Math in Play**: new Mix mode (90 s) where each question's level is drawn at random
      (35/30/22/13 % for levels 1–4, a proposal); every question's type, level, outcome and time is
      logged on the device (`ta.qlog.v1`) so difficulty can be tuned from real play. Multiplayer later
- [x] **Daily Number Puzzle**: reach the target from five tiles with + − × ÷; same puzzle for
      everyone each day, shareable result card, practice puzzles on demand; solver-checked par
      ([sims](game-design/PLAY_TRACK_SIMULATIONS.md))
- [x] **Balloon Pop (basic)** listed in Play, opens straight into basic mode (game shipped in PR 7)
- [x] **River & Rail** (25 Dec 2026, working title): industry and network board game set in India, on three maps,
      river and railway eras or a short one-era game, on a 3D comic-book board, against 1 to 3 computer rivals (Easy / Normal / Hard); no clock, saved on the device
      ([rules and sims](game-design/RIVER_AND_RAIL.md))
- [ ] River & Rail: the modern India game with live markets
- [ ] Bid or Fold (Grow phase)
- [ ] Spot the Deal (Grow phase)

## 3. Prep track games

- [x] Make Me a Market (PR 5; simulated in the GDD oracle)
- [x] Probability Arena (PR 3; oracle fixtures)
- [x] Probability Arena lab: dice, card, urn and waiting-time questions get a "Roll / Draw / Run"
      panel with a running tally (×100 for quick estimates). Local random only, never scored.
      Monte Carlo test: each lab lands within 2 points (rates) or 5% (averages) of the exact answer
- [x] Mental Math Blitz (PR 3)
- [x] Balloon Risk: Balloon Pop + Trader's Balloon (PR 7; 79 oracle checks)
- [ ] ETF Arbitrage in the redesigned site (engine in PR 4) (later, Pravir 10 Dec)
- [ ] Fermi Estimation in the redesigned site (engine done) (later, Pravir 10 Dec)
- [ ] Beat the Odds in the redesigned site (engine done) (later, Pravir 10 Dec)
- ~~Mental Math trader-maths pack~~: not doing (Pravir 10 Dec: keep Mental Math as is)
- [ ] Probability Arena untimed practice by topic

## 3b. Onboarding and tutorials

- [x] Every game opens, the first time, on a short instructions card (1–3 lines) with
      **Try tutorial** or **Play now** (Pravir 10 Dec: first time per game). Later visits go straight
      to setup with a Tutorial button
- [x] Tutorials are one fixed trial round per game, the same for everyone, with real decisions
      (pick or type) and a one-line why. All copy in `apps/web/src/content/guides.ts`
- [x] Guides follow the games: a test fails if a playable game or daily puzzle has no guide, or a
      guide outlives its game; bumping a guide's `version` offers the tutorial again ("Updated")
- [x] First-visit platform tour: spotlight over the game list, streak and each nav section. Stops
      come from the nav registry, so a new section is toured on the next visit; replay from Me

## 3c. Daily set (Daily tab)

- [x] Daily tab is a hub: Mini Sudoku, Crowns and Daily Number, same for everyone each day
      (seed sha256("nexingale:daily:"+game+":"+day)), first solve counts, timer, share line, then
      practice puzzles
- [x] **Mini Sudoku** 6×6 (2×3 boxes): tap a cell, number pad or keyboard, clash highlights, undo.
      Generator keeps 12+ clues and checks one unique solution (30 days tested)
- [x] **Crowns** (Pravir 10 Dec): one crown per row, column and colour, none touching; tap for ✕
      then crown; clashes turn red. 7×7, unique solution checked by a solver (30 days tested)
- ~~Number Path~~: held (Pravir 10 Dec: common game, something more unique later)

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
