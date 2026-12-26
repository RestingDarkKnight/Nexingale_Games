/**
 * Mental Math Blitz question generators (GDD 01 §4). All draws come from the session's
 * `questions` stream. Every question carries its exact answer as a rational and the rule
 * used to accept typed input (GDD 01 §5).
 */
import { add, div, mul, rat, sub, toString, type Rat } from '../../core/rational';
import type { Rng } from '../../core/rng';

export type MathLevel = 1 | 2 | 3 | 4;
export type MathType =
  | 'add_sub'
  | 'multiply'
  | 'divide'
  | 'percent_of'
  | 'percent_change'
  | 'fractions'
  | 'approximation';

export type AcceptRule =
  | { readonly kind: 'exact' }
  | { readonly kind: 'decimal'; readonly dp: number }
  | { readonly kind: 'approx'; readonly tolPct: number };

export interface MathQuestion {
  readonly type: MathType;
  readonly level: MathLevel;
  readonly text: string;
  /** Exact answer "n/d" (for approximations: the truth to 10^-6 relative precision). */
  readonly answer: string;
  readonly rule: AcceptRule;
  /** Answer unit shown after the input box; a typed "%" is stripped when the unit is "%". */
  readonly unit: '' | '%';
  readonly weight: number;
}

const r = rat;
const show = (x: Rat): string => {
  if (x.d === 1n) return `${x.n}`;
  // terminating decimals (operands are built with ≤ 2 dp) display as decimals
  for (const dp of [1, 2, 3]) {
    const scaled = mul(x, r(10n ** BigInt(dp)));
    if (scaled.d === 1n) {
      const s = (scaled.n < 0n ? -scaled.n : scaled.n).toString().padStart(dp + 1, '0');
      return `${scaled.n < 0n ? '-' : ''}${s.slice(0, -dp)}.${s.slice(-dp)}`;
    }
  }
  return `${x.n}/${x.d}`;
};
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

const WEIGHTS: Record<MathType, readonly [number, number, number, number]> = {
  add_sub: [1, 1, 1, 1],
  multiply: [1, 1, 2, 3],
  divide: [1, 1, 2, 3],
  percent_of: [1, 2, 2, 3],
  percent_change: [0, 2, 3, 3],
  fractions: [2, 2, 3, 3],
  approximation: [0, 0, 3, 3],
};

export function weightOf(type: MathType, level: MathLevel): number {
  return WEIGHTS[type][level - 1] ?? 1;
}

type Draft = Omit<MathQuestion, 'type' | 'level' | 'weight'>;
const exact = (text: string, answer: Rat, unit: '' | '%' = ''): Draft => ({
  text,
  answer: toString(answer),
  rule: { kind: 'exact' },
  unit,
});

function addSub(rng: Rng, level: MathLevel): Draft {
  const s = 'questions';
  if (level === 4) {
    const a = r(rng.int(s, 10000, 99999), 10);
    const b = r(rng.int(s, 10000, 99999), 10);
    return rng.int(s, 0, 1) === 0
      ? exact(`${show(a)} + ${show(b)}`, add(a, b))
      : exact(`${show(a)} − ${show(b)}`, sub(a, b));
  }
  const [aLo, aHi, bLo, bHi] =
    level === 1 ? [10, 99, 10, 99] : level === 2 ? [100, 999, 10, 99] : [100, 999, 100, 999];
  let a = rng.int(s, aLo, aHi);
  let b = rng.int(s, bLo, bHi);
  if (rng.int(s, 0, 1) === 0) return exact(`${a} + ${b}`, r(a + b));
  // Levels 1–2 keep results non-negative; level 3 allows negatives (GDD 01 §4).
  if (level < 3 && b > a) [a, b] = [b, a];
  return exact(`${a} − ${b}`, r(a - b));
}

