/**
 * The volatility story, from two rides that end alike to a market that remembers its path. One row
 * per stage; every number comes from maths.ts. All markets here are simulated.
 */
import { clamp, mix } from '@/journeys/maths';
import type { StoryStage } from '@/journeys/story';

import { curve, pc, rs } from '../format';
import {
  dailyMove,
  ewmaVol,
  halfLife,
  moment,
  signature,
  skewAt,
  slope,
  stormShare,
} from './maths';
import {
  EARLY,
  FLAT_LEVEL,
  GUESS,
  LATE,
  MOOD,
  QUOTE,
  ROWS,
  STEADY_VOL,
  TRUE_VOL,
  TWINS,
  TWIN_REALISED,
  YEAR,
  frontReturns,
  onDay,
  onQuote,
  onSig,
  onSurface,
  onTerrain,
  onTwin,
  quotePrice,
  roughPath,
  storyVol,
  windowOf,
  worlds,
  type VolParams,
} from './space';

type Stage = StoryStage<VolParams> &
  Required<Pick<StoryStage<VolParams>, 'mathWords' | 'wrong' | 'sources'>>;

const estimate = (keep: number, cluster = 1) => ewmaVol(frontReturns(cluster), keep, STEADY_VOL);
/** Average gap between the estimate and the truth, in volatility points. */
const missBy = (keep: number) => {
  const est = estimate(keep);
  return est.reduce((a, v, d) => a + Math.abs(v - (TRUE_VOL[d] ?? v)), 0) / YEAR;
};
const nearestRow = (h: number) =>
  ROWS.reduce((a, b) => (Math.abs(b - h) < Math.abs(a - h) ? b : a));
const typical = (h: number, lag: number) => moment(roughPath(h), 1, lag);
const DAYS_CAMERA = { pos: [-3.4, 3, 6.6], look: [0.1, 0.35, 0.2] } as const;
const SURFACE_CAMERA = { pos: [-4.6, 3.2, 6.6], look: [0.1, 0.75, 0.3] } as const;
const dayLines = (keep: number) => ({
  title: 'Estimate (violet) against the truth (grey)',
  x: [0, YEAR] as const,
  y: [0, 60] as const,
  xLabel: 'trading days',
  lines: [
    { points: Array.from(TRUE_VOL, (v, d) => [d, v * 100] as const), tone: 'muted' as const },
    { points: estimate(keep).map((v, d) => [d, v * 100] as const), tone: 'option' as const },
  ],
});

