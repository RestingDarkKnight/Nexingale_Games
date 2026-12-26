/** A small neural network with one hidden layer, its gradient, and the Adam step. */
import { gaussian, seeded } from '@/journeys/maths';

export interface Net {
  readonly inputs: number;
  readonly hidden: number;
  /** Hidden weights row by row, hidden biases, output weights, output bias. */
  readonly p: Float64Array;
}

export function makeNet(inputs: number, hidden: number, seed: number): Net {
  const u = seeded(seed);
  const p = new Float64Array(hidden * (inputs + 2) + 1);
  const scale = 1 / Math.sqrt(inputs);
  for (let i = 0; i < p.length - 1; i++) p[i] = gaussian(u) * scale;
  return { inputs, hidden, p };
}

const at = (a: ArrayLike<number>, i: number) => a[i] ?? 0;

/** The hidden values go into `h`, the raw output is returned. */
export function forward({ inputs, hidden, p }: Net, x: ArrayLike<number>, h: Float64Array) {
  const bias = hidden * inputs;
  let out = at(p, p.length - 1);
  for (let j = 0; j < hidden; j++) {
    let s = at(p, bias + j);
    for (let i = 0; i < inputs; i++) s += at(p, j * inputs + i) * at(x, i);
    const v = Math.tanh(s);
    h[j] = v;
    out += at(p, bias + hidden + j) * v;
  }
  return out;
}

/** Adds the slope of the loss to `grad` and returns its slope in the input `watch`. */
export function backward(
  { inputs, hidden, p }: Net,
  x: ArrayLike<number>,
  h: Float64Array,
  slope: number,
  grad: Float64Array,
  watch = 0,
): number {
  const bias = hidden * inputs;
  let back = 0;
  grad[p.length - 1] = at(grad, p.length - 1) + slope;
  for (let j = 0; j < hidden; j++) {
    const v = at(h, j);
    const w = bias + hidden + j;
    grad[w] = at(grad, w) + slope * v;
    const d = slope * at(p, w) * (1 - v * v);
    grad[bias + j] = at(grad, bias + j) + d;
    for (let i = 0; i < inputs; i++) {
      const k = j * inputs + i;
      grad[k] = at(grad, k) + d * at(x, i);
    }
    back += d * at(p, j * inputs + watch);
  }
  return back;
}

export interface Adam {
  readonly m: Float64Array;
  readonly v: Float64Array;
  t: number;
}
export const newAdam = (n: number): Adam => ({
  m: new Float64Array(n),
  v: new Float64Array(n),
  t: 0,
});
/** One step of Adam: a mean of the slopes over the root of a mean of their squares. */
export function adamStep(p: Float64Array, grad: Float64Array, s: Adam, rate: number) {
  s.t++;
  const [a, b] = [1 - 0.9 ** s.t, 1 - 0.999 ** s.t];
  for (let i = 0; i < p.length; i++) {
    const g = at(grad, i);
    s.m[i] = 0.9 * at(s.m, i) + 0.1 * g;
    s.v[i] = 0.999 * at(s.v, i) + 0.001 * g * g;
    p[i] = at(p, i) - (rate * at(s.m, i)) / a / (Math.sqrt(at(s.v, i) / b) + 1e-8);
  }
}

export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export interface Sample {
  readonly x: readonly number[];
  readonly y: number;
}

/** Train on all samples at once. `yesNo` uses the log loss, else the squared error. */
export function train(
  net: Net,
  data: readonly Sample[],
  steps: number,
  rate: number,
  yesNo: boolean,
  shrink = 0,
): readonly number[] {
  const state = newAdam(net.p.length);
  const h = new Float64Array(net.hidden);
  const losses: number[] = [];
  for (let s = 0; s < steps; s++) {
    const grad = new Float64Array(net.p.length);
    let loss = 0;
    for (const { x, y } of data) {
      const out = forward(net, x, h);
      const guess = yesNo ? sigmoid(out) : out;
      loss += yesNo
        ? -Math.log(Math.max(y === 1 ? guess : 1 - guess, 1e-12))
        : 0.5 * (guess - y) ** 2;
      backward(net, x, h, (guess - y) / data.length, grad);
    }
    for (let i = 0; i < grad.length; i++) grad[i] = at(grad, i) + shrink * at(net.p, i);
    adamStep(net.p, grad, state, rate);
    losses.push(loss / data.length);
  }
  return losses;
}
