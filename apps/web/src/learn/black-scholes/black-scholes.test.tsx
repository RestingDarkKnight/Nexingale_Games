import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { problemById } from '@/desk/code-problems';
import { seeded } from '@/journeys/maths';

import { mixed } from '../course/derive';
import { resetCourseCache } from '../course/store';
import { asksOf, placed, type Lines, type Section } from '../course/types';
import { texToHtml } from '../course/tex';
import { LINES } from './blank-page';
import { BLACK_SCHOLES } from './course';
import {
  EX,
  N,
  callAt,
  heatByAdding,
  heatCoords,
  heatKernel,
  heatStart,
  hedgeOnce,
  impliedVol,
  jumpLoss,
  jumpPrice,
  lelandVol,
  meanSd,
  priceFromHeat,
  running,
  simulate,
  solve,
  stepSums,
} from './maths';
import { OUTLINE } from './outline';
import { BlackScholesPage } from './page';
import { STORM } from './sections/break';
import { PAYOFF_SD } from './sections/check';
import { WIDGETS } from './widgets';

const ALL = placed(BLACK_SCHOLES);
const DEALS = [
  EX,
  { s: 80, k: 100, r: 0.03, vol: 0.35, t: 0.5 },
  { s: 130, k: 100, r: 0, vol: 0.15, t: 2 },
  { s: 100, k: 95, r: 0.09, vol: 0.6, t: 0.1 },
];

describe('the maths', () => {
  it('gives the textbook normal distribution', () => {
    expect(N(0)).toBe(0.5);
    expect(N(1.959963984540054)).toBeCloseTo(0.975, 12);
    expect(N(-3)).toBeCloseTo(0.0013498980316301, 12);
  });

  it.each(DEALS)('agrees by formula and by adding up bells: %o', (d) => {
    expect(priceFromHeat(d)).toBeCloseTo(callAt(d), 5);
  });

  it.each(DEALS)('has the right slopes and solves the equation: %o', (d) => {
    const p = solve(d);
    const h = 1e-3;
    const up = callAt({ ...d, s: d.s + h });
    const down = callAt({ ...d, s: d.s - h });
    expect((up - down) / (2 * h)).toBeCloseTo(p.delta, 6);
    expect((up - 2 * p.call + down) / (h * h)).toBeCloseTo(p.gamma, 4);
    const dt = 1e-5;
    // More time left is an earlier date.
    const theta = (callAt({ ...d, t: d.t - dt }) - callAt({ ...d, t: d.t + dt })) / (2 * dt);
    expect(theta).toBeCloseTo(p.theta, 4);
    const balance =
      p.theta + 0.5 * d.vol ** 2 * d.s ** 2 * p.gamma + d.r * (d.s * p.delta - p.call);
    expect(balance).toBeCloseTo(0, 9);
  });

  it('has a bell that solves the heat equation, starting from the payoff', () => {
    const [x, s, tau, h] = [0.3, 0.1, 0.05, 1e-4];
    const inTime = (heatKernel(x, s, tau + h) - heatKernel(x, s, tau - h)) / (2 * h);
    const inSpace =
      (heatKernel(x + h, s, tau) - 2 * heatKernel(x, s, tau) + heatKernel(x - h, s, tau)) / h ** 2;
    expect(inTime).toBeCloseTo(inSpace, 3);
    const { c } = heatCoords(EX);
    expect(heatByAdding(0.2, 1e-6, c)).toBeCloseTo(heatStart(0.2, c), 4);
  });

  it('settles the sum of squares, not the sum of sizes', () => {
    const fine = stepSums(2 ** 14, 5);
    expect(fine.squares).toBeCloseTo(1, 1);
    expect(fine.sizes).toBeCloseTo(Math.sqrt((2 * 2 ** 14) / Math.PI), -1);
  });

  it('simulates to within three standard errors, with the spread the page quotes', () => {
    const n = 200_000;
    const [e] = running(simulate(EX, n, 11), [n]);
    expect(Math.abs((e?.mean ?? 0) - callAt(EX))).toBeLessThan(3 * (e?.error ?? 0));
    expect((e?.error ?? 0) * Math.sqrt(n)).toBeCloseTo(PAYOFF_SD, 0);
  });

  it('prices jumps: none is Black–Scholes, some agree with simulation', () => {
    const none = { rate: 0, size: -0.2, spread: 0.1 };
    expect(jumpPrice(EX, none)).toBeCloseTo(callAt(EX), 10);
    const j = { rate: 0.5, size: -0.15, spread: 0.1 };
    const u = seeded(9);
    const z = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
    const pays = Array.from({ length: 200_000 }, () => {
      let jumps = 0;
      for (let p = Math.exp(-j.rate), sum = p, x = u(); x > sum; sum += p) p *= j.rate / ++jumps;
      const log =
        EX.r -
        j.rate * j.size -
        EX.vol ** 2 / 2 +
        EX.vol * z() +
        jumps * (Math.log(1 + j.size) - j.spread ** 2 / 2) +
        Math.sqrt(jumps) * j.spread * z();
      return Math.exp(-EX.r) * Math.max(EX.s * Math.exp(log) - EX.k, 0);
    });
    const { mean, sd } = meanSd(pays);
    expect(Math.abs(mean - jumpPrice(EX, j))).toBeLessThan((3 * sd) / Math.sqrt(pays.length));
    for (const jump of [-0.5, -0.1, 0.1, 0.5]) expect(jumpLoss(EX, jump)).toBeLessThan(0);
    expect(impliedVol(callAt(EX), EX)).toBeCloseTo(EX.vol, 8);
  });

  it('hedges: breaks even at the right volatility, and matches the profit formula at the wrong one', () => {
    const run = (real: number) => {
      const u = seeded(2026);
      return Array.from({ length: 400 }, () => hedgeOnce(EX, EX.vol, real, 252, u));
    };
    expect(Math.abs(meanSd(run(0.2).map((r) => r.pnl)).mean)).toBeLessThan(0.1);
    const storm = run(0.3);
    const made = meanSd(storm.map((r) => r.pnl));
    expect(made.mean).toBeCloseTo(meanSd(storm.map((r) => r.predicted)).mean, 0);
    expect(STORM.mean).toBeCloseTo(made.mean, 2);
    expect(STORM.sd).toBeCloseTo(made.sd, 2);
  });

  it('charges Leland’s volatility to cover the trading bill', () => {
    const [n, cost] = [52, 0.002];
    const vol = lelandVol(EX.vol, cost, 1 / n);
    const run = (charged: number) => {
      const u = seeded(8);
      const all = Array.from(
        { length: 1500 },
        () => hedgeOnce(EX, charged, EX.vol, n, u, { cost }).pnl,
      );
      return meanSd(all).mean;
    };
    expect(run(EX.vol)).toBeLessThan(-0.4);
    // What is left is the first purchase and the last sale, which Leland does not count.
    expect(Math.abs(run(vol))).toBeLessThan(0.25);
  });
});

