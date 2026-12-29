import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { gaussian, seeded } from '../maths';
import { FOLIO_OUTLINE } from '../outlines';
import { checkAnswers, checkSmooth, checkStages, checkWorkings } from '../story-checks';
import { FolioDesk } from './desk';
import {
  BEST,
  CASH,
  EQUAL,
  HOLDINGS,
  ROUNDS,
  SAFEST,
  bestBet,
  bets,
  betGrowth,
  correlations,
  covariance,
  everFalls,
  frontier,
  growth,
  kellyShare,
  manyRisk,
  meanOf,
  pairDensity,
  riskOf,
  riskShares,
  safestWeight,
  score,
  sharpe,
  solve,
  twoRisk,
} from './maths';
import { CLOUD, EDGE, FOLIO_REST, GUESSES, linked, middle, rollAt, three } from './space';
import { FOLIO_CHECKS, FOLIO_STAGES } from './stages';
import { FOLIO_WORKINGS } from './working';

const add = (w: readonly number[], i: number, by: number) =>
  w.map((x, j) => (i === j ? x + by : x));

describe('mixes', () => {
  it('solves linear equations', () => {
    const m = covariance();
    const x = solve(m, [1, 2, 3, 4, 5, 6]);
    m.forEach((row, i) => {
      expect(row.reduce((s, v, j) => s + v * (x[j] ?? 0), 0)).toBeCloseTo(i + 1, 9);
    });
    // Needs a row swap.
    expect(
      solve(
        [
          [0, 1],
          [1, 0],
        ],
        [2, 3],
      ),
    ).toEqual([3, 2]);
  });

  it('agrees with the textbook case of two holdings', () => {
    // Ruppert and Matteson, example 16.2: means 14% and 8%, deviations 20% and 15%, no correlation.
    expect(safestWeight(0.2, 0.15, 0)).toBeCloseTo(0.0225 / 0.0625, 12);
    expect(twoRisk(0.36, 0.2, 0.15, 0)).toBeCloseTo(0.12, 12);
    expect(twoRisk(0.5, 0.2, 0.1, 1)).toBeCloseTo(0.15, 12);
    expect(twoRisk(1 / 3, 0.2, 0.1, -1)).toBeCloseTo(0, 6);
  });

  it('has a best mix that no small change improves', () => {
    expect(BEST.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    HOLDINGS.forEach((_, i) => {
      for (const by of [-0.01, 0.01]) {
        expect(sharpe(add(BEST, i, by))).toBeLessThan(sharpe(BEST));
        for (let j = 0; j < i; j++)
          expect(riskOf(add(add(SAFEST, i, by), j, -by))).toBeGreaterThan(riskOf(SAFEST));
      }
    });
    for (const w of CLOUD()) expect(sharpe(w)).toBeLessThanOrEqual(sharpe(BEST) + 1e-12);
  });

  it('draws an edge that hits its targets and that no mix crosses', () => {
    for (const target of [0.07, 0.1, 0.13]) {
      const w = frontier(target);
      expect(w.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
      expect(meanOf(w)).toBeCloseTo(target, 9);
    }
    for (const w of CLOUD())
      expect(riskOf(w)).toBeGreaterThanOrEqual(riskOf(frontier(meanOf(w))) - 1e-9);
    expect(EDGE().length).toBe(81);
    // The best mix is where the line from cash touches it.
    expect(riskOf(frontier(meanOf(BEST)))).toBeCloseTo(riskOf(BEST), 9);
  });

  it('splits risk into parts that add up', () => {
    expect(riskShares(EQUAL).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    // At the safest mix every holding carries risk in line with its money.
    riskShares(SAFEST).forEach((x, i) => {
      expect(x).toBeCloseTo(SAFEST[i] ?? 0, 9);
    });
  });

  it('rolls to the bottom of the bowl', () => {
    const [s, b] = rollAt(1);
    for (const d of [-0.02, 0.02]) {
      expect(riskOf(three(s + d, b))).toBeGreaterThan(riskOf(three(s, b)));
      expect(riskOf(three(s, b + d))).toBeGreaterThan(riskOf(three(s, b)));
    }
  });
});

describe('correlation', () => {
  it('has a joint density that adds up to one', () => {
    let sum = 0;
    for (let x = -6; x <= 6; x += 0.1)
      for (let y = -6; y <= 6; y += 0.1) sum += pairDensity(x, y, 0.6) * 0.01;
    expect(sum).toBeCloseTo(1, 4);
  });

  it('links draws as asked, and knows how often both fall', () => {
    const u = seeded(2);
    let [xy, both] = [0, 0];
    const n = 100_000;
    for (let i = 0; i < n; i++) {
      const [x, y] = linked([gaussian(u), gaussian(u)], 0.7);
      xy += x * y;
      if (x < 0 && y < 0) both++;
    }
    expect(xy / n).toBeCloseTo(0.7, 1);
    expect(both / n).toBeCloseTo(0.25 + Math.asin(0.7) / (2 * Math.PI), 2);
  });

  it('leaves the shared risk however many you hold', () => {
    expect(manyRisk(1, 0.3)).toBe(1);
    expect(manyRisk(1e9, 0.3)).toBeCloseTo(Math.sqrt(0.3), 6);
  });

  it('stays a possible table in a panic, and makes every mix riskier', () => {
    for (const panic of [0, 0.5, 1]) {
      const u = seeded(5);
      const m = correlations(panic);
      for (let k = 0; k < 200; k++) {
        const w = m.map(() => gaussian(u));
        const v = m.reduce(
          (s, row, i) => s + row.reduce((r, x, j) => r + x * (w[i] ?? 0) * (w[j] ?? 0), 0),
          0,
        );
        expect(v).toBeGreaterThan(0);
      }
    }
    expect(riskOf(EQUAL, 1)).toBeGreaterThan(2 * riskOf(EQUAL));
  });
});

describe('guessing', () => {
  it('needs about a century to beat an equal split half the time', () => {
    const beats = GUESSES().map((xs) => xs.filter((x) => x > sharpe(EQUAL)).length / xs.length);
    for (let i = 1; i < beats.length; i++) expect(beats[i]).toBeGreaterThan(beats[i - 1] ?? 0);
    expect(beats[1]).toBeLessThan(0.1);
    expect(beats[4]).toBeGreaterThan(0.45);
    expect(beats[4]).toBeLessThan(0.65);
    expect(middle(GUESSES()[0] ?? [])).toBeLessThan(0.5 * sharpe(BEST));
  });
});

describe('bet sizes', () => {
  it('grows fastest at Kelly and not at all at twice Kelly', () => {
    expect(growth(1, 0.5)).toBeCloseTo(0.125, 12);
    expect(growth(2, 0.5)).toBeCloseTo(0, 12);
    expect(growth(0.5, 0.5) / growth(1, 0.5)).toBeCloseTo(0.75, 12);
    expect(kellyShare(0.05, 0.2)).toBeCloseTo(1.25, 12);
    expect(bestBet({ win: 0.6, pays: 1 })).toBeCloseTo(0.2, 12);
  });

  it('falls as often as Thorp’s formula says', () => {
    const u = seeded(11);
    const [n, dt, years, ratio] = [1500, 0.02, 60, 0.6];
    for (const c of [0.5, 1]) {
      // Log wealth with r = 0, checked between steps with the chance of a dip in the gap.
      const drift = growth(c, ratio) * dt;
      const s = c * ratio * Math.sqrt(dt);
      const floor = Math.log(0.5);
      let hits = 0;
      for (let k = 0; k < n; k++) {
        let x = 0;
        for (let i = 0; i < years / dt; i++) {
          const y = x + drift + s * gaussian(u);
          if (y <= floor || u() < Math.exp((-2 * (x - floor) * (y - floor)) / s ** 2)) {
            hits++;
            break;
          }
          x = y;
          if (x > 6) break;
        }
      }
      expect(Math.abs(hits / n - everFalls(0.5, c)), `c = ${c}`).toBeLessThan(0.035);
    }
    expect(everFalls(0.5, 0.5)).toBeCloseTo(0.125, 12);
    expect(everFalls(0.5, 2)).toBe(1);
  });

  it('gives eight bets whose best size beats every other', () => {
    for (let seed = 1; seed < 40; seed++) {
      const all = bets(seed);
      expect(all).toHaveLength(ROUNDS);
      expect(all.filter((b) => bestBet(b) < 1e-9)).toHaveLength(2);
      for (const b of all)
        for (let f = 0; f < 1; f += 0.02)
          expect(betGrowth(b, f)).toBeLessThanOrEqual(betGrowth(b, bestBet(b)) + 1e-12);
      expect(score(all, all.map(bestBet))).toBe(100);
      expect(
        score(
          all,
          all.map(() => 0.1),
        ),
      ).toBeLessThan(65);
    }
  });
});

describe('the desk', () => {
  it('plays eight bets to a result', async () => {
    render(<FolioDesk />);
    for (let i = 0; i < ROUNDS; i++) {
      await userEvent.click(screen.getByRole('button', { name: 'Place the bet' }));
      expect(screen.getByText('Best size')).toBeInTheDocument();
      await userEvent.click(
        screen.getByRole('button', { name: i === ROUNDS - 1 ? 'See the score' : 'Next bet' }),
      );
    }
    const result = screen.getByRole('region', { name: 'Result' });
    expect(within(result).getByText('Half Kelly')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByText('Bet 1 of 8')).toBeInTheDocument();
  });

  it('builds a mix', async () => {
    render(<FolioDesk />);
    await userEvent.click(screen.getByRole('radio', { name: 'Build a mix' }));
    await userEvent.click(screen.getByRole('button', { name: 'Best reward' }));
    expect(screen.getByText(/as good as it gets/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Safest' }));
    expect(screen.getByText(/Bonds carry most of the risk/)).toBeInTheDocument();
  });
});

describe('the story', () => {
  it('has complete stages with finite numbers inside their charts', () => {
    checkStages(FOLIO_STAGES, FOLIO_REST, FOLIO_OUTLINE);
    expect(CASH).toBe(0.06);
  });
  it('never jumps', () => {
    checkSmooth(FOLIO_STAGES, FOLIO_REST, [
      'one',
      'pair',
      'mix',
      'many',
      'bowl',
      'plane',
      'cash',
      'guess',
      'kelly',
      'fall',
      'matrix',
    ]);
  });
  it('has derivations that typeset, with one right option each', () => {
    checkWorkings(FOLIO_WORKINGS);
  });
  it('has checks with the right answers', () => {
    expect(FOLIO_CHECKS).toHaveLength(FOLIO_OUTLINE.checks);
    checkAnswers(FOLIO_CHECKS, [
      100 * Math.sqrt(0.02),
      30 * Math.sqrt(0.25),
      100 * (4 / 5.5),
      100 * bestBet({ win: 0.6, pays: 1 }),
      100 * 0.5 ** 3,
      20 / Math.sqrt(16),
    ]);
  });
});