export const VOL_STAGES: readonly Stage[] = [
  {
    id: 'ride',
    name: 'Same end, two rides',
    title: 'How bumpy was it?',
    text: 'Two shares start at ₹100 and end the year at ₹108. One glides there. The other lurches. Volatility is the word for the lurching, not for the direction.',
    points: ['Back: calm. Front: wild.', 'Up moves count as much as down moves.'],
    math: 'σ = standard deviation of yearly returns',
    mathWords:
      'σ (sigma) measures how far returns typically land from their average. It says nothing about which way.',
    wrong: {
      breaks:
        'Calling volatility “risk” and stopping there. A share that sinks slowly every day has low volatility.',
      caught: 'Looking at direction and bumpiness as two separate questions.',
    },
    sources: [
      { id: 'natenberg', at: 'ch. 6' },
      { id: 'hull', at: '15.4' },
    ],
    camera: { pos: [-2.8, 2.6, 6.8], look: [0.1, 0.8, 0] },
    scene: (u) => ({ twins: 1, reach: mix(0.08, 1, u) }),
    labels: [
      { text: 'Calm', at: (p) => onTwin(0, Math.round(p.reach * 252)) },
      { text: 'Wild', at: (p) => onTwin(1, Math.round(p.reach * 252)) },
    ],
    readouts: (p) => {
      const d = Math.round(p.reach * 252);
      return [
        { label: 'Calm share', value: rs(TWINS[0]?.[d] ?? 0) },
        { label: 'Wild share', value: rs(TWINS[1]?.[d] ?? 0) },
        {
          label: 'Volatility, whole year',
          value: TWIN_REALISED.map((v) => pc(v)).join(' and '),
        },
      ];
    },
    plot: (p) => {
      const d = Math.max(1, Math.round(p.reach * 252));
      const line = (k: number) => (TWINS[k] ?? []).slice(0, d + 1).map((s, i) => [i, s] as const);
      return {
        title: 'Price through the year',
        x: [0, 252],
        y: [60, 160],
        xLabel: 'trading days',
        lines: [
          { points: line(1), tone: 'option' },
          { points: line(0), tone: 'stock' },
        ],
      };
    },
  },
  {
    id: 'sixteen',
    name: 'Rule of sixteen',
    title: 'Divide by sixteen',
    text: 'Traders quote volatility per year but live one day at a time. A year has about 252 trading days, and its square root is about 16. So 32% a year is roughly 2% a day.',
    points: ['Each bar is one day’s move.', 'Five shares, one row each.'],
    math: 'σ(day) = σ(year) / √252',
    mathWords:
      'Moves add up with the square root of time, because ups and downs partly cancel. So a day is a sixteenth of a year, not a 252nd.',
    wrong: {
      breaks: 'Dividing by 252 makes a normal day look like a disaster.',
      caught:
        'The rule itself: about one day in three should move more than the yearly figure over 16.',
    },
    sources: [
      { id: 'natenberg', at: 'ch. 6' },
      { id: 'hull', at: '15.4' },
    ],
    camera: DAYS_CAMERA,
    scene: () => ({ days: 1, cluster: 0 }),
    labels: [
      { text: 'First week', at: () => onDay(4, 0.03, 0) },
      { text: 'Last week', at: () => onDay(246, 0.03, 0) },
    ],
    readouts: () => {
      const r = frontReturns(0);
      const big = r.filter((x) => Math.abs(x) > dailyMove(STEADY_VOL)).length;
      return [
        { label: 'Volatility per year', value: pc(STEADY_VOL, 1) },
        { label: 'An ordinary day', value: `±${pc(dailyMove(STEADY_VOL), 1)}` },
        { label: 'Days that moved more', value: `${big} of ${YEAR}` },
      ];
    },
    plot: () => ({
      title: 'Yearly volatility to daily move',
      x: [0, 64],
      y: [0, 4.2],
      xLabel: 'volatility per year, %',
      lines: [{ points: curve(0, 64, (v) => dailyMove(v), 1), tone: 'option' }],
      dot: [STEADY_VOL * 100, dailyMove(STEADY_VOL) * 100],
    }),
  },
  {
    id: 'clumps',
    name: 'Storms cluster',
    title: 'Big days travel together',
    text: 'Real markets do not spread their big days evenly. A wild day is usually followed by another. Watch the same year rearrange itself into calm stretches and storms.',
    points: ['Same average volatility as before.', 'Storms hit all five shares at once.'],
    math: 'corr(r²(today), r²(tomorrow)) > 0',
    mathWords:
      'Tomorrow’s direction is hard to guess. Tomorrow’s size is not: large squared moves tend to follow large squared moves.',
    wrong: {
      breaks: 'One yearly average describes neither the calm nor the storm.',
      caught: 'Plotting volatility through time before quoting a single number.',
    },
    sources: [
      { id: 'natenberg', at: 'ch. 20' },
      { id: 'hull', at: 'ch. 23' },
    ],
    camera: DAYS_CAMERA,
    scene: (u) => ({ days: 1, cluster: u }),
    labels: [{ text: 'A storm', at: (p) => onDay(stormDay(), 0.045 * p.cluster + 0.02, 0) }],
    readouts: (p) => {
      const r = frontReturns(p.cluster);
      const part = (m: number) => {
        const xs = Array.from(r).filter((_, d) => MOOD[d] === m);
        return Math.sqrt((xs.reduce((a, x) => a + x * x, 0) / xs.length) * 252);
      };
      return [
        { label: 'Calm spells', value: pc(part(0)) },
        { label: 'Storms', value: pc(part(1)) },
        { label: 'Quoted for the year', value: pc(STEADY_VOL) },
      ];
    },
    plot: (p) => ({
      title: 'Size of each day’s move',
      x: [0, YEAR],
      y: [0, 8],
      xLabel: 'trading days',
      lines: [
        {
          points: Array.from(frontReturns(p.cluster), (r, d) => [d, Math.abs(r) * 100] as const),
          tone: 'stock',
        },
      ],
    }),
  },
  {
    id: 'memory',
    name: 'Fading memory',
    title: 'Let old news fade',
    text: 'To estimate today’s volatility, trust recent days more. Each day, keep most of yesterday’s estimate and mix in a little of today’s move. Forget too fast and you panic. Too slowly and you miss the storm.',
    points: ['White line: the running estimate.', 'A keep rate near 0.94 is a common choice.'],
    math: 'σ²(new) = λ·σ²(old) + (1 − λ)·r²',
    mathWords:
      'λ (lambda) is how much of the old estimate you keep. GARCH adds a pull back towards a long-run level.',
    wrong: {
      breaks:
        'The estimate only ever looks back. On the first day of a storm it still says “calm”.',
      caught: 'Comparing it with what option prices are saying today.',
    },
    sources: [
      { id: 'hull', at: '23.2, 23.3' },
      { id: 'natenberg', at: 'ch. 20' },
    ],
    camera: { pos: [-2.6, 2.2, 6.4], look: [0.1, 0.35, 0.6] },
    scene: (u) => ({ days: 1, cluster: 1, est: 1, keep: mix(0.99, 0.85, u) }),
    labels: [
      {
        text: 'Estimate',
        at: (p) => {
          const d = Math.min(YEAR - 1, stormDay() + 6);
          const [x, y, z] = onDay(d, dailyMove(estimate(p.keep)[d] ?? 0.2), 0);
          return [x, y + 0.1, z + 0.2];
        },
      },
    ],
    readouts: (p) => [
      { label: 'Keeps from yesterday', value: pc(p.keep) },
      { label: 'Half forgotten after', value: `${halfLife(p.keep).toFixed(0)} days` },
      { label: 'Average miss', value: `${(missBy(p.keep) * 100).toFixed(1)} points` },
    ],
    plot: (p) => dayLines(p.keep),
  },
  {
    id: 'moods',
    name: 'Two moods',
    title: 'Or it just switches',
    text: 'Another view: the market has moods. Calm for weeks, then stormy for days, flipping at random. You never see the mood, only the moves it leaves behind.',
    points: ['Teal: calm. Violet: storm.', 'Tomorrow’s mood depends only on today’s.'],
    math: 'P(calm → calm) = 98.5%, P(storm → storm) = 95%',
    mathWords:
      'This is a Markov chain: the next mood depends on the current one and nothing older. Inside each mood, volatility follows its own rules.',
    wrong: {
      breaks:
        'After the fact, moods look obvious. On the day, you cannot tell a mood change from one bad afternoon.',
      caught: 'Working with a probability of being in each mood, not a yes or no.',
    },
    sources: [{ id: 'markov-switching', at: 'section 1' }],
    camera: { pos: [-1.6, 4.4, 5.8], look: [0.1, 0.1, 0.1] },
    scene: (u) => ({ days: 1, cluster: 1, mood: u }),
    labels: [{ text: 'Storm', at: () => onDay(stormDay(), 0.07, 0) }],
    readouts: () => [
      { label: 'Average calm spell', value: `${Math.round(1 / 0.015)} days` },
      { label: 'Average storm', value: `${Math.round(1 / 0.05)} days` },
      { label: 'Stormy days, long run', value: pc(stormShare(0.985, 0.95)) },
      { label: 'Stormy days, this year', value: pc(MOOD.reduce((a, b) => a + b, 0) / YEAR) },
    ],
    plot: () => ({
      title: 'The hidden volatility',
      x: [0, YEAR],
      y: [0, 45],
      xLabel: 'trading days',
      lines: [{ points: Array.from(TRUE_VOL, (v, d) => [d, v * 100] as const), tone: 'option' }],
    }),
  },
  {
    id: 'implied',
    name: 'Read it from prices',
    title: 'Ask the option',
    text: 'So far we looked back. Option prices look ahead. The more a share may move, the more an option costs. So take the price people pay and ask: what volatility would explain it?',
    points: [
      'Slide the guess until the curve meets the price.',
      'The answer is implied volatility.',
    ],
    math: 'find σ so that BS(σ) = market price',
    mathWords: 'BS is the Black–Scholes price. It always rises with σ, so exactly one σ fits.',
    wrong: {
      breaks:
        'Reading implied volatility as a forecast. It is a price, with fear and profit margins baked in.',
      caught:
        'Comparing it with the volatility that then happens. On average it has tended to be higher.',
    },
    sources: [
      { id: 'hull', at: '15.11' },
      { id: 'natenberg', at: 'ch. 6, 20' },
    ],
    camera: { pos: [-3.2, 2.4, 6.8], look: [0.1, 0.55, 0] },
    scene: (u) => ({ invert: 1, guess: mix(0.12, 0.28, Math.min(1, u * 1.15)) }),
    labels: [
      { text: 'Market price', at: () => onQuote(0.58, QUOTE.price, 100) },
      { text: 'Your guess', at: (p) => onQuote(p.guess, quotePrice(p.guess), 100) },
    ],
    readouts: (p) => [
      { label: 'Market price', value: rs(QUOTE.price) },
      { label: 'Guess', value: pc(p.guess, 1) },
      { label: 'Price at your guess', value: rs(quotePrice(p.guess)) },
    ],
    plot: (p) => ({
      title: 'Option price by volatility',
      x: [GUESS.lo * 100, GUESS.hi * 100],
      y: [0, 12],
      xLabel: 'volatility, %',
      lines: [
        { points: curve(5, 60, () => QUOTE.price, 1), tone: 'strike' },
        { points: curve(5, 60, (v) => quotePrice(v / 100)), tone: 'option' },
      ],
      dot: [p.guess * 100, quotePrice(p.guess)],
    }),
  },
  {
    id: 'smile',
    name: 'The lean',
    title: 'Fear has a side',
    text: 'If the textbook were right, every strike would imply the same volatility: a flat sheet. For share indices the sheet leans. People pay extra for crash protection, so low strikes imply more.',
    points: ['Left: strikes below today’s price.', 'It leaned hard after the crash of 1987.'],
    math: 'skew = ∂σ(implied) / ∂ log K',
    mathWords:
      'Skew is how fast implied volatility changes as the strike K moves. Negative skew means low strikes cost more.',
    wrong: {
      breaks: 'Using one volatility for every strike sells crash protection far too cheaply.',
      caught: 'Pricing each strike from its own point on the curve.',
    },
    sources: [
      { id: 'hull', at: '20.3' },
      { id: 'natenberg', at: 'ch. 24' },
    ],
    camera: { pos: [-1.2, 2.3, 7.4], look: [0.1, 0.85, 0.3] },
    scene: (u) => ({ surf: 1, bend: u, rough: 1, slice: 1, tau: 0.17 }),
    labels: [
      { text: 'Low strikes', at: (p) => onSurface(86, storyVol(p, 86, p.tau), p.tau) },
      { text: 'High strikes', at: (p) => onSurface(114, storyVol(p, 114, p.tau), p.tau) },
    ],
    readouts: (p) =>
      [90, 100, 110].map((k) => ({
        label: `Strike ${rs(k, 0)}`,
        value: pc(storyVol(p, k, p.tau), 1),
      })),
    plot: (p) => ({
      title: 'Implied volatility by strike, two months',
      x: [84, 116],
      y: [10, 36],
      xLabel: 'strike',
      lines: [
        { points: curve(84, 116, () => FLAT_LEVEL * 100, 1), tone: 'muted' },
        { points: curve(84, 116, (k) => storyVol(p, k, p.tau) * 100), tone: 'option' },
      ],
    }),
  },
  {
    id: 'sheet',
    name: 'The whole surface',
    title: 'Every date too',
    text: 'Add expiry dates and the curve becomes a surface. The lean is steep for options that end soon and gentle for those a year out. Traders carry this whole shape in their heads.',
    points: ['Front: two weeks. Back: one year.', 'The white line slides back in time.'],
    math: 'σ(implied) = σ(K, T)',
    mathWords: 'One implied volatility for each pair of strike K and time to expiry T.',
    wrong: {
      breaks:
        'Bend it carelessly and two prices on the surface contradict each other, which hands out free money.',
      caught: 'Checking that no combination of options costs less than nothing.',
    },
    sources: [
      { id: 'hull', at: '20.5' },
      { id: 'natenberg', at: 'ch. 24' },
      { id: 'rough', at: '1.3' },
    ],
    camera: SURFACE_CAMERA,
    scene: (u) => ({ surf: 1, slice: 1, tau: mix(0.045, 1, u * u) }),
    labels: [
      { text: 'Ends in two weeks', at: () => onSurface(116, 0.2, 0.04) },
      { text: 'Ends in a year', at: () => onSurface(116, 0.2, 1) },
    ],
    readouts: (p) => [
      { label: 'Time to expiry', value: `${Math.round(p.tau * 252)} days` },
      { label: 'Strike ₹95', value: pc(storyVol(p, 95, p.tau), 1) },
      { label: 'Strike ₹105', value: pc(storyVol(p, 105, p.tau), 1) },
    ],
    plot: (p) => ({
      title: 'Implied volatility by strike at this expiry',
      x: [84, 116],
      y: [10, 50],
      xLabel: 'strike',
      lines: [{ points: curve(84, 116, (k) => storyVol(p, k, p.tau) * 100), tone: 'option' }],
    }),
  },
  {
    id: 'zoom',
    name: 'Zoom in',
    title: 'It never smooths out',
    text: 'Now look at volatility itself over time. Zoom into most curves and they turn smooth. Zoom into the front rows here and they stay just as jagged, however close you get.',
    points: ['Every row uses the same random shocks.', 'Front: rough. Back: smooth.'],
    math: 'W^H(c·t) looks like c^H · W^H(t)',
    mathWords:
      'W^H is a fractional Brownian path. Stretch time by c and it looks the same once you rescale its height by c to the power H.',
    wrong: {
      breaks: 'Averaging over a whole day smooths the data and hides the roughness.',
      caught: 'Correcting for that blur. The paper measures how much it adds.',
    },
    sources: [{ id: 'rough', at: 'sections 1, 3.4' }],
    camera: { pos: [-3.4, 3.2, 6.8], look: [0.1, 0.5, 0] },
    scene: (u) => ({ terrain: 1, h: 0.113, zoom: u }),
    labels: [
      { text: 'Rough', at: () => onTerrain(0.03, 0.8, 0.06) },
      { text: 'Smooth', at: () => onTerrain(0.97, 1, 0.9) },
    ],
    readouts: (p) => [
      { label: 'Showing', value: `${pc(windowOf(p.zoom))} of the history` },
      { label: 'Magnified', value: `${(1 / windowOf(p.zoom)).toFixed(0)} times` },
    ],
    plot: (p) => {
      const path = roughPath(nearestRow(0.113));
      const w = windowOf(p.zoom);
      const from = (0.62 - w * 0.62) * 4096;
      const span = w * 4096;
      const pts = Array.from(
        { length: 121 },
        (_, i) => path[Math.round(from + (i / 120) * span)] ?? 0,
      );
      const lo = Math.min(...pts);
      const hi = Math.max(...pts);
      return {
        title: 'The highlighted row, up close',
        x: [0, 120],
        y: [lo, hi + 1e-6],
        xLabel: 'time, magnified',
        lines: [{ points: pts.map((v, i) => [i, v] as const), tone: 'option' }],
      };
    },
  },
  {
    id: 'one-number',
    name: 'One number, H',
    title: 'Roughness is 0.1',
    text: 'Compare moves over 1 day, 2 days, 30 days. How quickly do they grow? That speed is one number, H. An ordinary random walk has 0.5. Volatility in real markets comes out near 0.1.',
    points: ['DAX 0.125, Bund 0.082, S&P 500 0.142.', 'Those three are measured in the paper.'],
    math: 'E|log σ(t+Δ) − log σ(t)|^q ∝ Δ^(qH)',
    mathWords:
      'Plot the average move against the time gap Δ, both on log scales. You get a straight line, and its slope tells you H.',
    wrong: {
      breaks: 'A noisy measurement of a smooth thing can also look rough.',
      caught:
        'Simulating a known H, measuring it the same way and seeing if you get it back. Try that below.',
    },
    sources: [{ id: 'rough', at: 'section 2' }],
    camera: { pos: [-4.4, 3.4, 5.8], look: [0.1, 0.5, -0.1] },
    scene: (u) => ({ terrain: 1, h: mix(0.8, 0.113, u) }),
    labels: [{ text: 'You are here', at: (p) => onTerrain(0.5, 0.7, p.h) }],
    readouts: (p) => {
      const h = nearestRow(p.h);
      return [
        { label: 'H of this row', value: h.toFixed(2) },
        {
          label: '30-day move / 1-day move',
          value: `${(typical(h, 30) / typical(h, 1)).toFixed(1)} times`,
        },
        { label: 'Theory says', value: `${(30 ** h).toFixed(1)} times` },
      ];
    },
    plot: (p) => {
      const h = nearestRow(p.h);
      const lags = [1, 2, 3, 5, 8, 12, 20, 30];
      const xs = lags.map(Math.log);
      const base = Math.log(typical(h, 1));
      const ys = lags.map((l) => Math.log(typical(h, l)) - base);
      const fit = slope(xs, ys);
      return {
        title: 'Move size by time gap, log scales',
        x: [0, Math.log(30)],
        y: [-0.1, 3],
        xLabel: '1 to 30 days',
        cloud: xs.map((x, i) => [x, ys[i] ?? 0] as const),
        lines: [
          { points: curve(0, Math.log(30), (x) => fit.level + fit.slope * x, 1), tone: 'option' },
        ],
      };
    },
  },
  {
    id: 'short-end',
    name: 'Rough bends the front',
    title: 'Roughness shows up',
    text: 'Why care? Smooth models give the surface a gentle front edge. Real ones are steep there, for options about to end. Make volatility rough and that steep edge appears by itself.',
    points: ['Same settings, only H changes.', 'Watch the front edge lift.'],
    math: 'lean at expiry T ∝ T^(H − ½)',
    mathWords:
      'With H near 0.1 the power is about −0.4: the lean blows up as expiry gets close. With H near 0.5 it hardly changes.',
    wrong: {
      breaks: 'A model tuned on one-year options can be badly wrong about next week’s.',
      caught:
        'Fitting short and long expiries together and checking the leftover error at the front.',
    },
    sources: [{ id: 'rough', at: '1.3' }],
    camera: { pos: [-5, 2.6, 5.8], look: [0.1, 0.9, 0.6] },
    scene: (u) => ({ surf: 1, rough: u, slice: 1, tau: 0.045 }),
    labels: [
      { text: 'Front edge', at: (p) => onSurface(88, storyVol(p, 88, p.tau) + 0.02, p.tau) },
    ],
    readouts: (p) => {
      const g = worlds();
      const at = (tau: number) => mix(skewAt(g.calm, tau), skewAt(g.rough, tau), p.rough);
      return [
        { label: 'Roughness H', value: mix(0.45, 0.1, p.rough).toFixed(2) },
        { label: 'Lean at two weeks', value: at(10 / 252).toFixed(2) },
        { label: 'Lean at one year', value: at(1).toFixed(2) },
      ];
    },
    plot: (p) => {
      const g = worlds();
      const days = (d: number) => d / 252;
      return {
        title: 'Lean by days to expiry (grey: smooth)',
        x: [10, 252],
        y: [0, 0.85],
        xLabel: 'days to expiry',
        lines: [
          { points: curve(10, 252, (d) => skewAt(g.calm, days(d)), 40), tone: 'muted' },
          {
            points: curve(
              10,
              252,
              (d) => mix(skewAt(g.calm, days(d)), skewAt(g.rough, days(d)), p.rough),
              40,
            ),
            tone: 'option',
          },
        ],
      };
    },
  },
  {
    id: 'path',
    name: 'The path matters',
    title: 'Order is information',
    text: 'Two paths rise by the same amount. One rises early, one late. Start and end cannot tell them apart. The area underneath can. Keep collecting such areas and you get a fingerprint of the path.',
    points: [
      'That fingerprint is a signature.',
      'Volatility can be learned as a mix of its terms.',
    ],
    math: 'signature = (1, ∫dX, ∫∫dX dX, …)',
    mathWords:
      'First how far the path went, then the areas it swept, then areas of areas. Later terms shrink fast, so a few are enough.',
    wrong: {
      breaks: 'Each extra level multiplies the number of terms. Long signatures get heavy quickly.',
      caught: 'Stopping early. The paper stops at level three and still matches prices closely.',
    },
    sources: [{ id: 'signatures', at: 'sections 3, 4, 5' }],
    camera: { pos: [-3.4, 2.8, 6.6], look: [0.1, 0.8, 0] },
    scene: (u) => ({ sig: 1, reach: mix(0.04, 1, u) }),
    labels: [
      { text: 'Early', at: (p) => onSig(p.reach, EARLY[Math.round(p.reach * 100)] ?? 0, 0) },
      { text: 'Late', at: (p) => onSig(p.reach, LATE[Math.round(p.reach * 100)] ?? 0, 1) },
    ],
    readouts: (p) => {
      const n = Math.max(1, Math.round(clamp(p.reach, 0, 1) * 100));
      const at = (path: readonly number[]) => {
        const s = signature(path.slice(0, n + 1));
        return { rise: s.rise, area: (s.under * n) / 100 };
      };
      const a = at(EARLY);
      const b = at(LATE);
      return [
        { label: 'Rise: early, late', value: `${a.rise.toFixed(2)}, ${b.rise.toFixed(2)}` },
        { label: 'Area: early, late', value: `${a.area.toFixed(2)}, ${b.area.toFixed(2)}` },
      ];
    },
    plot: (p) => {
      const n = Math.max(1, Math.round(clamp(p.reach, 0, 1) * 100));
      const line = (path: readonly number[]) =>
        path.slice(0, n + 1).map((v, i) => [i / 100, v] as const);
      return {
        title: 'Same ends, different areas',
        x: [0, 1],
        y: [0, 1.05],
        xLabel: 'time',
        lines: [
          { points: line(EARLY), tone: 'stock' },
          { points: line(LATE), tone: 'option' },
        ],
      };
    },
  },
];

/** The middle of the longest storm in the simulated year. */
function stormDay(): number {
  let best = 0;
  let mid = 0;
  let run = 0;
  MOOD.forEach((m, d) => {
    run = m ? run + 1 : 0;
    if (run > best) {
      best = run;
      mid = d - Math.floor(run / 2);
    }
  });
  return mid;
}
