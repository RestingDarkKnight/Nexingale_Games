import { spawnSync } from 'node:child_process';

import { describe, expect, it } from 'vitest';

import { gameById } from '@/lib/games';

import { isRight, parseAnswer } from './answer';
import { CODE_PROBLEMS, type CodeTest } from './code-problems';
import { judge } from './judge';
import { LESSON_GROUPS, LESSONS, lessonAnswerRight } from './lessons';
import { PY_HARNESS, readPyOutput } from './py-judge';
import { PUZZLES, puzzleById, puzzlePoints } from './puzzles';
import { EMPTY_DESK, markPuzzle } from './store';
import { WIRE } from './wire';

describe('answers', () => {
  it('reads fractions, decimals, percents and rupees', () => {
    expect(parseAnswer('1/4')).toBe(0.25);
    expect(parseAnswer('25%')).toBe(0.25);
    expect(parseAnswer(' ₹1,200 ')).toBe(1200);
    expect(parseAnswer('-200')).toBe(-200);
    expect(parseAnswer('abc')).toBeNaN();
    expect(parseAnswer('1/0')).toBeNaN();
  });
  it('needs whole numbers exactly and others within 1.5%', () => {
    expect(isRight('6', 6)).toBe(true);
    expect(isRight('6.01', 6)).toBe(false);
    expect(isRight('0.306', 11 / 36)).toBe(true);
    expect(isRight('11/36', 11 / 36)).toBe(true);
    expect(isRight('0.3', 11 / 36)).toBe(false);
    expect(isRight('0', 1 / 221)).toBe(false);
  });
});

