#!/usr/bin/env python3
"""
Balloon Risk: independent analysis of the proposed probability model (design stage).

NOT game code. Re-derives every number in docs/game-design/BALLOON_MATHEMATICS.md by a
second route (exact rational dynamic programming, closed forms, brute-force enumeration
and seeded Monte Carlo) and asserts the routes agree.

Run:   python3 -I oracle/balloon_risk_analysis.py           (stdlib only, ~3 min)
       python3 -I oracle/balloon_risk_analysis.py --emit packages/engine/fixtures/oracle [--emit-only]
       python3 -I oracle/balloon_risk_analysis.py --quick   (fewer MC trials)
Exit code 0 = every check passed.

Units: payoffs are in units of r (points per successful pump). k = pumps survived so far.
T = the pump number that bursts the balloon (T = 1: the first pump bursts it).
"""
import math
import random
import sys
from fractions import Fraction as Fr
from functools import lru_cache

QUICK = "--quick" in sys.argv
RESULTS = []


def check(name, ok, detail=""):
    RESULTS.append((name, bool(ok)))
    print(f"[{'PASS' if ok else 'FAIL'}] {name}" + (f"  ({detail})" if detail else ""))


def section(title):
    print("\n" + "=" * 78 + "\n" + title + "\n" + "=" * 78)


# --------------------------------------------------------------------------------------
# 1. Distributions. A distribution is a dict pmf {t: P(T = t)} for t = 1..cap, plus an
#    optional key None = P(T > cap) (the balloon cannot burst before the pump cap).
# --------------------------------------------------------------------------------------


def uniform(a, b):
    n = b - a + 1
    return {t: Fr(1, n) for t in range(a, b + 1)}


def geometric(h, cap):
    f, s = {}, Fr(1)
    for t in range(1, cap + 1):
        f[t] = s * h
        s *= 1 - h
    f[None] = s
    return f


def mixture(parts):
    out = {}
    for w, d in parts:
        for t, p in d.items():
            out[t] = out.get(t, Fr(0)) + w * p
    return out


def cap_of(f):
    finite = [t for t in f if t is not None]
    return max(finite) if None in f else max(finite) - 1


def survival(f, k):
    """S(k) = P(T > k)."""
    return sum((p for t, p in f.items() if t is None or t > k), Fr(0))


def hazard(f, k):
    """h_k = P(T = k+1 | T > k) = f(k+1) / S(k)  (conditional burst probability)."""
    s = survival(f, k)
    return Fr(0) if s == 0 else f.get(k + 1, Fr(0)) / s


def pmf_from_hazard(hs, cap):
    """Inverse map: f(t) = h_{t-1} * prod_{i<t-1} (1 - h_i)."""
    f, s = {}, Fr(1)
    for t in range(1, cap + 1):
        f[t] = s * hs[t - 1]
        s *= 1 - hs[t - 1]
    f[None] = s
    return f


# --------------------------------------------------------------------------------------
# 2. Payoffs and dynamic programming.
#    Burst payoff when bursting on pump k+1 while holding k:  L(k) = -alpha*k - c
#    (alpha = proportional penalty, c = flat penalty; both 0 = "lose the unbanked reward").
#    V(cap) = cap (auto-bank);  V(k) = max(k, (1-h_k) V(k+1) + h_k L(k)).
# --------------------------------------------------------------------------------------


def L(k, alpha, c):
    return -alpha * k - c


def dp(f, alpha=Fr(0), c=Fr(0)):
    C = cap_of(f)
    V = [Fr(0)] * (C + 1)
    pump = [False] * (C + 1)
    V[C] = Fr(C)
    for k in range(C - 1, -1, -1):
        h = hazard(f, k)
        q = (1 - h) * V[k + 1] + h * L(k, alpha, c)
        V[k] = max(Fr(k), q)
        pump[k] = q > k
    return V, pump


def Q(f, V, k, action, alpha=Fr(0), c=Fr(0)):
    if action == "bank":
        return Fr(k)
    h = hazard(f, k)
    return (1 - h) * V[k + 1] + h * L(k, alpha, c)


def first_stop(pump):
    return pump.index(False) if False in pump else len(pump) - 1


