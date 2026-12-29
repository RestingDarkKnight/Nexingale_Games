import { describe, expect, it } from 'vitest';

import { deltaRule, fee, netRule, newTrainer, practise, prices, report, results } from './hedge';
import {
  GAME,
  apply,
  ask,
  attention,
  bell,
  bent,
  bestValues,
  border,
  descend,
  echo,
  families,
  forest,
  gini,
  growTree,
  kMeans,
  kurtosis,
  leak,
  logistic,
  market,
  mean,
  noisy,
  policy,
  polyFit,
  qLearn,
  ridge,
  score,
  shuffled,
  softmax,
  stormy,
  straight,
  supportVectors,
  volDays,
  volMove,
  worth,
} from './maths';
import { backward, forward, makeNet, sigmoid, train } from './net';

const DAYS = market(120, 0.25, 5);
const LATER = market(2000, 0.25, 77);
const both = (f: (a: number, b: number) => number) =>
  [score(f, DAYS), score(f, LATER)].map((x) => (100 * x).toFixed(1));

describe('fits', () => {
  it('overfits as the text says, and a price on weights cures it', () => {
    const [learn, test] = [noisy(15, 0.25, 3), noisy(400, 0.25, 99)];
    const at = (d: number, price = 0) => {
      const f = polyFit(learn, d, price);
      return [f.error(learn), f.error(test)].map((x) => Number(x.toPrecision(2)));
    };
    expect(at(1)).toEqual([0.34, 0.42]);
    expect(at(4)).toEqual([0.17, 0.28]);
    expect(at(9)).toEqual([0.13, 3.4]);
    expect(at(11)).toEqual([0.098, 42]);
    expect(at(11, 0.1)).toEqual([0.13, 0.31]);
  });
  it('walks down the valley at the promised speed', () => {
    const far = (p: readonly (readonly [number, number])[], i: number) => p[i]?.[0] ?? 0;
    const path = descend(20, 2 / 21, 0, 40);
    expect(far(path, 21) / far(path, 20)).toBeCloseTo(19 / 21, 10);
    expect(Math.abs(descend(20, 0.11, 0, 60)[60]?.[1] ?? 0)).toBeGreaterThan(100);
  });
  it('finds a miracle only when the future leaks in', () => {
    const over = (ahead: number, mixed: boolean, gap: number) =>
      mean([1, 2, 3, 4, 5].map((s) => leak(ahead, 5, mixed, gap, s)));
    expect(over(20, true, 0)).toBeCloseTo(0.6, 2);
    expect(over(20, false, 20)).toBeCloseTo(0.48, 2);
    expect(over(1, true, 0)).toBeCloseTo(0.5, 2);
  });
});

describe('classes', () => {
  it('scores as the text says', () => {
    const line = logistic(DAYS, straight);
    expect(line.w.map((x) => x.toFixed(1))).toEqual(['-0.7', '0.8', '3.5']);
    expect(both(line.f)).toEqual(['80.0', '77.3']);
    expect(both(logistic(DAYS, bent).f)[1]).toBe('88.4');
    expect(both(supportVectors(DAYS, 0.6, 2).f)[1]).toBe('86.9');
    expect(both(supportVectors(DAYS, 0.1, 2).f)).toEqual(['97.5', '81.2']);
    expect(both((a, b) => (border(a, b) > 0 ? 1 : 0))[1]).toBe('90.5');
  });
  it('grows trees and forests', () => {
    expect(0.48 - 0.5 * gini(0.2)).toBeCloseTo(0.32, 10);
    const tree = (depth: number) => {
      const t = growTree(DAYS, depth);
      return both((a, b) => ask(t, a, b));
    };
    expect(tree(1)).toEqual(['83.3', '74.9']);
    expect(tree(4)).toEqual(['96.7', '85.0']);
    expect(tree(10)).toEqual(['97.5', '84.7']);
    expect(both(forest(DAYS, 1, 8, 2))).toEqual(['94.2', '82.5']);
    expect(both(forest(DAYS, 100, 8, 2))).toEqual(['100.0', '85.7']);
  });
  it('groups shares, and sometimes gets stuck', () => {
    const shares = families(60, 0.22, 4);
    const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
    const ends = (k: number) => seeds.map((s) => kMeans(shares, k, 15, s).costs.at(-1) ?? 0);
    expect([1, 2, 3, 4, 5, 6].map((k) => Math.min(...ends(k)).toFixed(1))).toEqual([
      '45.5',
      '18.6',
      '6.8',
      '5.7',
      '4.8',
      '3.9',
    ]);
    expect(ends(3).filter((c) => c > 17)).toHaveLength(1);
    const costs = kMeans(shares, 4, 15, 3).costs;
    costs.forEach((c, i) => {
      if (i > 0) expect(c).toBeLessThanOrEqual((costs[i - 1] ?? 0) + 1e-9);
    });
  });
});

