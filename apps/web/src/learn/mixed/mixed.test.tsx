import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { checkSection } from '../course/check-section';
import { resetCourseCache } from '../course/store';
import { asksOf, placed } from '../course/types';
import { MIXED } from './course';
import {
  FIRST,
  SHARE,
  TRUTH,
  entryCost,
  fair,
  growth,
  growthAtEnd,
  impliedAt,
  legsOf,
  live,
  lives,
  nightFrom,
  nightSize,
  option,
  pastNights,
  varianceLeft,
  worth,
  type Plan,
} from './maths';
import { MixedPage } from './page';
import { PLAN_KEY, readPlan, resetPlanCache } from './plan';
import { WIDGETS } from './widgets';

const all = placed(MIXED);
const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/learn/mixed" element={<MixedPage />} />
        <Route path="/learn/mixed/:section" element={<MixedPage />} />
      </Routes>
    </MemoryRouter>,
  );
const straddle = legsOf({ side: 'buy', wings: false });
const fly = legsOf({ side: 'buy', wings: true });
const near = (a: number, b: number, by: number) => {
  expect(Math.abs(a - b), `${a} should be near ${b}`).toBeLessThanOrEqual(by);
};

beforeEach(() => {
  localStorage.clear();
  resetCourseCache();
  resetPlanCache();
});

describe('the made-up market', () => {
  it('hides a night of 7.5% in a volatility of 34%', () => {
    near(impliedAt(0), 0.34, 0.001);
    near(impliedAt(10), 0.42, 0.002);
    near(impliedAt(11), 0.22, 1e-9);
    near(impliedAt(0, 5), 0.22, 1e-9);
    near(nightFrom(0.34, 0.22), 0.075, 0.0005);
  });
  it('prices the options as the text says', () => {
    const w = varianceLeft(0);
    near(worth(straddle, SHARE, w).price, 78.4, 0.05);
    near(worth(fly, SHARE, w).price, 67.8, 0.05);
    near(option({ kind: 'put', k: 880 }, SHARE, w).price, 4.2, 0.05);
    near(option({ kind: 'call', k: 1120 }, SHARE, w).price, 6.4, 0.05);
    near(fair(straddle), 63.2, 0.05);
    near(fair(fly), 57.7, 0.05);
    near(fair([{ kind: 'put', k: 880, n: 1 }]), 2.1, 0.05);
    const odds = [0.2, 0.3, 0.4].map((p) => fair(straddle, SHARE, { ...TRUTH, odds: p }));
    [68, 73, 77.5].forEach((x, i) => {
      near(odds[i] ?? 0, x, 0.35);
    });
  });
  it('keeps parity', () => {
    const w = varianceLeft(4);
    const c = option({ kind: 'call', k: 950 }, 1010, w);
    const p = option({ kind: 'put', k: 950 }, 1010, w);
    near(c.price - p.price, 60, 1e-3);
    near(c.delta - p.delta, 1, 1e-6);
  });
  it('gives the table of the night', () => {
    const eve = worth(straddle, SHARE, varianceLeft(10)).price;
    const eveFly = worth(fly, SHARE, varianceLeft(10)).price;
    const gain = (r: number) => eve - worth(straddle, SHARE * (1 + r), varianceLeft(11)).price;
    const flyGain = (r: number) => eveFly - worth(fly, SHARE * (1 + r), varianceLeft(11)).price;
    for (const [r, a, b] of [
      [0, 35, 28],
      [0.03, 27, 20],
      [0.05, 14, 9],
      [0.075, -7, -9],
      [0.12, -50, -37],
      [0.2, -130, -56],
    ] as const) {
      near(gain(r), a, 0.6);
      near(flyGain(r), b, 0.6);
    }
    near(flyGain(-0.12), -42, 0.6);
    // The evening before, at 960.
    near(worth(straddle, 960, varianceLeft(10)).delta, -0.33, 0.01);
  });
  it('sees what 24 nights can and cannot tell', () => {
    const nights = nightSize(pastNights(24, 3));
    near(nights.size, 0.059, 0.0005);
    near(nights.error, 0.014, 0.0005);
    near(nightSize(pastNights(200_000, 1)).size, 0.0571, 0.0008);
  });
});

