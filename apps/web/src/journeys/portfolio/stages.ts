/**
 * "Building a portfolio": from one holding to a crisis. One row per stage: words, sources, what goes
 * wrong, camera, scene settings, live numbers and a small chart. Every number comes from maths.ts.
 */
import { curve, pc } from '@/learn/format';
import type { SourceRef } from '@/learn/sources';

import { clamp, mix, normCdf } from '../maths';
import type { StoryStage } from '../story';
import {
  BEST,
  CASH,
  EQUAL,
  HOLDINGS,
  SAFEST,
  averageDensity,
  correlations,
  everFalls,
  frontier,
  growth,
  kellyShare,
  manyRisk,
  meanOf,
  riskOf,
  safestWeight,
  sharpe,
  twoRisk,
} from './maths';
import {
  BET_MAX,
  BIG,
  COUNT_MAX,
  EDGE,
  EXAMPLE,
  GOLD,
  GUESSES,
  PLANE,
  RATIOS,
  RETURNS,
  YEARS_MAX,
  binned,
  middle,
  mixRisk,
  onBowl,
  onCashLine,
  onFall,
  onGuess,
  onKelly,
  onMany,
  onMatrix,
  onMix,
  onMixOf,
  onOne,
  onPair,
  onPlane,
  rollAt,
  three,
  type FolioParams,
} from './space';

type Stage = StoryStage<FolioParams> & {
  readonly mathWords: string;
  readonly wrong: { readonly breaks: string; readonly caught: string };
  readonly sources: readonly SourceRef[];
};

const alone = (i: number) => HOLDINGS.map((_, j) => (i === j ? 1 : 0));
const [BEST_RISK, BEST_MEAN] = [riskOf(BEST), meanOf(BEST)];
const line = (points: readonly (readonly [number, number])[]) => points;
const edgePoints = () => EDGE().map((w) => [riskOf(w), meanOf(w)] as const);
/** Chance that two standardised returns are both below zero. */
const bothFall = (rho: number) => 0.25 + Math.asin(rho) / (2 * Math.PI);

