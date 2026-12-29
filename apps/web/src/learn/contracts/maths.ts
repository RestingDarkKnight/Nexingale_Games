/** The numbers behind part 9. */
import { EX, N, solve } from '../black-scholes/maths';
import { normalDraws } from '../limits/maths';

export { N, normalDraws };

/** Value of n payments of 1, one at the end of each period, at rate i per period. */
export const annuity = (i: number, n: number) => (i === 0 ? n : (1 - (1 + i) ** -n) / i);

export const emi = (loan: number, rate: number, years: number) =>
  loan / annuity(rate / 12, years * 12);

/** What is still owed after m months. */
export const owed = (loan: number, rate: number, years: number, m: number) =>
  emi(loan, rate, years) * annuity(rate / 12, years * 12 - m);

export interface Bond {
  readonly price: number;
  /** Macaulay duration, in years. */
  readonly duration: number;
  readonly modified: number;
  readonly convexity: number;
}

/** A bond with face value 100 and a yearly coupon in rupees. */
export function bond(coupon: number, y: number, years: number): Bond {
  let [price, d, c] = [0, 0, 0];
  for (let i = 1; i <= years; i++) {
    const v = (coupon + (i === years ? 100 : 0)) / (1 + y) ** i;
    price += v;
    d += i * v;
    c += (i * (i + 1) * v) / (1 + y) ** 2;
  }
  return {
    price,
    duration: d / price,
    modified: d / price / (1 + y),
    convexity: c / price,
  };
}

/** Discount factors for years 1, 2, ... from par coupons. */
export function bootstrap(par: readonly number[]): readonly number[] {
  const d: number[] = [];
  let sum = 0;
  for (const c of par) {
    const next = (1 - c * sum) / (1 + c);
    d.push(next);
    sum += next;
  }
  return d;
}

export const zeros = (d: readonly number[]) => d.map((v, i) => v ** (-1 / (i + 1)) - 1);
export const forwardsOf = (d: readonly number[]) => d.map((v, i) => (d[i - 1] ?? 1) / v - 1);
export const annuityOf = (d: readonly number[]) => d.reduce((a, b) => a + b, 0);
export const swapRate = (d: readonly number[]) => (1 - (d[d.length - 1] ?? 1)) / annuityOf(d);

export const carry = (s: number, r: number, q: number, t: number) => s * Math.exp((r - q) * t);

/** Call and put on an asset that yields q: a currency, or an index. */
export function withYield(
  s: number,
  k: number,
  r: number,
  q: number,
  vol: number,
  t: number,
): { call: number; put: number } {
  const call = solve({ s: s * Math.exp(-q * t), k, r, vol, t }).call;
  return { call, put: call - s * Math.exp(-q * t) + k * Math.exp(-r * t) };
}

/** The deal of topics 9.7 to 9.9: three months, 5%, 20%. */
export const DEAL = { r: EX.r, vol: EX.vol, t: 0.25 } as const;

export interface Leg {
  readonly kind: 'call' | 'put' | 'share';
  readonly n: number;
  readonly k: number;
}

export const pays = ({ kind, k }: Leg, s: number) =>
  kind === 'share' ? s : Math.max(kind === 'call' ? s - k : k - s, 0);

/** What a leg is worth at share price s with time t left. */
export function legValue(leg: Leg, s: number, vol: number, t: number): number {
  if (t <= 0 || leg.kind === 'share') return pays(leg, s);
  const v = withYield(s, leg.k, DEAL.r, 0, vol, t);
  return leg.kind === 'call' ? v.call : v.put;
}

export const total = (legs: readonly Leg[], f: (l: Leg) => number) =>
  legs.reduce((a, l) => a + l.n * f(l), 0);

/** One lot of futures, marked to market each day; money added when below maintenance. */
export function marginAccount(
  { start, margin, keep, vol, days }: Record<'start' | 'margin' | 'keep' | 'vol' | 'days', number>,
  seed: number,
) {
  let price = start;
  let cash = margin * start;
  const rows: { price: number; cash: number; call: number }[] = [{ price, cash, call: 0 }];
  for (const z of normalDraws(days, seed)) {
    const next = price * Math.exp((vol / Math.sqrt(252)) * z);
    cash += next - price;
    price = next;
    const need = margin * price;
    const call = cash < keep * need ? need - cash : 0;
    cash += call;
    rows.push({ price, cash, call });
  }
  return rows;
}
