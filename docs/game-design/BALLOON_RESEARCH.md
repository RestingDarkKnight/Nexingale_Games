# Balloon Risk: research notes

Status: draft for review, 9 Dec 2026. Stage 1 of the Balloon Risk build (research and maths only, no game code).

Every statement below is tagged:

- **[Verified]**: from a peer-reviewed paper or a primary source.
- **[Reported]**: from third-party test-prep sites or candidate reports. Not confirmed by Optiver, and the sources often disagree.
- **[Inferred]**: our reasoning from the above.
- **[Ours]**: a Trading Arena design decision, not a claim about any existing game.

We have **not** recovered, and do not claim to know, Optiver's source code, its burst-point distribution or its internal scoring. Nothing below should be read as "this is how Optiver's game works".

## 1. Method and limits

- Web searches on 9 Dec 2026 for the Optiver/Zap-N balloon game, the Pymetrics balloon game and the Balloon Analogue Risk Task (BART).
- This cloud session's network policy blocked direct page fetches for the prep sites (quantvault.org, tradermaths.com, simplytk.com), psytoolkit.org and open-bart.readthedocs.io. What we know of those pages comes from search-result summaries and short quotes, so treat their details as second-hand. Allowing those domains in the environment's network settings would let a later session read them in full.
- No screenshots or recordings were provided. If you have any (your own attempt, a practice video), sharing them would let us check the round structure directly.
- We found **no public source for an 18-balloon format**. The 18-balloon Advanced mode is your specification and is treated as **[Ours]**.

## 2. The Balloon Analogue Risk Task (BART), the academic original