export const FOLIO_STAGES: readonly Stage[] = [
  {
    id: 'one',
    name: 'One holding',
    title: 'An average and a wobble',
    text: 'Say big shares return 12% in an average year, give or take 17%. One year tells you almost nothing. Average over many years and the hill narrows, but slowly.',
    points: [
      'Front: one year. Back: the average of twenty.',
      'Left of the gold line, you lost money.',
    ],
    math: 'wobble of the average = σ / √years',
    mathWords:
      'σ is the standard deviation of one year. Averaging n independent years divides it by the square root of n. Four times the years only halves it.',
    wrong: {
      breaks:
        'Patience shrinks the wobble of the yearly average, not of your final wealth. That one keeps growing with time.',
      caught: 'Asking about money at the end, not about average yearly returns.',
    },
    sources: [
      { id: 'ruppert', at: '2.1, 16.1' },
      { id: 'hull', at: '15.3' },
    ],
    camera: { pos: [-3.6, 3.3, 6.6], look: [0, 0.7, 0] },
    scene: (u) => ({ one: 1, years: mix(1, YEARS_MAX, clamp(u * 1.25 - 0.1, 0, 1)) }),
    labels: [
      { text: 'No gain, no loss', at: () => onOne(0, 1) },
      { text: 'Average 12%', at: (p) => onOne(BIG.mean, p.years) },
    ],
    readouts: (p) => [
      { label: 'Years', value: p.years.toFixed(0) },
      { label: 'Average return', value: pc(BIG.mean) },
      { label: 'Usual miss', value: `±${pc(BIG.sd / Math.sqrt(p.years), 1)}` },
      {
        label: 'Chance the average is a loss',
        value: pc(normCdf((-BIG.mean * Math.sqrt(p.years)) / BIG.sd), 1),
      },
    ],
    plot: (p) => ({
      title: 'Average yearly return',
      x: [RETURNS.lo, RETURNS.hi],
      y: [0, 11],
      xLabel: '−40% to +64% a year',
      lines: [
        {
          points: curve(RETURNS.lo, RETURNS.hi, (r) => averageDensity(r, p.years), 120),
          tone: 'stock',
        },
      ],
    }),
  },
  {
    id: 'pair',
    name: 'Correlation',
    title: 'Do they fall together?',
    text: 'Take two holdings. Each dot is a year: how one did, and how the other did. If the hill is round they ignore each other. As it stretches along the diagonal, they rise and fall together.',
    points: ['Gold dots are years when both did worse than usual.'],
    math: 'ρ = Cov(X, Y) / (σX·σY)',
    mathWords:
      'Multiply how far each one is from its average, and average that over the years. Divide by both deviations and you get a number between −1 and 1.',
    wrong: {
      breaks:
        'ρ measures straight-line links only. Two holdings can have a low ρ in calm years and still crash on the same day.',
      caught: 'Looking at the scatter itself, and at the worst days on their own.',
    },
    sources: [{ id: 'ruppert', at: '7.3, 8.6' }, { id: 'markowitz' }],
    camera: { pos: [-3.4, 4.6, 5.6], look: [0, 0.4, 0] },
    scene: (u) => ({ pair: 1, rho: mix(0, 0.85, clamp(u * 1.4 - 0.2, 0, 1)) }),
    labels: [
      { text: 'Both up', at: () => onPair(2.3, 2.3, 0.1) },
      { text: 'Both down', at: () => onPair(-2.3, -2.3, 0.1) },
    ],
    readouts: (p) => [
      { label: 'Correlation ρ', value: p.rho.toFixed(2) },
      { label: 'Both below usual', value: `${pc(bothFall(p.rho))} of years` },
      { label: 'If they ignored each other', value: '25% of years' },
    ],
    plot: (p) => ({
      title: 'Years when both disappoint, by ρ',
      x: [-1, 1],
      y: [0, 0.5],
      xLabel: 'ρ from −1 to 1',
      lines: [{ points: curve(-1, 1, bothFall), tone: 'option' }],
      dot: [p.rho, bothFall(p.rho)],
    }),
  },
  {
    id: 'mix',
    name: 'Two holdings',
    title: 'Less than the average',
    text: 'Mix big shares and gold. You might expect the risk to be the average of the two. It is lower, unless they move in perfect step. The less they agree, the deeper the valley.',
    points: [
      'Left to right: more shares, less gold.',
      'The straight back edge is ρ = 1. At the front, ρ = −1.',
    ],
    math: 'σ² = w²σ₁² + (1 − w)²σ₂² + 2w(1 − w)ρσ₁σ₂',
    mathWords:
      'The variance of the mix has a part from each holding and a shared part. The shared part carries ρ. When ρ is below 1, the total is less than you would get by averaging.',
    wrong: {
      breaks:
        'The perfect hedge at the front is a trap: things with ρ near −1 usually cancel the return along with the risk.',
      caught: 'Checking what the pair earns after costs, not just how calm it is.',
    },
    sources: [{ id: 'ruppert', at: '16.3' }, { id: 'markowitz' }],
    camera: { pos: [-4.6, 3.6, 6], look: [0, 0.8, 0] },
    scene: (u) => ({ mix: 1, rho: mix(1, 0, clamp(u * 1.8, 0, 1)), weight: 0.5 }),
    labels: [
      { text: 'Half and half', at: (p) => onMix(p.weight, p.rho) },
      { text: 'All gold', at: () => onMix(0, 1) },
      { text: 'All shares', at: () => onMix(1, 1) },
    ],
    readouts: (p) => {
      const w = safestWeight(BIG.sd, GOLD.sd, p.rho);
      return [
        { label: 'Correlation ρ', value: p.rho.toFixed(2) },
        { label: 'Risk, half and half', value: pc(mixRisk(p.weight, p.rho), 1) },
        { label: 'Average of the two', value: pc((BIG.sd + GOLD.sd) / 2, 1) },
        { label: 'Safest share in shares', value: pc(w) },
        { label: 'Risk there', value: pc(twoRisk(w, BIG.sd, GOLD.sd, p.rho), 1) },
      ];
    },
    plot: (p) => ({
      title: 'Risk, by weight in shares',
      x: [0, 1],
      y: [0, 0.18],
      xLabel: '0% to 100% shares',
      lines: [
        { points: curve(0, 1, (w) => mixRisk(w, 1)), tone: 'muted' },
        { points: curve(0, 1, (w) => mixRisk(w, p.rho)), tone: 'option' },
      ],
      dot: [p.weight, mixRisk(p.weight, p.rho)],
    }),
  },
  {
    id: 'many',
    name: 'Many holdings',
    title: 'A floor you cannot pass',
    text: 'Add more holdings in equal parts. Risk drops fast at first, then stops. What is left is the part they all share. Thirty shares that move together are really just one big bet.',
    points: ['Left to right: 1 to 30 holdings.', 'Front: no correlation. Back: they move as one.'],
    math: 'σₙ / σ₁ = √(1/n + (1 − 1/n)·ρ)',
    mathWords:
      'The first term is each holding’s own risk, and it fades as n grows. The second is the shared risk, and it does not. With many holdings you are left with the square root of ρ.',
    wrong: {
      breaks: 'People count names. Ten banks are ten names and one bet on banks.',
      caught: 'Asking what each holding has in common with the rest before adding it.',
    },
    sources: [{ id: 'ruppert', at: '17.4.1' }, { id: 'markowitz' }],
    camera: { pos: [-3.8, 3.8, 6.4], look: [0, 0.9, 0] },
    scene: (u) => ({
      many: 1,
      count: mix(1, COUNT_MAX, clamp(u * 1.3 - 0.1, 0, 1) ** 2),
      rho: 0.3,
    }),
    labels: [
      { text: 'Your mix', at: (p) => onMany(p.count, p.rho) },
      { text: 'One holding', at: () => onMany(1, 0.7) },
    ],
    readouts: (p) => {
      const n = Math.round(p.count);
      return [
        { label: 'Holdings', value: String(n) },
        { label: 'Correlation between them', value: p.rho.toFixed(2) },
        { label: 'Risk, compared with one', value: pc(manyRisk(n, p.rho)) },
        { label: 'Lowest it can go', value: pc(Math.sqrt(p.rho)) },
      ];
    },
    plot: (p) => ({
      title: 'Risk compared with one holding',
      x: [1, COUNT_MAX],
      y: [0, 1],
      xLabel: '1 to 30 holdings',
      lines: [
        { points: curve(1, COUNT_MAX, () => Math.sqrt(p.rho)), tone: 'strike' },
        { points: curve(1, COUNT_MAX, (n) => manyRisk(n, p.rho)), tone: 'option' },
      ],
      dot: [p.count, manyRisk(p.count, p.rho)],
    }),
  },
  {
    id: 'bowl',
    name: 'The safest mix',
    title: 'Roll to the bottom',
    text: 'Now three holdings: big shares, bonds and gold. Every split of your money is a point on the floor, and the height is its variance. It is always a bowl, so there is exactly one lowest point.',
    points: [
      'Start with too many shares and let the ball roll.',
      'It stops at mostly bonds, with a little of the others.',
    ],
    math: 'w ∝ Σ⁻¹·1',
    mathWords:
      'Σ is the table of all variances and covariances. At the bottom, moving a rupee between any two holdings changes nothing, so each one has the same covariance with the whole. Solving for that gives the formula.',
    wrong: {
      breaks:
        'If two holdings are nearly the same, the bowl becomes a long flat trench. Tiny changes in the data then swing the answer wildly.',
      caught: 'Merging near copies, limiting weights, or pulling Σ towards a simpler table.',
    },
    sources: [{ id: 'ruppert', at: '16.6' }, { id: 'markowitz' }],
    camera: { pos: [-3.6, 4.6, 5.6], look: [0, 0.7, 0] },
    scene: (u) => ({ bowl: 1, roll: clamp(u * 1.3 - 0.1, 0, 1) }),
    labels: [
      { text: 'Your split', at: (p) => onBowl(...rollAt(p.roll)) },
      { text: 'Lowest risk', at: () => onBowl(...rollAt(1)) },
    ],
    readouts: (p) => {
      const [s, b] = rollAt(p.roll);
      return [
        { label: 'Big shares', value: pc(s) },
        { label: 'Bonds', value: pc(b) },
        { label: 'Gold', value: pc(1 - s - b) },
        { label: 'Risk', value: pc(riskOf(three(s, b)), 1) },
        { label: 'Bonds alone', value: pc(HOLDINGS[3]?.sd ?? 0, 1) },
      ];
    },
    plot: (p) => {
      const [s, b] = rollAt(p.roll);
      return {
        title: 'Risk, by share in bonds',
        x: [-0.2, 1.2],
        y: [0, 0.3],
        xLabel: '−20% to 120% bonds',
        lines: [{ points: curve(-0.2, 1.2, (x) => riskOf(three(s, x))), tone: 'option' }],
        dot: [b, riskOf(three(s, b))],
      };
    },
  },
  {
    id: 'frontier',
    name: 'The frontier',
    title: 'The edge of possible',
    text: 'Bring in all six holdings and try 700 random mixes. Plot each by its risk and its average return. They fill a cloud with a sharp edge. On the edge, you cannot earn more without risking more.',
    points: [
      'Lilac: one holding alone. Dots: mixes. Gold: the edge.',
      'The bluer the dot, the more it earns for its risk.',
    ],
    math: 'min wᵀΣw  with  wᵀμ = target',
    mathWords:
      'Fix the average return you want. Among all mixes that give it, take the one with the least variance. Do this for every target and you trace the edge. It is called the efficient frontier.',
    wrong: {
      breaks:
        'The edge is drawn with averages and correlations you do not really know. The real edge is somewhere else.',
      caught: 'Treating it as a thick band. Stage 8 shows how thick.',
    },
    sources: [{ id: 'markowitz' }, { id: 'ruppert', at: '16.3.1, 16.6' }],
    camera: { pos: [-3, 2.3, 7], look: [0, 1.1, 0] },
    scene: (u) => ({
      plane: 1,
      deep: mix(1, 0, clamp(u * 2 - 0.4, 0, 1)),
      target: mix(0.075, 0.125, u),
    }),
    labels: [
      { text: 'Big shares', at: (p) => onMixOf(alone(0), p.deep) },
      { text: 'Bonds', at: (p) => onMixOf(alone(3), p.deep) },
      { text: 'Gold', at: (p) => onMixOf(alone(4), p.deep) },
      { text: 'Small shares', at: (p) => onMixOf(alone(1), p.deep) },
    ],
    readouts: (p) => {
      const w = frontier(p.target);
      return [
        { label: 'Return you ask for', value: pc(p.target, 1) },
        { label: 'Least risk for it', value: pc(riskOf(w), 1) },
        { label: 'Equal parts, return', value: pc(meanOf(EQUAL), 1) },
        { label: 'Equal parts, risk', value: pc(riskOf(EQUAL), 1) },
      ];
    },
    plot: (p) => ({
      title: 'Average return, by risk',
      x: [0, PLANE.risk],
      y: [PLANE.lo, PLANE.hi],
      xLabel: '0% to 27% risk',
      cloud: HOLDINGS.map((h) => [h.sd, h.mean] as const),
      lines: [{ points: edgePoints(), tone: 'strike' }],
      dot: [riskOf(frontier(p.target)), p.target],
    }),
  },
  {
    id: 'tangency',
    name: 'Adding cash',
    title: 'One mix for everyone',
    text: 'Cash earns 6% with no wobble. Draw a line from cash that just touches the edge. Every point on it is cash plus the same mix. Careful people hold more cash, bold people borrow, and the mix never changes.',
    points: ['The steeper the line, the more each unit of risk pays.'],
    math: 'w ∝ Σ⁻¹(μ − r)',
    mathWords:
      'μ − r is what each holding earns above cash. Multiplying by the inverse of Σ rewards holdings that pay well and do not repeat risk you already have. The slope of the line is called the Sharpe ratio.',
    wrong: {
      breaks:
        'Nobody lends to you at the same rate that a bank pays you. Past the touching point, the real line bends down.',
      caught: 'Using your true borrowing rate, and keeping a buffer for margin calls.',
    },
    sources: [{ id: 'ruppert', at: '16.4, 17.2' }],
    camera: { pos: [-1.6, 1.8, 7.4], look: [0, 1.1, 0] },
    scene: (u) => ({ plane: 1, cash: 1, lever: mix(0, 2.8, u), target: 0.125 }),
    labels: [
      { text: 'Cash', at: () => onPlane(0, CASH) },
      { text: 'The best mix', at: () => onPlane(BEST_RISK, BEST_MEAN) },
      { text: 'You', at: (p) => onCashLine(p.lever, BEST_RISK, BEST_MEAN) },
    ],
    readouts: (p) => [
      { label: 'In the best mix', value: pc(p.lever) },
      { label: p.lever > 1 ? 'Borrowed' : 'In cash', value: pc(Math.abs(1 - p.lever)) },
      { label: 'Average return', value: pc(CASH + p.lever * (BEST_MEAN - CASH), 1) },
      { label: 'Risk', value: pc(p.lever * BEST_RISK, 1) },
      { label: 'Sharpe ratio', value: sharpe(BEST).toFixed(2) },
    ],
    plot: (p) => ({
      title: 'Average return, by risk',
      x: [0, PLANE.risk],
      y: [PLANE.lo, 0.2],
      xLabel: '0% to 27% risk',
      cloud: HOLDINGS.map((h) => [h.sd, h.mean] as const),
      lines: [
        { points: edgePoints(), tone: 'strike' },
        { points: curve(0, PLANE.risk, (s) => CASH + sharpe(BEST) * s), tone: 'stock' },
      ],
      dot: [p.lever * BEST_RISK, CASH + p.lever * (BEST_MEAN - CASH)],
    }),
  },
  {
    id: 'guess',
    name: 'Guessing',
    title: 'The recipe needs the truth',
    text: 'You never know the true averages. You guess them from past years. Here is how good the “best” mix really is when you build it from 5 years of data, or 250. A plain equal split is the gold line.',
    points: ['Front: 5 years of data. Back: 250.', 'Only the blue bars beat the equal split.'],
    math: 'error of a guessed average = σ / √years',
    mathWords:
      'With 5 years and σ of 17%, your guess of the average is off by about 8 points. The gaps between the true averages are smaller than that, so the recipe mostly chases noise. Here the risks are known and only the averages are guessed. Real life is harsher.',
    wrong: {
      breaks:
        'The optimiser loves mistakes. It puts the most money where your guess is too high by the largest amount.',
      caught:
        'Equal weights as the opponent to beat, limits on each weight, and guesses pulled towards each other.',
    },
    sources: [{ id: 'demiguel' }, { id: 'ruppert', at: '16.7' }],
    camera: { pos: [-3.8, 3.7, 6.4], look: [0, 0.6, 0] },
    scene: () => ({ guess: 1 }),
    labels: [
      { text: 'Equal split', at: () => onGuess(sharpe(EQUAL), 0, 0) },
      { text: '5 years of data', at: () => onGuess(-0.4, 0, 0) },
      { text: '250 years', at: () => onGuess(-0.4, 5, 0) },
    ],
    readouts: () => {
      const beat = (row: number) => {
        const xs = GUESSES()[row] ?? [];
        return xs.filter((x) => x > sharpe(EQUAL)).length / xs.length;
      };
      return [
        { label: 'True best Sharpe', value: sharpe(BEST).toFixed(2) },
        { label: 'Equal split', value: sharpe(EQUAL).toFixed(2) },
        { label: 'Built on 5 years, typical', value: middle(GUESSES()[0] ?? []).toFixed(2) },
        { label: '10 years beats equal', value: `${pc(beat(1))} of the time` },
        { label: '100 years beats equal', value: `${pc(beat(4))} of the time` },
      ];
    },
    plot: () => {
      const { lo, hi, bins } = RATIOS;
      const row = (i: number) =>
        binned(GUESSES()[i] ?? []).map((s, k) => [lo + ((k + 0.5) * (hi - lo)) / bins, s] as const);
      return {
        title: 'True Sharpe: 5 and 50 years of data',
        x: [lo, hi],
        y: [0, 0.4],
        xLabel: '−0.52 to 0.52',
        lines: [
          {
            points: line([
              [sharpe(EQUAL), 0],
              [sharpe(EQUAL), 0.4],
            ]),
            tone: 'strike',
          },
          { points: row(0), tone: 'option' },
          { points: row(3), tone: 'stock' },
        ],
      };
    },
  },
  {
    id: 'kelly',
    name: 'How much',
    title: 'Right bet, wrong size',
    text: 'You have a good bet. How much of your money goes in? Too little and you grow slowly. Too much and the losses eat the gains. The gold ridge is the size that grows fastest, named after John Kelly.',
    points: [
      'Left to right: size of the bet, up to 2.4 times Kelly.',
      'At twice Kelly, all the extra growth is gone.',
    ],
    math: 'growth = r + f(μ − r) − ½f²σ²,  f* = (μ − r)/σ²',
    mathWords:
      'f is the share of your money in the bet. The gain rises in line with f, but the drag from wobble rises with its square. The best size is the excess return divided by the variance.',
    wrong: {
      breaks:
        'Kelly needs the true edge. If your edge is half what you think, the full Kelly bet is really twice Kelly, and you grow no faster than cash.',
      caught:
        'Betting half Kelly or less. You keep three quarters of the growth with half the wobble.',
    },
    sources: [
      { id: 'thorp', at: '7.1, 7.3' },
      { id: 'ruppert', at: '16.8' },
    ],
    camera: { pos: [-3.8, 3.4, 6.6], look: [0, 0.9, 0] },
    scene: (u) => ({ kelly: 1, bet: mix(0.1, 2.3, u) }),
    labels: [
      { text: 'Your bet', at: (p) => onKelly(p.bet, EXAMPLE) },
      { text: 'Kelly', at: () => onKelly(1, 0.6) },
      { text: 'Too big', at: () => onKelly(BET_MAX, 0.6) },
    ],
    readouts: (p) => [
      { label: 'Size of the bet', value: `${p.bet.toFixed(2)} × Kelly` },
      { label: 'Extra growth a year', value: pc(growth(p.bet, EXAMPLE), 1) },
      { label: 'Best possible', value: pc(growth(1, EXAMPLE), 1) },
      { label: 'Kelly for big shares', value: pc(kellyShare(BIG.mean - CASH, BIG.sd)) },
    ],
    plot: (p) => ({
      title: 'Extra growth a year, by size',
      x: [0, BET_MAX],
      y: [-0.12, 0.13],
      xLabel: '0 to 2.4 times Kelly',
      lines: [
        { points: curve(0, BET_MAX, () => 0), tone: 'muted' },
        { points: curve(0, BET_MAX, (c) => growth(c, EXAMPLE)), tone: 'stock' },
      ],
      dot: [p.bet, growth(p.bet, EXAMPLE)],
    }),
  },
  {
    id: 'fall',
    name: 'Drawdown',
    title: 'Can you sit through it?',
    text: 'Full Kelly grows fastest and feels terrible. There is a 50% chance that some day you will have half of what you started with. Bet half as much and that chance drops to 12.5%.',
    points: [
      'Left to right: size of the bet, up to twice Kelly.',
      'The white line is the fall you chose.',
    ],
    math: 'P(ever falling to b) = b^(2/c − 1)',
    mathWords:
      'b is the share of your starting money that is left, and c is your bet as a multiple of Kelly. At full Kelly the chance of ever falling to b is simply b.',
    wrong: {
      breaks:
        'The formula assumes smooth prices and trading at every moment. Jumps make deep falls likelier, and most people quit at the bottom.',
      caught: 'Choosing the fall you can live with first, then the size that keeps it rare.',
    },
    sources: [{ id: 'thorp', at: '7.3, equation 7.13' }],
    camera: { pos: [-3.8, 3.8, 6.4], look: [0, 0.8, 0] },
    scene: (u) => ({ fall: 1, bet: mix(0.25, 1.7, u), depth: 0.5 }),
    labels: [
      { text: 'Your chance', at: (p) => onFall(p.bet, p.depth) },
      { text: 'Tiny bets', at: () => onFall(0.1, 0.9) },
      { text: 'Twice Kelly', at: () => onFall(2, 0.5) },
    ],
    readouts: (p) => [
      { label: 'Size of the bet', value: `${p.bet.toFixed(2)} × Kelly` },
      { label: 'Ever down by half', value: pc(everFalls(0.5, p.bet), 1) },
      { label: 'Ever down by a fifth', value: pc(everFalls(0.8, p.bet), 1) },
      { label: 'Share of best growth kept', value: pc(2 * p.bet - p.bet ** 2) },
    ],
    plot: (p) => ({
      title: 'Chance of ever being down by half',
      x: [0, 2],
      y: [0, 1],
      xLabel: '0 to 2 times Kelly',
      lines: [
        { points: curve(0, 2, (c) => everFalls(0.5, Math.max(c, 0.01))), tone: 'option' },
        { points: curve(0, 2, (c) => 2 * c - c * c), tone: 'stock' },
      ],
      dot: [p.bet, everFalls(0.5, p.bet)],
    }),
  },
  {
    id: 'crisis',
    name: 'Crisis',
    title: 'Together when it hurts',
    text: 'This is the table of correlations between the six holdings. In a panic everyone sells whatever they can, and the tall bars spread. The variety you paid for disappears on the day you need it.',
    points: [
      'Shares and property move almost as one, and swing twice as much.',
      'Bonds and gold keep to themselves here. They do not always.',
    ],
    math: 'risk = √(wᵀ·Σ_panic·w)',
    mathWords:
      'Keep your weights and swap the table Σ for the one you would see in a panic. The answer is the risk you really carry on a bad day.',
    wrong: {
      breaks:
        'A table measured in calm years says you are safe. Everyone who used the same table then sells the same things at once.',
      caught: 'Testing every portfolio against a panic table before you need to.',
    },
    sources: [
      { id: 'ruppert', at: '8.6, 19.9' },
      { id: 'hull', at: '22.2' },
    ],
    camera: { pos: [2.9, 6.9, 5.2], look: [0, 0.5, 0] },
    scene: (u) => ({ matrix: 1, panic: clamp(u * 1.6 - 0.3, 0, 1) }),
    labels: [
      {
        text: 'Big with small shares',
        at: (p) => onMatrix(0, 1, correlations(p.panic)[0]?.[1] ?? 0),
      },
      { text: 'Bonds with gold', at: (p) => onMatrix(3, 4, correlations(p.panic)[3]?.[4] ?? 0) },
      {
        text: 'Foreign shares with property',
        at: (p) => onMatrix(5, 2, correlations(p.panic)[5]?.[2] ?? 0),
      },
    ],
    readouts: (p) => [
      { label: 'Panic', value: pc(p.panic) },
      {
        label: 'Big with foreign shares',
        value: `ρ = ${(correlations(p.panic)[0]?.[2] ?? 0).toFixed(2)}`,
      },
      { label: 'Equal split, risk', value: pc(riskOf(EQUAL, p.panic), 1) },
      { label: 'The best mix, risk', value: pc(riskOf(BEST, p.panic), 1) },
      { label: 'The safest mix, risk', value: pc(riskOf(SAFEST, p.panic), 1) },
    ],
    plot: (p) => ({
      title: 'Risk of three mixes, calm to panic',
      x: [0, 1],
      y: [0, 0.27],
      xLabel: 'calm to panic',
      lines: [
        { points: curve(0, 1, (x) => riskOf(EQUAL, x), 20), tone: 'option' },
        { points: curve(0, 1, (x) => riskOf(BEST, x), 20), tone: 'stock' },
        { points: curve(0, 1, (x) => riskOf(SAFEST, x), 20), tone: 'strike' },
      ],
      dot: [p.panic, riskOf(EQUAL, p.panic)],
    }),
  },
];

