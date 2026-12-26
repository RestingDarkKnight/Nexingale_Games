import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { seeded } from '../maths';
import { ORDER_OUTLINE } from '../outlines';
import { checkAnswers, checkSmooth, checkStages, checkWorkings } from '../story-checks';
import { OrderDesk } from './desk';
import {
  ASKS,
  BIDS,
  BIG,
  ETA,
  FLOW,
  REGRET_START,
  ROUNDS,
  SIGMA,
  TAKE_COST,
  best,
  bestHurry,
  breakEven,
  deals,
  fillChance,
  impactPath,
  left,
  peakImpact,
  plan,
  receipt,
  regret,
  restCost,
  score,
  upChance,
  walk,
} from './maths';
import { ORDER_REST, QUEUE, YOU, aheadOfYou, billBar, BILL, RACE, waiting } from './space';
import { ORDER_CHECKS, ORDER_STAGES } from './stages';
import { ORDER_WORKINGS } from './working';

describe('the book', () => {
  it('walks up the sell side', () => {
    expect(walk(300)).toMatchObject({ filled: 300, last: 500.05 });
    const f = walk(1000);
    expect(f.average).toBeCloseTo((400 * 500.05 + 600 * 500.1) / 1000, 9);
    expect(f.taken.slice(0, 3)).toEqual([400, 600, 0]);
    expect(walk(1e6).filled).toBe(ASKS.reduce((a, b) => a + b, 0));
  });

  it('starts you behind exactly the shares at the best bid, and ends with you filled', () => {
    expect(aheadOfYou(0)).toBe(BIDS[0]);
    for (let w = 0; w < 1; w += 0.01)
      expect(aheadOfYou(w + 0.01)).toBeLessThanOrEqual(aheadOfYou(w) + 1e-9);
    const you = QUEUE[YOU];
    expect(you && waiting(you, 1)).toBe(0);
    // Nobody trades with you while anyone is ahead.
    for (let w = 0; w < 1; w += 0.01)
      if (you && waiting(you, w) < you.shares) expect(aheadOfYou(w)).toBeLessThan(1e-9);
  });
});

/** Plays the two queues out, event by event. */
function play(u: () => number, bid: number, ask: number, mine: boolean): 'fill' | 'up' | 'down' {
  let [b, a] = [bid, ask];
  for (;;) {
    // A resting order is only reached from the front, so arrivals behind it do not count.
    const upB = mine ? 0 : FLOW.arrive;
    const downB = FLOW.market + FLOW.cancel * (mine ? b - 1 : b);
    const downA = FLOW.market + FLOW.cancel * a;
    const r = u() * (upB + downB + FLOW.arrive + downA);
    if (r < upB) b++;
    else if (r < upB + downB) b--;
    else if (r < upB + downB + FLOW.arrive) a++;
    else a--;
    if (b === 0) return mine ? 'fill' : 'down';
    if (a === 0) return 'up';
  }
}

describe('queues', () => {
  it('gives the chance of a fill that simulation gives', () => {
    const u = seeded(3);
    const N = 20_000;
    for (const [b, a] of [
      [1, 1],
      [2, 1],
      [5, 5],
      [8, 3],
    ] as const) {
      let n = 0;
      for (let i = 0; i < N; i++) if (play(u, b, a, true) === 'fill') n++;
      expect(Math.abs(n / N - fillChance(b, a)), `${b},${a}`).toBeLessThan(0.013);
    }
  });

  it('uses the paper’s queue rates correctly: its table 3 of step-up chances', () => {
    const u = seeded(8);
    const N = 20_000;
    // Cont, Stoikov and Talreja (2010), table 3, Laplace transform rows.
    for (const [b, a, p] of [
      [1, 1, 0.5],
      [2, 1, 0.664],
      [5, 1, 0.812],
      [1, 5, 0.188],
      [4, 3, 0.563],
    ] as const) {
      let n = 0;
      for (let i = 0; i < N; i++) if (play(u, b, a, false) === 'up') n++;
      expect(Math.abs(n / N - p), `${b},${a}`).toBeLessThan(0.013);
    }
  });

  it('fills get likelier further forward and with more sellers opposite', () => {
    for (let b = 1; b < 10; b++)
      for (let a = 1; a < 10; a++) {
        expect(fillChance(b, a)).toBeGreaterThan(fillChance(b + 1, a));
        expect(fillChance(b, a)).toBeLessThan(fillChance(b, a + 1));
      }
  });

  it('the arctan is flat in the sense of Laplace, with the right edges', () => {
    expect(upChance(3, 3)).toBeCloseTo(0.5, 12);
    expect(upChance(5, 0)).toBeCloseTo(1, 12);
    expect(upChance(0, 5)).toBe(0);
    const h = 1e-3;
    for (const [x, y] of [
      [2, 5],
      [7, 3],
    ] as const) {
      const bend =
        upChance(x + h, y) +
        upChance(x - h, y) +
        upChance(x, y + h) +
        upChance(x, y - h) -
        4 * upChance(x, y);
      expect(Math.abs(bend / h ** 2)).toBeLessThan(1e-4);
    }
  });

  it('the race shown ends with the sellers gone', () => {
    expect(RACE[RACE.length - 1]?.[1]).toBe(0);
  });

  it('a fill is followed by a fall on average, a miss by a rise', () => {
    const r = regret();
    expect(Math.abs(r.fillShare - fillChance(REGRET_START.place, REGRET_START.ask))).toBeLessThan(
      0.02,
    );
    expect(r.afterFill[40]).toBeLessThan(-0.1);
    expect(r.afterMiss[0]).toBe(1);
  });
});

