/**
 * The Deep Hedging replay: a small neural network learns to hedge one sold call by practising, in
 * the reader's browser. It follows sections 4 and 5 of Buehler, Gonon, Teichmann and Wood (2018) in
 * kind, at toy size: 30 days, daily trades, proportional costs, expected shortfall as the goal, and
 * the last holding fed back in. Two differences, both said on the page: prices here follow
 * Black–Scholes, and one network serves every day.
 */
import { SPOT, STRIKE, TRADING_DAYS, bsCall, gaussian, payoff, seeded } from '@/journeys/maths';

export const DAYS = 30;
export const VOL = 0.2;
const DT = 1 / TRADING_DAYS;
const TAU = DAYS * DT;
export const PRICE = bsCall(SPOT, STRIKE, TAU, VOL).price;

const IN = 3;
const HID = 12;
/** Weights: input to hidden 1, hidden 1 to hidden 2, hidden 2 to the holding. */
const N1 = HID * (IN + 1);
const N2 = HID * (HID + 1);
const N3 = HID + 1;
const SIZE = N1 + N2 + N3;

export interface Goal {
  /** 0.5 cares about the worse half of outcomes, 0.95 about the worst one in twenty. */
  readonly tail: number;
  /** Cost of a trade as a fraction of its value. */
  readonly cost: number;
}

export interface HedgeRun {
  readonly pnls: readonly number[];
  readonly traded: number;
}

/** Price paths as rows of DAYS + 1 prices. */
export function paths(count: number, next: () => number): readonly Float64Array[] {
  const sd = VOL * Math.sqrt(DT);
  return Array.from({ length: count }, () => {
    const s = new Float64Array(DAYS + 1);
    s[0] = SPOT;
    for (let d = 1; d <= DAYS; d++)
      s[d] = (s[d - 1] ?? SPOT) * Math.exp(sd * gaussian(next) - sd ** 2 / 2);
    return s;
  });
}

type Rule = (s: number, day: number, held: number) => number;

/** Runs any hedging rule over given paths; the premium charged is the no-cost price. */
export function evaluate(rule: Rule, on: readonly Float64Array[], cost: number): HedgeRun {
  let traded = 0;
  const pnls = on.map((path) => {
    let pnl = PRICE;
    let held = 0;
    for (let d = 0; d < DAYS; d++) {
      const s = path[d] ?? SPOT;
      const to = rule(s, d, held);
      const value = Math.abs(to - held) * s;
      traded += value;
      pnl += to * ((path[d + 1] ?? s) - s) - cost * value;
      held = to;
    }
    const end = path[DAYS] ?? SPOT;
    traded += Math.abs(held) * end;
    return pnl - cost * Math.abs(held) * end - payoff(end);
  });
  return { pnls, traded: traded / on.length };
}

export const deltaRule: Rule = (s, day) => bsCall(s, STRIKE, TAU - day * DT, VOL).delta;

/** Average loss over the worst (1 − tail) share of outcomes. */
export function shortfall(pnls: readonly number[], tail: number): number {
  const n = Math.max(1, Math.round(pnls.length * (1 - tail)));
  const worst = [...pnls].sort((a, b) => a - b).slice(0, n);
  return -worst.reduce((a, b) => a + b, 0) / n;
}

const at = (a: Float64Array, i: number) => a[i] ?? 0;

/** A hedging network with its own training state. */
export class HedgeNet {
  readonly #w = new Float64Array(SIZE);
  readonly #m = new Float64Array(SIZE);
  readonly #v = new Float64Array(SIZE);
  readonly #next: () => number;
  readonly goal: Goal;
  /** The loss level that marks the tail; learned with the weights. */
  #level = 0;
  #levelM = 0;
  #levelV = 0;
  #step = 0;

  constructor(goal: Goal, seed = 1) {
    this.goal = goal;
    this.#next = seeded(seed);
    const spread = (n: number, from: number) => {
      for (let i = 0; i < n; i++) this.#w[from + i] = gaussian(this.#next) * 0.3;
    };
    spread(SIZE, 0);
  }

  get steps(): number {
    return this.#step;
  }

  /** The holding the network chooses, between 0 and 1 share. */
  readonly rule: Rule = (s, day, held) =>
    this.#forward(s, day, held, new Float64Array(IN), new Float64Array(HID), new Float64Array(HID));

