#!/usr/bin/env python3
"""
Trading Arena GDD - independent numeric verification.

This is NOT game code. It re-derives every formula, accounting identity and
worked example in the design documents by a second route (brute-force
enumeration, dynamic programming, Monte Carlo or exact rational arithmetic)
and asserts that both routes agree.

Run:  python3 -I verify_gdd.py        (stdlib only, ~1-2 minutes)
Exit code 0 = every check passed.

Fixtures for the TypeScript engine (architecture/07 sec 3):
      python3 -I oracle/verify_gdd.py --emit packages/engine/fixtures/oracle
writes JSON fixtures computed by THIS implementation (brute force, stdlib
hmac), then runs every check. `--emit-only` skips the checks (fast).

Change from the design copy (design/verify): the answer parser accepts ASCII
digits only (str.isdigit() also accepts other scripts' digits; the in-app
keypad only produces ASCII).
"""
import math
import random
import sys
from fractions import Fraction as Fr
from itertools import product, combinations, combinations_with_replacement
from collections import Counter

RESULTS = []


def check(name, ok, detail=""):
    RESULTS.append((name, bool(ok)))
    print(f"[{'PASS' if ok else 'FAIL'}] {name}" + (f"  ({detail})" if detail else ""))


def close(a, b, tol=1e-9):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))


def mc_close(est, se, target, k=4.5):
    """Monte Carlo agreement: within k standard errors (plus a tiny floor)."""
    return abs(est - target) <= k * se + 1e-9


def mean_se(xs):
    n = len(xs)
    m = sum(xs) / n
    v = sum((x - m) ** 2 for x in xs) / (n - 1)
    return m, math.sqrt(v / n)


# ---------------------------------------------------------------------------
# 0. Shared systems: Elo, staircase
# ---------------------------------------------------------------------------
def shared():
    print("\n=== 00 Shared systems ===")

    def E(ra, rb):
        return 1 / (1 + 10 ** ((rb - ra) / 400))

    rng = random.Random(1)
    ok = True
    for _ in range(1000):
        ra, rb = rng.uniform(600, 2600), rng.uniform(600, 2600)
        s = rng.choice([0, 0.5, 1])
        K = 24
        da = K * (s - E(ra, rb))
        db = K * ((1 - s) - E(rb, ra))
        ok &= close(E(ra, rb) + E(rb, ra), 1) and close(da + db, 0)
    check("Elo: E_A+E_B=1 and equal-K updates are zero-sum", ok)
    check("Elo example: 1600 vs 1400 expected score = 0.7597",
          abs(E(1600, 1400) - 0.759746926647958) < 1e-12, f"{E(1600,1400):.4f}")
    # player 1500 answers an item rated 1700 correctly, K=24
    d = 24 * (1 - E(1500, 1700))
    check("Elo example: 1500 beats item 1700, K=24 -> +18.23", abs(d - 18.2339) < 1e-3, f"{d:.4f}")

    # 2-correct-up / 1-wrong-down staircase converges to p(correct)=sqrt(0.5)
    # p(level) = 1/(1+exp(level-5))  (harder level -> lower success)
    rng = random.Random(2)
    lvl, streak, hits, n = 5.0, 0, 0, 0
    for i in range(400000):
        p = 1 / (1 + math.exp(lvl - 5))
        c = rng.random() < p
        if i > 20000:
            hits += c
            n += 1
        if c:
            streak += 1
            if streak == 2:
                lvl += 0.1
                streak = 0
        else:
            lvl -= 0.1
            streak = 0
    rate = hits / n
    check("Staircase 2-up/1-down converges to ~70.7% correct", abs(rate - 0.7071) < 0.01, f"{rate:.4f}")


# ---------------------------------------------------------------------------
# 1. Mental Math Blitz
# ---------------------------------------------------------------------------
def parse_answer(s):
    """Reference parser from the GDD (sec 6). Returns Fraction or None."""
    s = s.strip().replace(",", "").replace(" ", "")
    if s.count("/") == 1:
        a, b = s.split("/")
        try:
            num, den = parse_answer(a), parse_answer(b)
        except Exception:
            return None
        if num is None or den is None or den == 0 or num.denominator != 1 or den.denominator != 1:
            return None
        return num / den
    pct = s.endswith("%")
    if pct:
        s = s[:-1]
    try:
        neg = s.startswith("-")
        body = s[1:] if neg else s
        if body.count(".") > 1 or body == "" or not (body.replace(".", "").isdigit() and body.isascii()):
            return None
        v = Fr(body)
        v = -v if neg else v
    except Exception:
        return None
    return v / 100 if pct else v


def decimals_typed(s):
    s = s.strip().rstrip("%")
    return len(s.split(".")[1]) if "." in s else 0


def mmb_accept(qtype, truth, typed, dp=None, tol=None):
    v = parse_answer(typed)
    if v is None:
        return False
    if qtype == "exact":
        return v == truth
    if qtype == "decimal":  # truth rounded half-up to dp places
        q = Fr(10) ** dp
        target = Fr(math.floor(truth * q + Fr(1, 2))) / q
        return v == target and decimals_typed(typed) <= dp
    if qtype == "approx":
        return abs(v - truth) <= tol * abs(truth)
    raise ValueError


# Exact-round numeric equivalence rule (GDD 02 sec 6)
def pa_accept(truth, typed):
    v = parse_answer(typed)
    if v is None:
        return False
    if v == truth:
        return True
    t = typed.strip()
    if "/" in t or "." not in t:
        return False
    d = decimals_typed(t) + (2 if t.endswith("%") else 0)
    if d < 3:
        return False
    q = Fr(10) ** d
    return v == Fr(math.floor(truth * q + Fr(1, 2))) / q


def mental_math():
    print("\n=== 01 Mental Math Blitz ===")
    cases = [
        ("exact", Fr(3, 4) + Fr(5, 6), "19/12", True),
        ("exact", Fr(3, 4) + Fr(5, 6), "38/24", True),       # equivalent fraction accepted
        ("exact", Fr(3, 4) + Fr(5, 6), "1.5833", False),     # non-terminating: decimal not exact
        ("exact", Fr(18, 100) * 250, "45", True),            # 18% of 250
        ("exact", Fr(18, 100) * 250, "45.0", True),
        ("exact", Fr(-7), "-7", True),
        ("exact", Fr(1, 8), "0.125", True),
        ("exact", Fr(1, 8), "12.5%", True),
        ("exact", Fr(1, 8), "1/0", False),
        ("exact", Fr(1, 8), "--1", False),
        ("exact", Fr(1, 8), "1.2.5", False),
    ]
    ok = all(mmb_accept(t, tr, s) == exp for t, tr, s, exp in cases)
    check("MMB answer parser/equivalence table (11 cases)", ok)
    ok = (mmb_accept("decimal", Fr(1, 7), "0.143", dp=3) and not mmb_accept("decimal", Fr(1, 7), "0.142", dp=3)
          and mmb_accept("decimal", Fr(5, 8), "0.625", dp=3) and mmb_accept("decimal", Fr(1, 8), "0.125", dp=3)
          and not mmb_accept("decimal", Fr(1, 7), "0.1429", dp=3))
    check("MMB decimal mode: 1/7 -> 0.143 (half-up, exactly dp places max)", ok)
    truth = Fr(473, 10) * Fr(198, 10)  # 936.54
    ok = (mmb_accept("approx", truth, "940", tol=Fr(2, 100)) and mmb_accept("approx", truth, "918", tol=Fr(2, 100))
          and not mmb_accept("approx", truth, "917", tol=Fr(2, 100)))
    check("MMB approx: 47.3x19.8=936.54, +-2% band = [917.81, 955.27]", ok, f"truth={float(truth)}")
    # percent change example: 80 -> 92 = +15%
    check("MMB percent change 80->92 = 15%", Fr(92 - 80, 80) * 100 == 15)
    # Score example in GDD: 31 correct: 12 tier-1 (w1), 14 tier-2 (w2), 5 tier-3 (w3) -> 55
    check("MMB score example 12*1+14*2+5*3 = 55", 12 * 1 + 14 * 2 + 5 * 3 == 55)
    # Division generator always exact: a = b*c
    rng = random.Random(3)
    ok = True
    for _ in range(10000):
        b, c = rng.randint(2, 99), rng.randint(2, 99)
        ok &= (b * c) % b == 0
    check("MMB division generator a=b*c always divides exactly", ok)


