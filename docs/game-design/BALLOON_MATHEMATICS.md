# Balloon Risk: mathematics

Status: draft for review, 9 Dec 2026. Every number here is re-derived by
[`oracle/balloon_risk_analysis.py`](../../oracle/balloon_risk_analysis.py) (stdlib Python, exact
rational DP + closed forms + seeded Monte Carlo); output in
[`balloon_analysis_output.txt`](balloon_analysis_output.txt). 79/79 checks pass.

Notation. Payoffs are in units of **r**, the points for one successful pump (r = 10 points in the
game). **k** = pumps survived on the current balloon (its unbanked value is r·k). **T** = the pump
number that bursts it (T = 1: the first pump bursts it). **C** = pump cap: a balloon that survives C
pumps is banked automatically.

## 1. Two descriptions of one random process

### 1.1 Hidden threshold model (A)

Each balloon gets a hidden integer T drawn from a pmf f(t) = P(T = t), t = 1, 2, … The k-th pump
bursts the balloon iff k = T. Survival function S(k) = P(T > k).

### 1.2 Conditional hazard model (B)

Before each pump the balloon bursts with probability h_k = P(burst on pump k+1 | survived k pumps).

### 1.3 The exact relationship

They are the same object written two ways:

    h_k = P(T = k+1 | T > k) = f(k+1) / S(k)                         (A → B)
    S(k) = ∏_{i<k} (1 − h_i),   f(t) = h_{t−1} · ∏_{i<t−1} (1 − h_i)   (B → A)

Drawing T once up front and comparing (model A), or flipping a Bernoulli(h_k) coin at each pump
(model B), gives **identical** distributions of the outcome. The script checks the round trip exactly
and by a two-sample χ² test (χ² = 36.4 on 31 dof). The engine uses model A (one draw per balloon on
the server), because it is one random number per balloon, it is easy to reveal afterwards, and it
cannot depend on how fast the player pumps.

### 1.4 Unconditional ≠ conditional

f(k+1) is the probability, **seen from the start**, that the balloon bursts on pump k+1. h_k is that
probability **given that it has survived k pumps**. Only h_k belongs in a pump-or-bank decision.

| Distribution of T         | f(t) (unconditional)  | h_k (conditional)                                      | Shape          |
| ------------------------- | --------------------- | ------------------------------------------------------ | -------------- |
| Uniform{1..N} (BART)      | 1/N, constant         | 1/(N − k), **rising** to 1                             | rising hazard  |
| Geometric(h)              | h(1−h)^{t−1}, falling | h, **constant**                                        | memoryless     |
| Mixture of two geometrics | —                     | **falling** (surviving is evidence of a tough balloon) | falling hazard |

Cost of confusing them, for T ~ U{1..32}: treating 1/32 as the per-pump burst chance makes "one more
pump" look good until k = 31, giving EV 31·(1/32) = 0.97 r. The correct policy stops at 16 with EV 8 r.

## 2. Payoffs

| Quantity                     | Definition                                                                                                                                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reward per successful pump   | r (10 points)                                                                                                                                                                                       |
| Unbanked reward              | r·k on the current balloon                                                                                                                                                                          |
| Banked reward                | sum of banked balloon values (plus penalties, if enabled)                                                                                                                                           |
| Bank payoff at k             | r·k                                                                                                                                                                                                 |
| Burst payoff while holding k | **L(k) = −α·r·k − c**. Basic: α = c = 0 (lose the unbanked reward). Trader penalty variant: α = ½ ("half the balloon's value again"), c = 0. A flat penalty c is supported but not used by default. |
| Session score                | Σ over balloons of the payoff; with a penalty it can be negative                                                                                                                                    |

## 3. Optimal stopping for one balloon

### 3.1 Dynamic programming (Bellman equation)

    V(C) = r·C                                              (auto-bank at the cap)
    V(k) = max( r·k ,  (1 − h_k)·V(k+1) + h_k·L(k) ),   k = C−1, …, 0
    Q(k, bank) = r·k,   Q(k, pump) = (1 − h_k)·V(k+1) + h_k·L(k)

