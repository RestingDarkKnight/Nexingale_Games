#!/usr/bin/env python3
"""
Play track: independent checks of the game maths (Build phase, Dec 2026).

NOT game code. Re-derives the numbers the engine's tests and simulations rely on, by a second route:

  1. Daily Number Puzzle: re-solves every puzzle in packages/engine/fixtures/oracle/
     daily_number_puzzles.json with a different search (recursive pairwise reduction over lists,
     the classic numbers-game search) and checks the target is reachable with exactly `par` tiles
     and not with fewer, and that the engine's printed solution evaluates to the target.
  2. Higher or Lower, Counter mode (one suit, 12 calls): EXACT expected wins by dynamic programming
     over (current card, unseen set), for the card-counting call and for the no-counting rule.
     The engine's 5,000-round simulation must land within 4 standard errors.
  3. Price Guess: the closed-form expected points of a log-normal guesser against a seeded
     Monte Carlo, and the documented points table.

Run:   python3 -I oracle/play_track_check.py
Exit code 0 = every check passed. Stdlib only.
"""
import json
import math
import os
import random
import sys
from fractions import Fraction as Fr
from functools import lru_cache

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RESULTS = []


def check(name, ok, detail=""):
    RESULTS.append((name, bool(ok)))
    print(f"[{'PASS' if ok else 'FAIL'}] {name}" + (f"  ({detail})" if detail else ""))


def section(title):
    print("\n" + "=" * 78 + "\n" + title + "\n" + "=" * 78)


# -------------------------------------------------------------------------- 1. Daily Number

