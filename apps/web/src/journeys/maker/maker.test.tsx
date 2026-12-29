import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { seeded } from '../maths';
import { MAKER_OUTLINE } from '../outlines';
import { checkAnswers, checkSmooth, checkStages, checkWorkings } from '../story-checks';
import { MakerDesk } from './desk';
import {
  BEST_DISTANCE,
  FAR,
  HIGH,
  LOW,
  PLAIN,
  ROUNDS,
  SAME,
  bestQuote,
  bestSpread,
  day,
  days,
  fairTo,
  honestAsk,
  honestBid,
  honestSpread,
  income,
  score,
  spots,
  spreadOf,
  update,
  value,
} from './maths';
import {
  BOOKS,
  GUARDED,
  KEPT_BY,
  MAKER_REST,
  RESULTS,
  TAPES,
  TOLD_PATH,
  bookBar,
  kept,
} from './space';
import { MAKER_CHECKS, MAKER_STAGES } from './stages';
import { MAKER_WORKINGS } from './working';

describe('quotes', () => {
  it('earns the most one over k from the mid', () => {
    expect(income(BEST_DISTANCE)).toBeGreaterThan(income(BEST_DISTANCE + 0.01));
    expect(income(BEST_DISTANCE)).toBeGreaterThan(income(BEST_DISTANCE - 0.01));
  });

  it('follows the paper’s formulas', () => {
    expect(fairTo(3, 0.5)).toBeCloseTo(100 - 3 * 0.1 * 4 * 0.5, 12);
    // Table 1 lists a spread of 1.29, which is the part that does not depend on time.
    expect(bestSpread(0)).toBeCloseTo(1.29, 2);
    expect(bestSpread(0, 0)).toBeCloseTo(2 / 1.5, 12);
    expect(bestSpread(0, 1e-5)).toBeCloseTo(bestSpread(0, 0), 4);
  });

  it('solves the log term for an exponential utility', () => {
    const [g, k] = [0.1, 1.5];
    const f = (p: number) => Math.exp(-k * p) * (1 - Math.exp(-g * p));
    const best = Math.log(1 + g / k) / g;
    expect(f(best)).toBeGreaterThan(f(best + 0.01));
    expect(f(best)).toBeGreaterThan(f(best - 0.01));
  });
});

describe('simulated days', () => {
  it('comes close to Avellaneda and Stoikov’s tables 1 to 3', () => {
    // Mean profit, its deviation, and the deviation of the final inventory.
    for (const [fear, lean, profit, sd, q] of [
      [0.1, true, 62.94, 5.89, 2.8],
      [0.1, false, 67.21, 13.43, 8.66],
      [0.01, true, 66.78, 8.76, 4.7],
    ] as const) {
      const ds = days({ ...PLAIN, fear, lean }, 1000, 5);
      const p = spreadOf(ds.map((d) => d.profit));
      expect(Math.abs(p.mean / profit - 1), `${fear} ${lean} mean`).toBeLessThan(0.05);
      expect(Math.abs(p.sd / sd - 1), `${fear} ${lean} sd`).toBeLessThan(0.15);
      expect(Math.abs(spreadOf(ds.map((d) => d.q)).sd / q - 1), `${fear} q`).toBeLessThan(0.15);
    }
  });

  it('splits the profit into parts that add up', () => {
    for (const rules of [
      { ...PLAIN, lean: true, informed: 0.3 },
      { ...PLAIN, crash: true, limit: 5, stop: 20 },
    ])
      for (let seed = 1; seed < 20; seed++) {
        const d = day(rules, seeded(seed));
        expect(d.profit).toBeCloseTo(d.spread - d.picked + d.drift, 8);
        expect(d.path.at(-1)?.profit).toBeCloseTo(d.profit, 8);
      }
  });

  it('keeps to its limit and stays shut after the stop', () => {
    const d = GUARDED();
    for (const m of d.path) expect(Math.abs(m.q)).toBeLessThanOrEqual(5);
    expect(d.q).toBe(0);
    expect(d.profit).toBeGreaterThan(TAPES.crash().profit + 100);
  });

  it('shows the days the words describe', () => {
    const most = (d: ReturnType<typeof day>) => Math.max(...d.path.map((m) => Math.abs(m.q)));
    expect(TAPES.plain().path.at(-1)?.trades).toBe(TAPES.plain().trades);
    expect(most(TAPES.plain())).toBe(21);
    expect(most(TAPES.leaning())).toBe(3);
    const { plain, leaning } = RESULTS();
    expect(leaning.profit.sd / plain.profit.sd).toBeCloseTo(0.5, 1);
    expect(plain.profit.mean - leaning.profit.mean).toBeGreaterThan(0);
    expect(plain.profit.mean - leaning.profit.mean).toBeLessThan(5);
  });

  it('keeps less as more callers know', () => {
    const k = KEPT_BY().map((x) => x[1]);
    for (let i = 1; i < k.length; i++) expect(k[i]).toBeLessThan(k[i - 1] ?? 0);
    expect(bookBar(BOOKS().length, 1).from).toBeCloseTo(kept(BOOKS()), 9);
  });
});