describe('networks', () => {
  it('goes back by hand and by machine to the same slopes', () => {
    const h = Math.tanh(1);
    expect([h, 0.5 * h * h, h * h, h * (1 - h * h) * 2].map((x) => x.toFixed(3))).toEqual([
      '0.762',
      '0.290',
      '0.580',
      '0.640',
    ]);
    const f = (1 - 0.1 * h * h) * Math.tanh(2 * (0.5 - 0.1 * h * (1 - h * h) * 2));
    expect([f, 0.5 * f * f].map((x) => x.toFixed(3))).toEqual(['0.662', '0.219']);

    const net = makeNet(3, 5, 4);
    const x = [0.3, -0.7, 1.1];
    const memory = new Float64Array(5);
    const out = forward(net, x, memory);
    const grad = new Float64Array(net.p.length);
    const back = backward(net, x, memory, 1, grad, 2);
    const e = 1e-6;
    net.p.forEach((v, i) => {
      net.p[i] = v + e;
      expect((forward(net, x, new Float64Array(5)) - out) / e).toBeCloseTo(grad[i] ?? 0, 4);
      net.p[i] = v;
    });
    const moved = forward(net, [0.3, -0.7, 1.1 + e], new Float64Array(5));
    expect((moved - out) / e).toBeCloseTo(back, 4);
  });
  it('learns the border, and overlearns it', () => {
    const run = (hidden: number, steps: number) => {
      const net = makeNet(2, hidden, 1);
      train(net, DAYS, steps, 0.05, true);
      const h = new Float64Array(hidden);
      return both((a, b) => sigmoid(forward(net, [a, b], h)));
    };
    expect(run(8, 300)).toEqual(['92.5', '86.4']);
    expect(run(8, 1000)).toEqual(['94.2', '84.0']);
    expect(run(30, 1000)).toEqual(['95.0', '84.7']);
  });
  it('spreads attention', () => {
    const keys = [
      [1, 0],
      [0, 1],
      [1, 1],
    ];
    expect(attention(keys, keys, false)[0]?.map((x) => x.toFixed(2))).toEqual([
      '0.40',
      '0.20',
      '0.40',
    ]);
    expect(attention(keys, keys, true)[0]).toEqual([1, 0, 0]);
    expect(softmax([2, 1, 0]).map((x) => x.toFixed(2))).toEqual(['0.67', '0.24', '0.09']);
    expect((12 * 12288 ** 2 * 96) / 1e9).toBeCloseTo(174, 0);
  });
});