def fixed_value(f, m, alpha=Fr(0), c=Fr(0)):
    """E[payoff] of 'pump until m pumps survived, then bank'."""
    return m * survival(f, m) + sum((f.get(k + 1, Fr(0)) * L(k, alpha, c) for k in range(m)), Fr(0))


def var_fixed(f, m, alpha=Fr(0), c=Fr(0)):
    e = fixed_value(f, m, alpha, c)
    e2 = Fr(m * m) * survival(f, m) + sum(
        (f.get(k + 1, Fr(0)) * L(k, alpha, c) ** 2 for k in range(m)), Fr(0)
    )
    return e2 - e * e


# --------------------------------------------------------------------------------------
# 3. Proposed configurations (docs/game-design/BALLOON_DESIGN_DECISIONS.md).
# --------------------------------------------------------------------------------------

BASIC = {
    "Easy": uniform(4, 24),  # first 3 pumps always safe, then rising risk
    "Normal": uniform(1, 20),  # rising risk from the first pump
    "Risky": geometric(Fr(1, 8), 40),  # any pump can burst it, same chance every time
}
ACT1 = geometric(Fr(1, 10), 60)  # Trader's Balloon balloons 1-6: memoryless
ACT2 = uniform(1, 32)  # balloons 7-12: rising hazard
ACT3_NS = (12, 24, 48)  # balloons 13-18: capacity N hidden, same for the act, T ~ U{1..N}
ACT3_PRIOR = (Fr(1, 3), Fr(1, 3), Fr(1, 3))
PENALTY = {"off": Fr(0), "half": Fr(1, 2)}

rng = random.Random(20261209)


def _post_weights(m, max_t):
    """Unnormalised posterior over ACT3_NS after m revealed thresholds whose maximum is max_t."""
    return [p * (Fr(1, N) ** m if N >= max_t else 0) for p, N in zip(ACT3_PRIOR, ACT3_NS)]


def _predictive_from(w):
    s = sum(w)
    f = {}
    for wi, N in zip(w, ACT3_NS):
        for t in range(1, N + 1):
            f[t] = f.get(t, Fr(0)) + wi / s / N
    return f


def emit_fixture(path):
    """Engine fixture (packages/engine/fixtures/oracle/balloon_risk.json): exact DP, then floats."""
    import json
    import os

    def table(f, a):
        V, pump = dp(f, a)
        return {"stop": first_stop(pump), "value": [float(v) for v in V], "cap": cap_of(f)}

    cfgs = {
        "basic_easy": BASIC["Easy"],
        "basic_normal": BASIC["Normal"],
        "basic_risky": BASIC["Risky"],
        "trader_act1": ACT1,
        "trader_act2": ACT2,
    }
    out = {"configs": {}, "act3": {"states": []}}
    for name, f in cfgs.items():
        out["configs"][name] = {str(float(a)): table(f, a) for a in PENALTY.values()}
    for a in PENALTY.values():
        for m, max_t in [(0, 0), (1, 5), (1, 18), (1, 30), (2, 11), (3, 12), (2, 24), (4, 7)]:
            f = _predictive_from(_post_weights(m, max_t))
            V, pump = dp(f, a)
            out["act3"]["states"].append(
                {
                    "alpha": float(a),
                    "m": m,
                    "maxT": max_t,
                    "v0": float(V[0]),
                    "stop": first_stop(pump),
                    "hazard": [float(hazard(f, k)) for k in range(cap_of(f))],
                }
            )
    # Exact Bayes value of Act III: posterior depends only on (m revealed, max revealed T).
    # P(max of j draws from U{1..N} = x) = (x/N)^j - ((x-1)/N)^j.
    out["act3"]["bayesValue"] = {}
    out["sessionBenchmark"] = {}
    for a in PENALTY.values():
        v0 = {}
        total = Fr(0)
        for pN, N in zip(ACT3_PRIOR, ACT3_NS):
            for j in range(6):
                xs = [0] if j == 0 else range(1, N + 1)
                for x in xs:
                    px = Fr(1) if j == 0 else Fr(x, N) ** j - Fr(x - 1, N) ** j
                    if (j, x) not in v0:
                        v0[(j, x)] = dp(_predictive_from(_post_weights(j, x)), a)[0][0]
                    total += pN * px * v0[(j, x)]
        out["act3"]["bayesValue"][str(float(a))] = float(total)
        out["sessionBenchmark"][str(float(a))] = float(6 * dp(ACT1, a)[0][0] + 6 * dp(ACT2, a)[0][0] + total)
    os.makedirs(path, exist_ok=True)
    with open(os.path.join(path, "balloon_risk.json"), "w") as fh:
        json.dump(out, fh, indent=1, sort_keys=True)
        fh.write("\n")
    print("wrote", os.path.join(path, "balloon_risk.json"))