export const FOLIO_CHECKS = [
  {
    prompt:
      'Two holdings each have a risk of 20% a year and a correlation of zero. You put half in each. What is the risk of the mix, in percent?',
    answer: 100 * twoRisk(0.5, 0.2, 0.2, 0),
    shown: '14.1%',
    abs: 0.1,
    why: 'Variance is 0.25 × 0.04 + 0.25 × 0.04 = 0.02, and its square root is 14.1%.',
  },
  {
    prompt:
      'You hold very many shares in equal parts. Each has a risk of 30% and each pair has a correlation of 0.25. What risk is left, in percent?',
    answer: 15,
    shown: '15%',
    abs: 0.1,
    why: 'Only the shared part stays: 30% × √0.25 = 15%.',
  },
  {
    prompt:
      'A earns 4% above cash with a risk of 10%. B earns 6% above cash with a risk of 20%. They are uncorrelated. What percent of the best mix is in A?',
    answer: 100 * (4 / 5.5),
    shown: '72.7%',
    abs: 0.3,
    why: 'Divide excess return by variance: 0.04/0.01 = 4 for A and 0.06/0.04 = 1.5 for B. A’s share is 4/5.5.',
  },
  {
    prompt:
      'A coin lands heads 60% of the time and pays even money. What percent of your money does Kelly bet?',
    answer: 20,
    shown: '20%',
    abs: 0.1,
    why: 'f* = p − (1 − p)/b = 0.6 − 0.4/1 = 0.2.',
  },
  {
    prompt:
      'You always bet half Kelly. What is the chance, in percent, that your money ever falls to half of what you started with?',
    answer: 100 * everFalls(0.5, 0.5),
    shown: '12.5%',
    abs: 0.1,
    why: 'With c = ½ the power is 2/c − 1 = 3, and 0.5³ = 12.5%.',
  },
  {
    prompt:
      'You know a holding’s risk is 20% a year. You estimate its average return from 16 years of data. What is the standard error, in percentage points?',
    answer: 5,
    shown: '5 points',
    abs: 0.05,
    why: '20/√16 = 5. An average guessed as 12% could easily be 7% or 17%.',
  },
];
