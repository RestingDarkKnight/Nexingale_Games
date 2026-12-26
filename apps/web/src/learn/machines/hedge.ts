/** Deep hedging small enough for a browser: a network learns to hedge a call with costs. */
import { gaussian, seeded } from '@/journeys/maths';

import { N, callAt } from '../black-scholes/maths';
import { adamStep, backward, forward, makeNet, newAdam, sigmoid, type Adam, type Net } from './net';

export const JOB = { s: 100, k: 100, vol: 0.2, t: 1 / 12, steps: 10 } as const;

/** Share prices row by row: `steps` + 1 for each path. */
export function prices(paths: number, seed: number, vol: number = JOB.vol): Float64Array {
  const u = seeded(seed);
  const n = JOB.steps;
  const w = vol * Math.sqrt(JOB.t / n);
  const out = new Float64Array(paths * (n + 1));
  for (let i = 0; i < paths; i++) {
    let s: number = JOB.s;
    out[i * (n + 1)] = s;
    for (let k = 1; k <= n; k++) {
      s *= Math.exp(w * gaussian(u) - (w * w) / 2);
      out[i * (n + 1) + k] = s;
    }
  }
  return out;
}

const at = (a: ArrayLike<number>, i: number) => a[i] ?? 0;
/** What the hedger sees: distance to the strike, time left, and the shares held. */
function look(s: number, step: number, held: number): readonly number[] {
  const left = 1 - step / JOB.steps;
  return [Math.log(s / JOB.k) / (JOB.vol * Math.sqrt(JOB.t * left)), left - 0.5, 2 * held - 1];
}

export type Rule = (s: number, step: number, held: number) => number;
export const deltaRule: Rule = (s, step) => {
  const w = JOB.vol * Math.sqrt(JOB.t * (1 - step / JOB.steps));
  return N(Math.log(s / JOB.k) / w + w / 2);
};
export function netRule(net: Net): Rule {
  const h = new Float64Array(net.hidden);
  return (s, step, held) => sigmoid(forward(net, look(s, step, held), h));
}

export const fee = () => callAt({ s: JOB.s, k: JOB.k, r: 0, vol: JOB.vol, t: JOB.t });

/** Profit of the seller on each path: fee, payoff, gains of the hedge, costs of trading. */
export function results(rule: Rule, paths: Float64Array, cost: number): number[] {
  const n = JOB.steps;
  const count = paths.length / (n + 1);
  return Array.from({ length: count }, (_, i) => {
    let [held, x] = [0, fee()];
    for (let k = 0; k < n; k++) {
      const [s, next] = [at(paths, i * (n + 1) + k), at(paths, i * (n + 1) + k + 1)];
      const hold = rule(s, k, held);
      x += hold * (next - s) - cost * s * Math.abs(hold - held);
      held = hold;
    }
    const end = at(paths, i * (n + 1) + n);
    return x - Math.max(end - JOB.k, 0) - cost * end * held;
  });
}

export function report(x: readonly number[], fear: number) {
  const mean = x.reduce((a, b) => a + b, 0) / x.length;
  const v = x.reduce((a, b) => a + (b - mean) ** 2, 0) / x.length;
  const worst = [...x].sort((a, b) => a - b).slice(0, Math.max(1, Math.round(0.05 * x.length)));
  return {
    mean,
    sd: Math.sqrt(v),
    worst: worst.reduce((a, b) => a + b, 0) / worst.length,
    /** What the network makes small: mean loss plus fear × variance. */
    pain: -mean + fear * v,
  };
}

export interface Trainer {
  readonly net: Net;
  readonly adam: Adam;
  rounds: number;
}
export const newTrainer = (seed: number, hidden = 8): Trainer => {
  const net = makeNet(3, hidden, seed);
  return { net, adam: newAdam(net.p.length), rounds: 0 };
};

/** Fresh paths each round. The slope runs back through all trades of a path. */
export function practise(
  t: Trainer,
  rounds: number,
  cost: number,
  fear: number,
  size = 128,
  rate = 0.01,
) {
  const { net, adam } = t;
  const n = JOB.steps;
  const h = Array.from({ length: size * n }, () => new Float64Array(net.hidden));
  const seen: (readonly number[])[] = [];
  const hold = new Float64Array(size * n);
  for (let r = 0; r < rounds; r++) {
    const paths = prices(size, 7919 * (t.rounds + 1));
    const x = new Float64Array(size);
    for (let i = 0; i < size; i++) {
      let held = 0;
      for (let k = 0; k < n; k++) {
        const s = at(paths, i * (n + 1) + k);
        const eyes = look(s, k, held);
        seen[i * n + k] = eyes;
        const now = sigmoid(forward(net, eyes, h[i * n + k] ?? new Float64Array(net.hidden)));
        hold[i * n + k] = now;
        x[i] =
          at(x, i) + now * (at(paths, i * (n + 1) + k + 1) - s) - cost * s * Math.abs(now - held);
        held = now;
      }
      const end = at(paths, i * (n + 1) + n);
      x[i] = at(x, i) - Math.max(end - JOB.k, 0) - cost * end * held;
    }
    const mean = x.reduce((a, b) => a + b, 0) / size;
    const grad = new Float64Array(net.p.length);
    for (let i = 0; i < size; i++) {
      const pull = (-1 + 2 * fear * (at(x, i) - mean)) / size;
      let later = 0;
      for (let k = n - 1; k >= 0; k--) {
        const j = i * n + k;
        const [s, next] = [at(paths, i * (n + 1) + k), at(paths, i * (n + 1) + k + 1)];
        const now = at(hold, j);
        const before = k === 0 ? 0 : at(hold, j - 1);
        const after = k === n - 1 ? 0 : at(hold, j + 1);
        const gain =
          next - s - cost * s * Math.sign(now - before) + cost * next * Math.sign(after - now);
        const slope = (pull * gain + later) * now * (1 - now);
        // The third input is 2·held − 1, so its slope counts twice for the trade before.
        later = 2 * backward(net, seen[j] ?? [], h[j] ?? new Float64Array(0), slope, grad, 2);
      }
    }
    adamStep(net.p, grad, adam, rate);
    t.rounds++;
  }
  return t;
}