if "--emit" in sys.argv:
    emit_fixture(sys.argv[sys.argv.index("--emit") + 1])
    if "--emit-only" in sys.argv:
        sys.exit(0)


def draw(f, u):
    """Inverse-CDF draw of T from pmf f using u in [0,1). Returns cap+1 for the None mass."""
    acc = 0.0
    for t in sorted(k for k in f if k is not None):
        acc += float(f[t])
        if u < acc:
            return t
    return cap_of(f) + 1


# ======================================================================================
section("1. Threshold model <-> conditional hazard model")
# ======================================================================================

for name, f in [("U{1..32}", ACT2), ("Geometric(1/10), cap 60", ACT1), ("U{4..24}", BASIC["Easy"])]:
    C = cap_of(f)
    hs = [hazard(f, k) for k in range(C)]
    g = pmf_from_hazard(hs, C)
    # The mass left after the cap is "cannot burst before the cap" in g; in a finite f it sits at cap+1.
    tail = f.get(None, Fr(0)) + f.get(C + 1, Fr(0))
    same = all(g[t] == f.get(t, Fr(0)) for t in range(1, C + 1)) and g[None] == tail
    check(f"{name}: f -> h -> f round trip is exact", same)

# Uniform threshold => RISING hazard 1/(N-k), not constant.
check(
    "U{1..32}: h_k = 1/(32-k) for every k (rising, not constant 1/32)",
    all(hazard(ACT2, k) == Fr(1, 32 - k) for k in range(32)),
)
check("Geometric: h_k = 1/10 for every k < cap (constant <=> memoryless)", all(hazard(ACT1, k) == Fr(1, 10) for k in range(60)))

# Monte Carlo: drawing T once ("threshold") vs Bernoulli(h_k) each pump ("hazard").
n = 40_000 if QUICK else 200_000
cnt_t, cnt_h = [0] * 34, [0] * 34
for _ in range(n):
    cnt_t[rng.randint(1, 32)] += 1
    k = 0
    while True:
        if rng.random() < float(hazard(ACT2, k)):
            cnt_h[k + 1] += 1
            break
        k += 1
chi = sum((cnt_t[t] - cnt_h[t]) ** 2 / (cnt_t[t] + cnt_h[t]) for t in range(1, 33))
# two-sample chi-square, 31 dof: 99.9th percentile ~ 61.1
check("MC: threshold sampling and sequential-hazard sampling give the same T distribution", chi < 61.1, f"chi2={chi:.1f}, 31 dof")

# Pitfall: using the UNCONDITIONAL f(k+1) = 1/32 as if it were the conditional hazard.
wrong = [Fr(1, 32)] * 32
# Myopic rule with constant p: pump while (1-p)(k+1) > k  <=>  k < (1-p)/p = 31
wrong_stop = next(k for k in range(32) if not ((1 - wrong[k]) * (k + 1) > k))
true_stop = first_stop(dp(ACT2)[1])
check(
    "Pitfall: treating P(T = k+1) = 1/32 as P(burst | survived k) pumps to 31 (EV 0.97r) instead of 16 (EV 8r)",
    wrong_stop == 31 and fixed_value(ACT2, 31) == Fr(31, 32) and fixed_value(ACT2, 16) == 8 and true_stop == 16,
)

# ======================================================================================
section("2. Optimal stopping: DP vs closed forms vs brute force over fixed plans")
# ======================================================================================

TABLE = []