def reachable_min_tiles(tiles, target):
    """Fewest tiles reaching target, by recursive reduction of the list (positive integers only)."""
    best = [None]
    seen = set()

    def rec(nums, used):
        key = (tuple(sorted(nums)), used)
        if key in seen:
            return
        seen.add(key)
        # nums holds (value, tiles_in_value)
        for v, t in nums:
            if v == target and (best[0] is None or t < best[0]):
                best[0] = t
        n = len(nums)
        for i in range(n):
            for j in range(i + 1, n):
                (a, ta), (b, tb) = nums[i], nums[j]
                rest = [nums[k] for k in range(n) if k != i and k != j]
                outs = {a + b, a * b}
                if a != b:
                    outs.add(abs(a - b))
                if b and a % b == 0:
                    outs.add(a // b)
                if a and b % a == 0:
                    outs.add(b // a)
                for v in outs:
                    if v > 0:
                        rec(rest + [(v, ta + tb)], used + 1)

    rec([(v, 1) for v in tiles], 0)
    return best[0]


def evaluate(expr):
    """Evaluates the engine's solution string with integer-only steps; returns (value, tiles)."""
    s = expr.replace("×", "*").replace("÷", "/").replace("−", "-")
    tokens, num = [], ""
    for ch in s:
        if ch.isdigit():
            num += ch
            continue
        if num:
            tokens.append(int(num))
            num = ""
        if ch in "+-*/()":
            tokens.append(ch)
    if num:
        tokens.append(int(num))
    pos = [0]
    tiles = []

    def step(a, op, b):
        v = Fr(a)
        v = v + b if op == "+" else v - b if op == "-" else v * b if op == "*" else v / b
        assert v.denominator == 1 and v > 0, f"bad step {a}{op}{b}"
        return int(v)

    def atom():
        t = tokens[pos[0]]
        pos[0] += 1
        if t == "(":
            v = add()
            pos[0] += 1
            return v
        tiles.append(t)
        return t

    def mul():
        v = atom()
        while pos[0] < len(tokens) and tokens[pos[0]] in ("*", "/"):
            op = tokens[pos[0]]
            pos[0] += 1
            v = step(v, op, atom())
        return v

    def add():
        v = mul()
        while pos[0] < len(tokens) and tokens[pos[0]] in ("+", "-"):
            op = tokens[pos[0]]
            pos[0] += 1
            v = step(v, op, mul())
        return v

    return add(), tiles


def daily_number():
    section("1. Daily Number Puzzle: re-solve the engine's first 120 daily puzzles")
    path = os.path.join(ROOT, "packages/engine/fixtures/oracle/daily_number_puzzles.json")
    with open(path, encoding="utf8") as f:
        data = json.load(f)
    puzzles = data["puzzles"]
    bad_par, bad_sol, bad_range = [], [], []
    for p in puzzles:
        m = reachable_min_tiles(p["tiles"], p["target"])
        if m != p["par"]:
            bad_par.append((p["day"], m, p["par"]))
        v, used = evaluate(p["solution"])
        left = list(p["tiles"])
        ok_tiles = True
        for t in used:
            if t in left:
                left.remove(t)
            else:
                ok_tiles = False
        if v != p["target"] or len(used) != p["par"] or not ok_tiles:
            bad_sol.append(p["day"])
        if not (101 <= p["target"] <= 499) or len(p["tiles"]) != 5:
            bad_range.append(p["day"])
    check("par = fewest tiles, by an independent search", not bad_par, f"{len(puzzles)} puzzles; mismatches {bad_par[:3]}")
    check("printed solution evaluates to the target with par tiles from the board", not bad_sol, str(bad_sol[:3]))
    check("targets in 101..499, five tiles", not bad_range)
    pars = {}
    for p in puzzles:
        pars[p["par"]] = pars.get(p["par"], 0) + 1
    check("difficulty mix covers par 3, 4 and 5", set(pars) == {3, 4, 5}, f"{dict(sorted(pars.items()))}")
    days = [p["day"] for p in puzzles]
    check("one puzzle per consecutive day, no duplicates", len(set(days)) == len(days) and days == sorted(days))


# -------------------------------------------------------------------------- 2. Higher or Lower

def higher_lower():
    section("2. Higher or Lower, Counter mode: exact expected wins by DP")
    ranks = list(range(2, 15))  # one suit, 2..A
    CALLS = 12

    def make(strategy):
        @lru_cache(maxsize=None)
        def ev(cur, unseen, calls_left):
            """Expected wins from here; `unseen` is a frozenset of ranks."""
            if calls_left == 0 or not unseen:
                return Fr(0)
            hi = sum(1 for r in unseen if r > cur)
            lo = sum(1 for r in unseen if r < cur)
            if strategy == "count":
                call = "h" if hi >= lo else "l"
            else:
                call = "h" if cur <= 8 else "l"
            n = len(unseen)
            total = Fr(0)
            for nxt in unseen:
                win = (nxt > cur and call == "h") or (nxt < cur and call == "l")
                total += (Fr(1) if win else Fr(0)) + ev(nxt, unseen - {nxt}, calls_left - 1)
            return total / n

        return ev

    def expected(strategy):
        ev = make(strategy)
        full = frozenset(ranks)
        return sum(ev(c, full - {c}, CALLS) for c in ranks) / len(ranks)

    e_count = expected("count") / CALLS
    e_naive = expected("naive") / CALLS
    print(f"   exact win rate per call: counting {float(e_count):.5f}, no counting {float(e_naive):.5f}")
    # Engine simulation (higher-lower.test.ts, 5,000 rounds × 12 calls), recorded 10 Dec 2026.
    sim = {"count": 0.8101333, "naive": 0.7700167}
    se = math.sqrt(0.81 * 0.19 / (5000 * 12)) * 2  # calls within a round are correlated: ×2 margin
    check("engine counting sim within 4 SE of exact", abs(sim["count"] - float(e_count)) < 4 * se,
          f"sim {sim['count']:.4f} vs exact {float(e_count):.4f}, SE~{se:.4f}")
    check("engine no-counting sim within 4 SE of exact", abs(sim["naive"] - float(e_naive)) < 4 * se,
          f"sim {sim['naive']:.4f} vs exact {float(e_naive):.4f}")
    check("counting adds at least 3 points of win rate in Counter mode", float(e_count - e_naive) > 0.03,
          f"+{100 * float(e_count - e_naive):.2f} pts")


# -------------------------------------------------------------------------- 3. Price Guess

def points_for(g, p):
    return round(100 * max(0.0, 1 - abs(math.log2(g / p))))


def price_guess():
    section("3. Price Guess: scoring table and log-normal guessers")
    table = {(100, 100): 100, (110, 100): 86, (125, 100): 68, (75, 100): 58, (200, 100): 0, (50, 100): 0}
    check("points table matches the engine's documented values",
          all(points_for(g, p) == v for (g, p), v in table.items()))
    rng = random.Random(20261210)
    rows = []
    ok = True
    for sigma in (0.25, 0.5, 1.0, 2.0):
        exact = 100 * (math.erf(1 / (sigma * math.sqrt(2)))
                       - sigma * math.sqrt(2 / math.pi) * (1 - math.exp(-1 / (2 * sigma * sigma))))
        n = 200_000
        mc = sum(max(0.0, 1 - abs(sigma * rng.gauss(0, 1))) for _ in range(n)) * 100 / n
        rows.append((sigma, exact, mc))
        ok &= abs(exact - mc) < 0.3
    for sigma, exact, mc in rows:
        print(f"   sigma {sigma:>4} (log2 units): exact {exact:6.2f}  Monte Carlo {mc:6.2f}")
    check("closed form agrees with Monte Carlo (200k draws per sigma)", ok)
    # Engine simulation (price-guess.test.ts, 2,000 rounds of 8 items), recorded 10 Dec 2026.
    engine = {0.25: 79.95, 0.5: 60.90, 1.0: 36.96, 2.0: 19.43}
    check("engine simulation within 1.2 points of the closed form",
          all(abs(engine[s] - e) < 1.2 for s, e, _ in rows))


def main():
    daily_number()
    higher_lower()
    price_guess()
    failed = [n for n, ok in RESULTS if not ok]
    print(f"\n{len(RESULTS) - len(failed)}/{len(RESULTS)} checks passed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