The optimal action at k is **pump iff Q(k, pump) > Q(k, bank)** (ties count as both optimal). V(0) is
the best achievable expected payoff of one balloon. Computed once per configuration by backward
induction, in O(C).

Because nothing is observed inside a balloon except "it survived", every policy is equivalent to a
plan "pump until k = m, then bank" for some m, with

    E(m) = r·m·S(m) + Σ_{k<m} f(k+1)·L(k)

and V(0) = max_m E(m). The script checks DP = brute force over m for every configuration.

### 3.2 When the one-step rule is optimal

One-step lookahead (OLA): bank at the first k where one more pump does not beat banking,
(1 − h_k)·r·(k+1) + h_k·L(k) ≤ r·k. If h_k is non-decreasing and L(k) is non-increasing, the set of
"bank now" states is closed (once you should bank, you should keep banking), so OLA is optimal (the
standard monotone-stopping theorem). This covers uniform, geometric and the penalised versions.
With a **falling** hazard, OLA can fail badly: for the existing Level 3 mixture (10 % tough balloons
with h = 0.03, 90 % fragile with h = 0.4), OLA stops at 3 while the DP optimum is 33.

### 3.3 Closed forms (checked against the DP)

**Geometric (constant hazard h), penalty α:** E(m+1) − E(m) has the sign of (1 − h) − h(1+α)·m, so

    stop* = ⌈(1 − h) / (h(1 + α))⌉        (when integer, that stop and the next tie)
    h = 0.1:  α = 0 → 9 (tie with 10), E = 9·0.9⁹ = 3.487 r;   α = ½ → 6 (tie with 7), E = 2.674 r

**Uniform{1..N} (rising hazard), penalty α:**

    E(m) = m(N − m)/N − α·m(m − 1)/(2N),     E(m+1) − E(m) = (N − 1 − (2 + α)·m) / N
    stop* = ⌈(N − 1) / (2 + α)⌉
    N = 32:  α = 0 → 16, E = 8 r;   α = ½ → 13, E = 6.5 r