def report(label, f, alpha=Fr(0), c=Fr(0)):
    V, pump = dp(f, alpha, c)
    stop = first_stop(pump)
    best_m = max(range(cap_of(f) + 1), key=lambda m: (fixed_value(f, m, alpha, c), -m))
    ok = fixed_value(f, best_m, alpha, c) == V[0]
    sd = math.sqrt(var_fixed(f, stop, alpha, c))
    pb = 1 - survival(f, stop)
    TABLE.append((label, float(alpha), stop, float(V[0]), sd, float(pb), float(hazard(f, 0))))
    check(f"{label} alpha={alpha}: DP V*(0) = best fixed plan (stop {stop}, V* {float(V[0]):.4f})", ok)
    return V, pump, stop


for nm, f in BASIC.items():
    report(f"Basic {nm}", f)
for a in PENALTY.values():
    report("Trader Act I  G(1/10)", ACT1, a)
    report("Trader Act II U{1..32}", ACT2, a)
    for N in ACT3_NS:
        report(f"Trader Act III N={N} known", uniform(1, N), a)

# Closed forms.
#   Geometric(h), L = -alpha k: E(m+1) - E(m) has the sign of (1-h) - h(1+alpha) m  => stop at
#   ceil((1-h)/(h(1+alpha))) (tie when integer).
#   Uniform{1..N}, L = -alpha k: E(m) = m(N-m)/N - alpha m(m-1)/(2N);  E(m+1)-E(m) = (N-1-(2+alpha)m)/N.
for a in PENALTY.values():
    h = Fr(1, 10)
    x = (1 - h) / (h * (1 + a))
    V, pump = dp(ACT1, a)
    check(
        f"Geometric closed form alpha={a}: stop = ceil((1-h)/(h(1+alpha))) = {math.ceil(x)}",
        first_stop(pump) == math.ceil(x),
    )
    N = 32
    em = lambda m: Fr(m * (N - m), N) - a * Fr(m * (m - 1), 2 * N)
    check(
        f"Uniform closed form alpha={a}: E(m) = m(N-m)/N - alpha m(m-1)/(2N) matches for all m",
        all(em(m) == fixed_value(ACT2, m, a) for m in range(N + 1)),
    )
    xs = Fr(N - 1, 2) / (1 + a / 2)
    check(
        f"Uniform closed form alpha={a}: stop = ceil((N-1)/(2+alpha)) = {math.ceil(xs)}",
        first_stop(dp(ACT2, a)[1]) == math.ceil(xs),
    )

# Monotone problems: with non-decreasing hazard the one-step-lookahead rule is optimal.
for nm, f in [("Act I", ACT1), ("Act II", ACT2), ("Easy", BASIC["Easy"]), ("Normal", BASIC["Normal"])]:
    for a in PENALTY.values():
        V, pump = dp(f, a)
        ola = next(
            k
            for k in range(cap_of(f) + 1)
            if k == cap_of(f) or not ((1 - hazard(f, k)) * (k + 1) + hazard(f, k) * L(k, a, 0) > k)
        )
        check(f"{nm} alpha={a}: one-step lookahead stop == DP stop", ola == first_stop(pump))

# Counter-example: falling hazard (mixture), the one-step rule is NOT optimal.
MIX = mixture([(Fr(1, 10), geometric(Fr(3, 100), 150)), (Fr(9, 10), geometric(Fr(2, 5), 150))])
Vm, pm = dp(MIX)
ola = next(k for k in range(150) if not ((1 - hazard(MIX, k)) * (k + 1) > k))
check(
    "Falling hazard (existing Level 3 mixture): myopic stop 3 but DP stop 33 (V* 1.208r)",
    ola == 3 and first_stop(pm) == 33 and abs(float(Vm[0]) - 1.208) < 5e-4,
)

print("\nPolicy table (units of r; sd = st.dev. of one balloon's payoff under the optimal plan):")
print(f"{'config':32s} {'alpha':>5s} {'stop':>4s} {'V*(0)':>7s} {'sd':>6s} {'P(burst)':>8s} {'h_0':>6s}")
for row in TABLE:
    print(f"{row[0]:32s} {row[1]:5.2f} {row[2]:4d} {row[3]:7.3f} {row[4]:6.3f} {row[5]:8.3f} {row[6]:6.3f}")

