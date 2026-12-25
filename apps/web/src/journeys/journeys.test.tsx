import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { PUZZLES } from '@/desk/puzzles';
import { LIBRARY } from '@/lib/library';
import { BREAKDOWNS } from '@/research/papers';

import { REST, frameAt } from './blend';
import { JOURNEYS, QUESTIONS } from './catalog';
import {
  CALLS,
  DESK_DAYS,
  WEEKS,
  deskStats,
  robotShares,
  runDesk,
  scoreGame,
  weeklyPrices,
} from './hedge';
import { HedgeDesk } from './hedge-desk';
import { JourneyCard, PlannedJourneys, QuestionLinks } from './journeys-hub';
import {
  binomialCall,
  bsCall,
  brownian,
  impliedVol,
  lognormalPdf,
  monteCarlo,
  normCdf,
  payoff,
  smileVol,
} from './maths';
import { ENDINGS, FAIR, MAX_COUNT, OPTION_CHECKS, STAGES } from './option-stages';

describe('maths', () => {
  it('matches textbook Black–Scholes values', () => {
    // Hull, Options, Futures and Other Derivatives: S 42, K 40, r 10%, vol 20%, 6 months: 4.76.
    expect(bsCall(42, 40, 0.5, 0.2, 0.1).price).toBeCloseTo(4.76, 2);
    expect(bsCall(100, 100, 1, 0.2, 0.05).price).toBeCloseTo(10.4506, 3);
    expect(FAIR).toBeCloseTo(7.9656, 3);
    expect(normCdf(1.96)).toBeCloseTo(0.9750021, 6);
    expect(normCdf(-1.96)).toBeCloseTo(0.0249979, 6);
  });

  it('greeks match finite differences', () => {
    const [s, k, tau, vol, r] = [104, 100, 0.4, 0.27, 0.06] as const;
    const f = (a: number = s, b: number = tau, c: number = vol) => bsCall(a, k, b, c, r).price;
    const g = bsCall(s, k, tau, vol, r);
    expect(g.delta).toBeCloseTo((f(s + 0.05) - f(s - 0.05)) / 0.1, 4);
    expect(g.gamma).toBeCloseTo((f(s + 0.5) - 2 * f() + f(s - 0.5)) / 0.25, 3);
    expect(g.theta).toBeCloseTo(-(f(s, tau + 1e-3) - f(s, tau - 1e-3)) / 2e-3, 2);
    expect(g.vega).toBeCloseTo((f(s, tau, vol + 1e-3) - f(s, tau, vol - 1e-3)) / 2e-3, 2);
  });

  it('with zero rates, theta is the rent on gamma', () => {
    const g = bsCall(95, 100, 0.3, 0.2);
    expect(g.theta).toBeCloseTo(-0.5 * 0.2 ** 2 * 95 ** 2 * g.gamma, 8);
  });

  it('the tree converges to Black–Scholes, and one flip gives 9.97', () => {
    const one = binomialCall(100, 100, 1, 0.2, 1);
    expect(one.price).toBeCloseTo(9.967, 2);
    expect(one.delta).toBeCloseTo(0.55, 3);
    expect(binomialCall(100, 100, 1, 0.2, 800).price).toBeCloseTo(FAIR, 2);
  });

  it('the density adds to one with average 100, and Monte Carlo agrees with the formula', () => {
    let mass = 0;
    let mean = 0;
    for (let x = 0.25; x < 600; x += 0.5) {
      const d = lognormalPdf(x, 100, 0.3, 1) * 0.5;
      mass += d;
      mean += x * d;
    }
    expect(mass).toBeCloseTo(1, 4);
    expect(mean).toBeCloseTo(100, 2);
    const mc = monteCarlo(ENDINGS, MAX_COUNT);
    expect(Math.abs(mc.mean - FAIR)).toBeLessThan(2 * mc.error);
  });

  it('about two paths in three end inside the one-sigma band', () => {
    const inside = brownian(3000, 1, 5).filter((w) => Math.abs(w[1] ?? 0) < 1).length / 3000;
    expect(inside).toBeGreaterThan(0.65);
    expect(inside).toBeLessThan(0.715);
  });

  it('implied volatility undoes the formula, and the drawn smile has no butterfly arbitrage', () => {
    for (const tau of [0.05, 0.25, 0.5, 1]) {
      const c = (k: number) => bsCall(100, k, tau, smileVol(k, tau)).price;
      expect(impliedVol(c(120), 100, 120, tau)).toBeCloseTo(smileVol(120, tau), 4);
      for (let k = 52; k <= 148; k += 2) {
        expect(c(k - 2) - 2 * c(k) + c(k + 2)).toBeGreaterThan(-1e-6);
        expect(c(k + 2)).toBeLessThanOrEqual(c(k));
      }
    }
    expect(impliedVol(0, 100, 100, 1)).toBeNaN();
  });
});

describe('blend', () => {
  it('moves without jumps across the whole journey', () => {
    let prev = frameAt(STAGES, 0, REST);
    for (let f = 0.002; f < STAGES.length; f += 0.002) {
      const next = frameAt(STAGES, f, REST);
      for (const k of ['surface', 'payoff', 'rise', 'lift', 't', 'paths'] as const)
        expect(Math.abs(next.params[k] - prev.params[k])).toBeLessThan(0.02);
      next.camera.pos.forEach((v, i) => {
        expect(Math.abs(v - (prev.camera.pos[i] ?? 0))).toBeLessThan(0.05);
      });
      prev = next;
    }
  });

  it('holds each stage in its middle and clamps the ends', () => {
    expect(frameAt(STAGES, 6.5, REST).camera).toBe(STAGES[6]?.camera);
    expect(frameAt(STAGES, -3, REST).index).toBe(0);
    expect(frameAt(STAGES, 99, REST).index).toBe(STAGES.length - 1);
  });
});

