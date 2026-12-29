/**
 * Answer parser and acceptance rules shared by Mental Math (GDD 01 §5) and Probability Arena
 * (GDD 02 §6). The app uses the same code to auto-advance; the server re-checks every answer.
 * Behaviour is pinned to the oracle's reference parser by fixtures/oracle/parser.json.
 */
import { abs, cmp, eq, mul, rat, roundHalfUp, sub, type Rat } from './rational';

const DIGITS_RE = /^[0-9]+$/;

/**
 * Parses typed input into an exact rational, or null if unparseable.
 * Accepts: optional leading "-"; ASCII digits with at most one "."; optional trailing "%" (÷100);
 * or "p/q" with integer p, q (each may carry its own sign) and q ≠ 0. "," and " " are stripped.
 */
export function parseAnswer(input: string): Rat | null {
  const s = input.trim().replaceAll(',', '').replaceAll(' ', '');
  const slash = s.indexOf('/');
  if (slash !== -1 && s.indexOf('/', slash + 1) === -1) {
    const num = parseAnswer(s.slice(0, slash));
    const den = parseAnswer(s.slice(slash + 1));
    if (num === null || den === null || den.n === 0n || num.d !== 1n || den.d !== 1n) return null;
    return rat(num.n * den.d, den.n);
  }
  const pct = s.endsWith('%');
  const body0 = pct ? s.slice(0, -1) : s;
  const negative = body0.startsWith('-');
  const body = negative ? body0.slice(1) : body0;
  const dot = body.indexOf('.');
  if (body === '' || (dot !== -1 && body.indexOf('.', dot + 1) !== -1)) return null;
  const intPart = dot === -1 ? body : body.slice(0, dot);
  const fracPart = dot === -1 ? '' : body.slice(dot + 1);
  const allDigits = intPart + fracPart;
  if (!DIGITS_RE.test(allDigits)) return null;
  let v = rat(BigInt(allDigits), 10n ** BigInt(fracPart.length));
  if (negative) v = rat(-v.n, v.d);
  return pct ? rat(v.n, v.d * 100n) : v;
}

/** Number of decimal places typed (a trailing "%" is ignored here). */
export function decimalsTyped(input: string): number {
  const s = input.trim().replace(/%+$/, '');
  const dot = s.indexOf('.');
  if (dot === -1) return 0;
  const rest = s.slice(dot + 1);
  const next = rest.indexOf('.');
  return next === -1 ? rest.length : next;
}

export type MentalMathAnswerKind =
  | { readonly kind: 'exact' }
  | { readonly kind: 'decimal'; readonly dp: number }
  | { readonly kind: 'approx'; readonly tol: Rat };

/** GDD 01 §5: exact value; decimal rounded half-up to dp with at most dp typed; or relative band. */
export function acceptMentalMath(truth: Rat, input: string, rule: MentalMathAnswerKind): boolean {
  const v = parseAnswer(input);
  if (v === null) return false;
  switch (rule.kind) {
    case 'exact':
      return eq(v, truth);
    case 'decimal':
      return eq(v, roundHalfUp(truth, rule.dp)) && decimalsTyped(input) <= rule.dp;
    case 'approx':
      return cmp(abs(sub(v, truth)), mul(rule.tol, abs(truth))) <= 0;
  }
}

/**
 * GDD 02 §6 numeric equivalence: exact value, or a decimal with at least 3 places (a "%" adds 2)
 * equal to the truth rounded half-up to the places typed. Fractions must be exactly equal.
 */
export function acceptProbability(truth: Rat, input: string): boolean {
  const v = parseAnswer(input);
  if (v === null) return false;
  if (eq(v, truth)) return true;
  const t = input.trim();
  if (t.includes('/') || !t.includes('.')) return false;
  const places = decimalsTyped(t) + (t.endsWith('%') ? 2 : 0);
  if (places < 3) return false;
  return eq(v, roundHalfUp(truth, places));
}
