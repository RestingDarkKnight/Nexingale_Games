/**
 * "Inside a market maker": from two prices on a board to a day's accounts. One row per stage: words,
 * sources, what goes wrong, camera, scene settings, live numbers and a small chart. Every number
 * comes from maths.ts.
 */
import { curve, pc, rs } from '@/learn/format';
import type { SourceRef } from '@/learn/sources';

import { clamp, mix } from '../maths';
import type { StoryStage } from '../story';
import {
  BEST_DISTANCE,
  CALLERS,
  CRASH,
  DECAY,
  FLOW,
  HIGH,
  LOW,
  STEPS,
  arrivals,
  bestSpread,
  fairTo,
  honestAsk,
  honestBid,
  honestSpread,
  income,
  update,
  worth,
  type Day,
} from './maths';
import {
  BINS,
  BOOKS,
  CROWD_STEPS,
  GAP_MAX,
  GUARDED,
  HELD_MAX,
  INVENTORY_SD,
  KEPT_BY,
  KNOWERS,
  RESULTS,
  TAPES,
  TOLD_PATH,
  beliefAt,
  binned,
  bookBar,
  both,
  kept,
  momentAt,
  onBooks,
  onCrowd,
  onFair,
  onHill,
  onHonest,
  onLearn,
  onResult,
  onRisk,
  onStock,
  onTape,
  usualSwing,
  type MakerParams,
  type TapeId,
} from './space';

type Stage = StoryStage<MakerParams> & {
  readonly mathWords: string;
  readonly wrong: { readonly breaks: string; readonly caught: string };
  readonly sources: readonly SourceRef[];
};

const signed = (x: number, d = 0) => `${x < 0 ? '−' : x > 0 ? '+' : ''}${Math.abs(x).toFixed(d)}`;
const early = (u: number) => clamp(0.12 + u * 1.15, 0, 1);
const tapeLabels = (id: TapeId) => {
  const at = (now: number) => momentAt(TAPES[id](), now);
  return [
    { text: 'Our ask', at: (p: MakerParams) => onTape(id, p.now, at(p.now).ask) },
    {
      text: 'Shares we hold',
      at: () => onStock(id, id === 'crash' ? 0.86 : 0.5, id === 'crash' ? 42 : 3),
    },
  ];
};
const heldLine = (d: Day, now: number) =>
  [[0, 0] as const, ...d.path.map((m) => [m.t, m.q] as const)].filter(([t]) => t <= now + 1e-9);
const profitLine = (d: Day, now: number) =>
  [[0, 0] as const, ...d.path.map((m) => [m.t, m.profit] as const)].filter(
    ([t]) => t <= now + 1e-9,
  );
const hour = (now: number) => {
  const m = Math.round(9 * 60 + 15 + now * 375);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};
const bins = (xs: readonly number[]) =>
  binned(xs).map(
    (share, i) => [BINS.lo + ((i + 0.5) * (BINS.hi - BINS.lo)) / BINS.count, share] as const,
  );