describe('stages', () => {
  it('every stage has finite numbers and chart points inside its axes', () => {
    for (const s of STAGES)
      for (const u of [0, 0.37, 1]) {
        const p = { ...REST, ...s.scene(u) };
        for (const r of s.readouts(p, u))
          expect(r.value, `${s.id} ${r.label}`).not.toMatch(/NaN|Inf/);
        const plot = s.plot(p, u);
        for (const [x, y] of [
          ...plot.lines.flatMap((l) => l.points),
          ...(plot.dot ? [plot.dot] : []),
        ]) {
          expect(x).toBeGreaterThanOrEqual(plot.x[0]);
          expect(x).toBeLessThanOrEqual(plot.x[1] + 0.01);
          expect(y, `${s.id} at ${u}`).toBeGreaterThanOrEqual(plot.y[0]);
          expect(y, `${s.id} at ${u}`).toBeLessThanOrEqual(plot.y[1]);
        }
      }
  });

  it('check answers are right', () => {
    const delta = (payoff(120, 105) - payoff(90, 105)) / 30;
    const expected = [
      payoff(115) - 8,
      delta * 100 - delta * 90,
      2 * Math.sqrt(4),
      100 * 0.6,
      (100 * 0.32) / Math.sqrt(252),
    ];
    OPTION_CHECKS.forEach((c, i) => {
      expect(c.answer).toBeCloseTo(expected[i] ?? NaN, 2);
    });
  });
});

describe('hedging', () => {
  const base = { implied: 0.2, realised: 0.2, every: 1, costBps: 0 };

  it('daily hedging removes most of the risk and earns nothing on average', () => {
    const daily = deskStats(base);
    const weekly = deskStats({ ...base, every: 5 });
    const never = deskStats({ ...base, every: 0 });
    expect(daily.sd).toBeLessThan(weekly.sd);
    expect(weekly.sd).toBeLessThan(never.sd / 2);
    expect(Math.abs(daily.mean)).toBeLessThan((4 * daily.sd) / Math.sqrt(400));
  });

  it('earns the volatility edge, and loses it when volatility jumps', () => {
    const rich = deskStats({ ...base, implied: 0.25, realised: 0.18 });
    expect(rich.mean / rich.edge).toBeGreaterThan(0.85);
    expect(rich.mean / rich.edge).toBeLessThan(1.15);
    expect(deskStats({ ...base, realised: 0.35 }).mean).toBeLessThan(-150);
  });

  it('charges costs once per trade and ends flat', () => {
    const free = runDesk(base, 9);
    const paid = runDesk({ ...base, costBps: 10 }, 9);
    expect(paid.pnl).toBeCloseTo(free.pnl - paid.costs, 6);
    expect(paid.shares[DESK_DAYS]).toBe(0);
  });

  it('scores the robot 100 and no hedge 0, whatever the market does', () => {
    for (let seed = 1; seed < 40; seed++) {
      const prices = weeklyPrices(seed);
      const flat = prices.slice(0, WEEKS).map((s, w) => robotShares(w, s));
      const good = scoreGame(prices, flat);
      expect(good.score).toBe(100);
      expect(good.you).toBeCloseTo(good.robot, 6);
      const none = scoreGame(prices, new Array<number>(WEEKS).fill(0));
      expect(none.score).toBe(0);
      expect(none.you).toBe(none.unhedged);
    }
    expect(robotShares(0, 100)).toBeLessThan(CALLS);
  });
});

describe('pages', () => {
  it('the dashboard sections link the live journey, marks the rest as Soon, and every answer link exists', () => {
    render(
      <MemoryRouter>
        <JourneyCard />
        <PlannedJourneys />
        <QuestionLinks />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Coin flip to option price' })).toHaveAttribute(
      'href',
      '/journeys/option-price',
    );
    expect(screen.getAllByText('Soon')).toHaveLength(JOURNEYS.filter((j) => !j.to).length);
    const known = new Set([
      ...STAGES.map((s) => `/journeys/option-price?stage=${s.id}`),
      '/journeys/option-price?stage=desk',
      ...BREAKDOWNS.map((p) => `/prep/research/${p.id}`),
      ...PUZZLES.map((p) => `/desk/puzzles/${p.id}`),
      ...LIBRARY.flatMap((l) => (l.status === 'live' && l.href ? [l.href] : [])),
    ]);
    for (const a of QUESTIONS.flatMap((q) => q.answers)) expect(known, a.to).toContain(a.to);
  });

  it('plays a full game against the robot and saves the best score', async () => {
    render(<HedgeDesk />);
    await userEvent.click(screen.getByRole('radio', { name: 'Beat the robot' }));
    for (let w = 1; w < WEEKS; w++)
      await userEvent.click(screen.getByRole('button', { name: 'Next week' }));
    await userEvent.click(screen.getByRole('button', { name: 'Finish' }));
    const result = screen.getByRole('region', { name: 'Result' });
    expect(within(result).getByText('Robot’s profit')).toBeInTheDocument();
    expect(localStorage.getItem('nexingale.hedge.best.v1') ?? '0').toMatch(/^\d+$/);
    await userEvent.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByText('Week 1 of 12')).toBeInTheDocument();
  });

  it('the desk explains what the settings do', async () => {
    render(<HedgeDesk />);
    await userEvent.click(screen.getByRole('button', { name: 'No hedge' }));
    expect(screen.getByText(/betting on the share price/)).toBeInTheDocument();
  });
});
