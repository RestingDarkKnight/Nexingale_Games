/**
 * Exact rationals on BigInt (architecture/03 §1.4). Always normalised: gcd(n, d) = 1, d > 0.
 * Serialised in state and fixtures as "n/d" so state stays plain JSON.
 */

export interface Rat {
  readonly n: bigint;
  readonly d: bigint;
}

function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

export function rat(n: bigint | number, d: bigint | number = 1n): Rat {
  let nn = BigInt(n);
  let dd = BigInt(d);
  if (dd === 0n) throw new RangeError('rat: zero denominator');
  if (dd < 0n) {
    nn = -nn;
    dd = -dd;
  }
  const g = gcd(nn, dd);
  return g > 1n ? { n: nn / g, d: dd / g } : { n: nn, d: dd };
}

export const ZERO = rat(0);
export const ONE = rat(1);

export const add = (a: Rat, b: Rat): Rat => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Rat, b: Rat): Rat => rat(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Rat, b: Rat): Rat => rat(a.n * b.n, a.d * b.d);
export const div = (a: Rat, b: Rat): Rat => {
  if (b.n === 0n) throw new RangeError('div: division by zero');
  return rat(a.n * b.d, a.d * b.n);
};
export const neg = (a: Rat): Rat => ({ n: -a.n, d: a.d });
export const abs = (a: Rat): Rat => (a.n < 0n ? neg(a) : a);

export function pow(a: Rat, k: number): Rat {
  if (!Number.isInteger(k) || k < 0)
    throw new RangeError('pow: exponent must be a non-negative integer');
  const e = BigInt(k);
  return rat(a.n ** e, a.d ** e);
}

export function cmp(a: Rat, b: Rat): -1 | 0 | 1 {
  const l = a.n * b.d;
  const r = b.n * a.d;
  return l < r ? -1 : l > r ? 1 : 0;
}

export const eq = (a: Rat, b: Rat): boolean => a.n === b.n && a.d === b.d;

export function sum(xs: Iterable<Rat>): Rat {
  let acc = ZERO;
  for (const x of xs) acc = add(acc, x);
  return acc;
}

function floorDiv(a: bigint, b: bigint): bigint {
  // b > 0
  const q = a / b;
  return a % b !== 0n && a < 0n ? q - 1n : q;
}

/** Round half-up (towards +∞ on ties) to `dp` decimal places, exactly: floor(x·10^dp + 1/2) / 10^dp. */
export function roundHalfUp(x: Rat, dp: number): Rat {
  const q = 10n ** BigInt(dp);
  return rat(floorDiv(2n * x.n * q + x.d, 2n * x.d), q);
}

/** Decimal string of x rounded half-up to `dp` places, e.g. toFixed(2/13, 4) = "0.1538". */
export function toFixed(x: Rat, dp: number): string {
  const r = roundHalfUp(x, dp);
  const scaled = (r.n * 10n ** BigInt(dp)) / r.d; // exact: r has denominator dividing 10^dp
  const negative = scaled < 0n;
  const digits = (negative ? -scaled : scaled).toString().padStart(dp + 1, '0');
  const body = dp === 0 ? digits : `${digits.slice(0, -dp)}.${digits.slice(-dp)}`;
  return negative && /[1-9]/.test(body) ? `-${body}` : body;
}

/** Nearest double, for display and for scoring formulas that are defined on floats. */
export const toNumber = (x: Rat): number => Number(toFixed(x, 12));

export const toString = (x: Rat): string => `${x.n}/${x.d}`;

const RAT_RE = /^(-?\d+)\/(\d+)$/;

/** Parses the canonical "n/d" serialisation (not user input: see parse.ts). */
export function fromString(s: string): Rat {
  const m = RAT_RE.exec(s);
  if (!m) throw new SyntaxError(`fromString: not a rational "${s}"`);
  return rat(BigInt(m[1] ?? '0'), BigInt(m[2] ?? '1'));
}

export function binomial(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  let r = 1n;
  for (let i = 0; i < k; i++) r = (r * BigInt(n - i)) / BigInt(i + 1);
  return r;
}