/** Independent checks of every puzzle answer: exact maths or a seeded simulation. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);

const CHECKS: Record<string, () => number> = {
  'big-six': () => {
    let n = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a === 6 || b === 6) n++;
    return n / 36;
  },
  'wait-for-six': () => 6,
  'two-heads': () => {
    const r = rng(1);
    let total = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) {
      let run = 0;
      let flips = 0;
      while (run < 2) {
        flips++;
        run = r() < 0.5 ? run + 1 : 0;
      }
      total += flips;
    }
    return total / N;
  },
  'head-then-tail': () => {
    const r = rng(2);
    let total = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) {
      let prevH = false;
      let flips = 0;
      for (;;) {
        flips++;
        const h = r() < 0.5;
        if (prevH && !h) break;
        prevH = h;
      }
      total += flips;
    }
    return total / N;
  },
  'reroll-once': () => {
    let v = 3.5;
    let s = 0;
    for (let f = 1; f <= 6; f++) s += Math.max(f, v);
    v = s / 6;
    return v;
  },
  'reroll-twice': () => {
    let v = 3.5;
    for (let k = 0; k < 2; k++) {
      let s = 0;
      for (let f = 1; f <= 6; f++) s += Math.max(f, v);
      v = s / 6;
    }
    return v;
  },
  'rare-test': () => (0.01 * 0.99) / (0.01 * 0.99 + 0.99 * 0.01),
  'one-is-a-boy': () => 1 / 3,
  'snapped-stick': () => {
    const r = rng(3);
    let ok = 0;
    const N = 400_000;
    for (let i = 0; i < N; i++) {
      const a = r();
      const b = r();
      const [x, y] = a < b ? [a, b] : [b, a];
      if (x < 0.5 && y - x < 0.5 && 1 - y < 0.5) ok++;
    }
    return ok / N;
  },
  'shared-birthday': () => {
    let p = 1;
    for (let n = 1; ; n++) {
      p *= (365 - n + 1) / 365;
      if (1 - p > 0.5) return n;
    }
  },
  'all-six-faces': () => [1, 2, 3, 4, 5, 6].reduce((s, k) => s + 6 / k, 0),
  'ants-triangle': () => 2 / 8,
  'two-aces': () => (4 / 52) * (3 / 51),
  'reach-ten': () => {
    // Solve p_i = (p_{i-1} + p_{i+1}) / 2 numerically by iteration.
    const p: number[] = Array.from({ length: 11 }, (_, i) => (i === 10 ? 1 : 0));
    for (let it = 0; it < 20_000; it++)
      for (let i = 1; i < 10; i++) p[i] = ((p[i - 1] ?? 0) + (p[i + 1] ?? 0)) / 2;
    return p[3] ?? 0;
  },
  'max-of-two': () => {
    let s = 0;
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) s += Math.max(a, b);
    return s / 36;
  },
  'grid-paths': () => choose(8, 4),
  'hundred-doors': () => {
    const open = Array.from({ length: 101 }, () => false);
    for (let k = 1; k <= 100; k++) for (let d = k; d <= 100; d += k) open[d] = !open[d];
    return open.filter(Boolean).length;
  },
  'fast-horses': () => 7,
  'clock-hands': () => {
    // Overlaps at t = 12k/11 hours, k = 0..10 within [0, 12).
    let n = 0;
    for (let k = 0; (12 * k) / 11 < 12; k++) n++;
    return n;
  },
  'down-up': () => 100 * (200 * 0.9 * 1.1 - 200),
  'round-trip': () => 10 * (101 - 99),
  'kelly-sixty': () => {
    let best = 0;
    let arg = 0;
    for (let f = 0; f < 1; f += 0.001) {
      const g = 0.6 * Math.log(1 + f) + 0.4 * Math.log(1 - f);
      if (g > best) {
        best = g;
        arg = f;
      }
    }
    return arg;
  },
  'ace-ticket': () => (1000 * 4) / 52,
  'wrong-envelopes': () => {
    const r = rng(4);
    let total = 0;
    const N = 100_000;
    for (let i = 0; i < N; i++) {
      const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      for (let j = 9; j > 0; j--) {
        const k = Math.floor(r() * (j + 1));
        [a[j], a[k]] = [a[k] ?? 0, a[j] ?? 0];
      }
      total += a.filter((v, j) => v === j).length;
    }
    return total / N;
  },
  'factorial-zeros': () => {
    let n = 0;
    for (let k = 5; k <= 100; k *= 5) n += Math.floor(100 / k);
    return n;
  },
  'four-doors': () => {
    const r = rng(5);
    let win = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) {
      const prize = Math.floor(r() * 4);
      const pick = Math.floor(r() * 4);
      const empties = [0, 1, 2, 3].filter((d) => d !== pick && d !== prize);
      const opened = empties[Math.floor(r() * empties.length)];
      const others = [0, 1, 2, 3].filter((d) => d !== pick && d !== opened);
      if (others[Math.floor(r() * others.length)] === prize) win++;
    }
    return win / N;
  },
  'spin-or-not': () => {
    // Chambers 0..5, caps at 0 and 1; the click was one of the four empties (2..5).
    const empties = [2, 3, 4, 5];
    return empties.filter((c) => [0, 1].includes((c + 1) % 6)).length / empties.length;
  },
  'one-trip': () => 1,
  'two-jars': () => {
    let best = 0;
    for (let g = 0; g <= 50; g++)
      for (let b = 0; b <= 50; b++) {
        const n1 = g + b;
        const n2 = 100 - n1;
        if (n1 === 0 || n2 === 0) continue;
        best = Math.max(best, 0.5 * (g / n1) + 0.5 * ((50 - g) / n2));
      }
    return best;
  },
  'half-hour': () => 1 - Math.sqrt(1 - 0.75),
  'two-phones': () => {
    // f(d) = floors covered with 2 phones and d drops = d(d+1)/2; smallest d covering 100.
    let d = 0;
    while ((d * (d + 1)) / 2 < 100) d++;
    return d;
  },
  'last-standing': () => {
    let ring = Array.from({ length: 1024 }, (_, i) => i + 1);
    let i = 0;
    while (ring.length > 1) {
      const victim = (i + 1) % ring.length;
      ring = ring.filter((_, k) => k !== victim);
      i = victim % ring.length;
    }
    return ring[0] ?? 0;
  },
  'snow-claim': () => ((1 / 8) * (1 / 6)) / ((1 / 8) * (1 / 6) + (7 / 8) * (5 / 6)),
  'chai-meet': () => {
    const r = rng(6);
    let n = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) if (Math.abs(r() - r()) < 0.5) n++;
    return n / N;
  },
  'lost-boarding-pass': () => {
    const r = rng(7);
    let ok = 0;
    const N = 20_000;
    for (let t = 0; t < N; t++) {
      const free = new Set(Array.from({ length: 100 }, (_, i) => i + 1));
      const take = () => {
        const arr = [...free];
        const s = arr[Math.floor(r() * arr.length)] ?? 0;
        free.delete(s);
        return s;
      };
      take();
      for (let p = 2; p <= 99; p++) {
        if (free.has(p)) free.delete(p);
        else take();
      }
      if (free.has(100)) ok++;
    }
    return ok / N;
  },
  'guess-the-other': () => {
    let win = 0;
    for (const a of [0, 1]) for (const b of [0, 1]) if (a === b) win++;
    return win / 4;
  },
  'ratio-window': () => {
    const r = rng(8);
    let n = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) {
      const x = r() / r();
      if (x > 1 && x < 2) n++;
    }
    return n / N;
  },
  'banana-die': () => {
    const r = rng(9);
    let total = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) {
      for (;;) {
        const d = 1 + Math.floor(r() * 6);
        total += Math.min(d, 5);
        if (d < 6) break;
      }
    }
    return total / N;
  },
  'top-two-final': () => {
    const r = rng(10);
    let n = 0;
    const N = 100_000;
    for (let t = 0; t < N; t++) {
      const slots = Array.from({ length: 16 }, (_, i) => i);
      for (let j = 15; j > 0; j--) {
        const k = Math.floor(r() * (j + 1));
        [slots[j], slots[k]] = [slots[k] ?? 0, slots[j] ?? 0];
      }
      if (slots.indexOf(0) < 8 !== slots.indexOf(1) < 8) n++;
    }
    return n / N;
  },
  'count-hh': () => {
    let total = 0;
    for (let m = 0; m < 1024; m++)
      for (let k = 0; k < 9; k++) if ((m >> k) & 1 && (m >> (k + 1)) & 1) total++;
    return total / 1024;
  },
  'bus-wait': () => 10,
  'cube-ant': () => {
    // Value iteration on distance classes 3 -> 0.
    let [e1, e2, e3] = [0, 0, 0];
    for (let i = 0; i < 10_000; i++)
      [e1, e2, e3] = [1 + (2 / 3) * e2, 1 + e3 / 3 + (2 / 3) * e1, 1 + e2];
    return e3;
  },
  'middle-piece': () => {
    const r = rng(11);
    let t = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) t += Math.abs(r() - r());
    return t / N;
  },
  'distinct-draws': () => {
    const r = rng(12);
    let t = 0;
    const N = 100_000;
    for (let i = 0; i < N; i++) {
      const seen = new Set<number>();
      for (let k = 0; k < 10; k++) seen.add(Math.floor(r() * 10));
      t += seen.size;
    }
    return t / N;
  },
  'first-ace': () => {
    // P(first ace at position k) summed exactly.
    let e = 0;
    let none = 1;
    for (let k = 1; k <= 49; k++) {
      const p = none * (4 / (53 - k));
      e += k * p;
      none *= 1 - 4 / (53 - k);
    }
    return e;
  },
  'past-one': () => {
    const r = rng(13);
    let t = 0;
    const N = 200_000;
    for (let i = 0; i < N; i++) {
      let s = 0;
      let n = 0;
      while (s <= 1) {
        s += r();
        n++;
      }
      t += n;
    }
    return t / N;
  },
  'reds-first': () => {
    const r = rng(14);
    let ok = 0;
    const N = 50_000;
    for (let t = 0; t < N; t++) {
      const jar = [
        ...Array<string>(10).fill('r'),
        ...Array<string>(20).fill('b'),
        ...Array<string>(30).fill('g'),
      ];
      for (let j = jar.length - 1; j > 0; j--) {
        const k = Math.floor(r() * (j + 1));
        [jar[j], jar[k]] = [jar[k] ?? '', jar[j] ?? ''];
      }
      const lastRed = jar.lastIndexOf('r');
      if (jar.lastIndexOf('b') > lastRed && jar.lastIndexOf('g') > lastRed) ok++;
    }
    return ok / N;
  },
};

const SIMULATED = new Set([
  'two-heads',
  'head-then-tail',
  'snapped-stick',
  'wrong-envelopes',
  'four-doors',
  'chai-meet',
  'lost-boarding-pass',
  'ratio-window',
  'banana-die',
  'top-two-final',
  'middle-piece',
  'distinct-draws',
  'past-one',
  'reds-first',
]);

describe('puzzle bank', () => {
  it('has unique ids and a check for every puzzle', () => {
    expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length);
    expect(Object.keys(CHECKS).sort()).toEqual(PUZZLES.map((p) => p.id).sort());
  });
  it.each(PUZZLES.map((p) => [p.id, p] as const))(
    '%s answer matches an independent check',
    (id, p) => {
      const got = CHECKS[id]?.() ?? NaN;
      const simulated = SIMULATED.has(id);
      expect(Math.abs(got - p.answer)).toBeLessThanOrEqual(
        simulated ? 0.02 * Math.max(1, Math.abs(p.answer)) : 2e-3,
      );
    },
  );
  it('accepts the shown answer form where it is a number', () => {
    expect(isRight('11/36', puzzleById('big-six')?.answer ?? NaN)).toBe(true);
    expect(isRight('14/3', puzzleById('reroll-twice')?.answer ?? NaN)).toBe(true);
    expect(isRight('76.92', puzzleById('ace-ticket')?.answer ?? NaN, 0.5)).toBe(true);
    expect(isRight('77', puzzleById('ace-ticket')?.answer ?? NaN, 0.5)).toBe(true);
  });
  it('scores the ladder: 10 a level, half with a hint, none when revealed', () => {
    expect(puzzlePoints(3, 'solved')).toBe(30);
    expect(puzzlePoints(2, 'hinted')).toBe(10);
    expect(puzzlePoints(1, 'revealed')).toBe(0);
    expect(puzzlePoints(1, undefined)).toBe(0);
  });
});

describe('lessons', () => {
  it('have 3-5 short cards and a check that its own shown answer passes', () => {
    for (const l of LESSONS) {
      expect(l.cards.length).toBeGreaterThanOrEqual(3);
      expect(l.cards.length).toBeLessThanOrEqual(5);
      for (const c of l.cards) expect(c.big.length).toBeLessThanOrEqual(60);
      expect(isRight(l.check.shown, l.check.answer)).toBe(true);
    }
  });
  it('are listed in group order with unique ids', () => {
    const order = LESSONS.map((l) => LESSON_GROUPS.indexOf(l.group));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
  });
  it('send the player only to games that can be played and code that exists', () => {
    for (const { next } of LESSONS) {
      const [, section, page, id] = next.path.replace(/\?.*/, '').split('/');
      if (section === 'play') expect(gameById(page)?.playable).toBe(true);
      if (page === 'code') expect(CODE_PROBLEMS.some((c) => c.id === id)).toBe(true);
    }
  });
  it('take a percent with or without the sign', () => {
    const check = { prompt: '', answer: 0.25, shown: '25%' };
    for (const raw of ['25%', '25', '0.25', '1/4']) {
      expect(lessonAnswerRight(raw, check)).toBe(true);
    }
    expect(lessonAnswerRight('20', check)).toBe(false);
  });

  /** Every check answer, worked out again from the numbers in its prompt. */
  const WORKED: Record<string, number> = {
    'expected-value': (10 + 0) / 2,
    bayes: 20 / (20 + 20),
    'bid-ask': (248 + 252) / 2,
    discounting: 121 / 1.1 ** 2,
    kelly: 0.7 - 0.3 / 1,
    volatility: 0.01 * Math.sqrt(4),
    drawdown: 1 / (1 - 0.2) - 1,
    'value-at-risk': 200 * (1 - 0.95),
    diversification: Math.sqrt(4 * (0.2 / 4) ** 2),
    sharpe: (15 - 7) / 10,
    'monte-carlo': 1000 * (2 / 1) ** 2,
    delta: 100 * 0.4,
    'pairs-trading': (15 - 10) / 2,
    regimes: 1 / (1 - 0.95),
    'market-impact': 0.02 * Math.sqrt(0.04),
    'backtest-traps': 100 * 0.05,
    'hit-rate': 0.5 * 3 - 0.5 * 2,
  };
  it.each(LESSONS.map((l) => [l.id, l] as const))('%s: the answer is right', (id, l) => {
    expect(WORKED[id]).toBeCloseTo(l.check.answer, 9);
  });
  it('quote correct numbers on the cards', () => {
    expect(10 / 0.06).toBeCloseTo(166.67, 2);
    expect(Math.sqrt(252)).toBeCloseTo(15.87, 2);
    expect(0.1 / 0.9).toBeCloseTo(0.111, 3);
    expect(0.8 / 0.2).toBeCloseTo(4, 9);
    expect(20 / Math.SQRT2).toBeCloseTo(14.14, 2);
    expect(1 - 0.95 ** 20).toBeCloseTo(0.6415, 4);
    expect(0.4 * 3 - 0.6 * 1).toBeCloseTo(0.6, 9);
    expect(0.02 * Math.sqrt(0.01)).toBeCloseTo(0.002, 9);
  });
});