# ======================================================================================
section("3. Act III (hidden capacity): Bayesian benchmark with revealed thresholds")
# ======================================================================================
# T_j is revealed after balloon j whatever the player did, so the information the player has
# at balloon j does not depend on their actions. The Bayes-optimal policy therefore decomposes:
# at balloon j, run the single-balloon DP on the posterior predictive pmf. No exploration value.


def post_after(Ts, prior=ACT3_PRIOR):
    w = []
    for p, N in zip(prior, ACT3_NS):
        lik = Fr(1)
        for t in Ts:
            lik *= Fr(1, N) if t <= N else 0
        w.append(p * lik)
    s = sum(w)
    return tuple(x / s for x in w)


def predictive(post):
    f = {}
    for p, N in zip(post, ACT3_NS):
        for t in range(1, N + 1):
            f[t] = f.get(t, Fr(0)) + p / N
    return f


def classes(t):
    return 0 if t <= 12 else 1 if t <= 24 else 2


@lru_cache(maxsize=None)
def v_post(counts, alpha):
    """V*(0) of a balloon whose predictive is given by the posterior after `counts` reveals."""
    post = posterior_from_counts(counts)
    return dp(predictive(post), alpha)[0][0]


def posterior_from_counts(counts):
    w = []
    for p, N in zip(ACT3_PRIOR, ACT3_NS):
        lik = Fr(1)
        for cls, c in enumerate(counts):
            ok = (cls == 0) or (cls == 1 and N >= 24) or (cls == 2 and N >= 48)
            lik *= Fr(1, N) ** c if ok else (0 if c else 1)
        w.append(p * lik)
    s = sum(w)
    return tuple(x / s for x in w)


@lru_cache(maxsize=None)
def stop_for(post, alpha):
    return first_stop(dp(predictive(post), alpha)[1])


def bayes_value(alpha, balloons=6):
    """Exact E[sum_j V*_j] over N and the revealed thresholds (enumerate class counts)."""
    total = Fr(0)
    for pN, N in zip(ACT3_PRIOR, ACT3_NS):
        pc = [Fr(min(12, N), N), Fr(max(0, min(24, N) - 12), N), Fr(max(0, N - 24), N)]

        @lru_cache(maxsize=None)
        def go(j, counts):
            if j == balloons:
                return Fr(0)
            here = v_post(counts, alpha)
            nxt = sum(
                (pc[c] * go(j + 1, tuple(x + (i == c) for i, x in enumerate(counts))) for c in range(3) if pc[c]),
                Fr(0),
            )
            return here + nxt

        total += pN * go(0, (0, 0, 0))
    return total


for a in PENALTY.values():
    exact = bayes_value(a)
    oracle = sum(p * 6 * dp(uniform(1, N), a)[0][0] for p, N in zip(ACT3_PRIOR, ACT3_NS))
    nolearn = 6 * dp(predictive(ACT3_PRIOR), a)[0][0]
    # MC check of the Bayes value
    trials = 20_000 if QUICK else 80_000
    r2 = random.Random(7)
    tot = 0.0
    for _ in range(trials):
        N = r2.choice(ACT3_NS)
        Ts = []
        for _b in range(6):
            post = post_after(Ts)
            m = stop_for(post, a)
            T = r2.randint(1, N)
            tot += m if T > m else float(L(T - 1, a, 0))
            Ts.append(T)
    mc = tot / trials
    print(
        f"alpha={a}: no-learning {float(nolearn):.3f}  Bayes (exact) {float(exact):.3f}  MC {mc:.3f}  "
        f"full-information {float(oracle):.3f}   (6 balloons, units of r)"
    )
    check(f"Act III alpha={a}: no-learning <= Bayes <= full information", nolearn <= exact <= oracle)
    check(f"Act III alpha={a}: MC of Bayes policy within 1.5% of exact", abs(mc - float(exact)) / float(exact) < 0.015)

print("\nPosterior after the first revealed threshold T (prior 1/3 each on N = 12, 24, 48):")
for T in (5, 18, 30):
    p = post_after([T])
    print(f"  T={T:2d}: P(N=12,24,48) = " + ", ".join(f"{float(x):.3f}" for x in p))