# ---------------------------------------------------------------------------
# 2. Probability Arena: closed forms vs brute force
# ---------------------------------------------------------------------------
def probability_arena():
    print("\n=== 02 Probability Arena ===")
    D = range(1, 7)
    # T1 two dice sum
    ok = all(Fr(sum(1 for a, b in product(D, D) if a + b == s), 36) == Fr(6 - abs(s - 7), 36) for s in range(2, 13))
    check("T1 P(sum of 2 dice = s) = (6-|s-7|)/36", ok)
    # T2 at least one six in n rolls
    ok = True
    for n in range(1, 6):
        cnt = sum(1 for r in product(D, repeat=n) if 6 in r)
        ok &= Fr(cnt, 6 ** n) == 1 - Fr(5, 6) ** n
    check("T2 P(at least one 6 in n) = 1-(5/6)^n, n=1..5", ok, f"n=4: {float(1-Fr(5,6)**4):.4f}")
    # T3 expected trials to first success = 1/p (series sum)
    p = Fr(1, 6)
    s = sum(k * (1 - p) ** (k - 1) * p for k in range(1, 400))
    check("T3 E[rolls to first 6] = 6", abs(float(s) - 6) < 1e-9)
    # T4 two aces
    deck = [r for r in range(13) for _ in range(4)]
    idx = range(52)
    cnt = sum(1 for i, j in combinations(idx, 2) if deck[i] == 0 and deck[j] == 0)
    check("T4 P(2 aces in 2 cards) = 1/221", Fr(cnt, math.comb(52, 2)) == Fr(1, 221))
    # T5 Bayes: prevalence 1%, sensitivity 90%, FPR 5% -> 18/117 = 2/13 ... compute
    pi, se, fp = Fr(1, 100), Fr(9, 10), Fr(5, 100)
    post = se * pi / (se * pi + fp * (1 - pi))
    # brute force on a population of 20000
    N = 20000
    sick = N * pi
    tp, fpn = sick * se, (N - sick) * fp
    check("T5 Bayes P(D|+) = 0.009/(0.009+0.0495) = 2/13 ≈ 0.1538", post == tp / (tp + fpn) and post == Fr(2, 13),
          f"{float(post):.4f}")
    # T6 E[max of 2 dice]
    check("T6 E[max of two dice] = 161/36", Fr(sum(max(a, b) for a, b in product(D, D)), 36) == Fr(161, 36))
    # T7 one-pair hands
    ranks = [r for r in range(13) for _ in range(4)]
    # brute force by rank-count pattern is too big for 2.6M combos? 2.6M is fine but slow-ish; use multiset counting
    total = 0
    for combo in combinations(range(13), 4):  # choose 4 distinct ranks; one is the pair
        for pair_rank in combo:
            w = 1
            for r in combo:
                w *= math.comb(4, 2) if r == pair_rank else 4
            total += w
    check("T7 # one-pair 5-card hands = 13*C(4,2)*C(12,3)*4^3 = 1,098,240",
          total == 13 * math.comb(4, 2) * math.comb(12, 3) * 4 ** 3 == 1098240)
    # T8 expected distinct faces
    ok = True
    for n in range(1, 6):
        e = Fr(sum(len(set(r)) for r in product(D, repeat=n)), 6 ** n)
        ok &= e == 6 * (1 - Fr(5, 6) ** n)
    check("T8 E[distinct faces in n rolls] = 6(1-(5/6)^n)", ok)
    # T9 hypergeometric: 5 red 7 blue, draw 4, P(exactly 2 red)
    balls = ["R"] * 5 + ["B"] * 7
    cnt = sum(1 for c in combinations(range(12), 4) if sum(balls[i] == "R" for i in c) == 2)
    hyp = Fr(math.comb(5, 2) * math.comb(7, 2), math.comb(12, 4))
    check("T9 hypergeometric P(2 red | 5R7B, draw 4) = 14/33", Fr(cnt, math.comb(12, 4)) == hyp == Fr(14, 33))
    # T10 one reroll optimal EV = 17/4
    best = max(Fr(sum(v if v >= t else Fr(7, 2) for v in D), 6) for t in range(1, 8))
    check("T10 die with one optional reroll: optimal EV = 17/4 (keep >=4)", best == Fr(17, 4))
    # T11 coupon collector for a die: 6*H6 = 14.7
    cc = 6 * sum(Fr(1, k) for k in range(1, 7))
    rng = random.Random(4)
    xs = []
    for _ in range(60000):
        seen, k = set(), 0
        while len(seen) < 6:
            seen.add(rng.randint(1, 6))
            k += 1
        xs.append(k)
    m, se_ = mean_se(xs)
    check("T11 coupon collector die = 147/10 (closed form + MC)", cc == Fr(147, 10) and mc_close(m, se_, 14.7), f"MC {m:.3f}")
    # T12 two children, 'at least one boy' -> 1/3
    fam = list(product("BG", repeat=2))
    cond = [f for f in fam if "B" in f]
    check("T12 P(two boys | at least one boy) = 1/3", Fr(sum(f == ("B", "B") for f in cond), len(cond)) == Fr(1, 3))
    tr = Fr(2, 13)
    ok = all(pa_accept(tr, x) for x in ["2/13", "4/26", "0.154", "0.1538", "15.38%"]) and not any(
        pa_accept(tr, x) for x in ["0.15", "0.153", "15%", "0.2"])
    check("PA numeric equivalence for 2/13 (accept 2/13, 4/26, 0.154, 0.1538, 15.38%; reject 0.15, 0.153, 15%)", ok)
    check("Beat-the-Odds L2 example: P(two dice sum >= 8) = 15/36",
          Fr(sum(1 for a, b in product(D, D) if a + b >= 8), 36) == Fr(15, 36))
    # Multiple-choice guessing penalty: 4 options, +w / -w/3 -> EV 0
    w = Fr(1)
    check("MC scoring: +w correct, -w/3 wrong, 4 options -> random-guess EV = 0", Fr(1, 4) * w - Fr(3, 4) * w / 3 == 0)
    # Numeric-time-bonus example: w=3, 18s left of 60 -> 3*(0.5+0.5*0.3) = 1.95
    check("Time-bonus example 3*(0.5+0.5*18/60) = 1.95", close(3 * (0.5 + 0.5 * 18 / 60), 1.95))


# ---------------------------------------------------------------------------
# 3. Make Me a Market
# ---------------------------------------------------------------------------
CARD_VALUES = list(range(1, 14))


def deck_counts():
    return Counter({v: 4 for v in CARD_VALUES})


def sum_pmf(counts, m):
    """Exact pmf of the sum of m cards drawn without replacement from multiset counts."""
    # poly[j][s] = number of ways to pick j cards with sum s
    poly = {0: {0: 1}}
    for v, c in counts.items():
        new = {}
        for j, sums in poly.items():
            for u in range(0, min(c, m - j) + 1):
                w = math.comb(c, u)
                tgt = new.setdefault(j + u, {})
                for s, ways in sums.items():
                    tgt[s + u * v] = tgt.get(s + u * v, 0) + ways * w
        poly = new
    ways = poly.get(m, {})
    tot = sum(ways.values())
    return {s: Fr(w, tot) for s, w in ways.items()}


def fair_value(revealed, N):
    counts = deck_counts()
    for c in revealed:
        counts[c] -= 1
    M = sum(counts.values())
    S = sum(v * c for v, c in counts.items())
    m = N - len(revealed)
    mu = Fr(S, M)
    var_pop = Fr(sum(c * v * v for v, c in counts.items()), M) - mu * mu
    F = sum(revealed) + m * mu
    Var = m * var_pop * Fr(M - m, M - 1) if M > 1 else Fr(0)
    return F, Var, counts, m


def round_ev_exact(pmf, F, b, a, s, I0, L, alpha, m_arr, Umax):
    """Exact expected settlement P&L of one round's fills (GDD sec 8.3)."""
    pa = min(1, max(0, 1 - (a - F) / Umax))
    pb = min(1, max(0, 1 - (F - b) / Umax))
    ev = Fr(0)
    for v, pv in pmf.items():
        dist = {I0: Fr(1)}  # inventory -> prob
        e_v = Fr(0)
        for _ in range(m_arr):
            nd = {}
            for I, pI in dist.items():
                outcomes = []
                # informed
                if v > a and I - s >= -L:
                    outcomes.append((alpha, I - s, s * (a - v)))
                elif v < b and I + s <= L:
                    outcomes.append((alpha, I + s, s * (v - b)))
                else:
                    outcomes.append((alpha, I, 0))
                # noise buyer (lifts ask => player sells)
                if I - s >= -L:
                    outcomes.append(((1 - alpha) / 2 * pa, I - s, s * (a - v)))
                    outcomes.append(((1 - alpha) / 2 * (1 - pa), I, 0))
                else:
                    outcomes.append(((1 - alpha) / 2, I, 0))
                # noise seller (hits bid => player buys)
                if I + s <= L:
                    outcomes.append(((1 - alpha) / 2 * pb, I + s, s * (v - b)))
                    outcomes.append(((1 - alpha) / 2 * (1 - pb), I, 0))
                else:
                    outcomes.append(((1 - alpha) / 2, I, 0))
                for pr, I2, pnl in outcomes:
                    if pr:
                        nd[I2] = nd.get(I2, 0) + pI * pr
                        e_v += pI * pr * pnl
            dist = nd
        ev += pv * e_v
    return ev


def round_ev_nolimit(pmf, F, b, a, s, alpha, m_arr, Umax):
    pa = min(1, max(0, 1 - (a - F) / Umax))
    pb = min(1, max(0, 1 - (F - b) / Umax))
    up = sum(p * max(0, v - a) for v, p in pmf.items())
    dn = sum(p * max(0, b - v) for v, p in pmf.items())
    return m_arr * (-alpha * s * (up + dn) + (1 - alpha) / 2 * s * ((a - F) * pa + (F - b) * pb))


class Book:
    """Double-entry ledger used only to check identities."""

    def __init__(self, names):
        self.cash = {n: Fr(0) for n in names}
        self.pos = {n: Counter() for n in names}

    def trade(self, buyer, seller, inst, q, px):
        self.cash[buyer] -= q * px
        self.cash[seller] += q * px
        self.pos[buyer][inst] += q
        self.pos[seller][inst] -= q

    def total_cash(self):
        return sum(self.cash.values())

    def total_pos(self, inst):
        return sum(p[inst] for p in self.pos.values())