describe('code judge', () => {
  it.each(CODE_PROBLEMS.map((p) => [p.id, p] as const))(
    '%s: solution passes, starter does not',
    (_, p) => {
      const good = judge(p.solution, p.fn, p.tests);
      expect(good.error).toBeUndefined();
      expect(good.results.every((r) => r.pass)).toBe(true);
      const bad = judge(p.starter, p.fn, p.tests);
      expect(bad.results.some((r) => !r.pass)).toBe(true);
    },
  );
  it('reports syntax errors, missing functions and thrown errors', () => {
    expect(judge('function (', 'f', []).error).toMatch(/SyntaxError/);
    expect(judge('const g = 1', 'f', []).error).toMatch(/Define a function called f/);
    const r = judge('function f() { throw new Error("boom") }', 'f', [{ args: [], expected: 1 }]);
    expect(r.results[0]?.error).toMatch(/boom/);
  });
  it('does not let a player mutate the test inputs', () => {
    const tests = [{ args: [[1, 2]], expected: 2 }];
    judge('function f(a) { a.push(9); return a.length - 1 }', 'f', tests);
    expect(tests[0]?.args[0]).toEqual([1, 2]);
  });
  it('is self-contained, so it can run from its source text in a worker', () => {
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const rebuild = new Function(`return ${judge.toString()}`) as () => typeof judge;
    const rebuilt = rebuild();
    const p = CODE_PROBLEMS[0];
    if (!p) throw new Error('no problems');
    expect(rebuilt(p.solution, p.fn, p.tests).results.every((r) => r.pass)).toBe(true);
  });
});