describe('informed callers', () => {
  it('breaks even on average at the honest quotes', () => {
    const u = seeded(4);
    const [belief, informed] = [0.4, 0.3];
    const [bid, ask] = [honestBid(belief, informed), honestAsk(belief, informed)];
    let [sold, bought, nSold, nBought] = [0, 0, 0, 0];
    for (let i = 0; i < 200_000; i++) {
      const high = u() < belief;
      const buys = u() < informed ? high : u() < 0.5;
      const worth = high ? HIGH : LOW;
      if (buys) {
        sold += ask - worth;
        nSold++;
      } else {
        bought += worth - bid;
        nBought++;
      }
    }
    expect(Math.abs(sold / nSold)).toBeLessThan(0.03);
    expect(Math.abs(bought / nBought)).toBeLessThan(0.03);
  });

  it('needs a gap of alpha times what they know, at even odds', () => {
    expect(honestSpread(0.5, 0.25)).toBeCloseTo(0.25 * (HIGH - LOW), 12);
    expect(honestSpread(1, 0.5)).toBeCloseTo(0, 12);
  });

  it('is a fair guess: beliefs do not drift on average, and buys then sales cancel', () => {
    const [b, a] = [0.3, 0.4];
    const buy = b * ((1 + a) / 2) + (1 - b) * ((1 - a) / 2);
    expect(buy * update(b, a, true) + (1 - buy) * update(b, a, false)).toBeCloseTo(b, 12);
    expect(update(update(b, a, true), a, false)).toBeCloseTo(b, 12);
    expect(TOLD_PATH().at(-1)).toBeGreaterThan(0.95);
  });
});

describe('the game', () => {
  it('knows the best quotes', () => {
    for (let seed = 1; seed < 40; seed++)
      for (const s of spots(seed)) {
        const best = bestQuote(s);
        for (let bid = 0; bid <= FAR; bid += 0.05)
          for (const ask of [0, 0.5, best.ask, 1.5, FAR])
            expect(value(s, { bid, ask })).toBeLessThanOrEqual(value(s, best) + 1e-9);
        expect(value(s, best)).toBeGreaterThan(0);
        if (s.q > 0) expect(best.ask).toBeLessThan(best.bid);
      }
  });

  it('rewards leaning: fixed quotes never reach full marks', () => {
    for (let seed = 1; seed < 60; seed++) {
      const all = spots(seed);
      expect(score(all, all.map(bestQuote))).toBe(100);
      expect(
        score(
          all,
          all.map(() => SAME),
        ),
      ).toBeLessThan(100);
    }
  });

  it('plays eight positions to a result', async () => {
    render(<MakerDesk />);
    for (let i = 0; i < ROUNDS; i++) {
      await userEvent.click(screen.getByRole('button', { name: 'Show quotes' }));
      expect(screen.getByText(/of the best/)).toBeInTheDocument();
      await userEvent.click(
        screen.getByRole('button', { name: i === ROUNDS - 1 ? 'See the score' : 'Next position' }),
      );
    }
    const result = screen.getByRole('region', { name: 'Result' });
    expect(within(result).getByText('The same quotes every time')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByText('Position 1 of 8')).toBeInTheDocument();
  });

  it('runs 500 days', async () => {
    render(<MakerDesk />);
    await userEvent.click(screen.getByRole('radio', { name: 'Run 500 days' }));
    await userEvent.click(screen.getByRole('button', { name: 'Wild day' }));
    expect(screen.getByText(/the pile decides/)).toBeInTheDocument();
  });
});

describe('the story', () => {
  it('has complete stages with finite numbers inside their charts', () => {
    checkStages(MAKER_STAGES, MAKER_REST, MAKER_OUTLINE);
  });
  it('never jumps', () => {
    checkSmooth(MAKER_STAGES, MAKER_REST, [
      'plain',
      'leaning',
      'crash',
      'hill',
      'crowd',
      'risk',
      'fair',
      'results',
      'honest',
      'learn',
      'books',
    ]);
  });
  it('has derivations that typeset, with one right option each', () => {
    checkWorkings(MAKER_WORKINGS);
  });
  it('has checks with the right answers', () => {
    expect(MAKER_CHECKS).toHaveLength(MAKER_OUTLINE.checks);
    checkAnswers(MAKER_CHECKS, [
      1 / 2,
      Math.sqrt(100),
      fairTo(5, 0.5, 0.1, 1, 200),
      honestSpread(0.5, 0.25),
      100 * (2.25 / 3.25),
      10_000 * (0.05 - 0.03 - 0.005),
    ]);
  });
});