def make_me_a_market():
    print("\n=== 03 Make Me a Market ===")
    N = 5
    # Fair value and variance with finite-population correction vs exact pmf
    ok = True
    for revealed in ([], [13], [1, 13], [7, 7, 7], [2, 5, 9, 12]):
        F, Var, counts, m = fair_value(revealed, N)
        pmf = sum_pmf(counts, m)
        mean = sum(s * p for s, p in pmf.items()) + sum(revealed)
        var = sum((s + sum(revealed) - mean) ** 2 * p for s, p in pmf.items())
        ok &= (mean == F and var == Var and sum(pmf.values()) == 1)
    F0, V0, _, _ = fair_value([], N)
    check("MMM fair value F_t and Var with FPC match exact pmf (5 info states)", ok,
          f"F0={F0}, sd0={math.sqrt(V0):.4f}")
    F1, V1, _, _ = fair_value([13], N)
    check("MMM example: after a King, F = 13 + 4*(351/51) = 40.529", F1 == 13 + 4 * Fr(351, 51), f"{float(F1):.3f}")

    # Exact round EV (DP) vs Monte Carlo, with an inventory limit that binds
    params = dict(s=1, L=3, alpha=Fr(1, 5), m_arr=3, Umax=Fr(6))
    revealed = [13, 2]
    F, Var, counts, m = fair_value(revealed, N)
    pmf_rem = sum_pmf(counts, m)
    pmf = {k + sum(revealed): p for k, p in pmf_rem.items()}
    b, a = Fr(77, 2), Fr(83, 2)  # 38.5 / 41.5 around F=40.04
    I0 = 2  # near the +3 limit so it binds on the bid side
    ev = round_ev_exact(pmf, F, b, a, params["s"], I0, params["L"], params["alpha"], params["m_arr"], params["Umax"])
    rng = random.Random(5)
    remaining = [v for v, c in counts.items() for _ in range(c)]
    pa = float(min(1, max(0, 1 - (a - F) / params["Umax"])))
    pb = float(min(1, max(0, 1 - (F - b) / params["Umax"])))
    xs = []
    for _ in range(200000):
        V = sum(revealed) + sum(rng.sample(remaining, m))
        I, pnl = I0, 0.0
        for _ in range(params["m_arr"]):
            if rng.random() < float(params["alpha"]):
                if V > a and I - 1 >= -params["L"]:
                    I -= 1; pnl += float(a) - V
                elif V < b and I + 1 <= params["L"]:
                    I += 1; pnl += V - float(b)
            else:
                if rng.random() < 0.5:
                    if I - 1 >= -params["L"] and rng.random() < pa:
                        I -= 1; pnl += float(a) - V
                else:
                    if I + 1 <= params["L"] and rng.random() < pb:
                        I += 1; pnl += V - float(b)
        xs.append(pnl)
    mm, se = mean_se(xs)
    check("MMM exact round EV (DP with inventory limit) matches Monte Carlo", mc_close(mm, se, float(ev)),
          f"exact {float(ev):.4f} vs MC {mm:.4f}±{se:.4f}")
    ev_nl = round_ev_nolimit(pmf, F, b, a, 1, params["alpha"], 3, params["Umax"])
    ev_big = round_ev_exact(pmf, F, b, a, 1, 0, 100, params["alpha"], 3, params["Umax"])
    check("MMM closed-form no-limit EV equals DP when limit never binds", ev_nl == ev_big, f"{float(ev_nl):.4f}")

    # Standard-level parameters (GDD sec 7): alpha=1/5, U_t = sigma_t rounded to 0.5, 3 arrivals, size 1
    def U_of(var):
        return Fr(round(math.sqrt(var) * 2), 2)
    pmf0 = sum_pmf(deck_counts(), N)
    U0 = U_of(V0)
    check("MMM Standard U_1 = sigma_1 rounded to 0.5 = 8.0", U0 == 8)
    table = []
    for h in [Fr(k, 2) for k in range(1, 17)]:
        e = round_ev_nolimit(pmf0, F0, F0 - h, F0 + h, 1, Fr(1, 5), 3, U0)
        table.append((h, e))
        print(f"      round 1, h={float(h):>4}: EV/round = {float(e):+.4f}")
    hstar, evstar = max(table, key=lambda x: x[1])
    ev_tight = dict(table)[Fr(1)]
    ev_wide = dict(table)[Fr(7)]
    check("MMM round-1 Standard: optimal half-width h*=4.5 (EV +2.97); 34/36 loses (EV<0); 28/42 earns less",
          hstar == Fr(9, 2) and abs(float(evstar) - 2.97) < 0.01 and ev_tight < 0 and 0 < ev_wide < evstar,
          f"h*={float(hstar)}, EV*={float(evstar):.4f}, EV(h=1)={float(ev_tight):.4f}, EV(h=7)={float(ev_wide):.4f}")
    # optimal width shrinks as cards are revealed, and every level is winnable at the optimum
    rows = []
    ok_shrink, ok_win = True, True
    for alpha in (Fr(1, 10), Fr(1, 5), Fr(3, 10)):
        prev = None
        row = []
        for rev in ([], [13], [13, 2], [13, 2, 7], [13, 2, 7, 9]):
            F, Var, counts, m = fair_value(rev, N)
            pmf = {k + sum(rev): p for k, p in sum_pmf(counts, m).items()}
            U = U_of(Var)
            best = max((round_ev_nolimit(pmf, F, F - h, F + h, 1, alpha, 3, U), h) for h in [Fr(k, 2) for k in range(1, 33)])
            row.append((round(math.sqrt(Var), 2), float(best[1]), round(float(best[0]), 2)))
            ok_win &= best[0] > 0
            if prev is not None:
                ok_shrink &= best[1] <= prev
            prev = best[1]
        print(f"      alpha={alpha}: (sigma_t, h*_t, EV*_t) = {row}")
    check("MMM optimal half-width is non-increasing as cards are revealed (alpha 0.1/0.2/0.3)", ok_shrink)
    check("MMM optimal quotes have positive EV in every round at all three levels (game is winnable)", ok_win)


    # Whole game: mean realized P&L equals mean EV score (tower property), with a binding limit
    alpha, Lim, marr = Fr(1, 5), 2, 3
    cache = {}
    def info(rev):
        key = tuple(sorted(rev))
        if key not in cache:
            F, Var, counts, m = fair_value(list(rev), N)
            pmf = {k + sum(rev): float(p) for k, p in sum_pmf(counts, m).items()}
            cache[key] = (float(F), float(U_of(Var)), pmf)
        return cache[key]
    def ev_float(pmf, F, b, a, I0, U):
        pa = min(1, max(0, 1 - (a - F) / U)); pb = min(1, max(0, 1 - (F - b) / U)); al = float(alpha)
        tot = 0.0
        for v, pv in pmf.items():
            dist = {I0: 1.0}; e = 0.0
            for _ in range(marr):
                nd = {}
                for I, pI in dist.items():
                    outs = []
                    if v > a and I - 1 >= -Lim: outs.append((al, I - 1, a - v))
                    elif v < b and I + 1 <= Lim: outs.append((al, I + 1, v - b))
                    else: outs.append((al, I, 0))
                    if I - 1 >= -Lim: outs += [((1-al)/2*pa, I - 1, a - v), ((1-al)/2*(1-pa), I, 0)]
                    else: outs.append(((1-al)/2, I, 0))
                    if I + 1 <= Lim: outs += [((1-al)/2*pb, I + 1, v - b), ((1-al)/2*(1-pb), I, 0)]
                    else: outs.append(((1-al)/2, I, 0))
                    for pr, I2, x in outs:
                        if pr:
                            nd[I2] = nd.get(I2, 0) + pI * pr; e += pI * pr * x
                dist = nd
            tot += pv * e
        return tot
    rng = random.Random(13)
    deck = [v for v in CARD_VALUES for _ in range(4)]
    al = float(alpha)

    def likelihood(v, outcome, b, a, I, F, U):
        """P(observed arrival outcome | V=v) given quotes and inventory before the arrival."""
        can_sell, can_buy = I - 1 >= -Lim, I + 1 <= Lim
        pa = min(1, max(0, 1 - (a - F) / U)); pb = min(1, max(0, 1 - (F - b) / U))
        l_buy = al * (v > a and can_sell) + (1 - al) / 2 * pa * can_sell
        l_sell = al * (v < b and can_buy) + (1 - al) / 2 * pb * can_buy
        return {"buy": l_buy, "sell": l_sell, "pass": 1 - l_buy - l_sell}[outcome]

    def run(use_flow_posterior):
        diffs = []
        for g in range(6000):
            cards = rng.sample(deck, N); V = sum(cards); I = 0; pnl = 0.0; evs = 0.0
            weight = None  # likelihood of observed flow, per v
            for t in range(N):
                F, U, pmf_cards = info(cards[:t])
                if weight is None or not use_flow_posterior:
                    pmf = pmf_cards
                else:
                    raw = {v: p * weight.get(v, 1.0) for v, p in pmf_cards.items()}
                    z = sum(raw.values()); pmf = {v: x / z for v, x in raw.items()}
                skew = -0.5 * I
                b = math.floor((F + skew - 3) * 2) / 2; a = math.ceil((F + skew + 3) * 2) / 2
                evs += ev_float(pmf, F, b, a, I, U)
                obs = []
                for _ in range(marr):
                    I_before = I
                    outcome = "pass"
                    if rng.random() < al:
                        if V > a and I - 1 >= -Lim: I -= 1; pnl += a - V; outcome = "buy"
                        elif V < b and I + 1 <= Lim: I += 1; pnl += V - b; outcome = "sell"
                    elif rng.random() < 0.5:
                        if I - 1 >= -Lim and rng.random() < min(1, max(0, 1 - (a - F) / U)): I -= 1; pnl += a - V; outcome = "buy"
                    else:
                        if I + 1 <= Lim and rng.random() < min(1, max(0, 1 - (F - b) / U)): I += 1; pnl += V - b; outcome = "sell"
                    obs.append((outcome, I_before))
                # update flow likelihood over all v that remain possible later (support of next card-state)
                support = set(pmf_cards)
                if weight is None:
                    weight = {}
                for v in support:
                    w = weight.get(v, 1.0)
                    for outcome, Ib in obs:
                        w *= likelihood(v, outcome, b, a, Ib, F, U)
                    weight[v] = w
            diffs.append(pnl - evs)
        return mean_se(diffs)
    m0, se0 = run(False)
    m, se = run(True)
    check("MMM: EV computed from cards only is BIASED once flow has been seen (order flow carries information)",
          abs(m0) > 6 * se0, f"bias {m0:+.3f} ± {se0:.3f}")
    diffs = None
    check("MMM whole game: with the flow-updated posterior, E[realized P&L - EV score] = 0 (6000 games, skew policy, L=2)", mc_close(m, se, 0.0),
          f"mean diff {m:+.4f} ± {se:.4f}")
    # Winnable on random deals at the hardest alpha
    ok = True
    for g in range(25):
        cards = rng.sample(deck, N)
        for t in range(N):
            F, Var, counts, m_ = fair_value(cards[:t], N)
            pmf = {k + sum(cards[:t]): p for k, p in sum_pmf(counts, m_).items()}
            best = max(round_ev_nolimit(pmf, F, F - h, F + h, 1, Fr(3, 10), 3, U_of(Var)) for h in [Fr(k, 2) for k in range(1, 33)])
            ok &= best > 0
    check("MMM best quote has positive EV in every round of 25 random deals at alpha=0.3", ok)

    # Full random games: accounting identities hold step by step
    rng = random.Random(6)
    ok_cash = ok_inv = ok_pnl = ok_dec = ok_dec2 = True
    for g in range(3000):
        cards = rng.sample([v for v in CARD_VALUES for _ in range(4)], N)
        V = sum(cards)
        book = Book(["P", "C"])
        trades = []  # (dir, q, price, F_at_trade, round)
        inv_end = []
        Fs = []
        for t in range(N):
            F, _, _, _ = fair_value(cards[:t], N)
            Fs.append(F)
            half = Fr(rng.randint(1, 8), 2)
            skew = Fr(rng.randint(-4, 4), 2)
            b, a = F + skew - half, F + skew + half
            b = Fr(math.floor(b * 2), 2); a = Fr(math.ceil(a * 2), 2)
            if a <= b:
                a = b + Fr(1, 2)
            for _ in range(3):
                I = book.pos["P"]["X"]
                side = rng.choice(["buy", "sell", None])
                if side == "buy" and I + 1 <= 3:
                    book.trade("P", "C", "X", 1, b); trades.append((1, 1, b, F, t))
                elif side == "sell" and I - 1 >= -3:
                    book.trade("C", "P", "X", 1, a); trades.append((-1, 1, a, F, t))
            inv_end.append(book.pos["P"]["X"])
            ok_cash &= book.total_cash() == 0
            ok_inv &= book.total_pos("X") == 0 and abs(book.pos["P"]["X"]) <= 3
        Fs.append(Fr(V))
        pnl = book.cash["P"] + book.pos["P"]["X"] * V
        pnl_c = book.cash["C"] + book.pos["C"]["X"] * V
        ok_pnl &= (pnl + pnl_c == 0)
        direct = sum(d * q * (V - p) for d, q, p, F, t in trades)
        spread = sum(d * q * (F - p) for d, q, p, F, t in trades)
        adverse = sum(d * q * (V - F) for d, q, p, F, t in trades)
        ok_dec &= (pnl == direct == spread + adverse)
        inv_term = sum(inv_end[t] * (Fs[t + 1] - Fs[t]) for t in range(N))
        ok_dec2 &= (pnl == spread + inv_term)
    check("MMM cash conservation: player cash + counterparty cash = 0 after every round (3000 games)", ok_cash)
    check("MMM inventory conservation and |I| <= L at all times", ok_inv)
    check("MMM zero-sum at settlement: P&L(player)+P&L(counterparties)=0", ok_pnl)
    check("MMM P&L = cash + I*V = sum d*q*(V-p) = spread capture + adverse selection", ok_dec)
    check("MMM P&L = spread capture + sum_t I_t*(F_{t+1}-F_t)  (inventory P&L)", ok_dec2)

    # Worked accounting example (GDD sec 9.2): fixed fills
    book = Book(["P", "C"])
    book.trade("C", "P", "X", 1, Fr(37))     # sold at ask 37
    book.trade("P", "C", "X", 1, Fr(33))     # bought at bid 33
    book.trade("C", "P", "X", 1, Fr(41.5))   # sold at 41.5
    V = 44
    pnl = book.cash["P"] + book.pos["P"]["X"] * V
    check("MMM accounting example: cash 45.5, inv -1, V=44 -> P&L +1.5",
          book.cash["P"] == Fr(91, 2) and book.pos["P"]["X"] == -1 and pnl == Fr(3, 2), f"P&L={float(pnl)}")