describe('desk store', () => {
  it('never downgrades a solved puzzle', () => {
    let s = markPuzzle(EMPTY_DESK, 'x', 'solved');
    s = markPuzzle(s, 'x', 'revealed');
    expect(s.puzzles['x']).toBe('solved');
    s = markPuzzle(EMPTY_DESK, 'y', 'revealed');
    expect(markPuzzle(s, 'y', 'hinted').puzzles['y']).toBe('hinted');
  });
});

describe('wire', () => {
  it('has dated items with https sources, newest first', () => {
    const dates = WIRE.map((w) => w.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const w of WIRE) expect(w.source.url).toMatch(/^https:\/\//);
  });
});

describe('python judge', () => {
  const hasPython = spawnSync('python3', ['--version']).status === 0;
  const runPy = (code: string, fn: string, tests: readonly CodeTest[]) => {
    const script = `${PY_HARNESS}\nimport sys\nd = json.loads(sys.stdin.read())\nprint(_run(d["code"], d["fn"], d["tests"]))`;
    const out = spawnSync('python3', ['-I', '-c', script], {
      input: JSON.stringify({ code, fn, tests: JSON.stringify(tests) }),
      encoding: 'utf8',
    });
    return readPyOutput(out.stdout, tests);
  };
  // The browser runs this harness in Pyodide; here plain CPython checks the same code.
  it.skipIf(!hasPython).each(CODE_PROBLEMS.map((p) => [p.id, p] as const))(
    '%s: Python solution passes, starter does not',
    (_, p) => {
      const good = runPy(p.py.solution, p.py.fn, p.tests);
      expect(good.error).toBeUndefined();
      expect(good.results.every((r) => r.pass)).toBe(true);
      expect(runPy(p.py.starter, p.py.fn, p.tests).results.some((r) => !r.pass)).toBe(true);
    },
  );
  it.skipIf(!hasPython)('reports syntax errors and missing functions', () => {
    expect(runPy('def (', 'f', []).error).toMatch(/SyntaxError/);
    expect(runPy('x = 1', 'f', []).error).toMatch(/Define a function called f/);
  });
});