describe('acting', () => {
  it('knows the best policy and learns it slowly', () => {
    const q = bestValues(GAME);
    expect(q[4]?.map((x) => x.toFixed(2))).toEqual(['-0.14', '1.19', '1.32']);
    expect(policy(q)).toEqual([-1, -1, -1, 1, 1, 1]);
    expect(worth(policy(q), GAME)).toBeCloseTo(0.18, 10);
    expect(worth(policy(bestValues({ ...GAME, stay: 0.7 })), GAME)).toBeCloseTo(0, 10);
    const after = (n: number) =>
      [1, 2, 3].map((s) => worth(policy(qLearn(GAME, n, 0.2, s)), GAME).toFixed(2));
    expect(after(1000)).toEqual(['0.09', '0.16', '0.00']);
    expect(after(5000)).toEqual(['0.18', '0.16', '0.16']);
    expect(after(20000)).toEqual(['0.18', '0.18', '0.17']);
  });
  it('grades forgers', () => {
    const real = stormy(2500, 3);
    const grade = (x: readonly number[]) => [
      kurtosis(x).toFixed(1),
      echo(x, 1).toFixed(2),
      echo(x, 20).toFixed(2),
    ];
    expect(grade(real)).toEqual(['7.0', '0.13', '0.07']);
    expect(grade(shuffled(real, 50, 1))).toEqual(['7.8', '0.16', '0.04']);
    expect(grade(stormy(2500, 8))).toEqual(['13.1', '0.32', '0.17']);
    expect(kurtosis(bell(real, 1))).toBeCloseTo(2.9, 1);
    expect(kurtosis(shuffled(real, 1, 1))).toBeCloseTo(8.2, 1);
  });
  it('learns how volatility reacts', () => {
    const [days, later] = [volDays(250, 2), volDays(5000, 9)];
    const miss = (f: (r: number) => number) =>
      Math.sqrt(mean(later.map((d) => (d.y - f(d.x[0] ?? 0)) ** 2))).toFixed(3);
    const w = ridge(
      days.map((d) => [1, d.x[0] ?? 0]),
      days.map((d) => d.y),
      0,
    );
    const net = makeNet(1, 6, 3);
    train(net, days, 800, 0.03, false);
    const h = new Float64Array(6);
    expect([
      miss((r) => apply(w, [1, r])),
      miss((r) => forward(net, [r], h)),
      miss(volMove),
    ]).toEqual(['0.572', '0.514', '0.503']);
    expect(volMove(-4) - apply(w, [1, -4])).toBeGreaterThan(1);
  });
});

describe('deep hedging', () => {
  const paths = prices(10000, 123);
  const stats = (rule: Parameters<typeof results>[0], cost: number, p = paths) => {
    const r = report(results(rule, p, cost), 0.5);
    return [r.mean, r.sd, r.pain].map((x) => x.toFixed(2));
  };
  it('finds delta when trading is free', () => {
    expect(fee()).toBeCloseTo(2.3, 2);
    const rule = netRule(practise(newTrainer(1), 2000, 0, 0.5).net);
    expect(report(results(rule, paths, 0), 0.5).sd).toBeCloseTo(0.609, 3);
    expect(report(results(deltaRule, paths, 0), 0.5).sd).toBeCloseTo(0.606, 3);
    for (const s of [96, 100, 104])
      expect(Math.abs(rule(s, 3, 0.5) - deltaRule(s, 3, 0.5))).toBeLessThan(0.01);
  }, 30000);
  it('beats delta when trading costs, by moving to the edge of a zone', () => {
    const rule = netRule(practise(newTrainer(1), 2000, 0.005, 0.5).net);
    expect(stats(deltaRule, 0.005)).toEqual(['-0.98', '0.71', '1.24']);
    expect(stats(rule, 0.005)).toEqual(['-0.78', '0.77', '1.08']);
    expect([0.2, 0.5, 0.8].map((held) => rule(100, 3, held).toFixed(2))).toEqual([
      '0.45',
      '0.52',
      '0.64',
    ]);
    const wild = prices(10000, 123, 0.3);
    expect(report(results(rule, wild, 0.005), 0.5).worst).toBeCloseTo(-4.8, 1);
    expect(report(results(deltaRule, wild, 0.005), 0.5).worst).toBeCloseTo(-5.5, 1);
  }, 30000);
});