check("Posterior after T=5 is 4/7, 2/7, 1/7", post_after([5]) == (Fr(4, 7), Fr(2, 7), Fr(1, 7)))
check("Posterior after T=18 is 0, 2/3, 1/3", post_after([18]) == (0, Fr(2, 3), Fr(1, 3)))

# ======================================================================================
section("4. Full Trader's Balloon session: strategies, luck and Decision Quality")
# ======================================================================================

ACT_OF = lambda j: 0 if j < 6 else 1 if j < 12 else 2  # 0-based balloon index -> act


class Session:
    """Simulates one 18-balloon session. policy(ctx) -> target pumps for this balloon."""

    def __init__(self, alpha):
        self.alpha = alpha
        self.cache = {}

    def model(self, j, Ts3):
        act = ACT_OF(j)
        if act == 0:
            f = ACT1
        elif act == 1:
            f = ACT2
        else:
            post = post_after(Ts3)
            f = self.cache.get(post)
            if f is None:
                f = predictive(post)
                self.cache[post] = f
        key = (id(f), self.alpha)
        if key not in self.cache:
            V, pump = dp(f, self.alpha)
            self.cache[key] = ([float(v) for v in V], pump, [float(hazard(f, k)) for k in range(cap_of(f))])
        return f, self.cache[key]

    def play(self, policy, r_, N):
        total, regret, v0sum = 0.0, 0.0, 0.0
        Ts3, last = [], None
        for j in range(18):
            f, (V, pump, hs) = self.model(j, Ts3)
            act = ACT_OF(j)
            T = r_.randint(1, N) if act == 2 else min(draw(f, r_.random()), cap_of(f) + 1)
            target = policy(dict(j=j, act=act, opt=first_stop(pump), last=last, V=V, pump=pump))
            target = max(0, min(target, cap_of(f)))
            v0sum += V[0]
            k = 0
            a = float(self.alpha)
            while True:
                if k >= target or k >= cap_of(f):
                    regret += V[k] - k  # bank decision (auto-bank at cap has zero regret)
                    total += k
                    out = "bank"
                    break
                q = (1 - hs[k]) * V[k + 1] + hs[k] * (-a * k)
                regret += V[k] - q
                if k + 1 == T:
                    total += -a * k
                    out = "burst"
                    break
                k += 1
            last = out
            if act == 2:
                Ts3.append(T)
        return total, regret, v0sum


def run(policy, alpha, trials, seed):
    sess = Session(alpha)
    r_ = random.Random(seed)
    xs, dq, regs, v0s = [], [], [], []
    for _ in range(trials):
        N = r_.choice(ACT3_NS)
        tot, reg, v0 = sess.play(policy, r_, N)
        xs.append(tot)
        regs.append(reg)
        v0s.append(v0)
        dq.append(1 - reg / v0)
    m = sum(xs) / len(xs)
    sd = math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))
    dm = sum(dq) / len(dq)
    dsd = math.sqrt(sum((x - dm) ** 2 for x in dq) / (len(dq) - 1))
    return dict(mean=m, sd=sd, dqs=dm, dqs_sd=dsd, xs=xs, reg=sum(regs) / len(regs), v0=sum(v0s) / len(v0s))


POLICIES = {
    "Optimal (DP / Bayes)": lambda c: c["opt"],
    "Very cautious (bank at 3)": lambda c: 3,
    "BART-typical (44% of optimal)": lambda c: round(0.44 * c["opt"]),
    "Cautious (70% of optimal)": lambda c: round(0.7 * c["opt"]),
    "Aggressive (150% of optimal)": lambda c: round(1.5 * c["opt"]),
    "Reckless (200% of optimal)": lambda c: 2 * c["opt"],
    "Fixed 10 every balloon": lambda c: 10,
    "Fixed 16 every balloon": lambda c: 16,
    "Tilt (-40% after a burst, else optimal)": lambda c: round(0.6 * c["opt"]) if c["last"] == "burst" else c["opt"],
}