describe('the sections', () => {
  const texIn = (lines: Lines) =>
    lines.flatMap((l) => (typeof l === 'string' ? inline(l) : [l.tex]));
  const inline = (s: string) => {
    expect(s.split('$').length % 2, `odd number of $ in: ${s}`).toBe(1);
    return s.split('$').filter((_, i) => i % 2);
  };
  const allTex = (s: Section): string[] => [
    ...s.blocks.flatMap((b): string[] => {
      switch (b.kind) {
        case 'example':
          return [...texIn(b.ask), ...texIn(b.work)];
        case 'table':
          return [...b.head, ...b.rows.flat()].flatMap(inline);
        case 'derive':
          return b.steps.flatMap((x) => [
            ...inline(x.say),
            ...inline(x.why ?? ''),
            x.tex,
            ...(x.ask
              ? [
                  ...inline(x.ask.prompt),
                  ...x.ask.options.flatMap((o) => [o.tex, ...inline(o.no ?? '')]),
                ]
              : []),
          ]);
        case 'text':
        case 'definition':
        case 'result':
        case 'care':
          return texIn(b.lines);
        default:
          return [];
      }
    }),
    ...s.problems.flatMap((p) => [...texIn(p.ask), ...inline(p.hint ?? ''), ...texIn(p.work)]),
  ];

  it('matches the outline that search uses', () => {
    expect(ALL.map((p) => [p.section.id, p.section.title])).toEqual(OUTLINE);
  });

  it.each(ALL.map((p) => [p.section.id, p.section] as const))('%s is complete', (_, s) => {
    for (const x of allTex(s)) {
      expect(() => texToHtml(x, true), x).not.toThrow();
      expect(x).not.toMatch(/NaN|undefined|Infinity|₹/);
    }
    expect(s.sources.length).toBeGreaterThan(0);
    expect(s.problems.length).toBeGreaterThanOrEqual(3);
    for (const b of s.blocks) {
      if (b.kind === 'widget') expect(WIDGETS[b.id]).toBeDefined();
      if (b.kind === 'code') expect(problemById(b.id)).toBeDefined();
      if (b.kind !== 'derive') continue;
      for (const { ask } of b.steps)
        if (ask) {
          // The right line first, and a reason for every wrong one.
          expect(ask.options.map((o) => o.no === undefined)).toEqual(
            ask.options.map((_, i) => i === 0),
          );
          expect(new Set(ask.options.map((o) => o.tex)).size).toBe(ask.options.length);
        }
    }
  });

  it('does not always put the right line in the same place', () => {
    const spots = ALL.flatMap(({ section }) =>
      section.blocks.flatMap((b) =>
        b.kind === 'derive'
          ? b.steps.flatMap(({ ask }) =>
              ask ? [mixed(ask.options, ask.prompt).findIndex((o) => o.no === undefined)] : [],
            )
          : [],
      ),
    );
    for (const i of [0, 1, 2]) expect(spots.filter((x) => x === i).length).toBeGreaterThan(5);
  });
});