| Fact                                                                                                                                                                                                                                                                                          | Tag                  | Source                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Created by Lejuez et al. (2002), _J. Experimental Psychology: Applied_ 8, 75–84. Each pump adds money to a temporary bank; "collect" moves it to a permanent bank; an explosion loses the temporary bank.                                                                                     | Verified             | Lejuez et al. 2002, as described in [Cognitive Atlas](https://cognitiveatlas.org/task/id/trm_4d559bcd67c18/) and later reviews |
| Three balloon colours with explosion points drawn without replacement from arrays 1–8, 1–32 and 1–128; mean explosion points 4, 16 and 64.                                                                                                                                                    | Verified (secondary) | review summarised from [Springer s13428-018-1094-8](https://link.springer.com/10.3758/s13428-018-1094-8)                       |
| Burst probability on the first pump is 1/n and on pump i, given survival, 1/(n − i + 1). So the **conditional** burst chance rises with every pump.                                                                                                                                           | Verified (secondary) | same                                                                                                                           |
| Participants were **not** told the ranges or means. They learn by experience.                                                                                                                                                                                                                 | Verified (secondary) | same                                                                                                                           |
| Risk-taking is scored as **adjusted pumps**: mean pumps on balloons that did not explode (bursts are censored).                                                                                                                                                                               | Verified             | Lejuez et al. 2002; Cognitive Atlas                                                                                            |
| Adjusted pumps correlated with self-reported impulsivity, sensation seeking and real-world risk behaviours (substance use, unsafe sex).                                                                                                                                                       | Verified             | Lejuez et al. 2002                                                                                                             |
| People pump far less than the expected-value optimum: one study reports blue-balloon pumping at 28 vs an optimum of 64 (44 % of optimal), and that it is not explained by effort avoidance.                                                                                                   | Verified (secondary) | Young & McCoy, summarised via search                                                                                           |
| Cognitive models (Wallsten, Pleskac & Lejuez 2005, _Psychological Review_ 112(4), 862–880) fit BART choices with Bayesian updating of the burst probability plus a value parameter; the best stochastic model treats outcome probabilities as stationary even though the true task's are not. | Verified             | [Wallsten et al. 2005, DOI 10.1037/0033-295X.112.4.862](https://doi.org/10.1037/0033-295X.112.4.862)                           |
| Risk-sensitive models (conditional value-at-risk, Sui, Dayan & Lloyd, CCN 2024) explain early stopping as risk aversion rather than error.                                                                                                                                                    | Verified (abstract)  | [CCN 2024 paper](https://2024.ccneuro.org/pdf/480_Paper_authored_CCN24_abstract_SuiDayanLloyd_final.pdf)                       |

**A common error in the literature we read.** One documentation summary we saw describes the uniform 1–128 threshold as giving "a constant hazard rate". It does not: a uniform threshold gives a hazard of 1/(128 − k), which rises from 1/128 to 1. The constant-hazard model is the geometric one. This is exactly the conditional/unconditional confusion the task brief warns about, and BALLOON_MATHEMATICS.md §1 shows the two models side by side (and the cost of mixing them up: pumping to 31 instead of 16 on a 1–32 balloon, an EV of 0.97 r instead of 8 r).

## 3. The Optiver / Zap-N balloon game

Optiver's early-stage online assessment has used **Zap-N**, a battery of short game-based tests; the balloon game is one of them. Everything in this section is **[Reported]** by prep sites and candidates, not by Optiver.

| Topic                 | What sources report                                                                                                                                                                                       | Agreement              |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Core loop             | Pump to add money to the current balloon; collect ("bank") at any time; a burst loses the balloon's unbanked money.                                                                                       | All sources agree      |
| Burst point           | Hidden; each balloon pops after an unknown number of pumps. No source gives the distribution.                                                                                                             | Agree it is hidden     |
| Pay per pump, round 1 | 10 cents per pump (most sources); one says 5 cents.                                                                                                                                                       | Mostly agree           |
| Number of balloons    | Round 1: 30 balloons; Round 2: 20 balloons (one 2026 guide). Another guide describes 39 balloons in three colours (this matches the **Pymetrics** balloon game, a different vendor, and may be a mix-up). | Conflicting            |
| Round 2 differences   | Pay per pump doubles (20 cents), **and** a penalty applies on a burst.                                                                                                                                    | Agree a penalty exists |
| Round 2 penalty       | Version A: "half of what you earned" on that balloon is deducted from the bank. Version B: a penalty that grows by 10 cents with each pump.                                                               | **Conflicting**        |
| What it measures      | Risk appetite, decision-making under uncertainty, and adapting to feedback ("price discovery" in early balloons).                                                                                         | Agree in broad terms   |
| Prep advice           | Use early balloons to learn where they tend to pop; think in expected value per pump; one guide says it is "about instinct and adjustment, not brute-force math".                                         | Opinion                |

Sources: [JobTestPrep, Optiver test](https://www.jobtestprep.com/optiver-test), [TradingInterview, Zap-N lesson](https://www.tradinginterview.com/courses/company-preparations-course/lessons/optiver/topic/first-round-zap-n-test/), [TraderMath knowledge base](https://tradermath.org/knowledge-base/mastering-the-optiver-zap-n-test), [Aptitude Test Prep, Optiver](https://aptitude-test-prep.com/employers/trading-assessments/optiver-assessment/), [QuantCareerHub](https://quantcareerhub.com/blog/optiver-zap-n-test-guide), [QuantVault Zap-N](https://quantvault.org/zap-n.html), [TraderMaths Optiver OA](https://www.tradermaths.com/trading-firms-prep/optiver), [1point3acres candidate thread](https://www.1point3acres.com/bbs/thread-1075604-1-1.html). Pymetrics comparison: [WikiJob](https://tests.wikijob.co.uk/pymetrics-balloon-game), [Oxford Careers](https://www.careers.ox.ac.uk/node/2281861).

### 3.1 What we infer **[Inferred]**

1. **The design descends from BART.** Same loop, same hidden threshold, same censoring problem. The BART distribution (uniform threshold, rising hazard) is the natural default, but we cannot confirm Optiver uses it.
2. **Round 1 vs round 2 changes the payoff, not the burst process.** Reports only mention pay and penalty changes. If burst points keep the same distribution, then:
   - doubling the pay per pump on its own changes **nothing** about the optimal stop (the problem is scale-invariant when the burst payoff is 0 or proportional to the balloon's value);
   - a penalty **does** change it: a proportional penalty α (α = ½ for "half of what you earned") moves the optimal stop earlier, from (N−1)/2 to (N−1)/(2+α) on a uniform 1–N balloon (MATHEMATICS §3.3).

   So the interesting signal in round 2 is whether a candidate stops earlier when a penalty appears, and by roughly the right amount.

3. **The hidden distribution makes it a learning task.** With the distribution undisclosed, the right strategy uses each burst and bank as evidence. That is why our Act III (hidden capacity) exists.
4. **Realised money is a noisy signal.** Our simulations (MATHEMATICS §6) show that over 18 balloons a player who stops at 70 % of the optimal point outscores an optimal player in about 42 % of head-to-head sessions. Any sensible assessor must look at decisions, not just the final bank, and our game does.

## 4. What the game is meant to measure, and how we will measure it

| Construct (from the brief)      | BART / Optiver reading                       | Our measure **[Ours]**                                                                                                                 |
| ------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Risk appetite                   | Adjusted pumps (BART)                        | **Risk bias**: share of lost EV from over-pumping minus share from under-pumping, in [−1, 1]; 0 is risk-neutral                        |
| Decision quality / EV intuition | Not public for Optiver                       | **Decision Quality Score (DQS)**: 1 − (EV lost through the player's decisions) / (best achievable EV); luck-independent in expectation |
| Optimal stopping                | Implicit                                     | Each decision compared to the dynamic-programming policy for that balloon                                                              |
| Learning                        | BART learning curves; Wallsten et al. models | Act III: decisions scored against the **Bayesian** optimum given the thresholds revealed so far                                        |
| Risk adaptation                 | Round 2 penalty response (reported)          | Penalty variant: optimal stops move earlier; we score against the penalty-aware optimum                                                |
| Emotional adaptation (tilt)     | Not public                                   | **Tilt**: change in decision quality and risk bias after a burst vs after a bank, where the optimal policy is unaffected               |
| Consistency                     | Not public                                   | Spread of per-balloon decision efficiency over 18 balloons                                                                             |
| Time pressure                   | Zap-N games are timed (reported)             | Pressure mode (per-decision countdown); DQS under pressure tracked separately                                                          |

## 5. Implications for our design

- **Disclose the rules, hide the draws** in Basic and Acts I–II of Trader's Balloon: a documented distribution lets us compute the exact optimum and teach it. Act III hides one parameter (the batch capacity) to test learning, like BART, while keeping the optimum computable.
- **Reveal each balloon's burst point after it ends** (the bar on the tape shows where it would have popped). This teaches, and it makes the Act III Bayesian benchmark exact (no exploration term; MATHEMATICS §4).
- **Score decisions, show money.** Realised points are shown big and drive the daily duplicate challenge (same balloons for everyone); XP, ratings and the Advanced leaderboard use DQS.
- **Penalty as a variant**, modelled on the "round 2" reports, with α = ½ ("lose half the balloon's value again"). The engine supports any proportional or flat penalty.
- **No casino cues.** Points only; nothing purchasable or redeemable (00_SHARED_SYSTEMS §1, REGULATORY_REVIEW).