  #forward(
    s: number,
    day: number,
    held: number,
    x: Float64Array,
    a: Float64Array,
    b: Float64Array,
  ): number {
    const w = this.#w;
    x[0] = (s / STRIKE - 1) * 15;
    x[1] = 2 * (1 - day / DAYS) - 1;
    x[2] = 2 * held - 1;
    for (let j = 0; j < HID; j++) {
      let z = at(w, j * (IN + 1) + IN);
      for (let i = 0; i < IN; i++) z += at(w, j * (IN + 1) + i) * at(x, i);
      a[j] = Math.tanh(z);
    }
    for (let j = 0; j < HID; j++) {
      let z = at(w, N1 + j * (HID + 1) + HID);
      for (let i = 0; i < HID; i++) z += at(w, N1 + j * (HID + 1) + i) * at(a, i);
      b[j] = Math.tanh(z);
    }
    let out = at(w, N1 + N2 + HID);
    for (let i = 0; i < HID; i++) out += at(w, N1 + N2 + i) * at(b, i);
    return 1 / (1 + Math.exp(-out));
  }

  /** One round of practice on `batch` fresh futures. */
  train(batch: number): void {
    const { tail, cost } = this.goal;
    const w = this.#w;
    const grad = new Float64Array(SIZE);
    let hits = 0;
    const xs = Array.from({ length: DAYS }, () => new Float64Array(IN));
    const as = Array.from({ length: DAYS }, () => new Float64Array(HID));
    const bs = Array.from({ length: DAYS }, () => new Float64Array(HID));
    const hold = new Float64Array(DAYS);
    const da = new Float64Array(HID);
    for (const path of paths(batch, this.#next)) {
      let pnl = PRICE;
      let held = 0;
      for (let d = 0; d < DAYS; d++) {
        const s = at(path, d);
        const [x, a, b] = [xs[d], as[d], bs[d]];
        if (!x || !a || !b) continue;
        const to = this.#forward(s, d, held, x, a, b);
        pnl += to * (at(path, d + 1) - s) - cost * Math.abs(to - held) * s;
        hold[d] = to;
        held = to;
      }
      const end = at(path, DAYS);
      pnl -= cost * held * end + payoff(end);
      // Only futures worse than the level teach anything (Rockafellar and Uryasev's form).
      if (-pnl <= this.#level) continue;
      hits++;
      let later = 0; // how the rest of the path responds to today's holding
      for (let d = DAYS - 1; d >= 0; d--) {
        const [x, a, b] = [xs[d], as[d], bs[d]];
        if (!x || !a || !b) continue;
        const s = at(path, d);
        const to = at(hold, d);
        const before = d > 0 ? at(hold, d - 1) : 0;
        const nextCost =
          d < DAYS - 1
            ? cost * Math.sign(to - at(hold, d + 1)) * at(path, d + 1)
            : cost * at(path, DAYS);
        const slope = at(path, d + 1) - s - cost * Math.sign(to - before) * s - nextCost + later;
        // Loss is minus profit.
        const g = -slope * to * (1 - to);
        for (let i = 0; i < HID; i++) grad[N1 + N2 + i] = at(grad, N1 + N2 + i) + g * at(b, i);
        grad[SIZE - 1] = at(grad, SIZE - 1) + g;
        da.fill(0);
        for (let j = 0; j < HID; j++) {
          const gb = g * at(w, N1 + N2 + j) * (1 - at(b, j) ** 2);
          const row = N1 + j * (HID + 1);
          for (let i = 0; i < HID; i++) {
            grad[row + i] = at(grad, row + i) + gb * at(a, i);
            da[i] = at(da, i) + gb * at(w, row + i);
          }
          grad[row + HID] = at(grad, row + HID) + gb;
        }
        let toHeld = 0;
        for (let j = 0; j < HID; j++) {
          const ga = at(da, j) * (1 - at(a, j) ** 2);
          const row = j * (IN + 1);
          for (let i = 0; i < IN; i++) grad[row + i] = at(grad, row + i) + ga * at(x, i);
          grad[row + IN] = at(grad, row + IN) + ga;
          toHeld += ga * at(w, row + 2) * 2;
        }
        later = -toHeld;
      }
    }
    const k = 1 / ((1 - tail) * batch);
    this.#step++;
    const rate = 0.012 / (1 + this.#step / 400);
    const fix1 = 1 - 0.9 ** this.#step;
    const fix2 = 1 - 0.999 ** this.#step;
    const adam = (m: number, v: number) => (rate * (m / fix1)) / (Math.sqrt(v / fix2) + 1e-8);
    for (let i = 0; i < SIZE; i++) {
      const g = at(grad, i) * k;
      this.#m[i] = 0.9 * at(this.#m, i) + 0.1 * g;
      this.#v[i] = 0.999 * at(this.#v, i) + 0.001 * g * g;
      w[i] = at(w, i) - adam(at(this.#m, i), at(this.#v, i));
    }
    const g = 1 - hits * k;
    this.#levelM = 0.9 * this.#levelM + 0.1 * g;
    this.#levelV = 0.999 * this.#levelV + 0.001 * g * g;
    this.#level -= 3 * adam(this.#levelM, this.#levelV);
  }
}