function multiply(rng: Rng, level: MathLevel): Draft {
  const s = 'questions';
  const ranges: Record<MathLevel, [number, number, number, number]> = {
    1: [2, 9, 10, 99],
    2: [11, 30, 11, 30],
    3: [11, 99, 11, 99],
    4: [100, 999, 11, 99],
  };
  const [aLo, aHi, bLo, bHi] = ranges[level];
  const a = rng.int(s, aLo, aHi);
  const b = rng.int(s, bLo, bHi);
  return exact(`${a} × ${b}`, r(a * b));
}

/** a = b·c, ask a ÷ b, so the answer is exact by construction (GDD 01 §4 [V]). */
function divide(rng: Rng, level: MathLevel): Draft {
  const s = 'questions';
  if (level === 4) {
    const b = rng.int(s, 2, 20);
    const c = r(rng.int(s, 101, 9999), 100);
    return exact(`${show(mul(r(b), c))} ÷ ${b}`, c);
  }
  const ranges: Record<1 | 2 | 3, [number, number, number, number]> = {
    1: [2, 12, 2, 12],
    2: [2, 20, 2, 50],
    3: [2, 99, 2, 99],
  };
  const [bLo, bHi, cLo, cHi] = ranges[level];
  const b = rng.int(s, bLo, bHi);
  const c = rng.int(s, cLo, cHi);
  return exact(`${b * c} ÷ ${b}`, r(c));
}

function percentOf(rng: Rng, level: MathLevel): Draft {
  const s = 'questions';
  if (level === 1) {
    const p = rng.pick(s, [10, 25, 50]);
    const y = 20 * rng.int(s, 1, 20);
    return exact(`${p}% of ${y}`, r(p * y, 100));
  }
  if (level === 2) {
    const p = rng.int(s, 2, 99);
    const step = 100 / gcd(p, 100);
    const y = step * rng.int(s, 1, Math.max(1, Math.floor(1000 / step)));
    return exact(`${p}% of ${y}`, r(p * y, 100));
  }
  if (level === 3) {
    for (;;) {
      const p = rng.int(s, 2, 99);
      const y = rng.int(s, 11, 999);
      if ((p * y) % 10 === 0 && (p * y) % 100 !== 0) return exact(`${p}% of ${y}`, r(p * y, 100));
    }
  }
  const z = 50 * rng.int(s, 2, 20);
  const x = rng.pick(s, [5, 10, 15, 20, 25, 50]);
  const y = rng.pick(s, [5, 10, 15, 20, 25, 50]);
  const out = mul(mul(r(z), r(100 + x, 100)), r(100 + y, 100));
  return exact(`${z} increased by ${x}%, then by ${y}%`, out);
}

function percentChange(rng: Rng, level: MathLevel): Draft {
  const s = 'questions';
  if (level <= 2) {
    const a = rng.pick(s, [20, 40, 50, 60, 80, 120, 150, 200, 250, 400]);
    for (;;) {
      const p = 5 * rng.int(s, -10, 10);
      if (p !== 0 && (a * p) % 100 === 0)
        return exact(`${a} → ${a + (a * p) / 100}: % change?`, r(p), '%');
    }
  }
  if (level === 3) {
    for (;;) {
      const a = rng.int(s, 20, 200);
      const b = rng.int(s, Math.ceil(a / 2), 2 * a);
      const change = div(mul(sub(r(b), r(a)), r(100)), r(a));
      if (b !== a && change.d !== 1n) {
        return {
          text: `${a} → ${b}: % change, to 1 dp?`,
          answer: toString(change),
          rule: { kind: 'decimal', dp: 1 },
          unit: '%',
        };
      }
    }
  }
  for (;;) {
    const x = rng.pick(s, [10, 20, 25, 40, 50]);
    const o = rng.int(s, 20, 400);
    if ((o * x) % 100 === 0)
      return exact(`After a ${x}% rise the price is ${o + (o * x) / 100}. Original price?`, r(o));
  }
}

