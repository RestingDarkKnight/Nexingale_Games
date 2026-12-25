/**
 * "From coin flip to option price": the first journey. One row per stage: words, camera, scene
 * settings, live numbers, one equation and one small chart. Adding a stage means adding a row.
 * Rates are zero throughout, which keeps the picture clean without changing the idea.
 */
import type { SceneParams, SceneStage } from './blend';
import {
  SPOT,
  STRIKE,
  TRADING_DAYS,
  VOL,
  binomialCall,
  bsCall,
  gbm,
  impliedVol,
  lognormalPdf,
  brownian,
  mix,
  monteCarlo,
  normCdf,
  payoff,
  smileVol,
} from './maths';

export type Tone = 'stock' | 'option' | 'muted' | 'strike';

export interface Readout {
  readonly label: string;
  readonly value: string;
}

export interface Plot {
  readonly title: string;
  readonly x: readonly [number, number];
  readonly y: readonly [number, number];
  readonly xLabel: string;
  readonly lines: readonly {
    readonly points: readonly (readonly [number, number])[];
    readonly tone: Tone;
  }[];
  readonly dot?: readonly [number, number];
}

/** A label pinned to a point in the scene: time (0 to 1), share price, height in rupees. */
export interface PinnedLabel {
  readonly text: string;
  readonly at: (p: SceneParams) => readonly [number, number, number];
}

export interface JourneyStage extends SceneStage {
  readonly id: string;
  /** Short name for the stage list. */
  readonly name: string;
  readonly title: string;
  readonly text: string;
  readonly points: readonly string[];
  readonly math: string;
  readonly labels: readonly PinnedLabel[];
  readonly readouts: (p: SceneParams, u: number) => readonly Readout[];
  readonly plot: (p: SceneParams, u: number) => Plot;
}

const rs = (x: number, d = 2) => `${x < 0 ? '−' : ''}₹${Math.abs(x).toFixed(d)}`;
const pc = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
const curve = (a: number, b: number, f: (x: number) => number, n = 60) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return [x, f(x)] as const;
  });

export const FAIR = bsCall(SPOT, STRIKE, 1, VOL).price;
export const MAX_COUNT = 4000;
/** The stage 6 endings: one shared sample, so the chart, the bars and the number always agree. */
export const ENDINGS = brownian(MAX_COUNT, 1, 77).map((w) => gbm(SPOT, VOL, 1, w[1] ?? 0));
export const countOf = (p: SceneParams) => Math.round(10 ** p.logCount);
export const stepsOf = (p: SceneParams) => Math.max(1, Math.round(p.steps));

const RUNNING = Array.from({ length: 61 }, (_, i) => {
  const lg = 1 + ((Math.log10(MAX_COUNT) - 1) * i) / 60;
  return [lg, monteCarlo(ENDINGS, Math.round(10 ** lg)).mean] as const;
});
const TREE_PRICES = Array.from(
  { length: 24 },
  (_, i) => [i + 1, binomialCall(SPOT, STRIKE, 1, VOL, i + 1).price] as const,
);