export const MAKER_STAGES: readonly Stage[] = [
  {
    id: 'stall',
    name: 'The stall',
    title: 'Buy here, sell there',
    text: 'A market maker always shows two prices: a bid to buy at and a slightly higher ask to sell at. Strangers come and hit one or the other. The maker keeps the gap and hopes the price stays near.',
    points: [
      'White is the mid price. Blue dots are our buys, lilac dots our sales.',
      'The bars in front count the shares we hold.',
    ],
    math: 'profit = cash + shares held × price',
    mathWords:
      'Count the cash, then value whatever shares are left at the price now. Selling one share more than you bought leaves you short, which counts as minus one.',
    wrong: {
      breaks:
        'It looks like free money: buy low, sell high, repeat. But buyers and sellers do not arrive in pairs, and the bars show what is left over.',
      caught: 'Watching the shares held as closely as the profit.',
    },
    sources: [
      { id: 'trades-quotes', at: '1.2, 1.3' },
      { id: 'krause', at: '3.1' },
    ],
    camera: { pos: [-2.4, 2.9, 7.4], look: [0, 1.25, 0] },
    scene: (u) => ({ plain: 1, now: early(u) }),
    labels: tapeLabels('plain'),
    readouts: (p) => {
      const m = momentAt(TAPES.plain(), p.now);
      return [
        { label: 'Time', value: hour(p.now) },
        { label: 'Our bid and ask', value: `${m.bid.toFixed(2)} / ${m.ask.toFixed(2)}` },
        { label: 'Trades', value: String(m.trades) },
        { label: 'Shares held', value: signed(m.q) },
        { label: 'Profit', value: rs(m.profit, 0) },
      ];
    },
    plot: (p) => ({
      title: 'Profit so far today',
      x: [0, 1],
      y: [-25, 70],
      xLabel: '9:15 to 15:30',
      lines: [
        {
          points: [
            [0, 0],
            [1, 0],
          ],
          tone: 'muted',
        },
        { points: profitLine(TAPES.plain(), p.now), tone: 'stock' },
      ],
    }),
  },
  {
    id: 'width',
    name: 'The gap',
    title: 'Too greedy, too empty',
    text: 'Quote far from the mid and each trade pays well, but few people come. Quote close and the shop is full, but each trade pays little. Earnings make a hill, and you want its top.',
    points: ['The floor is how far your bid and your ask sit from the mid.'],
    math: 'λ(δ) = A·e^(−kδ),  best δ = 1/k',
    mathWords:
      'λ is how many orders a day reach a quote at distance δ. It shrinks by the same factor for each extra rupee, set by k. Earnings are δ times λ, and that product peaks at one over k.',
    wrong: {
      breaks:
        'A and k are not constants. They change by the hour, and a rival who quotes inside you takes the flow.',
      caught: 'Estimating them again from your own fills, all day long.',
    },
    sources: [
      { id: 'avellaneda-stoikov', at: '2.4, 2.5' },
      { id: 'krause', at: '3.1.3' },
    ],
    camera: { pos: [-4.6, 4.2, 6.2], look: [0, 0.7, 0] },
    scene: (u) => ({
      hill: 1,
      bidGap: mix(0.12, BEST_DISTANCE, clamp(u * 1.7, 0, 1)),
      askGap:
        u < 0.6
          ? mix(0.12, BEST_DISTANCE, clamp(u * 1.7, 0, 1))
          : mix(BEST_DISTANCE, 2.2, (u - 0.6) / 0.4),
    }),
    labels: [
      { text: 'Our quotes', at: (p) => onHill(p.bidGap, p.askGap) },
      { text: 'Too far', at: () => onHill(2.8, 2.8) },
      { text: 'Too close', at: () => onHill(0.05, 0.05) },
    ],
    readouts: (p) => [
      { label: 'Bid below the mid', value: rs(p.bidGap) },
      { label: 'Ask above the mid', value: rs(p.askGap) },
      { label: 'Sales a day', value: arrivals(p.askGap).toFixed(0) },
      { label: 'Average earnings a day', value: rs(both(p.bidGap, p.askGap), 0) },
      { label: 'Best distance', value: rs(BEST_DISTANCE) },
    ],
    plot: (p) => ({
      title: 'Earnings a day from one side',
      x: [0, GAP_MAX],
      y: [0, 40],
      xLabel: '₹0 to ₹3 from the mid',
      lines: [{ points: curve(0, GAP_MAX, income), tone: 'stock' }],
      dot: [p.askGap, income(p.askGap)],
    }),
  },
  {
    id: 'inventory',
    name: 'Inventory',
    title: 'The leftovers pile up',
    text: 'Each customer is a coin flip: buyer or seller. On average they cancel. But flips wander, so on any one day you end up holding shares you never wanted. Here are 120 days of the same careful quotes.',
    points: ['Blue days end long, lilac days end short.', 'Gold marks the usual size of the pile.'],
    math: 'usual pile ≈ √(number of trades)',
    mathWords:
      'Each trade adds plus or minus one share at random. After n of them the total has a standard deviation of about the square root of n. This is a random walk.',
    wrong: {
      breaks:
        'Quotes that stay centred on the mid do nothing to bring the pile back. A long pile today is as likely to grow as to shrink.',
      caught: 'Limits on the shares held, and prices that change with the pile. Both come next.',
    },
    sources: [
      { id: 'krause', at: '3.1.1' },
      { id: 'trades-quotes', at: '1.3' },
    ],
    camera: { pos: [-3.2, 2.7, 7], look: [0, 1.2, 0] },
    scene: (u) => ({ crowd: 1, seen: early(u) }),
    labels: [
      { text: 'Long', at: () => onCrowd(3, 9) },
      { text: 'Short', at: () => onCrowd(3, -9) },
    ],
    readouts: (p) => {
      const i = Math.round(p.seen * CROWD_STEPS);
      const d = RESULTS().plain;
      return [
        { label: 'Time', value: hour(p.seen) },
        { label: 'Trades so far', value: (d.trades * p.seen).toFixed(0) },
        { label: 'Usual pile', value: `±${(INVENTORY_SD()[i] ?? 0).toFixed(1)} shares` },
        { label: 'Average pile', value: 'about 0' },
      ];
    },
    plot: (p) => ({
      title: 'Usual pile through the day',
      x: [0, 1],
      y: [0, 12],
      xLabel: '9:15 to 15:30',
      lines: [
        {
          points: curve(0, 1, (t) => Math.sqrt(RESULTS().plain.trades * t)),
          tone: 'muted',
        },
        {
          points: INVENTORY_SD()
            .map((v, i) => [i / CROWD_STEPS, v] as const)
            .filter(([t]) => t <= p.seen + 1e-9),
          tone: 'strike',
        },
      ],
    }),
  },
  {
    id: 'risk',
    name: 'Risk',
    title: 'Holding is betting',
    text: 'Every share you hold moves with the market. Ten shares through a day that usually moves ₹2 can win or lose ₹20, a third of what the day earns. The valley is safe only along its floor: nothing held, or no time left.',
    points: ['The front edge is the end of the day, the back edge the morning.'],
    math: 'risk = |q|·σ·√(T − t)',
    mathWords:
      'q is the shares held, σ the usual move in a day, and T − t the part of the day still to go. Risk grows in line with the pile and with the square root of time.',
    wrong: {
      breaks:
        'σ is a usual day. Real days have jumps, and a jump does not care how little time is left.',
      caught: 'Stress tests: what does this pile lose if the price gaps by five usual moves?',
    },
    sources: [
      { id: 'avellaneda-stoikov', at: '2.2' },
      { id: 'krause', at: '3.1.1' },
    ],
    camera: { pos: [-4.2, 4, 6.4], look: [0, 0.6, 0] },
    scene: (u) => ({
      risk: 1,
      held: mix(3, 14, clamp(u * 2, 0, 1)),
      left: mix(1, 0.08, clamp(u * 2 - 1, 0, 1)),
    }),
    labels: [
      { text: 'You are here', at: (p) => onRisk(p.held, p.left) },
      { text: 'Nothing held', at: () => onRisk(0, 0.5) },
    ],
    readouts: (p) => [
      { label: 'Shares held', value: signed(p.held) },
      { label: 'Day still to go', value: pc(p.left) },
      { label: 'Usual swing in value', value: `±${rs(usualSwing(p.held, p.left), 0)}` },
      { label: 'A usual day earns', value: rs(RESULTS().plain.profit.mean, 0) },
    ],
    plot: (p) => ({
      title: 'Usual swing, by shares held',
      x: [-HELD_MAX, HELD_MAX],
      y: [0, 42],
      xLabel: '20 short to 20 long',
      lines: [
        { points: curve(-HELD_MAX, HELD_MAX, (q) => usualSwing(q, 1), 40), tone: 'muted' },
        { points: curve(-HELD_MAX, HELD_MAX, (q) => usualSwing(q, p.left), 40), tone: 'option' },
      ],
      dot: [p.held, usualSwing(p.held, p.left)],
    }),
  },
  {
    id: 'fair',
    name: 'Your own price',
    title: 'Worth less to you',
    text: 'You already hold eight shares, so one more is a burden and one fewer a relief. To you the share is worth a little less than the market says. This private price is called the reservation price.',
    points: [
      'Long: your price sinks below the mid. Short: it rises above.',
      'By the close the sheet is flat.',
    ],
    math: 'r = s − q·γ·σ²·(T − t)',
    mathWords:
      's is the market’s mid price, q the shares held, and γ how much you dislike risk. The shift is the extra risk that one more share would add.',
    wrong: {
      breaks:
        'γ is a choice, not a measurement. Too small and the pile grows, too large and you give shares away to feel safe.',
      caught: 'Trying several values on past days and looking at profit and risk together.',
    },
    sources: [
      { id: 'avellaneda-stoikov', at: '2.2, 3.2' },
      { id: 'krause', at: '3.1.1' },
    ],
    camera: { pos: [-4.6, 3.6, 6.2], look: [0, 1, 0] },
    scene: (u) => ({ fair: 1, held: mix(-8, 8, clamp(u * 1.5, 0, 1)), left: mix(1, 0.3, u) }),
    labels: [
      { text: 'Your price', at: (p) => onFair(p.held, p.left) },
      { text: 'Market’s mid', at: () => onFair(0, 0) },
    ],
    readouts: (p) => [
      { label: 'Shares held', value: signed(p.held) },
      { label: 'Day still to go', value: pc(p.left) },
      { label: 'Market’s mid', value: rs(100) },
      { label: 'Your price', value: rs(fairTo(p.held, p.left)) },
    ],
    plot: (p) => ({
      title: 'Your price, by shares held',
      x: [-10, 10],
      y: [95.5, 104.5],
      xLabel: '10 short to 10 long',
      lines: [
        { points: curve(-10, 10, () => 100), tone: 'strike' },
        { points: curve(-10, 10, (q) => fairTo(q, p.left)), tone: 'stock' },
      ],
      dot: [p.held, fairTo(p.held, p.left)],
    }),
  },
  {
    id: 'lean',
    name: 'Leaning',
    title: 'Let the price rebalance',
    text: 'Now quote around your own price, not the market’s. When you are long, both quotes drop: your ask becomes a bargain and your bid unattractive. Customers carry the pile away for you.',
    points: [
      'Same customers and same prices as the first stage.',
      'The pile never passes 3 shares. Before, it reached 21.',
    ],
    math: 'ask − bid = γσ²(T − t) + (2/γ)·ln(1 + γ/k)',
    mathWords:
      'The gap has two parts. The first pays for the risk of holding. The second is what you can charge because customers are not perfectly picky. Both quotes then sit evenly around the reservation price.',
    wrong: {
      breaks:
        'Your quotes give you away. A rival who sees you leaning knows which way you must trade.',
      caught:
        'Small leans, hidden size, and closing part of the pile on another market when it grows.',
    },
    sources: [
      { id: 'avellaneda-stoikov', at: '3.2, 3.3' },
      { id: 'hf-market-making', at: 'section 2' },
    ],
    camera: { pos: [-2.4, 2.9, 7.4], look: [0, 1.25, 0] },
    scene: (u) => ({ leaning: 1, now: early(u) }),
    labels: tapeLabels('leaning'),
    readouts: (p) => {
      const m = momentAt(TAPES.leaning(), p.now);
      const before = momentAt(TAPES.plain(), p.now);
      return [
        { label: 'Time', value: hour(p.now) },
        { label: 'Our gap', value: rs(bestSpread(1 - p.now + 1 / STEPS)) },
        { label: 'Shares held', value: signed(m.q) },
        { label: 'Without leaning', value: signed(before.q) },
        { label: 'Profit', value: rs(m.profit, 0) },
      ];
    },
    plot: (p) => ({
      title: 'Shares held, leaning and not',
      x: [0, 1],
      y: [-24, 8],
      xLabel: '9:15 to 15:30',
      lines: [
        { points: heldLine(TAPES.plain(), p.now), tone: 'option' },
        { points: heldLine(TAPES.leaning(), p.now), tone: 'stock' },
      ],
    }),
  },
  {
    id: 'results',
    name: '1,000 days',
    title: 'Same pay, calmer nights',
    text: 'One day proves nothing, so run a thousand. Leaning gives up a few rupees on average and cuts the spread of results in half. Almost no maker would refuse that trade.',
    points: ['Lilac at the back: fixed quotes.', 'Blue in front: quotes that lean.'],
    math: 'compare average ÷ standard deviation',
    mathWords:
      'Divide the average profit by its usual surprise. The bigger the number, the more certain a good day is. Per day, this is a Sharpe ratio.',
    wrong: {
      breaks:
        'These days come from a model with steady customers and no jumps. Real results have a long left tail that never shows up here.',
      caught: 'Testing on recorded markets, then trading tiny size before trusting it.',
    },
    sources: [{ id: 'avellaneda-stoikov', at: '3.3, table 1' }],
    camera: { pos: [-3.4, 3.4, 7], look: [0, 0.8, 0] },
    scene: () => ({ results: 1 }),
    labels: [
      { text: 'Fixed quotes', at: () => onResult(42, 0.06, 0) },
      { text: 'Leaning quotes', at: () => onResult(65, 0.2, 1) },
    ],
    readouts: () => {
      const { plain, leaning } = RESULTS();
      const row = (r: typeof plain) => `${rs(r.profit.mean, 0)} ± ${r.profit.sd.toFixed(1)}`;
      return [
        { label: 'Fixed, profit a day', value: row(plain) },
        { label: 'Leaning, profit a day', value: row(leaning) },
        { label: 'Fixed, pile at the close', value: `±${plain.q.sd.toFixed(1)}` },
        { label: 'Leaning, pile at the close', value: `±${leaning.q.sd.toFixed(1)}` },
      ];
    },
    plot: () => ({
      title: 'Share of days, by profit',
      x: [BINS.lo, BINS.hi],
      y: [0, 0.22],
      xLabel: '₹20 to ₹116 a day',
      lines: [
        { points: bins(RESULTS().plain.profits), tone: 'option' },
        { points: bins(RESULTS().leaning.profits), tone: 'stock' },
      ],
    }),
  },
  {
    id: 'informed',
    name: 'The informed',
    title: 'Some callers know',
    text: 'So far customers were random. Suppose some know tonight’s price: ₹98 or ₹102. They buy from you only when it is going up. You cannot tell who they are, so you charge everyone.',
    points: [
      'Left to right is your belief that it will be ₹102.',
      'Front to back is the share of callers who know.',
    ],
    math: 'ask = E[value | someone buys]',
    mathWords:
      'Set the ask at what the share is worth on average, given that somebody just bought it from you. A purchase is a hint of good news, so the ask sits above your estimate. The bid works the same way in reverse.',
    wrong: {
      breaks:
        'If too many callers know, the gap must be so wide that ordinary customers leave. Then only the informed remain and the market shuts.',
      caught:
        'Watching what the price does after each customer’s trades, and widening before results or news.',
    },
    sources: [
      { id: 'glosten-milgrom', at: 'section 2' },
      { id: 'krause', at: '3.2.1' },
      { id: 'trades-quotes', at: '16.1' },
    ],
    camera: { pos: [-4.4, 4, 6.4], look: [0, 0.7, 0] },
    scene: (u) => ({ honest: 1, informed: mix(0.02, 0.6, u), belief: 0.5 }),
    labels: [
      { text: 'The gap you need', at: (p) => onHonest(p.belief, p.informed) },
      { text: 'Surely ₹102', at: () => onHonest(1, 0.1) },
      { text: 'Surely ₹98', at: () => onHonest(0, 0.5) },
    ],
    readouts: (p) => [
      { label: 'Callers who know', value: pc(p.informed) },
      { label: 'Your estimate', value: rs(worth(p.belief)) },
      { label: 'Break-even bid', value: rs(honestBid(p.belief, p.informed)) },
      { label: 'Break-even ask', value: rs(honestAsk(p.belief, p.informed)) },
    ],
    plot: (p) => ({
      title: 'Break-even gap, by share who know',
      x: [0, 1],
      y: [0, HIGH - LOW],
      xLabel: '0% to 100% informed',
      lines: [{ points: curve(0, 1, (a) => honestSpread(p.belief, a)), tone: 'option' }],
      dot: [p.informed, honestSpread(p.belief, p.informed)],
    }),
  },
  {
    id: 'learn',
    name: 'Learning',
    title: 'Every trade teaches',
    text: 'You never see the news, only who buys and who sells. After each trade you change your estimate a little. Buyers outnumber sellers, your price climbs, and the gap closes as you grow sure.',
    points: [
      'The truth here is ₹102, and one caller in four knows it.',
      'Faint lines are other days with other callers.',
    ],
    math: 'odds after a buy = odds × (1 + α)/(1 − α)',
    mathWords:
      'Odds are the chance of ₹102 divided by the chance of ₹98. α is the share of callers who know. Each buy multiplies the odds by the same number, and each sale divides them by it. This is Bayes’ rule.',
    wrong: {
      breaks:
        'Someone can buy on purpose to teach you the wrong price, then sell to you higher up. Regulators call this manipulation.',
      caught: 'Learning less from tiny trades and from sudden runs that cost little to fake.',
    },
    sources: [
      { id: 'glosten-milgrom', at: 'section 2' },
      { id: 'krause', at: '3.2.1' },
    ],
    camera: { pos: [-2.8, 2.6, 7.2], look: [0, 1.15, 0] },
    scene: (u) => ({ learn: 1, heard: early(u) }),
    labels: [
      {
        text: 'Our ask',
        at: (p) => onLearn(p.heard * CALLERS, honestAsk(beliefAt(p.heard), KNOWERS)),
      },
      { text: 'Truth ₹102', at: () => onLearn(CALLERS * 0.12, HIGH) },
    ],
    readouts: (p) => {
      const b = beliefAt(p.heard);
      return [
        { label: 'Trades seen', value: (p.heard * CALLERS).toFixed(0) },
        { label: 'Belief in ₹102', value: pc(b) },
        {
          label: 'Our bid and ask',
          value: `${honestBid(b, KNOWERS).toFixed(2)} / ${honestAsk(b, KNOWERS).toFixed(2)}`,
        },
        { label: 'Our gap', value: rs(honestSpread(b, KNOWERS)) },
        { label: 'After one more buy', value: pc(update(b, KNOWERS, true)) },
      ];
    },
    plot: (p) => ({
      title: 'Belief in ₹102, trade by trade',
      x: [0, CALLERS],
      y: [0, 1],
      xLabel: '0 to 60 trades',
      lines: [
        {
          points: TOLD_PATH()
            .map((b, i) => [i, b] as const)
            .filter(([i]) => i <= p.heard * CALLERS + 1e-9),
          tone: 'stock',
        },
      ],
    }),
  },
  {
    id: 'crash',
    name: 'The bad day',
    title: 'Rules for the worst',
    text: 'Bad news lands after lunch. For an hour nobody buys and everyone sells, to you. The maker with fixed quotes fills up with falling shares. The other has a limit and a stop, and goes home early.',
    points: [
      'Blue bars: fixed quotes, no limit.',
      'Gold bars: lean, hold at most 5, stop after losing ₹20.',
    ],
    math: 'loss ≈ shares held × fall',
    mathWords:
      'The gap earns paise a share and the fall costs rupees a share. So in a crash, only the size of the pile matters.',
    wrong: {
      breaks:
        'A stop sells into the same empty market, so it costs more than it says. Prices can also jump clean over it.',
      caught:
        'Limits that act before the loss, a kill switch that does not depend on the trading program, and practice drills.',
    },
    sources: [
      { id: 'trades-quotes', at: '1.3.3' },
      { id: 'aldridge', at: 'ch. 17' },
    ],
    camera: { pos: [-2.6, 3, 7.4], look: [0, 1.25, 0] },
    scene: (u) => ({ crash: 1, now: mix(0.35, 1, clamp(u * 1.2, 0, 1)) }),
    labels: [
      ...tapeLabels('crash').slice(1),
      { text: 'News', at: () => onTape('crash', CRASH.from, 100.4) },
    ],
    readouts: (p) => {
      const [a, b] = [momentAt(TAPES.crash(), p.now), momentAt(GUARDED(), p.now)];
      return [
        { label: 'Time', value: hour(p.now) },
        { label: 'Price', value: rs(a.price) },
        { label: 'No rules, shares held', value: signed(a.q) },
        { label: 'No rules, profit', value: rs(a.profit, 0) },
        { label: 'With rules, profit', value: rs(b.profit, 0) },
      ];
    },
    plot: (p) => ({
      title: 'Profit through the bad day',
      x: [0, 1],
      y: [-160, 50],
      xLabel: '9:15 to 15:30',
      lines: [
        { points: profitLine(TAPES.crash(), p.now), tone: 'stock' },
        { points: profitLine(GUARDED(), p.now), tone: 'strike' },
      ],
    }),
  },
  {
    id: 'books',
    name: 'The accounts',
    title: 'What the maker keeps',
    text: 'Close the books on an average day. The gap earned looks generous. Then callers who knew more take their share, and the exchange takes its fees. What remains pays for the bad days.',
    points: [
      'Here one caller in five knows where the price goes next.',
      'Price luck averages zero. On a single day it does not.',
    ],
    math: 'kept = gap − losses to the informed − fees',
    mathWords:
      'Judge each fill by the mid a moment later. The gap is what you earned at the time of the trade. The loss is how far the mid then moved against you. Traders call that move the markout.',
    wrong: {
      breaks:
        'A maker who only counts the gap earned thinks busy days are good days. Often they are busy because someone knows something.',
      caught: 'Measuring markouts for every fill, by customer and by time of day.',
    },
    sources: [
      { id: 'trades-quotes', at: '1.3.1, 16.1' },
      { id: 'krause', at: '1.4, 3.2.1' },
    ],
    camera: { pos: [-3.2, 2.8, 6.6], look: [0, 0.95, 0] },
    scene: (u) => ({ books: 1, counted: clamp(0.15 + u * 1.1, 0, 1) }),
    labels: [
      {
        text: 'Gap earned',
        at: (p) => {
          const { from, add } = bookBar(0, p.counted);
          return onBooks(0, from + add);
        },
      },
      {
        text: 'Losses and fees',
        at: () => onBooks(2.3, (BOOKS()[0]?.amount ?? 0) - 4),
      },
      { text: 'Kept', at: (p) => onBooks(4, kept(BOOKS()) * clamp(p.counted * 5 - 4, 0, 1)) },
    ],
    readouts: () => {
      const entries = BOOKS();
      return [
        ...entries.map((e) => ({ label: e.name, value: rs(e.amount, 1) })),
        { label: 'Kept', value: rs(kept(entries), 1) },
      ];
    },
    plot: () => ({
      title: 'Kept a day, by share who know',
      x: [0, 1],
      y: [0, 70],
      xLabel: '0% to 100% informed',
      lines: [{ points: KEPT_BY(), tone: 'stock' }],
      dot: [0.2, KEPT_BY()[2]?.[1] ?? 0],
    }),
  },
];

