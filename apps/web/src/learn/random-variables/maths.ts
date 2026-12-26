/** The numbers behind part 2: the named distributions, and expected payoffs. */
import { N } from '../black-scholes/maths';
import { choose } from '../chance/maths';

export { N };

export const phi = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);

export const binomial = (n: number, p: number, k: number) =>
  choose(n, k) * p ** k * (1 - p) ** (n - k);

export function poisson(rate: number, k: number): number {
  let p = Math.exp(-rate);
  for (let i = 1; i <= k; i++) p *= rate / i;
  return p;
}

export const add = (n: number, f: (k: number) => number, from = 0) => {
  let s = 0;
  for (let k = from; k <= n; k++) s += f(k);
  return s;
};

/** The gamma function (Lanczos), for x > 0. */
export function gammaFn(x: number): number {
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gammaFn(1 - x));
  const c = [
    676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406,
    12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7,
  ];
  const y = x - 1;
  const sum = c.reduce((s, v, i) => s + v / (y + i + 1), 0.9999999999998099);
  const w = y + 7.5;
  return Math.sqrt(2 * Math.PI) * w ** (y + 0.5) * Math.exp(-w) * sum;
}

export const gammaPdf = (x: number, shape: number, rate: number) =>
  x <= 0 ? 0 : (rate ** shape * x ** (shape - 1) * Math.exp(-rate * x)) / gammaFn(shape);

export const lognormalPdf = (x: number, m: number, s: number) =>
  x <= 0 ? 0 : phi((Math.log(x) - m) / s) / (x * s);

/** A share that drifts at mu with volatility vol, after t years. */
export interface Share {
  readonly s: number;
  readonly mu: number;
  readonly vol: number;
  readonly t: number;
}
export const meanPrice = ({ s, mu, t }: Share) => s * Math.exp(mu * t);
export const medianPrice = ({ s, mu, vol, t }: Share) => s * Math.exp((mu - vol ** 2 / 2) * t);
/** The chance that the price ends above k. */
export const endsAbove = ({ s, mu, vol, t }: Share, k: number) =>
  N((Math.log(s / k) + (mu - vol ** 2 / 2) * t) / (vol * Math.sqrt(t)));
/** The average of max(price - k, 0). */
export function averageCall(a: Share, k: number): number {
  const w = a.vol * Math.sqrt(a.t);
  const d2 = (Math.log(a.s / k) + (a.mu - a.vol ** 2 / 2) * a.t) / w;
  return meanPrice(a) * N(d2 + w) - k * N(d2);
}