export const STAGES: readonly JourneyStage[] = [
  {
    id: 'promise',
    name: 'The promise',
    title: 'Buy at ₹100, later',
    text: 'A call option lets you buy a share for ₹100 in one year, whatever it costs then. If the share is worth more, you keep the difference. If not, you walk away.',
    points: ['₹100 is the strike.', 'You can lose only what you paid.'],
    math: 'payoff = max(S − K, 0)',
    camera: { pos: [-4.6, 3.2, 7.4], look: [1.2, 0.7, 0] },
    scene: (u) => ({ payoff: 1, dot: 1, t: 1, s: mix(70, 140, u) }),
    labels: [
      { text: 'Payoff', at: () => [1, 146, 46] },
      { text: 'Strike ₹100', at: () => [0.5, 100, 0] },
      { text: 'Today', at: () => [0, 74, 0] },
      { text: 'In one year', at: () => [1, 62, 0] },
    ],
    readouts: (p) => [
      { label: 'Share ends at', value: rs(p.s) },
      { label: 'Option pays', value: rs(payoff(p.s)) },
      { label: `Profit if you paid ${rs(FAIR)}`, value: rs(payoff(p.s) - FAIR) },
    ],
    plot: (p) => ({
      title: 'Payoff and profit at the end',
      x: [60, 140],
      y: [-10, 40],
      xLabel: 'share price',
      lines: [
        { points: curve(60, 140, (s) => payoff(s) - FAIR, 80), tone: 'muted' },
        { points: curve(60, 140, (s) => payoff(s), 80), tone: 'option' },
      ],
      dot: [p.s, payoff(p.s)],
    }),
  },
  {
    id: 'coin-flip',
    name: 'One coin flip',
    title: 'Price it without odds',
    text: 'Say the share can only end at one of two prices. Then a slice of a share plus a loan pays exactly what the option pays, up or down. So the two must cost the same today.',
    points: ['Nobody asked how likely “up” is.', 'The share price already holds that answer.'],
    math: 'Δ = (C↑ − C↓) / (S↑ − S↓)',
    camera: { pos: [-3.4, 2.6, 7.2], look: [0.6, 0.5, 0] },
    scene: (u) => ({ payoff: 0.45, tree: 1, steps: 1, lift: u }),
    labels: [
      { text: 'Up', at: (p) => [1, 122.1, 22.1 * p.lift] },
      { text: 'Down', at: () => [1, 81.9, 0] },
      { text: 'Today', at: (p) => [0, 100, 9.97 * p.lift] },
    ],
    readouts: () => {
      const t = binomialCall(SPOT, STRIKE, 1, VOL, 1);
      return [
        { label: 'Up / down', value: `${rs(SPOT * t.up, 1)} / ${rs(SPOT * t.down, 1)}` },
        { label: 'Shares to hold', value: t.delta.toFixed(2) },
        { label: 'Option price', value: rs(t.price) },
      ];
    },
    plot: () => {
      const t = binomialCall(SPOT, STRIKE, 1, VOL, 1);
      const loan = t.price - t.delta * SPOT;
      return {
        title: 'Shares plus loan meets the option twice',
        x: [70, 135],
        y: [-10, 36],
        xLabel: 'share price',
        lines: [
          { points: curve(70, 135, (s) => payoff(s), 65), tone: 'option' },
          { points: curve(70, 135, (s) => t.delta * s + loan, 1), tone: 'stock' },
        ],
      };
    },
  },
  {
    id: 'many-flips',
    name: 'Many flips',
    title: 'Flip faster',
    text: 'Split the year into more, smaller flips. Work backwards from the payoff, one flip at a time. The price wobbles, then settles.',
    points: ['Each node is a small coin-flip trade.', 'The settled price is the famous one.'],
    math: 'C = q·C↑ + (1 − q)·C↓',
    camera: { pos: [-4.4, 3.4, 6.8], look: [0.5, 0.5, 0] },
    scene: (u) => ({ payoff: 0.45, tree: 1, steps: mix(1, 24, u), lift: 1 }),
    labels: [
      { text: 'Price today', at: () => [0, 100, 8] },
      { text: 'Payoff', at: () => [1, 146, 46] },
    ],
    readouts: (p) => {
      const n = stepsOf(p);
      const c = binomialCall(SPOT, STRIKE, 1, VOL, n).price;
      return [
        { label: 'Flips in a year', value: String(n) },
        { label: 'Tree price', value: rs(c) },
        { label: 'Away from the limit', value: rs(c - FAIR) },
      ];
    },
    plot: (p) => {
      const n = stepsOf(p);
      return {
        title: 'Tree price by number of flips',
        x: [1, 24],
        y: [5, 11],
        xLabel: 'flips',
        lines: [
          { points: curve(1, 24, () => FAIR, 1), tone: 'muted' },
          { points: TREE_PRICES, tone: 'option' },
        ],
        dot: [n, TREE_PRICES[n - 1]?.[1] ?? FAIR],
      };
    },
  },
  {
    id: 'random-walk',
    name: 'Random walk',
    title: 'Risk grows slowly',
    text: 'Flip fast enough and the path becomes a random walk. Ups and downs partly cancel, so the usual move grows with the square root of time.',
    points: ['Four times as long, twice the move.', 'The band holds about two paths in three.'],
    math: 'typical move = S·σ·√t',
    camera: { pos: [-2.4, 6.4, 5.4], look: [0.1, 0, 0.1] },
    scene: (u) => ({ paths: 1, reach: mix(0.02, 1, u), cone: 1, t: mix(0.02, 1, u) }),
    labels: [
      { text: 'Today', at: () => [0, 100, 0] },
      { text: 'Typical band', at: (p) => [p.t, SPOT * Math.exp(VOL * Math.sqrt(p.t)), 0] },
    ],
    readouts: (p) => {
      const t = Math.max(p.t, 1 / TRADING_DAYS);
      return [
        { label: 'Trading days', value: String(Math.round(t * TRADING_DAYS)) },
        { label: 'Typical move', value: `±${rs(SPOT * VOL * Math.sqrt(t))}` },
        { label: 'One day alone', value: `±${rs((SPOT * VOL) / Math.sqrt(TRADING_DAYS))}` },
      ];
    },
    plot: (p) => ({
      title: 'Typical move over time',
      x: [0, 252],
      y: [0, 22],
      xLabel: 'trading days',
      lines: [{ points: curve(0, 252, (d) => SPOT * VOL * Math.sqrt(d / 252)), tone: 'stock' }],
      dot: [p.t * 252, SPOT * VOL * Math.sqrt(p.t)],
    }),
  },
  {
    id: 'shape',
    name: 'Shape of prices',
    title: 'Never below zero',
    text: 'Shares move in percentages, not rupees. That bends the bell curve: a long tail above, a hard floor at zero below.',
    points: ['Turn volatility up and the lean grows.', 'The middle slips below the average.'],
    math: 'S = S₀·exp(−½σ²t + σ√t·Z)',
    camera: { pos: [-5, 3.6, 6.2], look: [0.6, 0.6, 0] },
    scene: (u) => ({ ridges: 1, skew: 1, vol: mix(0.12, 0.4, u), paths: 0.25 }),
    labels: [
      { text: 'After a month', at: () => [0.1, 100, 16] },
      { text: 'After a year', at: () => [1, 100, 9] },
    ],
    readouts: (p) => {
      const v = p.vol;
      return [
        { label: 'Volatility', value: pc(v) },
        { label: 'Average', value: rs(SPOT) },
        { label: 'Middle outcome', value: rs(SPOT * Math.exp((-v * v) / 2)) },
        { label: 'Ends above ₹100', value: pc(normCdf(-v / 2), 1) },
      ];
    },
    plot: (p) => ({
      title: 'Where the price ends in a year',
      x: [20, 220],
      y: [0, 0.036],
      xLabel: 'share price',
      lines: [
        { points: curve(100, 100.001, (x) => (x > 100 ? 0.036 : 0), 1), tone: 'muted' },
        { points: curve(20, 220, (x) => lognormalPdf(x, SPOT, p.vol, 1), 100), tone: 'stock' },
      ],
    }),
  },
  {
    id: 'average',
    name: 'Average ending',
    title: 'Average every ending',
    text: 'Here is a second road to the same price. Simulate many endings, pay out the option on each, and take the average.',
    points: ['Four times the runs halves the error.', 'This works for options with no formula.'],
    math: 'C = e^(−rT)·E[max(S − K, 0)]',
    camera: { pos: [-3.6, 2.6, 6.6], look: [1.4, 0.7, 0] },
    scene: (u) => ({
      payoff: 0.6,
      paths: 0.7,
      itm: 1,
      bars: 1,
      logCount: mix(1, Math.log10(MAX_COUNT), u),
    }),
    labels: [
      { text: 'Pays out', at: () => [1, 124, 4] },
      { text: 'Pays nothing', at: () => [1, 76, 4] },
    ],
    readouts: (p) => {
      const n = countOf(p);
      const m = monteCarlo(ENDINGS, n);
      return [
        { label: 'Endings simulated', value: n.toLocaleString('en-IN') },
        { label: 'Average payout', value: rs(m.mean) },
        { label: 'Give or take', value: `±${rs(m.error)}` },
        { label: 'Exact price', value: rs(FAIR) },
      ];
    },
    plot: (p) => ({
      title: 'Average payout as runs pile up',
      x: [1, Math.log10(MAX_COUNT)],
      y: [2, 14],
      xLabel: '10 to 4,000 runs',
      lines: [
        { points: curve(1, Math.log10(MAX_COUNT), () => FAIR, 1), tone: 'muted' },
        { points: RUNNING, tone: 'option' },
      ],
      dot: [p.logCount, monteCarlo(ENDINGS, countOf(p)).mean],
    }),
  },
  {
    id: 'surface',
    name: 'Black–Scholes',
    title: 'One sheet of prices',
    text: 'Every share price and every date has one fair option price. Together they form a smooth sheet that settles onto the payoff as time runs out.',
    points: ['The front edge is today.', 'The far edge is the promise from stage 1.'],
    math: 'C = S·N(d₁) − K·e^(−rT)·N(d₂)',
    camera: { pos: [-5.4, 3.6, 6], look: [0.3, 0.6, 0] },
    scene: (u) => ({
      payoff: 0.8,
      surface: 1,
      rise: mix(0.05, 1, Math.min(1, u * 2)),
      dot: 1,
      t: mix(0, 0.96, Math.max(0, u * 2 - 1)),
    }),
    labels: [
      { text: 'Today', at: (p) => [0, 128, bsCall(128, STRIKE, 1, VOL).price * p.rise] },
      { text: 'Last day', at: () => [1, 146, 46] },
    ],
    readouts: (p) => [
      { label: 'Share price', value: rs(p.s) },
      { label: 'Days left', value: String(Math.round((1 - p.t) * TRADING_DAYS)) },
      { label: 'Option price', value: rs(bsCall(p.s, STRIKE, 1 - p.t, VOL).price) },
    ],
    plot: (p) => ({
      title: 'Price of the option by share price',
      x: [70, 130],
      y: [0, 32],
      xLabel: 'share price',
      lines: [
        { points: curve(70, 130, (s) => payoff(s), 60), tone: 'muted' },
        { points: curve(70, 130, (s) => bsCall(s, STRIKE, 1 - p.t, VOL).price), tone: 'option' },
      ],
      dot: [p.s, bsCall(p.s, STRIKE, 1 - p.t, VOL).price],
    }),
  },
  {
    id: 'delta',
    name: 'Delta',
    title: 'Slope is your hedge',
    text: 'Stand on the sheet and look at the slope. It tells you how much the option moves when the share moves ₹1, and so how many shares cancel the risk.',
    points: ['Sold 100 calls? Hold 100 × delta shares.', 'The slope keeps changing. So must you.'],
    math: 'Δ = ∂C/∂S = N(d₁)',
    camera: { pos: [-6.2, 2.2, 2.6], look: [-0.6, 0.7, 0] },
    scene: (u) => ({ surface: 0.75, tangent: 1, dot: 1, t: 0.5, s: mix(75, 128, u) }),
    labels: [
      { text: 'Slope = delta', at: (p) => [p.t, p.s, bsCall(p.s, STRIKE, 1 - p.t, VOL).price + 5] },
    ],
    readouts: (p) => {
      const g = bsCall(p.s, STRIKE, 1 - p.t, VOL);
      return [
        { label: 'Share price', value: rs(p.s) },
        { label: 'Delta', value: g.delta.toFixed(2) },
        { label: 'Hedge for 100 calls', value: `${Math.round(g.delta * 100)} shares` },
      ];
    },
    plot: (p) => ({
      title: 'Delta by share price',
      x: [70, 130],
      y: [0, 1.05],
      xLabel: 'share price',
      lines: [
        { points: curve(70, 130, (s) => bsCall(s, STRIKE, 1 - p.t, VOL).delta), tone: 'option' },
      ],
      dot: [p.s, bsCall(p.s, STRIKE, 1 - p.t, VOL).delta],
    }),
  },
  {
    id: 'gamma',
    name: 'Gamma and theta',
    title: 'Curvature costs rent',
    text: 'The bend in the sheet is gamma. It pays the option’s owner on every big move. The owner pays for it each day, as the option loses value.',
    points: ['Stronger colour means more bend.', 'Near expiry it piles up at the strike.'],
    math: 'Θ = −½·σ²·S²·Γ',
    camera: { pos: [-3.2, 4.6, 6.2], look: [0.9, 0.4, 0] },
    scene: (u) => ({ surface: 1, heat: 1, dot: 1, t: mix(0.1, 0.96, u) }),
    labels: [
      { text: 'Most bend', at: (p) => [p.t, 100, bsCall(100, STRIKE, 1 - p.t, VOL).price + 4] },
    ],
    readouts: (p) => {
      const g = bsCall(p.s, STRIKE, 1 - p.t, VOL);
      return [
        { label: 'Days left', value: String(Math.round((1 - p.t) * TRADING_DAYS)) },
        { label: 'Gamma', value: g.gamma.toFixed(3) },
        { label: 'Rent per day', value: rs(g.theta / TRADING_DAYS, 3) },
        {
          label: 'Move that pays the rent',
          value: `±${rs((p.s * VOL) / Math.sqrt(TRADING_DAYS))}`,
        },
      ];
    },
    plot: (p) => ({
      title: 'Gamma by share price',
      x: [70, 130],
      y: [0, 0.105],
      xLabel: 'share price',
      lines: [
        {
          points: curve(70, 130, (s) => bsCall(s, STRIKE, 1 - p.t, VOL).gamma, 90),
          tone: 'option',
        },
      ],
      dot: [p.s, bsCall(p.s, STRIKE, 1 - p.t, VOL).gamma],
    }),
  },
  {
    id: 'smile',
    name: 'The smile',
    title: 'The market disagrees',
    text: 'The formula assumes one volatility. Real prices do not. Run the formula backwards on each option and you get a curved sheet, highest for crash protection.',
    points: ['Traders quote volatility, not rupees.', 'This sheet is illustrative, not live data.'],
    math: 'find σ so that BS(σ) = market price',
    camera: { pos: [-5.2, 3.4, 6.4], look: [0, 0.8, 0] },
    scene: (u) => ({ surface: 1, smile: 1, dot: 1, t: 0.25, s: mix(65, 135, u) }),
    labels: [
      { text: 'Short dated', at: () => [0.02, 62, smileVol(62, 0.05) * 100] },
      { text: 'Implied volatility', at: (p) => [p.t, p.s, smileVol(p.s, p.t) * 100 + 5] },
    ],
    readouts: (p) => {
      const k = p.s;
      const tau = 0.25;
      const market = bsCall(SPOT, k, tau, smileVol(k, tau)).price;
      return [
        { label: 'Strike', value: rs(k, 0) },
        { label: 'Three-month price', value: rs(market) },
        { label: 'Price at a flat 20%', value: rs(bsCall(SPOT, k, tau, VOL).price) },
        { label: 'Implied volatility', value: pc(impliedVol(market, SPOT, k, tau), 1) },
      ];
    },
    plot: (p) => ({
      title: 'Implied volatility by strike, 3 months',
      x: [60, 140],
      y: [0.15, 0.35],
      xLabel: 'strike',
      lines: [
        { points: curve(60, 140, () => VOL, 1), tone: 'muted' },
        { points: curve(60, 140, (k) => smileVol(k, 0.25)), tone: 'option' },
      ],
      dot: [p.s, smileVol(p.s, 0.25)],
    }),
  },
];