describe('the pages', () => {
  beforeEach(() => {
    localStorage.clear();
    resetCourseCache();
  });
  const open = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/learn/black-scholes" element={<BlackScholesPage />} />
          <Route path="/learn/black-scholes/:section" element={<BlackScholesPage />} />
        </Routes>
      </MemoryRouter>,
    );

  it('lists fourteen sections on the cover', () => {
    open('/learn/black-scholes');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Can you solve Black–Scholes?' }),
    ).toBeInTheDocument();
    for (const { section } of ALL)
      expect(screen.getByRole('link', { name: new RegExp(section.title) })).toHaveAttribute(
        'href',
        `/learn/black-scholes/${section.id}`,
      );
  });

  it('stops at a missing line, explains a wrong pick, then goes on and remembers', async () => {
    const user = userEvent.setup();
    const { unmount } = open('/learn/black-scholes/hedge');
    const box = () => screen.getByRole('region', { name: 'From a hedge to an equation' });
    expect(within(box()).getByText('0/2 filled')).toBeInTheDocument();
    const options = () =>
      within(box())
        .getAllByRole('button')
        .filter((b) => b.closest('ul'));
    const order = mixed(
      ALL.flatMap(({ section }) => section.blocks)
        .flatMap((b) => (b.kind === 'derive' && b.id === 'pde' ? b.steps : []))
        .flatMap((s) => s.ask?.options ?? [])
        .slice(0, 4),
      'Which $\\Delta$ removes all the risk?',
    );
    const wrong = order.findIndex((o) => o.no !== undefined);
    await user.click(options()[wrong] as HTMLElement);
    expect(options()[wrong]).toBeDisabled();
    expect(within(box()).getByText('0/2 filled')).toBeInTheDocument();
    await user.click(options()[order.findIndex((o) => o.no === undefined)] as HTMLElement);
    expect(within(box()).getByText('1/2 filled')).toBeInTheDocument();
    await user.click(within(box()).getByRole('button', { name: 'Show me' }));
    expect(within(box()).getByText('Finished.')).toBeInTheDocument();
    unmount();
    resetCourseCache();
    open('/learn/black-scholes/hedge');
    expect(within(box()).getByText('2/2 filled')).toBeInTheDocument();
  });

  it.each(ALL.map((p) => p.section.id))('opens %s with everything shown', async (id) => {
    const s = ALL.find((p) => p.section.id === id)?.section;
    if (!s) throw new Error(id);
    localStorage.setItem(
      'nexingale.course.v1',
      JSON.stringify(Object.fromEntries(asksOf('black-scholes', s).map((k) => [k, 'self']))),
    );
    resetCourseCache();
    open(`/learn/black-scholes/${id}`);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(s.title);
  });

  it('puts the ten lines in order', async () => {
    const user = userEvent.setup();
    open('/learn/black-scholes/blank-page');
    const box = screen.getByRole('region', { name: 'Put the derivation in order' });
    for (let i = 0; i < LINES.length; i++) {
      // Each button carries its TeX source, which tells the lines apart.
      const source = LINES[i]?.text.split('$')[0] ?? '';
      const next = within(box)
        .getAllByRole('button')
        .find((b) => b.textContent.startsWith(source));
      await user.click(next as HTMLElement);
    }
    expect(within(box).getByText('Yes, you can.')).toBeInTheDocument();
  });
});