describe('big orders', () => {
  it('follows the square-root law and lets part of the push fade', () => {
    expect(peakImpact(40_000) / peakImpact(10_000)).toBeCloseTo(2, 12);
    expect(impactPath(50_000, 0.5)).toBeCloseTo(peakImpact(50_000), 9);
    expect(impactPath(50_000, 1)).toBeLessThan(0.5 * peakImpact(50_000));
  });

  it('prices a schedule as the integrals do', () => {
    for (const k of [0, 0.7, 3, 10]) {
      const n = 20_000;
      let [speed, held] = [0, 0];
      for (let i = 0; i < n; i++) {
        const [a, b] = [left(k, i / n), left(k, (i + 1) / n)];
        speed += (a - b) ** 2 * n;
        held += ((a + b) / 2) ** 2 / n;
      }
      const p = plan(k);
      expect(p.cost / (ETA * BIG ** 2 * speed)).toBeCloseTo(1, 4);
      expect(p.risk / (SIGMA * BIG * Math.sqrt(held))).toBeCloseTo(1, 4);
    }
  });

  it('the best hurry beats its neighbours', () => {
    const lambda = 1e-6;
    const k = bestHurry(lambda);
    const total = (h: number) => plan(h).cost + lambda * plan(h).risk ** 2;
    expect(total(k)).toBeLessThan(total(k * 1.05));
    expect(total(k)).toBeLessThan(total(k * 0.95));
  });
});

describe('the bill', () => {
  it('charges NSE delivery rates on what was paid', () => {
    const [half, depth, stt, stamp, fees] = receipt(1000).map((c) => c.perShare);
    expect((half ?? 0) + (depth ?? 0)).toBeCloseTo(500.08 - 500.025, 9);
    expect(stt).toBeCloseTo(0.50008, 6);
    expect(stamp).toBeCloseTo(0.075012, 6);
    expect(fees).toBeCloseTo(500.08 * 0.0000317 * 1.18, 9);
    expect(billBar(BILL.length, 1).from).toBeCloseTo(receipt().reduce((s, c) => s + c.perShare, 0));
  });
});

describe('the game', () => {
  it('scores choices from 0 to 100 and mixes both answers', () => {
    for (let seed = 1; seed < 60; seed++) {
      const ds = deals(seed);
      expect(ds).toHaveLength(ROUNDS);
      expect(score(ds, ds.map(best))).toBe(100);
      expect(
        score(
          ds,
          ds.map((d) => (best(d) === 'take' ? 'rest' : 'take')),
        ),
      ).toBe(0);
      const rests = ds.filter((d) => best(d) === 'rest').length;
      expect(rests).toBeGreaterThanOrEqual(4);
      expect(rests).toBeLessThanOrEqual(6);
      for (const d of ds) expect(d.fill > breakEven(d.chase)).toBe(best(d) === 'rest');
    }
    expect(restCost(breakEven(2.5), 2.5)).toBeCloseTo(TAKE_COST, 12);
  });

  it('plays ten orders to a result', async () => {
    render(<OrderDesk />);
    for (let i = 0; i < ROUNDS; i++) {
      await userEvent.click(
        screen.getByRole('button', { name: i % 2 ? 'Take now' : 'Wait in line' }),
      );
      expect(screen.getByText('Chance of a fill')).toBeInTheDocument();
      await userEvent.click(
        screen.getByRole('button', { name: i === ROUNDS - 1 ? 'See the score' : 'Next order' }),
      );
    }
    const result = screen.getByRole('region', { name: 'Result' });
    expect(within(result).getByText('Best possible')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByText('Order 1 of 10')).toBeInTheDocument();
  });

  it('plans a big order', async () => {
    render(<OrderDesk />);
    await userEvent.click(screen.getByRole('radio', { name: 'Plan a big order' }));
    await userEvent.click(screen.getByRole('button', { name: 'In a panic' }));
    expect(screen.getByText(/paying more to hurry/)).toBeInTheDocument();
  });
});

describe('the story', () => {
  it('has complete stages with finite numbers inside their charts', () => {
    checkStages(ORDER_STAGES, ORDER_REST, ORDER_OUTLINE);
  });
  it('never jumps', () => {
    checkSmooth(ORDER_STAGES, ORDER_REST, [
      'book',
      'wire',
      'line',
      'race',
      'odds',
      'after',
      'bill',
    ]);
  });
  it('has derivations that typeset, with one right option each', () => {
    checkWorkings(ORDER_WORKINGS);
  });
  it('has checks with the right answers', () => {
    expect(ORDER_CHECKS).toHaveLength(ORDER_OUTLINE.checks);
    checkAnswers(ORDER_CHECKS, [
      (300 * 50 + 500 * 50.05 + 200 * 50.1) / 1000,
      breakEven(2.5),
      upChance(3, 1),
      0.4 * Math.sqrt(9),
      (0.06 + 0.24) / 200,
      1 / 4,
    ]);
  });
});