# ---------------------------------------------------------------------------
# 4. ETF arbitrage
# ---------------------------------------------------------------------------
def etf():
    print("\n=== 04 ETF Arbitrage Challenge ===")
    CU = 10
    Q = {"A": 4, "B": 2, "C": 5}
    K = Fr(20)       # cash component per CU
    Fc, Frd = Fr(3), Fr(3)
    mid = {"A": Fr(50), "B": Fr(120), "C": Fr(30)}
    nav = (sum(Q[i] * mid[i] for i in Q) + K) / CU
    check("ETF NAV example = (4*50+2*120+5*30+20)/10 = 61.0", nav == 61)
    hs = Fr(1, 10)
    bid = {i: mid[i] - hs for i in Q}
    ask = {i: mid[i] + hs for i in Q}
    upper = (sum(Q[i] * ask[i] for i in Q) + K + Fc) / CU
    lower = (sum(Q[i] * bid[i] for i in Q) + K - Frd) / CU
    check("ETF no-arb band example = [60.59, 61.41]", upper == Fr(6141, 100) and lower == Fr(6059, 100),
          f"[{float(lower)}, {float(upper)}]")

    def run_create_arb(etf_bid):
        bk = Book(["P", "MM", "ISS"])
        for i in Q:
            bk.trade("P", "MM", i, Q[i], ask[i])
        # create: deliver basket + cash K + fee, receive CU ETF shares (issuer mints)
        for i in Q:
            bk.pos["P"][i] -= Q[i]; bk.pos["ISS"][i] += Q[i]
        bk.cash["P"] -= K + Fc; bk.cash["ISS"] += K + Fc
        bk.pos["P"]["ETF"] += CU; bk.pos["ISS"]["ETF"] -= CU   # issuer's negative = shares outstanding
        bk.trade("MM", "P", "ETF", CU, etf_bid)
        return bk

    eb = Fr(615, 10)  # ETF bid 61.50 > 61.411
    bk = run_create_arb(eb)
    formula = CU * eb - sum(Q[i] * ask[i] for i in Q) - K - Fc
    flat = all(bk.pos["P"][k] == 0 for k in list(Q) + ["ETF"])
    check("ETF create-arb: realized cash = CU*b_E - sum Q_i a_i - K - F_c = +0.90, player flat",
          flat and bk.cash["P"] == formula == Fr(9, 10), f"{float(formula)}")
    check("ETF create-arb: system cash conserved (P+MM+issuer = 0)", bk.total_cash() == 0)

    def run_redeem_arb(etf_ask):
        bk = Book(["P", "MM", "ISS"])
        bk.trade("P", "MM", "ETF", CU, etf_ask)
        bk.pos["P"]["ETF"] -= CU; bk.pos["ISS"]["ETF"] += CU
        for i in Q:
            bk.pos["P"][i] += Q[i]; bk.pos["ISS"][i] -= Q[i]
        bk.cash["P"] += K - Frd; bk.cash["ISS"] -= K - Frd
        for i in Q:
            bk.trade("MM", "P", i, Q[i], bid[i])
        return bk

    ea = Fr(604, 10)
    bk = run_redeem_arb(ea)
    formula = sum(Q[i] * bid[i] for i in Q) + K - Frd - CU * ea
    flat = all(bk.pos["P"][k] == 0 for k in list(Q) + ["ETF"])
    check("ETF redeem-arb: realized = sum Q_i b_i + K - F_r - CU*a_E = +1.90, flat, cash conserved",
          flat and bk.cash["P"] == formula == Fr(19, 10) and bk.total_cash() == 0, f"{float(formula)}")

    # Exposure x_i = pos_i + pos_ETF*Q_i/CU is zero for basket-vs-ETF hedges
    k = 3
    ok = all(k * Q[i] + (-k * CU) * Fr(Q[i], CU) == 0 for i in Q)
    check("ETF exposure x_i = pos_i + pos_ETF*Q_i/CU is 0 for long k baskets / short k*CU ETF", ok)
    # Random sessions: conservation + create/redeem changes MTM by exactly -fee
    rng = random.Random(7)
    ok_c = ok_p = ok_fee = ok_pnl = True
    for g in range(2000):
        bk = Book(["P", "MM", "ISS"])
        P = {i: Fr(rng.randint(200, 1500), 10) for i in Q}
        fee_paid = Fr(0)
        for t in range(25):
            for i in P:
                P[i] += Fr(rng.randint(-5, 5), 10)
            navt = (sum(Q[i] * P[i] for i in Q) + K) / CU
            etf_mid = navt + Fr(rng.randint(-8, 8), 10)
            marks = dict(P); marks["ETF"] = navt

            def mtm(who):
                return bk.cash[who] + sum(bk.pos[who][k] * marks[k] for k in marks)

            act = rng.choice(["buy", "sell", "create", "redeem", "none"])
            inst = rng.choice(list(Q) + ["ETF"])
            mids = dict(P); mids["ETF"] = etf_mid
            q = rng.randint(1, 15)
            if act == "buy":
                bk.trade("P", "MM", inst, q, mids[inst] + hs)
            elif act == "sell":
                bk.trade("MM", "P", inst, q, mids[inst] - hs)
            elif act == "create" and all(bk.pos["P"][i] >= Q[i] for i in Q):
                before = mtm("P")
                for i in Q:
                    bk.pos["P"][i] -= Q[i]; bk.pos["ISS"][i] += Q[i]
                bk.cash["P"] -= K + Fc; bk.cash["ISS"] += K + Fc
                bk.pos["P"]["ETF"] += CU; bk.pos["ISS"]["ETF"] -= CU
                ok_fee &= (mtm("P") - before == -Fc); fee_paid += Fc
            elif act == "redeem" and bk.pos["P"]["ETF"] >= CU:
                before = mtm("P")
                bk.pos["P"]["ETF"] -= CU; bk.pos["ISS"]["ETF"] += CU
                for i in Q:
                    bk.pos["P"][i] += Q[i]; bk.pos["ISS"][i] -= Q[i]
                bk.cash["P"] += K - Frd; bk.cash["ISS"] -= K - Frd
                ok_fee &= (mtm("P") - before == -Frd); fee_paid += Frd
            ok_c &= bk.total_cash() == 0
            ok_p &= all(bk.total_pos(k) == 0 for k in list(Q) + ["ETF"])
        # Final P&L via ledger equals P&L via trade list identity: sum over all accounts MTM = 0
        tot = sum(bk.cash[w] + sum(bk.pos[w][k] * marks[k] for k in marks) for w in bk.cash)
        ok_pnl &= tot == 0
    check("ETF random sessions: cash conserved across player, market maker, issuer (2000x25 ticks)", ok_c)
    check("ETF random sessions: every instrument's positions net to zero (issuer holds -outstanding)", ok_p)
    check("ETF create/redeem changes player's NAV-marked wealth by exactly minus the fee", ok_fee)
    check("ETF system-wide MTM P&L sums to zero at final marks", ok_pnl)


# ---------------------------------------------------------------------------
# 5. Fermi
# ---------------------------------------------------------------------------
def norm_cdf(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))


def norm_ppf(p):
    lo, hi = -10.0, 10.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if norm_cdf(mid) < p:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def fermi():
    print("\n=== 05 Fermi Estimation ===")

    def point_score(est, lo, hi, emax=1.5):
        e = max(0.0, math.log10(lo / est), math.log10(est / hi))
        return 100 * max(0.0, 1 - e / emax), e

    s2, _ = point_score(2e6, 1e6, 1e6)
    s10, _ = point_score(1e7, 1e6, 1e6)
    s_half, _ = point_score(5e5, 1e6, 1e6)
    check("Fermi point score: factor 2 -> 79.9, factor 10 -> 33.3, symmetric over/under",
          abs(s2 - 79.93) < 0.01 and abs(s10 - 33.33) < 0.01 and close(s2, s_half), f"{s2:.2f}, {s10:.2f}")
    sb, e = point_score(9e5, 8e5, 1.2e6)
    check("Fermi truth band: estimate inside [lo,hi] scores 100", sb == 100 and e == 0)

    alpha = 0.2

    def IS(l, u, x):
        return (u - l) + (2 / alpha) * max(0, l - x) + (2 / alpha) * max(0, x - u)

    # Properness: with belief x ~ N(mu, sd) in log10 space, expected IS minimized at the 10%/90% quantiles
    mu, sd = 6.0, 0.5
    # expected IS in closed form for a normal belief
    def exp_IS(l, u):
        def lower_tail(c):  # E[(c-X)^+]
            z = (c - mu) / sd
            return (c - mu) * norm_cdf(z) + sd * math.exp(-z * z / 2) / math.sqrt(2 * math.pi)

        def upper_tail(c):  # E[(X-c)^+]
            z = (c - mu) / sd
            return (mu - c) * (1 - norm_cdf(z)) + sd * math.exp(-z * z / 2) / math.sqrt(2 * math.pi)
        return (u - l) + (2 / alpha) * lower_tail(l) + (2 / alpha) * upper_tail(u)

    grid = [mu - 2 + k * 0.002 for k in range(2001)]
    l_best = min((exp_IS(l, mu + 1), l) for l in grid if l < mu)[1]
    u_best = min((exp_IS(mu - 1, u), u) for u in grid if u > mu)[1]
    zl, zu = mu + sd * norm_ppf(0.1), mu + sd * norm_ppf(0.9)
    check("Fermi interval score is proper: optimum = 10%/90% belief quantiles", abs(l_best - zl) < 0.003 and abs(u_best - zu) < 0.003,
          f"l*={l_best:.3f} vs {zl:.3f}, u*={u_best:.3f} vs {zu:.3f}")
    # MC cross-check of closed-form expected IS
    rng = random.Random(8)
    xs = [IS(5.5, 6.7, rng.gauss(mu, sd)) for _ in range(200000)]
    m, se = mean_se(xs)
    check("Fermi closed-form E[interval score] matches Monte Carlo", mc_close(m, se, exp_IS(5.5, 6.7)), f"{exp_IS(5.5,6.7):.4f} vs {m:.4f}")
    # Worked example: interval [3e5, 3e6] (log 5.477..6.477), truth 5e6 (6.699)
    l, u, x = math.log10(3e5), math.log10(3e6), math.log10(5e6)
    v = IS(l, u, x)
    pts = 100 * max(0, 1 - v / 3)
    check("Fermi interval example: width 1.0 + 10*0.2218 = 3.218 -> 0 points (miss is costly)", abs(v - 3.2185) < 1e-3 and pts == 0,
          f"IS={v:.4f}")
    l, u = math.log10(1e6), math.log10(1e7)
    v2 = IS(l, u, x)
    check("Fermi interval example 2: [1e6,1e7] contains 5e6 -> IS 1.0 -> 66.7 points", close(v2, 1.0) and abs(100 * (1 - v2 / 3) - 66.667) < 1e-2)


