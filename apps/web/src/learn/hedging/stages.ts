/**
 * The hedging story, from one worried owner to a hedge that learns. One row per stage: words,
 * sources, what goes wrong, camera, scene settings, live numbers and a small chart. Every number
 * comes from maths.ts. Rates are zero and prices are made up.
 */
import { SPOT, bsCall, clamp, mix } from '@/journeys/maths';
import type { StoryStage } from '@/journeys/story';

import { curve, pc, rs } from '../format';
import {
  DELTA0,
  RUN_DAYS,
  VOL,
  breakEvenMove,
  fitTarget,
  gapProfit,
  hedgeForLiving,
  hedgedShare,
  leftover,
  minVarianceRatio,
  soldCall,
  staticFit,
  summary,
  worstCorner,
} from './maths';
import {
  GAP_DAY,
  JUMP,
  PLANS,
  everyOf,
  jumpOf,
  legsOf,
  onCloud,
  onFit,
  onPolicy,
  onRisk,
  onRows,
  onSheet,
  onStairs,
  planProfits,
  stair,
  type HedgeParams,
} from './space';

type Stage = StoryStage<HedgeParams> &
  Required<Pick<StoryStage<HedgeParams>, 'mathWords' | 'wrong' | 'sources'>>;

export const PAIR = { corr: 0.8, sdSpot: 2, sdFuture: 2.5 };
const BEST = minVarianceRatio(PAIR.corr, PAIR.sdSpot, PAIR.sdFuture);
const dayOf = (p: HedgeParams) => Math.round(clamp(p.reach, 0, 1) * (RUN_DAYS - 1));
const stats = (row: number, cost: number) => summary(planProfits(row, cost));
const FRONT = { pos: [-3.6, 3.4, 7.4], look: [0.2, 0.2, 0] } as const;