function fractions(rng: Rng, level: MathLevel): Draft {
  const s = 'questions';
  const frac = (maxDen: number) => {
    const d = rng.int(s, 2, maxDen);
    return r(rng.int(s, 1, d - 1), d);
  };
  if (level === 4) {
    const q = rng.pick(s, [3, 6, 7, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
    const p = rng.int(s, 1, q - 1);
    return {
      text: `${p}/${q} as a decimal, to 3 dp`,
      answer: toString(r(p, q)),
      rule: { kind: 'decimal', dp: 3 },
      unit: '',
    };
  }
  const maxDen = level === 1 ? 6 : 12;
  for (;;) {
    const a = frac(maxDen);
    const b = frac(maxDen);
    const op = level === 3 ? rng.pick(s, ['+', '−', '×', '÷'] as const) : '+';
    const v = op === '+' ? add(a, b) : op === '−' ? sub(a, b) : op === '×' ? mul(a, b) : div(a, b);
    if (v.n !== 0n) return exact(`${a.n}/${a.d} ${op} ${b.n}/${b.d}`, v);
  }
}

/** Square root to ~10^-6 relative precision, as an exact rational (for the ±2% band only). */
function sqrtApprox(n: number): Rat {
  const scaled = BigInt(n) * 10n ** 12n;
  let x = BigInt(Math.floor(Math.sqrt(n) * 1e6));
  for (let i = 0; i < 4; i++) x = (x + scaled / x) / 2n;
  return r(x, 10n ** 6n);
}

function approximation(rng: Rng, level: MathLevel): Draft {
  const s = 'questions';
  const sig3 = () => r(rng.int(s, 100, 999), 10 ** rng.int(s, 0, 2));
  if (level === 4 && rng.int(s, 0, 1) === 0) {
    for (;;) {
      const n = rng.int(s, 20, 9999);
      const root = Math.round(Math.sqrt(n));
      if (root * root !== n)
        return {
          text: `≈ √${n} (within 2%)`,
          answer: toString(sqrtApprox(n)),
          rule: { kind: 'approx', tolPct: 2 },
          unit: '',
        };
    }
  }
  const a = sig3();
  const b = sig3();
  const tolPct = level === 4 ? 2 : 5;
  return {
    text: `≈ ${show(a)} × ${show(b)} (within ${tolPct}%)`,
    answer: toString(mul(a, b)),
    rule: { kind: 'approx', tolPct },
    unit: '',
  };
}

const GENERATORS: Record<MathType, (rng: Rng, level: MathLevel) => Draft> = {
  add_sub: addSub,
  multiply,
  divide,
  percent_of: percentOf,
  percent_change: percentChange,
  fractions,
  approximation,
};

/**
 * GDD 01 §9 fixed mix: 40% arithmetic, 20% multiply/divide, 20% percent, 20% fractions;
 * approximations replace half the arithmetic share at level 3+. Percent splits between
 * "percent of" and "percent change" where the latter exists (level 2+).
 */
export function typeWeights(level: MathLevel): readonly (readonly [MathType, number])[] {
  const pct: [MathType, number][] =
    level === 1
      ? [['percent_of', 20]]
      : [
          ['percent_of', 10],
          ['percent_change', 10],
        ];
  const arith: [MathType, number][] =
    level >= 3
      ? [
          ['add_sub', 20],
          ['approximation', 20],
        ]
      : [['add_sub', 40]];
  return [...arith, ['multiply', 10], ['divide', 10], ...pct, ['fractions', 20]];
}

export function drawType(rng: Rng, level: MathLevel): MathType {
  const table = typeWeights(level);
  let k = rng.below(
    'questions',
    table.reduce((n, [, w]) => n + w, 0),
  );
  for (const [type, w] of table) {
    if (k < w) return type;
    k -= w;
  }
  throw new Error('drawType: unreachable');
}

export function generate(rng: Rng, type: MathType, level: MathLevel): MathQuestion {
  return { type, level, weight: weightOf(type, level), ...GENERATORS[type](rng, level) };
}