**Scale invariance.** If L(k) = −α·r·k, multiplying r by any constant multiplies every Q by it, so the
optimal stop does not change. Doubling pay per pump (as reported for Optiver's round 2) is strategically
irrelevant **unless** the penalty is flat (c > 0), in which case higher r makes pumping relatively
cheaper.

## 4. Many balloons

**Known, independent balloons (Basic; Trader Acts I and II).** The session score is a sum, balloons are
independent, and the player is scored on expected points (risk-neutral), so the session problem
separates: the optimal session policy plays each balloon's optimal policy, and
V_session = Σ_j V_j(0). Earlier outcomes carry no information about later balloons, so the optimal
decision on balloon j **does not depend** on what happened before. This is what makes "tilt" (changing
behaviour after a burst) measurable as an error.

**Hidden capacity (Trader Act III).** For balloons 13–18 a capacity N ∈ {12, 24, 48} is drawn once
(prior ⅓ each) and T_j ~ U{1..N} independently. The player knows the prior but not N.

- After the thresholds T_13, …, T_{j−1} are **revealed**, the posterior is
  P(N | T's) ∝ ⅓ · ∏_i 1[T_i ≤ N] / N. Examples: after T = 5 it is (4/7, 2/7, 1/7); after T = 18 it is
  (0, ⅔, ⅓); after T = 30 it is (0, 0, 1).
- The predictive pmf of T_j is the posterior mixture of uniforms, and its hazard
  h_k = Σ_N P(N | T's, T_j > k) / (N − k) is not monotone in general, so we always use the full DP,
  not OLA.
- **Why revealing T after each balloon matters.** If T were only seen on bursts (BART-style censoring),
  pumping further would also buy information, so the true optimum would be a 6-step POMDP with an
  exploration term. Because we reveal T whatever the player does, the information the player has at
  balloon j does not depend on their actions. The Bayes-optimal policy then decomposes: on each balloon,
  run the one-balloon DP on the current predictive. Our benchmark is therefore exactly optimal, and the
  regret identity below still holds.

Values for the six Act III balloons (exact, enumerated over N and revealed thresholds; MC agrees within
0.4 %):

| Penalty | No learning (prior only) | Bayes optimal (our benchmark) | Full information (knows N) |
| ------- | ------------------------ | ----------------------------- | -------------------------- |
| off     | 32.00 r                  | **38.71 r**                   | 42.00 r                    |
| α = ½   | 25.25 r                  | **31.40 r**                   | 34.19 r                    |

Learning is worth about 6.7 r over the act; a player who never updates gives up ~17 % of the achievable
value, which DQS will show.

## 5. Decision Quality Score (DQS), luck and the other skill metrics

### 5.1 Regret per decision

At every decision (state k on balloon j, under the information the player had):

    ρ = V_j(k) − Q_j(k, action) ≥ 0       (0 for optimal actions, including ties)

A timer expiry is recorded as a **bank** decision and charged its regret. Auto-bank at the cap is not
a decision (ρ = 0).

### 5.2 Performance-difference identity

For any policy π, E[Σ_decisions ρ] = V*(0) − V^π(0): the expected regret along the path equals exactly
the expected points the policy gives up. The script checks it by simulation for eight policies in both
penalty settings. So

    DQS = 1 − Σ_decisions ρ / Σ_balloons V_j(0)

is an estimate of V^π / V* that **does not depend on where balloons happened to burst** in expectation.
The optimal policy scores exactly 1.000 in every session.

### 5.3 Separating skill from luck

Realised score decomposes exactly as

    realised = Σ_j V_j(0)           (benchmark EV of the balloons you faced)
             − Σ ρ                   (EV your decisions gave up: skill)
             + luck                  (everything else; E[luck] = 0 for any policy)

The post-game report shows all three lines. "Luck" can be large and positive for a poor player.

### 5.4 Other metrics (Trader's Balloon)

| Metric                       | Definition                                                                                                  | Reading                                             |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **Risk bias**                | (Σ ρ on pump decisions − Σ ρ on bank decisions) / Σ V_j(0), in [−1, 1]                                      | > 0 over-pumps, < 0 banks too early, 0 risk-neutral |
| **Per-balloon efficiency**   | e_j = 1 − ρ_j / V_j(0), ρ_j = regret on balloon j                                                           | 1 = played that balloon optimally                   |
| **Consistency**              | 1 − standard deviation of e_j over the session (clipped to [0, 1])                                          | stable decision quality                             |
| **Tilt**                     | mean e_j on balloons right after a burst − after a bank (Acts I–II only, where the optimum ignores history) | ≈ 0 is good; negative = plays worse after a loss    |
| **Learning**                 | DQS on Act III (benchmark is the Bayesian optimum, so rational adaptation earns full marks)                 | uses new evidence correctly                         |
| **Pressure**                 | DQS in Pressure sessions vs Practice sessions (profile, rolling) and timeouts per session                   | performance under time pressure                     |
| **Expected-value intuition** | DQS on Acts I–II                                                                                            | knows when one more pump is worth it                |

## 6. Simulations: strategies over a full 18-balloon Trader session

12,000 sessions per strategy, common random numbers (every strategy faces the same balloons), units of
r. "P(beat optimal)" = share of sessions where the strategy's realised score is higher than the
optimal player's on the **same** balloons.

**Penalty off** (exact benchmark Σ V_j(0) = 6·3.487 + 6·8 + 38.709 = 107.63 r):

| Strategy                               | Mean  | SD   | DQS   | P(beat optimal) |
| -------------------------------------- | ----- | ---- | ----- | --------------- |
| Optimal (DP / Bayes)                   | 107.6 | 36.4 | 1.000 | –               |
| Very cautious (bank at 3)              | 44.9  | 4.8  | 0.424 | 0.016           |
| BART-typical (44 % of optimal stop)    | 76.7  | 17.2 | 0.713 | 0.108           |
| Cautious (70 % of optimal stop)        | 97.9  | 27.0 | 0.909 | 0.297           |
| Aggressive (150 %)                     | 84.5  | 42.4 | 0.790 | 0.223           |
| Reckless (200 %)                       | 32.6  | 26.4 | 0.311 | 0.010           |
| Fixed 10 every balloon                 | 92.8  | 25.0 | 0.869 | 0.253           |
| Fixed 16 every balloon                 | 97.7  | 39.1 | 0.906 | 0.274           |
| Tilt (stop 40 % earlier after a burst) | 100.9 | 32.9 | 0.939 | 0.298           |

**Penalty α = ½** (exact benchmark 86.44 r): optimal 86.3 ± 31.7; cautious 70 % 78.3 (DQS 0.906); aggressive
150 % 66.1 (DQS 0.767); reckless 13.8 (DQS 0.171); fixed 16 drops to DQS 0.687 because it ignores the
penalty. Full table in the output file.

What this shows:

1. **Luck is large.** One optimal session has SD ≈ 36 r on a mean of 108 r. With independent balloons,
   a 70 %-of-optimal player outscores an optimal player in **42 %** of head-to-head sessions. Ranking by
   realised score over a few sessions mostly ranks luck. DQS has no such noise for the optimal player
   and little for others: the 70 % player's DQS is 0.909 ± 0.018 per session, against a realised
   score of 97.9 ± 27.0 r.
2. **The penalty punishes aggression asymmetrically**, exactly as the closed forms predict
   (optimal stops move from 9/16 to 6/13).
3. **Risk is not rewarded.** Expected XP under the proposed rule (20 + 30·DQS²) is 50 for the optimal
   policy, 44.8 for cautious, 38.8 for aggressive and 23.0 for reckless.

## 7. Configurations (proposed; see BALLOON_DESIGN_DECISIONS.md)

| Config                 | T distribution                   | Cap | Hazard           | Optimal stop        | V*(0)                   | P(burst) at optimum | SD per balloon |
| ---------------------- | -------------------------------- | --- | ---------------- | ------------------- | ----------------------- | ------------------- | -------------- |
| Basic · Easy           | U{4..24} (first 3 pumps safe)    | 23  | 0 then rising    | 12                  | 6.857 r                 | 0.43                | 5.94 r         |
| Basic · Normal         | U{1..20}                         | 19  | rising from 1/20 | 10                  | 5.000 r                 | 0.50                | 5.00 r         |
| Basic · Risky          | Geometric(1/8)                   | 40  | constant 12.5 %  | 7 (tie 8)           | 2.749 r                 | 0.61                | 3.42 r         |
| Trader Act I (1–6)     | Geometric(1/10)                  | 60  | constant 10 %    | 9 / 6 with penalty  | 3.487 / 2.674 r         | 0.61 / 0.47         | 4.38 r         |
| Trader Act II (7–12)   | U{1..32}                         | 31  | rising           | 16 / 13             | 8.000 / 6.500 r         | 0.50 / 0.41         | 8.00 r         |
| Trader Act III (13–18) | U{1..N}, N ∈ {12, 24, 48} hidden | 47  | posterior        | depends on evidence | 38.71 / 31.40 r per act | –                   | –              |

Basic sessions (r = 10, so multiply by 10 for points): Normal with 10 balloons has expected 500 points
at best play, SD 158.

## 8. Assumptions (all explicit)

1. Risk neutrality: the benchmark maximises expected points. Points are additive and carry no utility
   curvature in the game; a risk-averse player will stop earlier and the risk-bias metric will show it
   as a style, at a cost in DQS. We do not claim that risk aversion is irrational in real life.
2. Balloons are independent given the configuration (and, in Act III, given N).
3. The player knows the documented distribution (Basic, Acts I–II) or the documented prior (Act III).
   Basic hides the maths in the UI but the rules page states it.
4. A pump's outcome is determined only by T; speed and timing never change it.
5. The penalty is linear in the balloon's value (α) plus an optional constant (c). Other shapes
   (for example "penalty grows 10 cents per pump") are linear in k too and fit the same L(k).
6. Floating point is used only in the DP and scoring; game state (k, banked points, T) is integer.