# ---------------------------------------------------------------------------
# 6. Balloon (pump or bank)
# ---------------------------------------------------------------------------
def balloon():
    print("\n=== 06 Balloon Pop ===")
    # Geometric hazard h: plan value n*(1-h)^n; myopic threshold n >= (1-h)/h
    h = 0.1
    vals = [n * (1 - h) ** n for n in range(0, 60)]
    nbest = max(range(60), key=lambda n: (round(vals[n], 12), -n))
    check("Balloon geometric h=0.1: E[n pumps]=n*0.9^n max at n=9 and n=10 (tie, 3.4868)",
          abs(vals[9] - vals[10]) < 1e-12 and abs(vals[9] - 3.4868) < 1e-4 and nbest == 9)

    def dp(hazard, nmax):
        """hazard(n) = P(pop on pump n+1 | survived n). Returns V*(n), policy(n) (True=pump)."""
        V = [0.0] * (nmax + 1)
        pol = [False] * (nmax + 1)
        V[nmax] = nmax  # forced bank at cap
        for n in range(nmax - 1, -1, -1):
            pump = (1 - hazard(n)) * V[n + 1]
            V[n] = max(n, pump)
            pol[n] = pump > n + 1e-12
        return V, pol

    V, pol = dp(lambda n: h, 200)
    stop = pol.index(False)
    check("Balloon geometric: DP optimal stop = 9 = ceil((1-h)/h) (myopic is optimal)", stop == 9 and abs(V[0] - 3.4868) < 1e-4)

    Nn = 32
    V, pol = dp(lambda n: 1 / (Nn - n), Nn - 1)
    stop = pol.index(False)
    planE = [n * (Nn - n) / Nn for n in range(Nn)]
    check("Balloon uniform T~U{1..32}: DP stop = 16, myopic rule n<(N-1)/2, E = 8",
          stop == 16 and abs(V[0] - 8) < 1e-9 and max(planE) == 8)

    # Bayesian mixture: tough h1=0.05, fragile h2=0.25, prior 0.5
    h1, h2, pi0 = 0.03, 0.40, 0.10

    def post(n):
        a = pi0 * (1 - h1) ** n
        b = (1 - pi0) * (1 - h2) ** n
        return a / (a + b)

    def hz(n):
        p = post(n)
        return p * h1 + (1 - p) * h2

    nmax = 150
    V, pol = dp(hz, nmax)
    myopic = [(1 - hz(n)) * (n + 1) > n for n in range(nmax)]
    first_myopic_stop = myopic.index(False)
    dp_pumps_there = pol[first_myopic_stop]
    stop_dp = pol.index(False)
    # value of myopic policy (stop at first myopic stop)
    surv = 1.0
    for n in range(first_myopic_stop):
        surv *= 1 - hz(n)
    v_myopic = first_myopic_stop * surv
    print(f"      mixture: myopic stops at {first_myopic_stop} (EV {v_myopic:.4f}); DP stops at {stop_dp} (EV {V[0]:.4f})")
    check("Balloon mixture (h 0.03/0.40, prior tough 0.1): myopic stops at 3 (EV 0.857) but DP pumps to 33 (EV 1.208)",
          dp_pumps_there and first_myopic_stop == 3 and stop_dp == 33 and abs(v_myopic - 0.857) < 1e-3 and abs(V[0] - 1.2078) < 1e-3)
    # closed form check of posterior by simulation
    rng = random.Random(9)
    surv_tough = surv_all = 0
    for _ in range(400000):
        tough = rng.random() < pi0
        hh = h1 if tough else h2
        if all(rng.random() >= hh for _ in range(6)):
            surv_all += 1
            surv_tough += tough
    p_mc = surv_tough / surv_all
    se = math.sqrt(p_mc * (1 - p_mc) / surv_all)
    check("Balloon mixture posterior P(tough | survived 6) closed form vs MC", mc_close(p_mc, se, post(6)), f"{post(6):.4f} vs {p_mc:.4f}")

    # Performance-difference: V*(0) - V^pi(0) = E[sum of regrets along pi's path]
    V, pol = dp(lambda n: 1 / (Nn - n), Nn - 1)
    hzU = lambda n: 1 / (Nn - n)
    Qp = lambda n: (1 - hzU(n)) * V[n + 1]
    player_stop = 10  # suboptimal player banks at 10
    # value of player's policy
    surv = 1.0
    for n in range(player_stop):
        surv *= 1 - hzU(n)
    v_pi = player_stop * surv
    rng = random.Random(10)
    regs = []
    for _ in range(200000):
        T = rng.randint(1, Nn)
        n, reg = 0, 0.0
        while True:
            act_pump = n < player_stop
            q = Qp(n) if act_pump else n
            reg += V[n] - q
            if not act_pump:
                break
            if n + 1 == T:
                break
            n += 1
        regs.append(reg)
    m, se = mean_se(regs)
    check("Balloon regret score: E[sum of per-decision regret] = V*(0)-V^pi(0)", mc_close(m, se, V[0] - v_pi),
          f"{V[0]-v_pi:.4f} vs MC {m:.4f}")
    check("Balloon example: banking at 10 on U{1..32} has EV 10*22/32 = 6.875, skill 85.9%", close(v_pi, 6.875) and abs(v_pi / V[0] - 0.859375) < 1e-9)


# ---------------------------------------------------------------------------
# 7. Beat the Odds (Kelly)
# ---------------------------------------------------------------------------
def beat_the_odds():
    print("\n=== 07 Beat the Odds ===")

    def G(f, p, b):
        q = 1 - p
        if f >= 1:
            return -math.inf
        return p * math.log(1 + b * f) + q * math.log(1 - f)

    def kelly(p, b):
        return max(0.0, p - (1 - p) / b)

    ok = True
    rng = random.Random(11)
    for _ in range(300):
        p = rng.uniform(0.05, 0.95)
        b = rng.uniform(0.2, 6)
        fs = [k / 10000 for k in range(0, 9999)]
        fnum = max(fs, key=lambda f: G(f, p, b))
        ok &= abs(fnum - kelly(p, b)) < 2e-4
    check("Kelly f* = max(0, p - q/b) maximizes G(f)=p ln(1+bf)+q ln(1-f) (300 random cases)", ok)
    g1 = G(0.2, 0.6, 1)
    g2 = G(0.4, 0.6, 1)
    check("Kelly example p=0.6, even odds: f*=0.2, G=0.020136; 2x Kelly G=-0.002447",
          abs(kelly(0.6, 1) - 0.2) < 1e-12 and abs(g1 - 0.020136) < 1e-6 and abs(g2 + 0.002447) < 1e-6, f"{g1:.6f}, {g2:.6f}")
    # Round points = 100*exp(-regret/0.02)
    pts = lambda f: 100 * math.exp(-(g1 - G(f, 0.6, 1)) / 0.02)
    print(f"      points: Kelly {pts(0.2):.1f}, half-Kelly {pts(0.1):.1f}, zero {pts(0):.1f}, 2x {pts(0.4):.1f}, all-in {0.0}")
    check("Kelly scoring example: half-Kelly ~77.5, no bet ~36.5, 2x Kelly ~32.3",
          abs(pts(0.1) - 77.5) < 0.1 and abs(pts(0) - 36.5) < 0.1 and abs(pts(0.4) - 32.3) < 0.1)
    # half Kelly captures 75% of growth (approx, small edge)
    check("Half-Kelly keeps ~3/4 of Kelly growth (0.0150/0.0201)", abs(G(0.1, 0.6, 1) / g1 - 0.75) < 0.02, f"{G(0.1,0.6,1)/g1:.3f}")
    # Long-run growth: simulated mean log-return per bet ~ G
    rng = random.Random(12)
    xs = [math.log(1 + 0.2) if rng.random() < 0.6 else math.log(0.8) for _ in range(400000)]
    m, se = mean_se(xs)
    check("Kelly: simulated mean log-growth per bet matches G(f*)", mc_close(m, se, g1), f"{m:.5f}")
    # Decimal odds 2.5 -> b=1.5, p=0.5 -> f* = 0.5-0.5/1.5 = 1/6
    check("Kelly example decimal odds 2.5, p=0.5 -> f*=1/6", abs(kelly(0.5, 1.5) - 1 / 6) < 1e-12)
    # Negative edge -> bet 0
    check("Kelly negative edge (p=0.45, even) -> f*=0", kelly(0.45, 1) == 0)
    # Parameter uncertainty: expected G over Beta posterior is maximized at Kelly(posterior mean)
    k, n = 7, 10  # 7 heads of 10, uniform prior -> Beta(8,4), mean 2/3
    a_, b_ = k + 1, n - k + 1
    pmean = a_ / (a_ + b_)
    # E_p[G(f,p,b)] = E[p] ln(1+bf) + (1-E[p]) ln(1-f) (linear in p); verify by quadrature
    def betapdf(x):
        return x ** (a_ - 1) * (1 - x) ** (b_ - 1) / (math.gamma(a_) * math.gamma(b_) / math.gamma(a_ + b_))
    xs_ = [(i + 0.5) / 4000 for i in range(4000)]
    def EG(f, b=1.0):
        return sum(betapdf(x) * G(f, x, b) for x in xs_) / 4000
    fbest = max([i / 1000 for i in range(0, 999)], key=EG)
    check("Kelly with Beta(8,4) posterior: optimum = Kelly at posterior mean 2/3 -> f*=1/3",
          abs(pmean - 2 / 3) < 1e-12 and abs(fbest - (2 * pmean - 1)) < 2e-3, f"{fbest:.3f}")
    # Multi-outcome 'pick one' example: 3 outcomes p=(0.5,0.3,0.2), decimal odds (1.8, 3.6, 4.5)
    ps, ds = [0.5, 0.1, 0.4], [2.2, 12.0, 2.3]
    best = []
    for p, d in zip(ps, ds):
        b = d - 1
        f = kelly(p, b)
        best.append((G(f, p, b), f, p * d - 1))
    check("Kelly rule of thumb G* ~ edge*f*/2 within 6% for A and B", all(abs(g - e * f / 2) / g < 0.06 for g, f, e in best[:2]))
    print("      outcomes (G*, f*, edge p*d-1):", [(round(g, 5), round(f, 4), round(e, 3)) for g, f, e in best])
    check("Kelly pick-one example: A (p=0.5 @2.2, edge 10%) beats B (p=0.1 @12, edge 20%) on growth; C has negative edge",
          max(range(3), key=lambda i: best[i][0]) == 0 and best[1][2] > best[0][2] and best[2][2] < 0)