TR = 3_000 if QUICK else 12_000
for alpha_name, a in PENALTY.items():
    print(f"\nPenalty {alpha_name} (alpha={a}), {TR} sessions each, 18 balloons, units of r:")
    print(f"{'strategy':42s} {'mean':>7s} {'sd':>6s} {'DQS':>6s} {'DQS sd':>6s} {'P(beat optimal)':>15s}")
    base = run(POLICIES["Optimal (DP / Bayes)"], a, TR, 99)
    for nm, pol in POLICIES.items():
        res = run(pol, a, TR, 99)  # common random numbers: same N and T draws
        beat = sum(1 for x, y in zip(res["xs"], base["xs"]) if x > y) / TR
        print(f"{nm:42s} {res['mean']:7.2f} {res['sd']:6.2f} {res['dqs']:6.3f} {res['dqs_sd']:6.3f} {beat:15.3f}")
        if nm.startswith("Optimal"):
            check(f"penalty {alpha_name}: optimal policy DQS = 1 exactly", abs(res["dqs"] - 1) < 1e-9)
            check(
                f"penalty {alpha_name}: optimal mean within 3 SE of exact benchmark",
                abs(res["mean"] - res["v0"]) < 3 * res["sd"] / math.sqrt(TR),
                f"{res['mean']:.2f} vs {res['v0']:.2f}",
            )
        else:
            # Performance-difference identity: E[sum regret] = V* - V^pi
            gap = res["v0"] - res["mean"]
            se = res["sd"] / math.sqrt(TR) * 1.5 + 0.05
            check(f"penalty {alpha_name}: {nm}: E[regret] = V* - V^pi", abs(res["reg"] - gap) < 3 * se, f"{res['reg']:.2f} vs {gap:.2f}")
            check(f"penalty {alpha_name}: {nm}: DQS < 1", res["dqs"] < 1)

# Luck: how often does a clearly worse strategy win a single session?
a = Fr(0)
opt = run(POLICIES["Optimal (DP / Bayes)"], a, TR, 5)
cau = run(POLICIES["Cautious (70% of optimal)"], a, TR, 6)  # independent luck
p = sum(1 for x, y in zip(cau["xs"], opt["xs"]) if x > y) / TR
print(f"\nIndependent luck: a 70%-of-optimal player outscores an optimal player in {p:.1%} of head-to-head sessions.")
check("Realized score is a noisy skill signal: worse strategy wins > 20% of sessions", p > 0.20)

# ======================================================================================
section("5. Basic mode sessions (no penalty): spread of realized scores")
# ======================================================================================
for nm, f in BASIC.items():
    V, pump = dp(f)
    m = first_stop(pump)
    e, sd = float(fixed_value(f, m)), math.sqrt(var_fixed(f, m))
    for nb in (5, 10, 15, 20):
        print(f"  {nm:7s} {nb:2d} balloons: optimal stop {m:2d}, expected {e * nb:6.1f} r, sd {sd * math.sqrt(nb):5.1f} r")

# ======================================================================================
section("6. XP rule does not reward risk")
# ======================================================================================
# XP proposal: base 20 for a completed session + round(30 * DQS^2), DQS from the regret rule.
# Check: expected XP peaks at the optimal policy and falls on both sides.
xp = {}
for nm in ["Very cautious (bank at 3)", "Cautious (70% of optimal)", "Optimal (DP / Bayes)", "Aggressive (150% of optimal)", "Reckless (200% of optimal)"]:
    res = run(POLICIES[nm], Fr(0), 2_000 if QUICK else 4_000, 11)
    xp[nm] = 20 + 30 * res["dqs"] ** 2
    print(f"  {nm:32s} mean DQS {res['dqs']:.3f}  XP ~ {xp[nm]:.1f}")
check(
    "XP is maximized by the optimal policy, not the most aggressive one",
    max(xp, key=xp.get) == "Optimal (DP / Bayes)" and xp["Reckless (200% of optimal)"] < xp["Cautious (70% of optimal)"] + 5,
)

# ======================================================================================
failed = [n for n, ok in RESULTS if not ok]
print(f"\n{len(RESULTS) - len(failed)}/{len(RESULTS)} checks passed")
if failed:
    for n in failed:
        print("FAILED:", n)
    sys.exit(1)
