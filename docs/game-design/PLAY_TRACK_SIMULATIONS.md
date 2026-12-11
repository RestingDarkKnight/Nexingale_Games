# Play track: simulations and checks

_10 Dec 2026. Engine tests in `packages/engine/src/games/{higher-lower,price-guess,daily-number}`;
independent re-derivation in `oracle/play_track_check.py` (stdlib Python, 11/11 checks, run in CI)._

## Higher or Lower

5,000 seeded rounds per strategy (engine, `higher-lower.test.ts`). Points are 10 × multiplier
(run + 1, capped at 5); ties push.

| Mode              | Strategy                            | Win rate per call | Mean points | Call skill |
| ----------------- | ----------------------------------- | ----------------- | ----------- | ---------- |
| Standard (52, 20) | Count the deck (best call)          | 72.7%             | 405         | 100%       |
| Standard (52, 20) | No counting (≤8 higher, else lower) | 72.4%             | 400         | 99.7%      |
| Standard (52, 20) | Alternate higher/lower              | 47.1%             | 224         | 64.8%      |
| Counter (13, 12)  | Count the deck                      | 81.0%             | –           | 100%       |
| Counter (13, 12)  | No counting                         | 77.0%             | –           | –          |

Exact values for Counter mode by dynamic programming over (card, unseen set) in the oracle:
**80.90%** counting vs **76.92%** without; the engine's simulation is within 1 standard error.

**Design finding.** With a full deck and 20 calls, counting is worth only about 0.3 points of win
rate, because few cards have gone. That is why the game has a one-suit **Counter** level, where
counting is worth about 4 points: the place to learn that information changes the odds.

## Price Guess

Points = round(100 × max(0, 1 − |log₂(guess / price)|)). A guesser whose log₂ error is
Normal(0, σ²) expects 100 × (P(|X| < 1) − E[|X|; |X| < 1]).

| σ (log₂ units) | Closed form | Python Monte Carlo (200k) | Engine sim (2,000 rounds × 8) |
| -------------- | ----------- | ------------------------- | ----------------------------- |
| 0.25           | 80.05       | 80.06                     | 79.95                         |
| 0.5            | 60.95       | 60.90                     | 60.90                         |
| 1.0            | 36.87       | 37.00                     | 36.96                         |
| 2.0            | 19.54       | 19.53                     | 19.43                         |

Better estimators score strictly more, and luck does not enter (prices are fixed).
The bank has 22 items with a public source and an as-of date each; 2 are marked volatile
(petrol, LPG) and every price must be re-checked before release and monthly.

## Daily Number Puzzle

- Backtest: the 365 daily puzzles from 10 Dec 2026 are all solvable, have targets in 101–499,
  par of at least 3, and a printed solution that evaluates to the target with exactly par tiles.
  364–365 distinct puzzles a year. Difficulty mix ~35% par 3, ~40% par 4, ~25% par 5.
- The oracle re-solves the first 120 with a different search (pairwise reduction of lists) and
  agrees on par for all of them.
- Generation takes well under 150 ms on Node; the seed is sha256("nexingale:daily_number:" + day),
  so everyone gets the same puzzle with no server.

## Daily-goal streak

Rule (Pravir, 10 Dec 2026): 3 finished rounds a day keep the streak; one free freeze per
Monday–Sunday week covers a single missed day automatically. Unit tests in
`apps/web/src/lib/progress.test.ts` cover the goal, the freeze, two misses in one week, and days
recorded before round counting (treated as met so no one loses a streak in the upgrade).

## Limits

- Everything is local practice: scores are not server-verified, so no global leaderboard yet.
- Price Guess prices come from news reports of official lists, read through web search; a human
  should spot-check them before launch.