# ---------------------------------------------------------------------------
# Fixture emission for the TypeScript engine (architecture/07 sec 3)
# Everything below is computed by brute force / the stdlib, never by porting
# the engine's code, so the engine and this file are independent routes.
# ---------------------------------------------------------------------------
import hashlib
import hmac as _hmac
import json
import os


def fr(x):
    x = Fr(x)
    return f"{x.numerator}/{x.denominator}"


# --- RNG reference (GDD 00 sec 4; byte encoding pinned in architecture/03 sec 5)
class RefRng:
    def __init__(self, seed_hex, game):
        self.key = bytes.fromhex(seed_hex)
        self.game = game
        self.counters = {}

    def raw(self, stream):
        i = self.counters.get(stream, 0)
        self.counters[stream] = i + 1
        msg = self.game.encode() + b"\x00" + stream.encode() + b"\x00" + str(i).encode()
        return int.from_bytes(_hmac.new(self.key, msg, hashlib.sha256).digest(), "big")

    def below(self, stream, m):
        lim = (2 ** 256 // m) * m
        while True:
            v = self.raw(stream)
            if v < lim:
                return v % m

    def shuffle(self, stream, xs):
        xs = list(xs)
        for i in range(len(xs) - 1, 0, -1):
            j = self.below(stream, i + 1)
            xs[i], xs[j] = xs[j], xs[i]
        return xs


def emit_rng():
    out = []
    for k in range(3):
        seed = hashlib.sha256(f"trading-arena-fixture-{k}".encode()).hexdigest()
        r = RefRng(seed, "probability_arena")
        raws = [format(r.raw("cards"), "064x") for _ in range(4)]
        r2 = RefRng(seed, "probability_arena")
        below = [{"m": str(m), "values": [str(r2.below("questions", m)) for _ in range(8)]}
                 for m in (2, 6, 52, 1000003, 2 ** 53, 3 * 2 ** 254)]  # drawn in this order; strings keep >2^53 exact
        r3 = RefRng(seed, "make_me_a_market")
        out.append({"seed": seed, "raw": {"game": "probability_arena", "stream": "cards", "values": raws},
                    "below": {"game": "probability_arena", "stream": "questions", "values": below},
                    "shuffle52": {"game": "make_me_a_market", "stream": "cards", "values": r3.shuffle("cards", range(52))}})
    vectors = [  # RFC 4231 test cases 1 and 2 for HMAC-SHA256
        {"key": "0b" * 20, "data": b"Hi There".hex(),
         "mac": "b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7"},
        {"key": b"Jefe".hex(), "data": b"what do ya want for nothing?".hex(),
         "mac": "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843"},
    ]
    for v in vectors:
        assert _hmac.new(bytes.fromhex(v["key"]), bytes.fromhex(v["data"]), hashlib.sha256).hexdigest() == v["mac"]
    sha = [{"data": x.hex(), "digest": hashlib.sha256(x).hexdigest()}
           for x in (b"", b"abc", b"a" * 55, b"a" * 56, b"a" * 64, b"a" * 1000, "₹ 100 ✓".encode())]
    return {"streams": out, "hmac": vectors, "sha256": sha}


# --- Parser and acceptance rules (GDD 01 sec 5, GDD 02 sec 6)
PARSE_INPUTS = [
    "45", "045", "45.0", "-7", "-0", "0.125", "12.5%", "19/12", "38/24", "-3/4", "3/-4", " 3 / 4 ",
    "1,000", "1 000 000", "1098240", "5.", ".5", "15.38%", "100%", "0%", "",
    " ", "--1", "1.2.5", "1/0", "1/2/3", "1.5/2", "1/2%", "50%/2", "+5", ".", "-", "%", "1e3",
    "0x10", "abc", "٣", "−" + "5", "1_000", "12%%", "-.5", "-5%",
]


def emit_parser():
    parse = [{"input": x, "value": (fr(v) if (v := parse_answer(x)) is not None else None)} for x in PARSE_INPUTS]
    mmb = []
    for truth, typed in [(Fr(3, 4) + Fr(5, 6), t) for t in ("19/12", "38/24", "1.5833", "1.58")] + [
            (Fr(45), t) for t in ("45", "45.0", "4", "450%")] + [(Fr(1, 8), t) for t in ("0.125", "12.5%", "1/8", "1/0", "--1", "1.2.5")] + [
            (Fr(-7), "-7"), (Fr(-7), "7")]:
        mmb.append({"kind": "exact", "truth": fr(truth), "input": typed, "accept": mmb_accept("exact", truth, typed)})
    for truth, dp, typed in [(Fr(1, 7), 3, t) for t in ("0.143", "0.142", "0.1429", "0.14", "1/7")] + [
            (Fr(5, 8), 3, t) for t in ("0.625", "0.63", "5/8")] + [(Fr(2, 3), 2, t) for t in ("0.67", "0.66", "0.670")] + [
            (Fr(-5, 8), 2, t) for t in ("-0.62", "-0.63")]:
        mmb.append({"kind": "decimal", "dp": dp, "truth": fr(truth), "input": typed,
                    "accept": mmb_accept("decimal", truth, typed, dp=dp)})
    truth = Fr(473, 10) * Fr(198, 10)
    for typed in ("940", "918", "917", "955", "955.27", "955.28", "936.54", "-936.54"):
        mmb.append({"kind": "approx", "tol": "1/50", "truth": fr(truth), "input": typed,
                    "accept": mmb_accept("approx", truth, typed, tol=Fr(2, 100))})
    pa = []
    truths = [Fr(2, 13), Fr(1, 221), Fr(671, 1296), Fr(5, 36), Fr(1, 3), Fr(17, 4), Fr(161, 36), Fr(1098240),
              Fr(147, 10), Fr(1, 2), Fr(0), Fr(1)]
    for t in truths:
        typed = {f"{t.numerator}/{t.denominator}", f"{2 * t.numerator}/{2 * t.denominator}"}
        for d in range(0, 7):
            q = Fr(10) ** d
            for val in (Fr(math.floor(t * q + Fr(1, 2))) / q, Fr(math.floor(t * q)) / q):
                typed.add(f"{float(val):.{d}f}")
                typed.add(f"{float(val * 100):.{max(d - 2, 0)}f}%")
        for x in sorted(typed):
            pa.append({"truth": fr(t), "input": x, "accept": pa_accept(t, x)})
    return {"parse": parse, "mental_math_accept": mmb, "probability_accept": pa}


# --- Probability Arena templates by brute force (GDD 02 sec 4)
D6 = range(1, 7)
CARDS = [(r, s) for r in range(13) for s in range(4)]  # rank 0 = ace, 10..12 = J Q K; suit 0 hearts, 1 diamonds


def bf_t3(event):
    space = {
        "coin_heads": [(c,) for c in "HT"],
        "die_six": [(d,) for d in D6],
        "die_five_or_six": [(d,) for d in D6],
        "sum_seven": list(product(D6, D6)),
        "double_six": list(product(D6, D6)),
        "ace_with_replacement": CARDS,
    }[event]
    hit = {
        "coin_heads": lambda o: o[0] == "H",
        "die_six": lambda o: o[0] == 6,
        "die_five_or_six": lambda o: o[0] >= 5,
        "sum_seven": lambda o: o[0] + o[1] == 7,
        "double_six": lambda o: o == (6, 6),
        "ace_with_replacement": lambda o: o[0] == 0,
    }[event]
    p = Fr(sum(1 for o in space if hit(o)), len(space))
    # first-step analysis: E = 1 + (1 - p) E  =>  E = 1 / p
    return 1 / p


T4_PRED = {
    "ace": lambda c: c[0] == 0, "king": lambda c: c[0] == 12, "heart": lambda c: c[1] == 0,
    "face": lambda c: c[0] >= 10, "red": lambda c: c[1] in (0, 1),
}


def bf_t7():
    counts = Counter()
    for ms in combinations_with_replacement(range(13), 5):
        c = Counter(ms)
        if max(c.values()) > 4:
            continue
        w = 1
        for k in c.values():
            w *= math.comb(4, k)
        pattern = tuple(sorted(c.values(), reverse=True))
        counts[pattern] += w
    return {"one_pair": counts[(2, 1, 1, 1)], "two_pair": counts[(2, 2, 1)], "three_of_a_kind": counts[(3, 1, 1)],
            "full_house": counts[(3, 2)], "four_of_a_kind": counts[(4, 1)]}


def bf_t11(n):
    # E[k] = expected further rolls having seen k faces; E[n] = 0;  E[k] = 1 + (k/n) E[k] + ((n-k)/n) E[k+1]
    e = Fr(0)
    for k in range(n - 1, -1, -1):
        e = (1 + Fr(n - k, n) * e) / (1 - Fr(k, n))
    return e


def emit_templates():
    t = {}
    t["T1"] = [{"params": {"s": s}, "answer": fr(Fr(sum(1 for a, b in product(D6, D6) if a + b == s), 36))} for s in range(2, 13)]
    t["T2"] = [{"params": {"n": n}, "answer": fr(Fr(sum(1 for r in product(D6, repeat=n) if 6 in r), 6 ** n))} for n in range(2, 7)]
    t["T3"] = [{"params": {"event": e}, "answer": fr(bf_t3(e))} for e in
               ("coin_heads", "die_six", "die_five_or_six", "sum_seven", "double_six", "ace_with_replacement")]
    t4 = []
    for cat, pred in T4_PRED.items():
        hits = sum(1 for a, b in combinations(CARDS, 2) if pred(a) and pred(b))
        t4.append({"params": {"category": cat}, "answer": fr(Fr(hits, math.comb(52, 2)))})
    t["T4"] = t4
    t5 = []
    for prev in (1, 2, 5, 10):
        for sens in (80, 90, 95, 99):
            for fpr in (1, 2, 5, 10):
                pop = 10 ** 6  # natural frequencies, as in the derivation shown to players
                sick = pop * prev // 100
                tp = sick * sens // 100
                fp = (pop - sick) * fpr // 100
                assert sick * sens % 100 == 0 and (pop - sick) * fpr % 100 == 0
                t5.append({"params": {"prevalencePct": prev, "sensitivityPct": sens, "fprPct": fpr}, "answer": fr(Fr(tp, tp + fp))})
    t["T5"] = t5
    t["T6"] = [{"params": {"faces": n}, "answer": fr(Fr(sum(max(a, b) for a in range(1, n + 1) for b in range(1, n + 1)), n * n))}
               for n in (4, 6, 8, 10, 12, 20)]
    t7 = bf_t7()
    t["T7"] = [{"params": {"hand": h}, "answer": fr(v)} for h, v in t7.items()]
    t["T8"] = [{"params": {"n": n}, "answer": fr(Fr(sum(len(set(r)) for r in product(D6, repeat=n)), 6 ** n))} for n in range(2, 8)]
    t9 = []
    for red in range(3, 9):
        for blue in range(3, 9):
            balls = [1] * red + [0] * blue
            for draw in range(2, 6):
                tally = Counter(sum(balls[i] for i in c) for c in combinations(range(red + blue), draw))
                total = math.comb(red + blue, draw)
                for k in range(max(1, draw - blue), min(draw, red) + 1):
                    t9.append({"params": {"red": red, "blue": blue, "draw": draw, "k": k}, "answer": fr(Fr(tally[k], total))})
    t["T9"] = t9
    t10 = []
    for n in (4, 6, 8, 10, 12, 20):
        mean = Fr(n + 1, 2)
        best = max(Fr(sum(v if v >= th else mean for v in range(1, n + 1)), n) for th in range(1, n + 2))
        t10.append({"params": {"faces": n}, "answer": fr(best)})
    t["T10"] = t10
    t["T11"] = [{"params": {"n": n}, "answer": fr(bf_t11(n))} for n in range(2, 13)]
    t12 = []
    for kids in (2, 3):
        fam = list(product("BG", repeat=kids))
        for cond, pred in (("at_least_one_boy", lambda f: "B" in f), ("eldest_is_boy", lambda f: f[0] == "B")):
            given = [f for f in fam if pred(f)]
            t12.append({"params": {"children": kids, "condition": cond},
                        "answer": fr(Fr(sum(1 for f in given if all(x == "B" for x in f)), len(given)))})
    t["T12"] = t12
    return t


def emit_shared():
    def E(ra, rb):
        return 1 / (1 + 10 ** ((rb - ra) / 400))

    rng = random.Random(11)
    grid = []
    for _ in range(50):
        ra, rb = round(rng.uniform(600, 2600), 2), round(rng.uniform(600, 2600), 2)
        s = rng.choice([0, 0.5, 1])
        k = rng.choice([8, 24, 32])
        # floats rounded to 12 dp so libm differences across platforms never change the fixture bytes
        grid.append({"player": ra, "opponent": rb, "s": s, "k": k,
                     "expected": round(E(ra, rb), 12), "delta": round(k * (s - E(ra, rb)), 12)})
    return {
        "elo": {"examples": [{"player": 1600, "opponent": 1400, "expected": round(E(1600, 1400), 12)},
                             {"player": 1500, "opponent": 1700, "s": 1, "k": 24, "delta": round(24 * (1 - E(1500, 1700)), 12)}],
                "grid": grid},
        "probability_scoring": {
            "mc_guess_ev": fr(Fr(1, 4) * 1 - Fr(3, 4) * Fr(1, 3)),
            "exact_time_bonus": {"weight": 3, "tLeftMs": 18000, "questionMs": 60000,
                                 "score": fr(3 * (Fr(1, 2) + Fr(1, 2) * Fr(18000, 60000)))},
        },
    }


# --- Make Me a Market (GDD 03 sec 4-8). Float DPs here are written afresh for the fixtures.
def _mmm_pmf(revealed, N):
    F, Var, counts, m = fair_value(list(revealed), N)
    pmf = {k + sum(revealed): p for k, p in sum_pmf(counts, m).items()}
    return F, Var, pmf


def _mmm_U(var):
    return Fr(round(math.sqrt(var) * 2), 2)


def _mmm_ev_dp(pmf, F, U, b, a, I0, L, alpha, marr):
    """EV of one round by brute force over v and every arrival path (floats)."""
    F, U, b, a, alpha = float(F), float(U), float(b), float(a), float(alpha)
    pa = min(1.0, max(0.0, 1 - (a - F) / U)); pb = min(1.0, max(0.0, 1 - (F - b) / U))
    tot = 0.0
    for v, pv in pmf.items():
        def rec(k, I):
            if k == marr:
                return 0.0
            e = 0.0
            # informed
            if v > a and I - 1 >= -L: e += alpha * ((a - v) + rec(k + 1, I - 1))
            elif v < b and I + 1 <= L: e += alpha * ((v - b) + rec(k + 1, I + 1))
            else: e += alpha * rec(k + 1, I)
            h = (1 - alpha) / 2
            if I - 1 >= -L: e += h * (pa * ((a - v) + rec(k + 1, I - 1)) + (1 - pa) * rec(k + 1, I))
            else: e += h * rec(k + 1, I)
            if I + 1 <= L: e += h * (pb * ((v - b) + rec(k + 1, I + 1)) + (1 - pb) * rec(k + 1, I))
            else: e += h * rec(k + 1, I)
            return e
        tot += float(pv) * rec(0, I0)
    return tot


def _mmm_lik(v, outcome, b, a, I, F, U, L, alpha):
    can_sell, can_buy = I - 1 >= -L, I + 1 <= L
    pa = min(1, max(0, 1 - (a - F) / U)); pb = min(1, max(0, 1 - (F - b) / U))
    lb = (alpha * (v > a) + (1 - alpha) / 2 * pa) * can_sell
    ls = (alpha * (v < b) + (1 - alpha) / 2 * pb) * can_buy
    return {"buy": lb, "sell": ls, "pass": 1 - lb - ls}[outcome]


def _mmm_posterior(cards, N, history, L, alpha):
    """history: list of (t, b, a, [(outcome, inv_before), ...]) for closed rounds."""
    t = len(cards)
    F, Var, pmf = _mmm_pmf(cards, N)
    w = {}
    for v in pmf:
        x = 1.0
        for (r, b, a, obs) in history:
            Fr_, Vr_, _ = _mmm_pmf(cards[:r], N)
            for outcome, Ib in obs:
                x *= _mmm_lik(v, outcome, float(b), float(a), Ib, float(Fr_), float(_mmm_U(Vr_)), L, float(alpha))
        w[v] = float(pmf[v]) * x
    z = sum(w.values())
    return {v: x / z for v, x in w.items()}


def _r12(x):
    return round(float(x), 12)


def emit_mmm():
    N = 5
    out = {}
    out["info"] = []
    for rev in ([], [13], [1, 13], [7, 7, 7], [2, 5, 9, 12], [13, 2, 7, 9]):
        F, Var, pmf = _mmm_pmf(rev, N)
        out["info"].append({"revealed": rev, "fair": fr(F), "variance": fr(Var), "u": float(_mmm_U(Var)),
                            "pmf": {str(k): fr(v) for k, v in sorted(pmf.items())}})
    F8, V8, _ = _mmm_pmf([], 8)
    out["info8"] = {"fair": fr(F8), "variance": fr(V8), "u": float(_mmm_U(V8))}
    # exact round EV with a binding limit (the DP case checked against Monte Carlo above)
    F, Var, pmf = _mmm_pmf([13, 2], N)
    cases = []
    for (b, a, I0, L, al, m, U) in [(Fr(77, 2), Fr(83, 2), 2, 3, Fr(1, 5), 3, Fr(6)),
                                    (Fr(77, 2), Fr(83, 2), -3, 3, Fr(3, 10), 4, Fr(6)),
                                    (Fr(36), Fr(45), 0, 1, Fr(1, 10), 3, Fr(7)),
                                    (Fr(41), Fr(42), 4, 5, Fr(1, 5), 3, Fr(7))]:
        cases.append({"revealed": [13, 2], "bid": float(b), "ask": float(a), "inv0": I0, "limit": L,
                      "alphaTenths": int(al * 10), "arrivals": m, "u": float(U),
                      "ev": fr(round_ev_exact(pmf, F, b, a, 1, I0, L, al, m, U))})
    out["roundEv"] = cases
    # round-1 Standard table (GDD 03 sec 7) and best symmetric half-widths by round
    F0, V0, pmf0 = _mmm_pmf([], N)
    U0 = _mmm_U(V0)
    out["round1"] = [{"bid": float(F0 - h), "ask": float(F0 + h), "ev": fr(round_ev_nolimit(pmf0, F0, F0 - h, F0 + h, 1, Fr(1, 5), 3, U0))}
                     for h in (Fr(1), Fr(2), Fr(9, 2), Fr(7))]
    # full-grid benchmark, round 1 Standard, flat inventory (limit 5 cannot bind in 3 arrivals)
    Ff, Uf = float(F0), float(U0)
    best = None
    pm = [(v, float(p)) for v, p in pmf0.items()]
    W = 2 * Uf
    lo, hi = max(0.0, math.floor((min(pmf0) - W) * 2) / 2), math.ceil((max(pmf0) + W) * 2) / 2
    b = lo
    while b <= hi:
        a = b + 0.5
        while a <= b + W and a <= 13 * N + 5:
            pa = min(1, max(0, 1 - (a - Ff) / Uf)); pb = min(1, max(0, 1 - (Ff - b) / Uf))
            up = sum(p * max(0, v - a) for v, p in pm); dn = sum(p * max(0, b - v) for v, p in pm)
            e = 3 * (-0.2 * (up + dn) + 0.4 * ((a - Ff) * pa + (Ff - b) * pb))
            if best is None or e > best[0] + 1e-12:
                best = (e, b, a)
            a += 0.5
        b += 0.5
    out["benchmarkRound1"] = {"ev": _r12(best[0]), "bid": best[1], "ask": best[2]}
    # full-grid benchmark with a binding limit: Hard alpha, L=1, I0=+1, round 5 of a deal
    rev = [13, 2, 7, 9]
    Fb, Vb, pmfb = _mmm_pmf(rev, N)
    Ub = float(_mmm_U(Vb)); W = 2 * Ub
    best = None
    lo, hi = max(0.0, math.floor((min(pmfb) - W) * 2) / 2), math.ceil((max(pmfb) + W) * 2) / 2
    b = lo
    while b <= hi:
        a = b + 0.5
        while a <= b + W and a <= 13 * N + 5:
            e = _mmm_ev_dp(pmfb, Fb, Ub, b, a, 1, 1, Fr(3, 10), 3)
            if best is None or e > best[0] + 1e-12:
                best = (e, b, a)
            a += 0.5
        b += 0.5
    out["benchmarkLimit"] = {"revealed": rev, "inv0": 1, "limit": 1, "alphaTenths": 3, "arrivals": 3,
                             "ev": _r12(best[0]), "bid": best[1], "ask": best[2]}
    # order flow is information: posterior and EV after a scripted history (L=2, alpha 0.2)
    cards = [13, 2, 7, 9, 4]
    hist = [(0, 31, 39, [("buy", 0), ("buy", -1), ("pass", -2)]),
            (1, 38, 43, [("sell", -2), ("pass", -1), ("buy", -1)]),
            (2, 36.5, 41, [("pass", -2), ("sell", -2), ("sell", -1)])]
    rounds = []
    for t in range(4):
        h = [x for x in hist if x[0] < t]
        post = _mmm_posterior(cards[:t], N, h, 2, Fr(1, 5))
        F, Var, _ = _mmm_pmf(cards[:t], N)
        mean = sum(v * p for v, p in post.items())
        inv0 = [0, -2, -1, 0][t]
        b, a = (h_ := [x for x in hist if x[0] == t]) and (h_[0][1], h_[0][2]) or (37, 42)
        rounds.append({"t": t, "flowFair": _r12(mean), "inv0": inv0, "bid": b, "ask": a,
                       "ev": _r12(_mmm_ev_dp(post, F, _mmm_U(Var), b, a, inv0, 2, Fr(1, 5), 3))})
    out["flow"] = {"cards": cards, "limit": 2, "alphaTenths": 2, "arrivals": 3,
                   "history": [{"t": t, "bid": b, "ask": a, "obs": [{"outcome": o, "invBefore": i} for o, i in obs]}
                               for t, b, a, obs in hist], "rounds": rounds}
    # seeded games end to end (draw spec of the module docstring in game.ts), Standard level
    games = []
    for k in range(3):
        seed = hashlib.sha256(f"trading-arena-mmm-{k}".encode()).hexdigest()
        r = RefRng(seed, "make_me_a_market")
        deal = r.shuffle("cards", range(52))[:N]
        vals = [i // 4 + 1 for i in deal]
        V = sum(vals)
        L, al, marr = 5, Fr(1, 5), 3
        I, C = 0, Fr(0)
        hist, fills, evs = [], [], 0.0
        spread = adverse = Fr(0)
        inv_end, Fs = [], []
        for t in range(N):
            F, Var, _ = _mmm_pmf(vals[:t], N)
            U = _mmm_U(Var)
            Fs.append(F)
            skew = -Fr(1, 2) * I
            b = Fr(math.floor((F + skew - 3) * 2), 2); a = Fr(math.ceil((F + skew + 3) * 2), 2)
            post = _mmm_posterior(vals[:t], N, hist, L, al)
            evs += _mmm_ev_dp(post, F, U, b, a, I, L, al, marr)
            obs = []
            for _ in range(marr):
                informed = r.below("arrivals", 10) < 2
                wants = "buy" if r.below("arrivals", 2) == 0 else "sell"
                u = Fr(r.raw("noise_tolerance"), 2 ** 256) * U
                Ib = I
                out_ = "pass"
                if informed:
                    if V > a and I - 1 >= -L: out_ = "buy"
                    elif V < b and I + 1 <= L: out_ = "sell"
                elif wants == "buy":
                    if I - 1 >= -L and a - F <= u: out_ = "buy"
                elif I + 1 <= L and F - b <= u:
                    out_ = "sell"
                if out_ == "buy":
                    I -= 1; C += a; spread += -(F - a); adverse += -(V - F)
                elif out_ == "sell":
                    I += 1; C -= b; spread += F - b; adverse += V - F
                obs.append((out_, Ib))
                fills.append(out_)
            hist.append((t, b, a, obs))
            inv_end.append(I)
        Fs.append(Fr(V))
        inv_pnl = sum(inv_end[t] * (Fs[t + 1] - Fs[t]) for t in range(N))
        pnl = C + I * V
        assert pnl == spread + adverse == spread + inv_pnl
        games.append({"seed": seed, "deal": deal, "value": V, "outcomes": fills, "cash": fr(C), "inv": I,
                      "pnl": fr(pnl), "spreadCapture": fr(spread), "adverseSelection": fr(adverse),
                      "inventoryPnl": fr(inv_pnl), "evScore": _r12(evs)})
    out["games"] = games
    return out


# --- Balloon Pop benchmark (GDD 06 sec 4) by backward induction, independent of the engine
def emit_balloon():
    def dp(hazard, nmax):
        V = [0.0] * (nmax + 1)
        pol = [False] * (nmax + 1)
        V[nmax] = nmax
        for n in range(nmax - 1, -1, -1):
            pump = (1 - hazard(n)) * V[n + 1]
            V[n] = max(n, pump)
            pol[n] = pump > n + 1e-12
        return V, pol

    def mix(n):
        a = 0.1 * 0.97 ** n
        b = 0.9 * 0.60 ** n
        p = a / (a + b)
        return p * 0.03 + (1 - p) * 0.40

    levels = {1: (lambda n: 0.1, 60), 2: (lambda n: 1 / (32 - n), 31), 3: (mix, 150)}
    out = {}
    for lvl, (hz, nmax) in levels.items():
        V, pol = dp(hz, nmax)
        myopic = [(1 - hz(n)) * (n + 1) > n for n in range(nmax)]
        out[str(lvl)] = {"v0": round(V[0], 12), "optimalStop": pol.index(False),
                         "myopicStop": myopic.index(False) if False in myopic else nmax,
                         "value": [round(v, 12) for v in V[:41]]}
    # GDD 06 sec 5 example: always bank at 10 on U{1..32}: V^pi = 6.875, expected regret 1.125, skill 0.859375
    V, _ = dp(levels[2][0], 31)
    surv = 1.0
    for n in range(10):
        surv *= 1 - 1 / (32 - n)
    out["bankAt10Level2"] = {"vPi": round(10 * surv, 12), "expectedRegret": round(V[0] - 10 * surv, 12),
                             "skill": round(10 * surv / V[0], 12)}
    return out



# --- Beat the Odds (GDD 07 sec 3-5): Kelly numbers by brute-force grid search, not the closed form
def emit_odds():
    def G(f, p, b):
        if f >= 1:
            return -math.inf
        return p * math.log(1 + b * f) + (1 - p) * math.log(1 - f)

    def argmax_grid(p, b):
        fs = [k / 100000 for k in range(0, 99999)]
        return max(fs, key=lambda f: G(f, p, b))

    rng = random.Random(21)
    grid = []
    for _ in range(40):
        p, b = round(rng.uniform(0.05, 0.95), 4), round(rng.uniform(0.2, 6), 4)
        f = argmax_grid(p, b)
        grid.append({"p": p, "b": b, "fGrid": f, "gAtGrid": round(G(f, p, b), 12)})
    g1 = G(0.2, 0.6, 1)
    pts = {name: round(100 * math.exp(-(g1 - G(f, 0.6, 1)) / 0.02), 9) if f < 1 else 0.0
           for name, f in (("kelly", 0.2), ("half", 0.1), ("pass", 0.0), ("double", 0.4), ("allIn", 1.0))}
    pick = [{"p": p, "d": d, "f": round(max(0.0, p - (1 - p) / (d - 1)), 12),
             "g": round(G(max(0.0, p - (1 - p) / (d - 1)), p, d - 1), 12)} for p, d in ((0.5, 2.2), (0.1, 12.0), (0.4, 2.3))]
    return {"grid": grid, "evenOdds60": {"g": round(g1, 12), "gDouble": round(G(0.4, 0.6, 1), 12), "points": pts},
            "pickOne": pick, "posteriorMean7of10": fr(Fr(7 + 1, 10 + 2))}


def emit_fermi():
    def point(x, lo, hi):
        e = max(0.0, math.log10(lo / x), math.log10(x / hi))
        return {"x": x, "lo": lo, "hi": hi, "e": round(e, 12), "points": round(100 * max(0.0, 1 - e / 1.5), 9)}

    def interval(L, U, lo, hi):
        l, u, ylo, yhi = math.log10(L), math.log10(U), math.log10(lo), math.log10(hi)
        miss = 10 * max(0.0, ylo - u) + 10 * max(0.0, l - yhi)
        s = (u - l) + miss
        return {"L": L, "U": U, "lo": lo, "hi": hi, "is": round(s, 12),
                "points": round(100 * max(0.0, 1 - s / 3), 9), "hit": l <= yhi and u >= ylo}

    pts = [point(2e6, 1e6, 1e6), point(1e7, 1e6, 1e6), point(5e5, 1e6, 1e6), point(9e5, 8e5, 1.2e6),
           point(3.3e8, 1e6, 1e6), point(1.5e6, 1e6, 2e6), point(0.5, 1, 1), point(3e17, 1e17, 2e17)]
    ivs = [interval(1e6, 1e7, 5e6, 5e6), interval(3e5, 3e6, 5e6, 5e6), interval(5e6, 5e6, 5e6, 5e6),
           interval(1e3, 1e9, 5e6, 5e6), interval(1e5, 2e5, 1.6e5, 1.7e5), interval(2e5, 4e5, 1.6e5, 1.7e5),
           interval(1e4, 1e5, 1.6e5, 1.7e5), interval(1.65e5, 1.65e5, 1.6e5, 1.7e5)]
    return {"point": pts, "interval": ivs}


def emit(dirpath):
    os.makedirs(dirpath, exist_ok=True)
    files = {"rng.json": emit_rng(), "parser.json": emit_parser(),
             "probability_templates.json": emit_templates(), "shared.json": emit_shared(),
             "make_me_a_market.json": emit_mmm(), "balloon.json": emit_balloon(),
             "beat_the_odds.json": emit_odds(), "fermi.json": emit_fermi()}
    for name, data in files.items():
        with open(os.path.join(dirpath, name), "w", encoding="utf-8") as f:
            json.dump({"generatedBy": "oracle/verify_gdd.py", **data}, f, indent=1, ensure_ascii=False, sort_keys=True)
            f.write("\n")
        print(f"[EMIT] {os.path.join(dirpath, name)}")


def main():
    args = sys.argv[1:]
    if args and args[0] in ("--emit", "--emit-only"):
        if len(args) != 2:
            sys.exit("usage: verify_gdd.py [--emit DIR | --emit-only DIR]")
        emit(args[1])
        if args[0] == "--emit-only":
            return
    shared()
    mental_math()
    probability_arena()
    make_me_a_market()
    etf()
    fermi()
    balloon()
    beat_the_odds()
    n_fail = sum(1 for _, ok in RESULTS if not ok)
    print(f"\n{len(RESULTS)} checks, {len(RESULTS) - n_fail} passed, {n_fail} failed")
    sys.exit(1 if n_fail else 0)


if __name__ == "__main__":
    main()