describe('living the plan', () => {
  it('adds up to the last rupee', () => {
    for (const hedge of ['never', 'weekly', 'daily'] as const) {
      const o = live({ ...FIRST, hedge }, 5);
      near(o.before + o.night + o.after - o.costs, o.total, 1e-9);
      expect(o.path).toHaveLength(22);
      expect(o.path.at(-1)).toBeCloseTo(o.total, 9);
    }
    // Without a hedge the gain at the end is the price less the distance.
    const o = live(FIRST, 5);
    near(o.total, 78.38 - Math.abs((o.share.at(-1) ?? 0) - SHARE) - 1.5, 0.02);
    expect(live({ ...FIRST, exit: 'morning' }, 5).path).toHaveLength(12);
  });
  it('gives the table of the verdict', () => {
    const say = (change: Partial<Plan>) => lives({ ...FIRST, ...change }, 12_000);
    for (const [change, mean, sd, tail] of [
      [{}, 13.9, 51.5, -128],
      [{ hedge: 'daily' }, 12.8, 31.6, -86],
      [{ wings: true }, 7.4, 38.3, -55],
      [{ wings: true, hedge: 'daily' }, 6.4, 21.6, -50],
      [{ side: 'buy' }, -17, 51, -78],
    ] as const) {
      const r = say(change);
      near(r.mean, mean, 0.9);
      near(r.sd, sd, 1.2);
      near(r.tail, tail, 4);
    }
    near(entryCost('wait'), 0.5, 1e-9);
  });
  it('is best at nine lots, and shrinks your money from sixteen', () => {
    const { totals } = lives(FIRST, 20_000);
    near(growth(totals, 8), growthAtEnd(FIRST, 8), 0.003);
    const g = (n: number) => growthAtEnd(FIRST, n);
    const best = Array.from({ length: 30 }, (_, i) => i + 1).reduce((a, b) =>
      g(b) > g(a) ? b : a,
    );
    expect(best).toBe(9);
    expect(g(15)).toBeGreaterThan(0);
    expect(g(16)).toBeLessThan(0);
  });
});

describe('the pages', () => {
  it('lists its eight chapters and its quiz', () => {
    open('/learn/mixed');
    for (const { section } of all)
      expect(screen.getByRole('link', { name: new RegExp(section.title) })).toHaveAttribute(
        'href',
        `/learn/mixed/${section.id}`,
      );
    expect(screen.getByRole('link', { name: /Climb the ladder/ })).toBeInTheDocument();
    expect(all).toHaveLength(8);
  });
  it.each(all.map((p) => [p.section.id, p.section] as const))(
    '%s is complete and opens with everything shown',
    async (id, s) => {
      checkSection(s, WIDGETS);
      expect(s.problems.length).toBeGreaterThanOrEqual(5);
      localStorage.setItem(
        'nexingale.course.v1',
        JSON.stringify(Object.fromEntries(asksOf('mixed', s).map((k) => [k, 'self']))),
      );
      resetCourseCache();
      open(`/learn/mixed/${id}`);
      expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(s.title);
    },
  );
  it('keeps a choice from an early chapter for the verdict', async () => {
    const first = open('/learn/mixed/hedge');
    fireEvent.click(await screen.findByRole('radio', { name: 'Daily' }));
    first.unmount();
    expect(readPlan(localStorage.getItem(PLAN_KEY)).hedge).toBe('daily');
    open('/learn/mixed/verdict');
    const group = await screen.findByRole('radiogroup', { name: 'Hedge' });
    expect(within(group).getByRole('radio', { name: 'Daily' })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'Run my plan' }));
    expect(await screen.findByText('Lives with a gain')).toBeInTheDocument();
  });
  it('ignores a broken saved plan', () => {
    expect(readPlan('nonsense')).toEqual(FIRST);
    expect(readPlan('{"lots":999,"side":"buy","x":1}')).toEqual({ ...FIRST, side: 'buy' });
  });
});