const after = (n: number, a: number) => {
  let b = 0.5;
  for (let i = 0; i < n; i++) b = update(b, a, true);
  return b;
};

export const MAKER_CHECKS = [
  {
    prompt:
      'Orders reaching your ask fall as e^(−2δ), where δ is the distance from the mid in rupees. Ignoring risk, what distance earns the most?',
    answer: 0.5,
    shown: '₹0.50',
    abs: 0.005,
    why: `Earnings are δ·A·e^(−kδ). The slope is zero where 1 − kδ = 0, so δ = 1/k = 1/2. In the journey k was ${DECAY} and A was ${FLOW}.`,
  },
  {
    prompt:
      'You make 100 trades, each a buy or a sell with equal chance and one share in size. What is the standard deviation of the shares you hold?',
    answer: 10,
    shown: '10 shares',
    abs: 0.05,
    why: 'Each trade adds variance 1, so 100 trades add up to 100. The square root is 10.',
  },
  {
    prompt:
      'Mid ₹200, 5 shares long, γ = 0.1, σ = ₹1 a day, half the day to go. What is your reservation price?',
    answer: 199.75,
    shown: '₹199.75',
    abs: 0.005,
    why: 'r = s − qγσ²(T − t) = 200 − 5 × 0.1 × 1 × 0.5 = 199.75.',
  },
  {
    prompt:
      'A share will be worth ₹98 or ₹102, equally likely. A quarter of callers know which. The rest buy or sell at random. What is the break-even gap between bid and ask?',
    answer: 1,
    shown: '₹1.00',
    abs: 0.005,
    why: 'After a buy the chance of ₹102 is (1 + 0.25)/2 = 0.625, so the ask is 98 + 4 × 0.625 = 100.5. The bid is 99.5 by symmetry.',
  },
  {
    prompt:
      'You think ₹98 and ₹102 are equally likely, and a fifth of callers know. Two buyers arrive in a row. What is now the chance of ₹102, in percent?',
    answer: 100 * after(2, 0.2),
    shown: '69.2%',
    abs: 0.15,
    why: 'Each buy multiplies the odds by 1.2/0.8 = 1.5. The odds go from 1 to 2.25, and 2.25/3.25 = 69.2%.',
  },
  {
    prompt:
      'You trade 10,000 shares and earn ₹0.05 a share against the mid. A minute later the mid has moved ₹0.03 against you on average. Fees are ₹0.005 a share. What do you keep?',
    answer: 150,
    shown: '₹150',
    abs: 0.5,
    why: '0.05 − 0.03 − 0.005 = ₹0.015 a share, times 10,000 shares.',
  },
];