/** Asked after the last stage. Answers are recomputed in journeys.test.ts. */
export const OPTION_CHECKS = [
  {
    prompt:
      'You pay ₹8 for a call with strike ₹100. The share ends at ₹115. Your profit in rupees?',
    answer: 7,
    shown: '₹7',
    why: 'The option pays 115 − 100 = ₹15. Take off the ₹8 you paid.',
  },
  {
    prompt:
      'A ₹100 share goes to ₹120 or ₹90. Rates are zero. What is a call with strike ₹105 worth?',
    answer: 5,
    shown: '₹5',
    why: 'Hold 15/30 = 0.5 shares. That is worth ₹60 or ₹45, always ₹45 more than the option. So the option costs 50 − 45 = ₹5.',
  },
  {
    prompt: 'A share usually moves ₹2 in a day. What is its usual move over 4 days, in rupees?',
    answer: 4,
    shown: '₹4',
    why: 'Moves grow with the square root of time: 2 × √4 = 4.',
  },
  {
    prompt: 'You sold 100 calls with a delta of 0.6. How many shares make you flat?',
    answer: 60,
    shown: '60',
    why: '100 × 0.6 = 60 shares. When the share rises ₹1, you gain ₹60 on shares and lose about ₹60 on the calls.',
  },
  {
    prompt:
      'A ₹100 share has 32% volatility. About how many rupees does it move on a usual day? Use 252 days.',
    answer: 2.02,
    shown: '₹2.02',
    abs: 0.05,
    why: '100 × 0.32 / √252 ≈ 2.02. Traders use 16 for √252, which gives 2.',
  },
] as const;