export const HEDGE_STAGES: readonly Stage[] = [
  {
    id: 'exposure',
    name: 'The worry',
    title: 'You own the risk',
    text: 'You hold 100 shares at ₹100. If the price drops ₹10, you lose ₹1,000. You did not choose that number. It came with the shares.',
    points: ['Teal is profit, violet is loss.', 'The cut shows where you stand.'],
    math: 'profit = N·(S − S₀)',
    mathWords:
      'Your profit is the number of shares, N, times how far the price S has moved from today’s S₀.',
    wrong: {
      breaks:
        'People hedge what they notice, not what they own. A loan or a salary can carry the same risk twice.',
      caught: 'Listing everything you own or owe that moves with the price.',
    },
    sources: [{ id: 'hull', at: '3.1' }],
    camera: FRONT,
    scene: (u) => ({ sheet: 1, slice: 1, hedge: 0, s: mix(118, 78, u) }),
    labels: [
      { text: 'Price up', at: () => onSheet(126, 24, 0) },
      { text: 'Price down', at: () => onSheet(76, -2, 0) },
    ],
    readouts: (p) => [
      { label: 'Share price', value: rs(p.s, 0) },
      { label: 'Profit on 100 shares', value: rs(100 * hedgedShare(p.s - SPOT, 0), 0) },
    ],
    plot: (p) => ({
      title: 'Profit per share',
      x: [70, 130],
      y: [-30, 30],
      xLabel: 'share price',
      lines: [{ points: curve(70, 130, (s) => s - SPOT, 1), tone: 'stock' }],
      dot: [p.s, p.s - SPOT],
    }),
  },
  {
    id: 'lock',
    name: 'Lock the price',
    title: 'Sell it early',
    text: 'Agree today to sell later at ₹100. What you lose on the shares, you gain on the deal. Sell all 100 forward and the slope goes flat.',
    points: ['Half hedged means half the slope.', 'Flat also means no gain.'],
    math: 'profit = (1 − h)·N·(S − S₀)',
    mathWords:
      'h is the share of your holding sold forward. At h = 1 the bracket is zero, so the price no longer matters.',
    wrong: {
      breaks:
        'The price rises and the hedge shows a loss. Someone calls it a mistake and closes it at the worst time.',
      caught: 'Judging the hedge together with the thing it protects, never alone.',
    },
    sources: [{ id: 'hull', at: '3.1, 3.2' }],
    camera: { pos: [-4.6, 3.6, 6.4], look: [0.1, 0.1, 0] },
    scene: (u) => ({ sheet: 1, slice: 1, hedge: u, s: 80 }),
    labels: [
      { text: 'No hedge', at: () => onSheet(130, 26, 0) },
      { text: 'Fully hedged', at: () => onSheet(130, 0, 1) },
    ],
    readouts: (p) => [
      { label: 'Sold forward', value: pc(p.hedge) },
      { label: 'If the price falls to ₹80', value: rs(100 * hedgedShare(-20, p.hedge), 0) },
      { label: 'If it rises to ₹120', value: rs(100 * hedgedShare(20, p.hedge), 0) },
    ],
    plot: (p) => ({
      title: 'Profit per share, before and after',
      x: [70, 130],
      y: [-30, 30],
      xLabel: 'share price',
      lines: [
        { points: curve(70, 130, (s) => s - SPOT, 1), tone: 'muted' },
        { points: curve(70, 130, (s) => hedgedShare(s - SPOT, p.hedge), 1), tone: 'option' },
      ],
      dot: [p.s, hedgedShare(p.s - SPOT, p.hedge)],
    }),
  },
  {
    id: 'cross',
    name: 'An imperfect twin',
    title: 'Hedge with a cousin',
    text: 'Often nobody trades your exact asset. Airlines hedge jet fuel with heating oil. The two move together, not in step, so the right amount is not one for one.',
    points: ['Each ball is one day.', 'The best hedge leaves the cloud level, not thin.'],
    math: 'h* = ρ·σS / σF',
    mathWords:
      'Hedge more when the two are closely linked (ρ, the correlation) and less when the hedge is jumpier than your own asset (σF against σS).',
    wrong: {
      breaks:
        'The link between the two breaks in a crisis, just when you need it. This gap is called basis risk.',
      caught: 'Checking the correlation on bad days, not only on average days.',
    },
    sources: [{ id: 'hull', at: '3.3, 3.4' }],
    camera: { pos: [-1.2, 2.6, 7.4], look: [0, 0.1, 0] },
    scene: (u) => ({ cloud: 1, ratio: mix(0, BEST, u) }),
    labels: [
      { text: 'Hedge moves up', at: (p) => onCloud(6, 6 * (BEST - p.ratio) + 0.5, 0) },
      { text: 'What is left', at: () => onCloud(0, 5, 0) },
    ],
    readouts: (p) => [
      { label: 'Hedge per unit', value: p.ratio.toFixed(2) },
      { label: 'Best hedge', value: BEST.toFixed(2) },
      {
        label: 'Risk left',
        value: pc(leftover(p.ratio, PAIR.corr, PAIR.sdSpot, PAIR.sdFuture)),
      },
    ],
    plot: (p) => ({
      title: 'Risk left by hedge size',
      x: [0, 1.4],
      y: [0, 1.6],
      xLabel: 'hedge per unit',
      lines: [
        {
          points: curve(0, 1.4, (h) => leftover(h, PAIR.corr, PAIR.sdSpot, PAIR.sdFuture)),
          tone: 'option',
        },
      ],
      dot: [p.ratio, leftover(p.ratio, PAIR.corr, PAIR.sdSpot, PAIR.sdFuture)],
    }),
  },
  {
    id: 'delta',
    name: 'Curved risk',
    title: 'Now it bends',
    text: 'You sold a call option. The buyer gains if the price climbs, so you lose. Your risk is a curve now. Hold just enough shares to match its slope.',
    points: ['That slope is called delta.', 'At delta the curve is level at today’s price.'],
    math: 'shares to hold = Δ = ∂C/∂S',
    mathWords:
      'Delta is how much the option’s price moves when the share moves ₹1. Holding delta shares cancels that move.',
    wrong: {
      breaks:
        'Delta comes from a model. Feed it the wrong volatility and the hedge starts off tilted.',
      caught: 'Pricing the same option at a few volatilities and comparing the deltas.',
    },
    sources: [
      { id: 'hull', at: '19.4' },
      { id: 'natenberg', at: 'ch. 7' },
    ],
    camera: { pos: [-3.8, 2.6, 7.2], look: [0.1, -0.2, 0] },
    scene: (u) => ({ sheet: 1, bend: 1, slice: 1, hedge: mix(0, DELTA0, u), s: 100 }),
    labels: [
      { text: 'No shares held', at: () => onSheet(72, 4, 0) },
      { text: 'Today', at: (p) => onSheet(100, 1, p.hedge) },
    ],
    readouts: (p) => [
      { label: 'Shares held per call', value: p.hedge.toFixed(2) },
      { label: 'Delta', value: DELTA0.toFixed(2) },
      { label: 'If the share gains ₹1', value: rs(soldCall(101, p.hedge)) },
    ],
    plot: (p) => ({
      title: 'Profit on one sold call',
      x: [80, 120],
      y: [-18, 8],
      xLabel: 'share price',
      lines: [
        { points: curve(80, 120, (s) => soldCall(s, 0)), tone: 'muted' },
        { points: curve(80, 120, (s) => soldCall(s, p.hedge)), tone: 'option' },
      ],
      dot: [100, 0],
    }),
  },
  {
    id: 'rebalance',
    name: 'Keep adjusting',
    title: 'Chase the slope',
    text: 'The price moves, so the slope moves, so your hedge is stale. Buy more shares as the price climbs, sell as it falls. This is dynamic hedging.',
    points: ['Teal on the floor: the share price.', 'The violet wall: shares you hold.'],
    math: 'trade = Δ(today) − Δ(last time)',
    mathWords: 'Each time you look, you trade only the change in delta since you last looked.',
    wrong: {
      breaks:
        'You always buy after a rise and sell after a fall. Choppy markets make you pay for every turn.',
      caught: 'Charging enough for the option up front. That steady loss is what its price is for.',
    },
    sources: [
      { id: 'natenberg', at: 'ch. 8' },
      { id: 'hull', at: '19.4' },
      { id: 'hilpisch-rl', at: 'ch. 7' },
    ],
    camera: { pos: [-3.2, 3.2, 6.8], look: [0.1, 0.5, 0] },
    scene: (u) => ({ stairs: 1, every: 5, reach: mix(0.1, 1, u) }),
    labels: [
      { text: 'Start', at: () => onStairs(0, 100, 0.62) },
      {
        text: 'Now',
        at: (p) => {
          const run = stair(everyOf(p), jumpOf(p));
          const d = dayOf(p);
          return onStairs(d, run.prices[d] ?? 100, (run.held[d] ?? 0) + 0.08);
        },
      },
    ],
    readouts: (p) => {
      const run = stair(everyOf(p), jumpOf(p));
      const d = dayOf(p);
      return [
        { label: 'Day', value: `${d} of ${RUN_DAYS}` },
        { label: 'Share price', value: rs(run.prices[d] ?? 0) },
        { label: 'Shares per call', value: (run.held[d] ?? 0).toFixed(2) },
      ];
    },
    plot: (p) => {
      const run = stair(everyOf(p), jumpOf(p));
      const d = dayOf(p);
      return {
        title: 'Shares held, hedging once a week',
        x: [0, RUN_DAYS],
        y: [0, 1],
        xLabel: 'trading days',
        lines: [
          { points: run.held.slice(0, d + 1).map((h, i) => [i, h] as const), tone: 'option' },
        ],
        dot: [d, run.held[d] ?? 0],
      };
    },
  },
  {
    id: 'gamma',
    name: 'The bend itself',
    title: 'Small moves pay you',
    text: 'With delta matched, one quiet day earns you a little: the option you sold has aged. One big day costs you, whichever way it goes. The bend decides.',
    points: ['The bend is called gamma.', 'The daily earning is called theta.'],
    math: 'daily profit ≈ −Θ·δt − ½·Γ·(δS)²',
    mathWords:
      'For the seller: a steady gain from time passing (theta is negative for the option, so −Θ is positive), minus half of gamma times the squared move.',
    wrong: {
      breaks:
        'Close to expiry near the strike, the bend becomes a corner. A tiny move flips the hedge from none to all.',
      caught: 'Watching gamma as well as delta, and cutting size before expiry.',
    },
    sources: [
      { id: 'hull', at: '19.5 to 19.7' },
      { id: 'natenberg', at: 'ch. 7, 9' },
    ],
    camera: { pos: [-1.4, 1.7, 6.6], look: [0.1, -0.25, 0] },
    scene: (u) => ({
      sheet: 0.55,
      bend: 1,
      days: 1,
      slice: 1,
      hedge: DELTA0,
      s: 100 + 14 * Math.sin(u * 2 * Math.PI),
    }),
    labels: [
      { text: 'Quiet day', at: () => onSheet(100, 1.4, DELTA0) },
      { text: 'Big fall', at: () => onSheet(78, -5, DELTA0) },
      { text: 'Big rise', at: () => onSheet(122, -5, DELTA0) },
    ],
    readouts: (p) => [
      { label: 'Move today', value: rs(p.s - 100, 1) },
      { label: 'Profit today', value: rs(soldCall(p.s, DELTA0, 1)) },
      { label: 'Breaks even at a move of', value: `±${rs(breakEvenMove())}` },
    ],
    plot: (p) => ({
      title: 'One day’s profit, hedged',
      x: [92, 108],
      y: [-1.7, 0.2],
      xLabel: 'share price tomorrow',
      lines: [
        { points: curve(92, 108, () => 0, 1), tone: 'muted' },
        { points: curve(92, 108, (s) => soldCall(s, DELTA0, 1)), tone: 'option' },
      ],
      ...(p.s >= 92 && p.s <= 108 ? { dot: [p.s, soldCall(p.s, DELTA0, 1)] as const } : {}),
    }),
  },
  {
    id: 'cost',
    name: 'Every trade costs',
    title: 'Too often hurts',
    text: 'Hedging every day keeps results tight, until trading costs money. Raise the cost and the careful daily hedger slides furthest left.',
    points: ['Each row: one plan, 400 futures.', 'Rising cost pushes busy plans down.'],
    math: 'result = hedge error − cost × amount traded',
    mathWords:
      'Trading more shrinks the error but grows the bill. For small costs, the extra price of an option grows with the cost to the power two thirds.',
    wrong: {
      breaks: 'A backtest without costs always says “hedge more”.',
      caught: 'Putting real costs in first, then asking how often to trade.',
    },
    sources: [
      { id: 'deep-hedging', at: '5.3' },
      { id: 'hull', at: '19.10' },
      { id: 'natenberg', at: 'ch. 23' },
    ],
    camera: { pos: [-3.6, 3.4, 6.6], look: [0, 0.2, 0] },
    scene: (u) => ({ hist: 1, row: 3, cost: mix(0, 0.01, u) }),
    labels: PLANS.slice(0, 4).map((plan, i) => ({
      text: plan.name,
      at: () => onRows(8, 0.1, i),
    })),
    readouts: (p) => [
      { label: 'Cost per trade', value: pc(p.cost, 2) },
      { label: 'Daily: average', value: rs(stats(3, p.cost).mean) },
      { label: 'Monthly: average', value: rs(stats(1, p.cost).mean) },
    ],
    plot: (p) => ({
      title: 'Average result by cost, daily and monthly',
      x: [0, 1],
      y: [-4, 0.5],
      xLabel: 'cost per trade, 0 to 1%',
      lines: [
        { points: curve(0, 1, (c) => stats(1, c / 100).mean, 6), tone: 'stock' },
        { points: curve(0, 1, (c) => stats(3, c / 100).mean, 6), tone: 'option' },
      ],
      dot: [p.cost * 100, stats(3, p.cost).mean],
    }),
  },
  {
    id: 'gap',
    name: 'The gap',
    title: 'Prices can jump',
    text: 'Delta hedging assumes you can trade at every price. Overnight news skips the prices in between. The share opens 15% higher and your hedge is a day late.',
    points: ['Look for the step in the path.', 'No adjusting can fix a jump.'],
    math: 'gap loss = C(S′) − C(S) − Δ·(S′ − S)',
    mathWords:
      'You lose the option’s full jump in value, less what your old number of shares earned over the same jump.',
    wrong: {
      breaks: 'Years of small daily gains hide one overnight loss that is bigger than all of them.',
      caught: 'Asking “what if it opens 15% away?” every evening, and buying some options back.',
    },
    sources: [
      { id: 'natenberg', at: 'ch. 23' },
      { id: 'min-max', at: 'section 1' },
      { id: 'hull', at: '20.8' },
    ],
    camera: { pos: [-1.8, 3, 6.6], look: [0.2, 0.5, 0] },
    scene: (u) => ({ stairs: 1, every: 1, gap: 1, reach: mix(0.35, 1, u) }),
    labels: [
      {
        text: 'The gap',
        at: () => {
          const run = stair(1, JUMP);
          return onStairs(GAP_DAY, run.prices[GAP_DAY] ?? 100, 0.12);
        },
      },
    ],
    readouts: (p) => {
      const run = stair(1, JUMP);
      const d = dayOf(p);
      const before = run.prices[GAP_DAY - 1] ?? 100;
      const after = run.prices[GAP_DAY] ?? 100;
      const tau = 0.25 - (GAP_DAY - 1) / 252;
      const option = bsCall(after, 100, tau, VOL).price - bsCall(before, 100, tau, VOL).price;
      const loss = option - (run.held[GAP_DAY - 1] ?? 0) * (after - before);
      return [
        { label: 'Day', value: `${d} of ${RUN_DAYS}` },
        { label: 'Share price', value: rs(run.prices[d] ?? 0) },
        { label: 'Lost in the gap', value: d >= GAP_DAY ? rs(-loss) : 'Not yet' },
      ];
    },
    plot: (p) => {
      const d = dayOf(p);
      const line = stair(1, JUMP).prices;
      return {
        title: 'Share price with one overnight jump',
        x: [0, RUN_DAYS],
        y: [80, 140],
        xLabel: 'trading days',
        lines: [{ points: line.slice(0, d + 1).map((s, i) => [i, s] as const), tone: 'stock' }],
        dot: [d, line[d] ?? 100],
      };
    },
  },
  {
    id: 'static',
    name: 'Set it once',
    title: 'Fight options with options',
    text: 'Shares are straight lines, so they never match a curve. Other options bend too. Buy a few at the right strikes, then leave them alone, even through a jump.',
    points: ['Teal: what you owe in three months.', 'Violet: your hedge, one bend per option.'],
    math: 'min over hedges of max |target − hedge|',
    mathWords:
      'Among all hedges you could set once, take the one whose biggest miss, at any price, is smallest.',
    wrong: {
      breaks:
        'More options are not always better. In the paper’s own test, extra ones cut the worst case yet made some ordinary days worse.',
      caught: 'Testing the hedge on typical days as well as on the worst one.',
    },
    sources: [{ id: 'min-max', at: 'sections 1, 5, 6' }],
    camera: { pos: [-1.6, 2, 6.6], look: [0.1, 1, 0] },
    scene: (u) => ({ fit: 1, legs: mix(0, 6, u) }),
    labels: [
      { text: 'What you owe', at: () => onFit(130, fitTarget(130) + 1) },
      {
        text: 'One option',
        at: (p) => {
          const c = staticFit(Math.max(1, legsOf(p))).corners[1] ?? [100, 0];
          return onFit(c[0], c[1] - 3.5);
        },
      },
    ],
    readouts: (p) => [
      { label: 'Options in the hedge', value: String(legsOf(p)) },
      { label: 'Worst miss', value: rs(staticFit(legsOf(p)).error) },
      { label: 'With shares only', value: rs(staticFit(0).error) },
    ],
    plot: (p) => ({
      title: 'Worst miss by number of options',
      x: [0, 6],
      y: [0, 6],
      xLabel: 'options in the hedge',
      lines: [
        {
          points: Array.from({ length: 7 }, (_, n) => [n, staticFit(n).error] as const),
          tone: 'option',
        },
      ],
      dot: [legsOf(p), staticFit(legsOf(p)).error],
    }),
  },
  {
    id: 'worst',
    name: 'The worst case',
    title: 'Plan for the pit',
    text: 'You do not know the gap or the volatility to come. So map the loss for all of them and look for the lowest point. Then buy options until that pit is bearable.',
    points: ['The marker sits in the worst corner.', 'Protection costs a little everywhere else.'],
    math: 'min over plans of max over worlds of loss',
    mathWords:
      'Nature picks the worst world for your plan. You pick the plan whose worst world hurts least.',
    wrong: {
      breaks:
        'The worst case you drew is not the worst case there is. It is only the edge of your map.',
      caught: 'Drawing the map wider than anything you have seen, and keeping spare cash.',
    },
    sources: [
      { id: 'incomplete', at: 'section 1' },
      { id: 'min-max', at: 'section 1' },
      { id: 'hull', at: '19.11' },
    ],
    camera: { pos: [-4.2, 3.4, 6.2], look: [0.1, -0.2, 0] },
    scene: (u) => ({ risk: 1, wings: mix(0, 1, u) }),
    labels: [
      {
        text: 'Worst case',
        at: (p) => {
          const w = worstCorner(p.wings);
          return onRisk(w.s, w.pnl, w.vol);
        },
      },
      { text: 'Calm', at: () => onRisk(100, 6, 0.1) },
    ],
    readouts: (p) => {
      const w = worstCorner(p.wings);
      return [
        { label: 'Protection bought', value: pc(p.wings) },
        { label: 'Worst case', value: rs(w.pnl) },
        { label: 'It happens at', value: `${rs(w.s, 0)}, vol ${pc(w.vol)}` },
        { label: 'If nothing happens', value: rs(gapProfit(100, 0.1, p.wings)) },
      ];
    },
    plot: (p) => ({
      title: 'Worst case by protection bought',
      x: [0, 1],
      y: [-14, 0],
      xLabel: 'protection, 0 to 100%',
      lines: [{ points: curve(0, 1, (w) => worstCorner(w).pnl, 10), tone: 'option' }],
      dot: [p.wings, worstCorner(p.wings).pnl],
    }),
  },
  {
    id: 'learn',
    name: 'Let it learn',
    title: 'Doing nothing pays',
    text: 'With costs, no neat formula says when to trade. So let a program practise on thousands of futures and keep what works. It learns to sit still until the hedge is far off.',
    points: ['Violet: leave the hedge alone.', 'Teal: trade, but only to the edge.'],
    math: 'min over networks of ρ(−payoff + trades − costs)',
    mathWords:
      'Try many trading rules, written as a small neural network, and keep the one whose bad outcomes, measured by ρ, are least bad.',
    wrong: {
      breaks:
        'It learns the futures you showed it. Train it in calm markets and it has never met a crash.',
      caught: 'Testing on futures it has not seen, including ones built to break it.',
    },
    sources: [
      { id: 'deep-hedging', at: 'sections 4, 5' },
      { id: 'hilpisch-rl', at: 'ch. 7' },
      { id: 'hull', at: '19.14' },
    ],
    camera: { pos: [-4.8, 4, 5.6], look: [0.1, 0.7, 0] },
    scene: (u) => ({ policy: 1, band: mix(0, 0.16, u) }),
    labels: [
      { text: 'Price above strike: hold more', at: () => onPolicy(116, 1.05, 0.5) },
      { text: 'Leave it', at: (p) => onPolicy(100, 0.5 + p.band / 2, 0.5) },
    ],
    readouts: (p) => [
      { label: 'Ignores errors up to', value: `${p.band.toFixed(2)} shares` },
      { label: 'Daily hedge, bad months', value: rs(stats(3, 0.01).worst) },
      { label: 'Patient hedge, bad months', value: rs(stats(4, 0.01).worst) },
    ],
    plot: (p) => {
      const want = (s: number) => bsCall(s, 100, 0.08, VOL).delta;
      return {
        title: 'Trade only outside the band',
        x: [80, 120],
        y: [0, 1],
        xLabel: 'share price',
        lines: [
          { points: curve(80, 120, (s) => clamp(want(s) + p.band, 0, 1)), tone: 'stock' },
          { points: curve(80, 120, (s) => clamp(want(s) - p.band, 0, 1)), tone: 'stock' },
          { points: curve(80, 120, want), tone: 'option' },
        ],
      };
    },
  },
  {
    id: 'whose',
    name: 'Whose risk?',
    title: 'Hedge your life',
    text: 'A farmer’s wheat price falls, but so does the cost of everything they buy. They were safe already. A full hedge would add the risk back. Hedge what you can afford, not what you earn.',
    points: ['The flat line moves as costs follow income.', 'Sometimes the best hedge is none.'],
    math: 'h* = 1 − (share of costs that move with income)',
    mathWords:
      'A simple version of the paper’s result: only hedge the part of your income that your costs do not already follow.',
    wrong: {
      breaks: 'The accounts look smoother while real life gets riskier.',
      caught: 'Measuring risk in what the money can buy.',
    },
    sources: [{ id: 'state-dependent', at: 'An Example' }],
    camera: FRONT,
    scene: (u) => ({ sheet: 1, slice: 1, living: u, hedge: hedgeForLiving(u), s: 80 }),
    labels: [
      { text: 'Best hedge', at: (p) => onSheet(130, 0, p.hedge) },
      { text: 'Hedged too much', at: (p) => onSheet(72, 28 * p.living, 1.1) },
    ],
    readouts: (p) => [
      { label: 'Costs that follow income', value: pc(p.living) },
      { label: 'Best hedge', value: pc(hedgeForLiving(p.living)) },
      { label: 'Full hedge, price down ₹20', value: `${rs(20 * p.living, 0)} per unit` },
    ],
    plot: (p) => ({
      title: 'Best hedge as costs follow income',
      x: [0, 1],
      y: [0, 1.1],
      xLabel: 'share of costs tied to income',
      lines: [{ points: curve(0, 1, hedgeForLiving, 1), tone: 'option' }],
      dot: [p.living, hedgeForLiving(p.living)],
    }),
  },
];
