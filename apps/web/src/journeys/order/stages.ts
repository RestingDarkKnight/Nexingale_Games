/**
 * "Life of an order": from a tap on a phone to shares in an account. One row per stage: words,
 * sources, what goes wrong, camera, scene settings, live numbers and a small chart. Every number
 * comes from maths.ts.
 */
import { curve, pc, rs } from '@/learn/format';
import type { SourceRef } from '@/learn/sources';

import { clamp, mix } from '../maths';
import type { StoryStage } from '../story';
import {
  AFTER_STEPS,
  ASKS,
  BEST_ASK,
  BEST_BID,
  BIDS,
  BIG,
  DAY_VOLUME,
  MID,
  REGRET_START,
  STEP,
  TICK,
  WANT,
  askPrice,
  bidPrice,
  driftIn,
  fillChance,
  impactPath,
  left,
  peakImpact,
  plan,
  receiptTotal,
  regret,
  restCost,
  upChance,
  walk,
} from './maths';
import {
  BILL,
  HURRY_MAX,
  ODDS_MAX,
  RACE,
  SIZE_MAX,
  aheadOfYou,
  buyingEnds,
  eaten,
  elapsed,
  onAfter,
  onBill,
  onBook,
  onImpact,
  onLine,
  onOdds,
  onRace,
  onSlice,
  onWire,
  raceAt,
  QUEUE,
  YOU,
  waiting,
  type OrderParams,
} from './space';

type Stage = StoryStage<OrderParams> & {
  readonly mathWords: string;
  readonly wrong: { readonly breaks: string; readonly caught: string };
  readonly sources: readonly SourceRef[];
};

const int = (x: number) => Math.round(x).toLocaleString('en-IN');
const ticks = (x: number) => `${x < 0 ? '−' : '+'}${Math.abs(x).toFixed(2)} ticks`;
const steps = (sizes: readonly number[]) => {
  let sum = 0;
  return sizes.map((q) => (sum += q));
};
const ASK_DEPTH = steps(ASKS);
const BID_DEPTH = steps(BIDS);
/** Shares on offer up to each price, as a staircase. */
const stairs = (depth: readonly number[], price: (level: number) => number) =>
  depth.flatMap((d, i) => [[price(i), depth[i - 1] ?? 0] as const, [price(i), d] as const]);
const evens = <T>(n: number, f: (i: number) => T) => Array.from({ length: n + 1 }, (_, i) => f(i));

export const ORDER_STAGES: readonly Stage[] = [
  {
    id: 'click',
    name: 'The click',
    title: 'You want 1,000 shares',
    text: 'You tap Buy. The screen says ₹500, but nobody has agreed to sell to you at ₹500. There is only a best buyer and a best seller, with a small gap between them.',
    points: ['Remember the price you see now.', 'Everything later is measured against it.'],
    math: 'mid = (best bid + best ask) / 2',
    mathWords:
      'The mid is halfway between the highest price a buyer offers and the lowest price a seller accepts. It is the fairest guess of “the price”, and nobody trades at it.',
    wrong: {
      breaks:
        'People judge a trade against the last price on the screen. That trade is over, and it may have been tiny.',
      caught: 'Writing down the mid at the moment you decide. Traders call it the arrival price.',
    },
    sources: [
      { id: 'trades-quotes', at: '3.1.4' },
      { id: 'lob-survey', at: 'section 2' },
    ],
    camera: { pos: [-2.6, 3, 7], look: [0, 0.7, 0.4] },
    scene: () => ({ book: 1, ball: 1 }),
    labels: [
      { text: 'Your order', at: () => [0, 1.95, 1.5] },
      { text: 'Buyers', at: () => onBook(-1, 2, 1750) },
      { text: 'Sellers', at: () => onBook(1, 3, 1650) },
    ],
    readouts: () => [
      { label: 'Best bid', value: rs(BEST_BID) },
      { label: 'Best ask', value: rs(BEST_ASK) },
      { label: 'Mid', value: rs(MID, 3) },
      { label: 'Order value', value: `₹${int(WANT * MID)}` },
    ],
    plot: () => ({
      title: 'Shares waiting, by price',
      x: [499.6, 500.45],
      y: [0, 12_000],
      xLabel: '₹499.60 to ₹500.45',
      lines: [
        { points: stairs(BID_DEPTH, bidPrice), tone: 'stock' },
        { points: stairs(ASK_DEPTH, askPrice), tone: 'option' },
      ],
    }),
  },
  {
    id: 'wire',
    name: 'The trip',
    title: 'Late by design',
    text: 'Your order goes to your broker, which checks that you have the money and that the size makes sense. Then it goes to the exchange. While it travels, the price can move without you.',
    points: [
      'Checks are the slowest part, and they are worth it.',
      'Travel times here are typical, not measured.',
    ],
    math: 'drift = S·σ·√(t / day)',
    mathWords:
      'The usual move grows with the square root of the waiting time t. S is the price and σ is how much it moves in a usual day, here 1.5%.',
    wrong: {
      breaks:
        'The price you saw is already old when the order lands. In a fast market a plain market order can fill far from it.',
      caught:
        'A limit price on the order, the broker’s size checks, and the exchange’s own price bands.',
    },
    sources: [
      { id: 'aldridge', at: 'ch. 16, 18' },
      { id: 'trades-quotes', at: '2.1' },
    ],
    camera: { pos: [-3, 2.4, 6.6], look: [0, 0.4, 0] },
    scene: (u) => ({ wire: 1, trip: u }),
    labels: [
      { text: 'You', at: () => onWire(0, 0.02) },
      { text: 'Broker’s checks', at: () => onWire(1, 0.02) },
      { text: 'Gateway', at: () => onWire(2, 0.02) },
      { text: 'Matching engine', at: () => onWire(3, 0.02) },
    ],
    readouts: (p) => [
      { label: 'Time so far', value: `${elapsed(p.trip).toFixed(0)} ms` },
      { label: 'Usual move by now', value: `±${rs(driftIn(elapsed(p.trip)), 4)}` },
      { label: 'If it took a minute', value: `±${rs(driftIn(60_000))}` },
    ],
    plot: (p) => ({
      title: 'Usual price move while you wait',
      x: [0, 200],
      y: [0, 0.025],
      xLabel: '0 to 200 milliseconds',
      lines: [{ points: curve(0, 200, driftIn), tone: 'stock' }],
      dot: [elapsed(p.trip), driftIn(elapsed(p.trip))],
    }),
  },
  {
    id: 'book',
    name: 'The order book',
    title: 'Two lines of promises',
    text: 'The exchange keeps a list of everyone waiting. Buyers queue on the left, sellers on the right, sorted by price. At the same price, whoever came first is served first.',
    points: [
      'Each bar is the shares waiting at one price.',
      'Behind it is that price’s recent past.',
    ],
    math: 'priority = price first, then time',
    mathWords:
      'A better price always goes ahead. Among equal prices, the earlier order does. This one rule decides who trades with whom.',
    wrong: {
      breaks:
        'The book looks deep, but most orders are cancelled before they trade. What you see is a list of intentions.',
      caught: 'Watching how often size at a price disappears without a trade.',
    },
    sources: [
      { id: 'trades-quotes', at: '3.1, 3.2, 4.7' },
      { id: 'krause', at: '1.5' },
    ],
    camera: { pos: [-4.4, 3.9, 6], look: [0, 0.3, -0.2] },
    scene: (u) => ({ book: 1, history: clamp(u * 1.6, 0, 1) }),
    labels: [
      { text: 'Best bid ₹500.00', at: () => onBook(-1, 0, 1500) },
      { text: 'Best ask ₹500.05', at: () => onBook(1, 0, 400) },
      { text: 'A few moments ago', at: () => onBook(-1, 7, 1300, 14) },
    ],
    readouts: () => [
      { label: 'Spread', value: `${rs(TICK)} (1 tick)` },
      { label: 'At the best ask', value: `${int(ASKS[0])} shares` },
      { label: 'Within 4 ticks', value: `${int(ASK_DEPTH[3] ?? 0)} shares` },
      { label: 'Imbalance', value: pc(BIDS[0] / (BIDS[0] + ASKS[0])) },
    ],
    plot: () => ({
      title: 'Shares you could buy, by worst price',
      x: [500, 500.4],
      y: [0, 10_500],
      xLabel: '₹500.00 to ₹500.40',
      lines: [{ points: stairs(ASK_DEPTH, askPrice), tone: 'option' }],
    }),
  },
  {
    id: 'market',
    name: 'Market order',
    title: 'Pay to be done',
    text: 'A market order takes whatever is on offer, cheapest first. You want 1,000 shares, but only 400 wait at the best price. The rest come from the next price up.',
    points: ['Certain to fill, uncertain in price.', 'The gold blocks are the shares you took.'],
    math: 'average = Σ price·shares / Σ shares',
    mathWords:
      'Multiply each price by the shares bought there, add up, and divide by all the shares. The extra over the best ask is called slippage.',
    wrong: {
      breaks:
        'In a thin book the same order climbs many levels. Prices have crashed for seconds because one market order met an empty side.',
      caught: 'A limit on the worst price, and checking the depth before choosing the size.',
    },
    sources: [
      { id: 'trades-quotes', at: '3.1.3, 11.3' },
      { id: 'hull', at: '2.8' },
    ],
    camera: { pos: [-1.2, 2.9, 7], look: [0.05, 0.5, 0.6] },
    scene: (u) => ({ book: 1, eat: u * WANT }),
    labels: [
      { text: 'Taken first', at: () => onBook(1, 0, 400) },
      { text: 'Then one tick up', at: () => onBook(1, 1, 760) },
    ],
    readouts: (p) => {
      const f = eaten(p);
      return [
        { label: 'Bought', value: `${int(f.filled)} shares` },
        { label: 'Last price paid', value: rs(f.last) },
        { label: 'Average paid', value: rs(f.average, 3) },
        { label: 'Above the mid', value: rs((f.average - MID) * f.filled) },
      ];
    },
    plot: (p) => ({
      title: 'Average price by order size',
      x: [0, 8000],
      y: [500, 500.25],
      xLabel: '0 to 8,000 shares',
      lines: [
        { points: curve(0, 8000, () => MID, 1), tone: 'muted' },
        { points: curve(1, 8000, (n) => walk(n).average, 120), tone: 'option' },
      ],
      dot: [Math.max(1, p.eat), walk(Math.max(1, p.eat)).average],
    }),
  },
  {
    id: 'queue',
    name: 'Limit order',
    title: 'Or wait in line',
    text: 'Instead, offer to buy at ₹500.00 and wait. You join the back of the queue. Sellers who arrive trade with the front. Some people ahead of you give up and leave.',
    points: ['Only trades and cancellations ahead move you up.', 'Newcomers join behind you.'],
    math: 'ahead = queue − trades − cancels ahead',
    mathWords:
      'Your place improves when someone in front trades or cancels. Cancellations behind you do nothing for you.',
    wrong: {
      breaks:
        'You change the size or the price and lose your place. On most exchanges that sends you to the back.',
      caught: 'Joining early, splitting the order, and leaving it alone.',
    },
    sources: [
      { id: 'trades-quotes', at: '3.2.1, 5.1' },
      { id: 'cont-stoikov-talreja', at: 'section 2' },
    ],
    camera: { pos: [1.8, 2.7, 5.8], look: [0.2, 0.2, 0] },
    scene: (u) => ({ line: 1, wait: u }),
    labels: [
      { text: 'Trades happen here', at: () => [2.76, 1.1, -0.5] },
      {
        text: 'You',
        at: (p) =>
          onLine(
            aheadOfYou(p.wait) +
              waiting(QUEUE[YOU] ?? { shares: 0, from: 0, gone: 1, how: 'you' }, p.wait) / 2,
            0.62,
          ),
      },
    ],
    readouts: (p) => {
      const you = QUEUE[YOU];
      const open = you ? waiting(you, p.wait) : 0;
      return [
        { label: 'Shares ahead of you', value: int(aheadOfYou(p.wait)) },
        { label: 'You have bought', value: `${int(WANT - open)} shares` },
        { label: 'Your price', value: rs(BEST_BID) },
        { label: 'Better than the mid by', value: rs((MID - BEST_BID) * (WANT - open)) },
      ];
    },
    plot: (p) => ({
      title: 'Shares ahead of you over time',
      x: [0, 1],
      y: [0, 1000],
      xLabel: 'time in the queue',
      lines: [{ points: curve(0, 1, aheadOfYou, 100), tone: 'stock' }],
      dot: [p.wait, aheadOfYou(p.wait)],
    }),
  },
  {
    id: 'race',
    name: 'The race',
    title: 'The thin side loses',
    text: 'The price steps up when the last seller at the best ask is gone, and down when the last buyer is. So the next move is a race between two queues, and the shorter one usually runs out first.',
    points: ['The white line is one simulated race.', 'Only the ratio of the queues matters.'],
    math: 'P(up) = (2/π)·arctan(bid / ask)',
    mathWords:
      'Take the bid queue divided by the ask queue and turn it into an angle. Equal queues give 45 degrees, and that means one half. You can derive this line yourself further down.',
    wrong: {
      breaks:
        'Everyone can see the two queues. Some traders post large orders they plan to cancel, to push others the wrong way. It is illegal, and it still happens.',
      caught: 'Trusting trades more than displayed size, and surveillance at the exchange.',
    },
    sources: [
      { id: 'cont-de-larrard', at: 'section 4' },
      { id: 'trades-quotes', at: '7.1, 7.3' },
    ],
    camera: { pos: [-4.4, 4.1, 6], look: [0, 0.6, 0] },
    scene: (u) => ({ race: 1, step: u }),
    labels: [
      { text: 'Price goes up', at: () => onRace(11.4, 1.2, 0.95) },
      { text: 'Price goes down', at: () => onRace(0.8, 11, 0.06) },
    ],
    readouts: (p) => {
      const r = raceAt(p.step);
      return [
        { label: 'Orders at the bid', value: r.bid.toFixed(0) },
        { label: 'Orders at the ask', value: r.ask.toFixed(0) },
        { label: 'Chance of a step up', value: pc(r.up) },
      ];
    },
    plot: (p) => {
      const last = Math.max(1, raceAt(p.step).event);
      return {
        title: 'Chance of a step up during this race',
        x: [0, RACE.length - 1],
        y: [0, 1],
        xLabel: 'orders arriving, trading and leaving',
        lines: [
          { points: curve(0, RACE.length - 1, () => 0.5, 1), tone: 'muted' },
          {
            points: RACE.slice(0, last + 1).map(([b, a], i) => [i, upChance(b, a)]),
            tone: 'stock',
          },
        ],
        dot: [last, upChance(...(RACE[last] ?? [1, 1]))],
      };
    },
  },
  {
    id: 'odds',
    name: 'Take or rest',
    title: 'Will you be served?',
    text: 'Now put yourself in the queue. Either the orders ahead clear and you buy, or the sellers run out first and the price leaves without you. Where the sheet is blue, waiting is cheaper on average.',
    points: ['A fill saves half a tick.', 'A miss means buying a tick higher.'],
    math: 'wait if P(fill) > ½',
    mathWords:
      'In ticks from the mid, taking costs ½. Waiting costs −½ when it fills and 1½ when it does not. The two are equal when the chance of a fill is one half.',
    wrong: {
      breaks:
        'You wait for a better price on something you must own today, and chase it all the way up.',
      caught: 'Deciding in advance when to stop waiting and take.',
    },
    sources: [
      { id: 'cont-stoikov-talreja', at: '3.3' },
      { id: 'trades-quotes', at: '21.3' },
    ],
    camera: { pos: [-4.8, 3.8, 5.8], look: [0, 0.7, 0] },
    scene: (u) => ({ odds: 1, place: mix(1, 10, u), opposite: 5 }),
    labels: [
      { text: 'Break-even', at: () => onOdds(4.2, 3, 0.52) },
      { text: 'Long queue', at: () => onOdds(10, 1.5, 0.12) },
    ],
    readouts: (p) => {
      const f = fillChance(p.place, p.opposite);
      return [
        { label: 'Your place in the queue', value: p.place.toFixed(0) },
        { label: 'Orders at the ask', value: p.opposite.toFixed(0) },
        { label: 'Chance of a fill', value: pc(fillChance(Math.round(p.place), 5)) },
        { label: 'Waiting costs', value: ticks(restCost(f)) },
        { label: 'Taking costs', value: ticks(0.5) },
      ];
    },
    plot: (p) => ({
      title: 'Average cost of waiting, by place',
      x: [1, ODDS_MAX],
      y: [-0.6, 1.2],
      xLabel: 'place 1 to 10, five orders opposite',
      lines: [
        { points: curve(1, ODDS_MAX, () => 0.5, 1), tone: 'muted' },
        {
          points: evens(9, (i) => [i + 1, restCost(fillChance(i + 1, 5))] as const),
          tone: 'stock',
        },
      ],
      dot: [p.place, restCost(fillChance(p.place, p.opposite))],
    }),
  },
  {
    id: 'regret',
    name: 'The bad fill',
    title: 'Why did you fill?',
    text: 'You buy when sellers are pouring in, and that is just when the price is about to drop. When buyers rush in instead, the price rises and you get nothing. Waiting fills you on the wrong days.',
    points: [
      'Each thin line is one simulated fill.',
      'Nobody here knows anything. The queue alone does this.',
    ],
    math: 'E[move | filled] < 0',
    mathWords:
      'Read it as: the average price move, given that your order filled, is below zero. Without the condition the average move is zero.',
    wrong: {
      breaks:
        'A strategy looks great in a test that fills every resting order the price touches. Live, it gets only the bad half.',
      caught:
        'Simulating your place in the queue, and tracking the price after every fill. Traders call that a markout.',
    },
    sources: [
      { id: 'trades-quotes', at: '1.3.1, 21.3.1' },
      { id: 'cont-stoikov-talreja', at: '3.3' },
    ],
    camera: { pos: [-3.4, 2.9, 6.8], look: [0.1, 1.05, 0] },
    scene: (u) => ({ after: 1, seen: mix(0.05, 1, u) }),
    labels: [
      { text: 'After a miss', at: (p) => onAfter(p.seen * AFTER_STEPS * 0.8, 1.05, 1.8) },
      { text: 'After a fill', at: (p) => onAfter(p.seen * AFTER_STEPS * 0.55, -0.55, 1.8) },
    ],
    readouts: (p) => {
      const r = regret();
      const i = Math.round(clamp(p.seen, 0, 1) * AFTER_STEPS);
      return [
        { label: 'Your place / ask queue', value: `${REGRET_START.place} / ${REGRET_START.ask}` },
        { label: 'Orders that filled', value: pc(r.fillShare) },
        { label: 'Seconds later', value: (i * STEP).toFixed(1) },
        { label: 'Average move if filled', value: ticks(r.afterFill[i] ?? 0) },
        { label: 'Average move if missed', value: ticks(r.afterMiss[i] ?? 0) },
      ];
    },
    plot: (p) => {
      const r = regret();
      const last = Math.max(1, Math.round(clamp(p.seen, 0, 1) * AFTER_STEPS));
      const line = (row: readonly number[]) =>
        row.slice(0, last + 1).map((v, i) => [i * STEP, v] as const);
      return {
        title: 'Average move after a fill and after a miss',
        x: [0, AFTER_STEPS * STEP],
        y: [-0.6, 1.3],
        xLabel: 'seconds afterwards',
        lines: [
          { points: line(r.afterMiss), tone: 'stock' },
          { points: line(r.afterFill), tone: 'option' },
        ],
      };
    },
  },
  {
    id: 'impact',
    name: 'Market impact',
    title: 'Size moves the price',
    text: 'Now you are a fund that needs 50,000 shares. The book holds a few thousand. Each purchase pushes the price up a little, and other traders notice. When you stop, part of the push fades.',
    points: [
      'Four times the size, twice the push.',
      'It holds for shares, futures and even Bitcoin.',
    ],
    math: 'I = Y·σ·√(Q / V)',
    mathWords:
      'The push I is the day’s usual move σ, times the square root of your share of the day’s volume, Q over V. Y is about one half.',
    wrong: {
      breaks:
        'A back-test that trades at the closing price ignores its own push. A strategy can be real for ₹10 lakh and useless for ₹100 crore.',
      caught: 'Charging every simulated trade the square-root cost before believing the profit.',
    },
    sources: [
      { id: 'trades-quotes', at: '12.3, 12.4, 13.2' },
      { id: 'krause', at: '7.3' },
    ],
    camera: { pos: [-4.6, 3.3, 6], look: [0.1, 0.6, 0] },
    scene: (u) => ({
      impact: 1,
      size: mix(10_000, SIZE_MAX * 0.9, u),
      day: buyingEnds(mix(10_000, SIZE_MAX * 0.9, u)),
    }),
    labels: [
      { text: 'You stop buying', at: (p) => onImpact(p.day, p.size) },
      { text: 'The push fades', at: () => onImpact(0.95, 26_000) },
    ],
    readouts: (p) => [
      { label: 'You buy', value: `${int(p.size)} shares` },
      { label: 'Share of the day’s volume', value: pc(p.size / DAY_VOLUME, 1) },
      { label: 'Price pushed by', value: rs(peakImpact(p.size)) },
      { label: 'Still there at the close', value: rs(impactPath(p.size, 1)) },
    ],
    plot: (p) => ({
      title: 'Push at the end of buying, by size',
      x: [0, SIZE_MAX],
      y: [0, 1.4],
      xLabel: '0 to 1,00,000 shares',
      lines: [{ points: curve(0, SIZE_MAX, peakImpact, 80), tone: 'option' }],
      dot: [p.size, peakImpact(p.size)],
    }),
  },
  {
    id: 'slice',
    name: 'Slicing',
    title: 'Hurry costs, waiting scares',
    text: 'So you cut the order into pieces. Go fast and you push the price. Go slowly and it can wander off before you finish. The best plan sits between the two, and it depends on how much a surprise would hurt.',
    points: ['Back edge: an even pace all day.', 'Front edge: most of it done early.'],
    math: 'x(t) = X·sinh(κ(T − t)) / sinh(κT)',
    mathWords:
      'x is the number of shares still to buy. κ is the hurry: it rises with volatility and with your fear of risk, and falls when trading is expensive. The derivation is further down.',
    wrong: {
      breaks:
        'A perfectly even schedule is easy to spot. Others buy just ahead of each slice and sell to you.',
      caught:
        'Random sizes and times, and checking whether the price moves before your own orders.',
    },
    sources: [
      { id: 'almgren-chriss', at: 'sections 1, 2' },
      { id: 'trades-quotes', at: '21.2' },
    ],
    camera: { pos: [-3.6, 3.7, 6.4], look: [0, 0.5, 0] },
    scene: (u) => ({ slice: 1, hurry: mix(0, HURRY_MAX, u) }),
    labels: [
      { text: 'Open', at: () => onSlice(0, 0, 1) },
      { text: 'Close', at: () => onSlice(1, 0, 0) },
      { text: 'Your plan', at: (p) => onSlice(0.3, p.hurry) },
    ],
    readouts: (p) => {
      const c = plan(p.hurry);
      return [
        { label: 'Bought by midday', value: pc(1 - left(p.hurry, 0.5)) },
        { label: 'Expected cost', value: `₹${int(c.cost)}` },
        { label: 'Usual surprise', value: `±₹${int(c.risk)}` },
        { label: 'Order', value: `${int(BIG)} shares` },
      ];
    },
    plot: (p) => {
      const at = (h: number) => {
        const c = plan(h);
        return [c.risk / 1000, c.cost / 1000] as const;
      };
      return {
        title: 'Cost against surprise, ₹ thousand',
        x: [100, 220],
        y: [0, 100],
        xLabel: 'usual surprise (₹1,00,000 to ₹2,20,000)',
        lines: [{ points: evens(60, (i) => at((i / 60) * HURRY_MAX)), tone: 'stock' }],
        dot: at(p.hurry),
      };
    },
  },
  {
    id: 'receipt',
    name: 'The receipt',
    title: 'What it really cost',
    text: 'Back to your 1,000 shares. A clearing house steps between you and the seller, so neither has to trust the other. The shares arrive the next working day. Then you add up the bill.',
    points: [
      'Blue is the market’s share, lilac is tax and fees.',
      'For a small order, tax is most of it.',
    ],
    math: 'shortfall = average paid + charges − arrival mid',
    mathWords:
      'Compare what you paid, everything included, with the mid when you decided. André Perold named this the implementation shortfall in 1988.',
    wrong: {
      breaks:
        'Costs look tiny per trade, so nobody counts them. Trade a whole portfolio every week and they decide the year.',
      caught: 'Measuring the shortfall on every order, including the ones that never filled.',
    },
    sources: [{ id: 'perold' }, { id: 'krause', at: '1.4' }, { id: 'trades-quotes', at: '21.1' }],
    camera: { pos: [-2.4, 2.7, 7.2], look: [0.25, 0.75, 0] },
    scene: (u) => ({ bill: 1, paid: clamp(u * 1.25, 0, 1) }),
    labels: [
      { text: 'Spread and depth', at: () => onBill(0.5, 0.06) },
      { text: 'Securities tax', at: () => onBill(2, 0.56) },
      { text: 'All of it', at: (p) => onBill(5, receiptTotal() * clamp(p.paid * 6 - 5, 0, 1)) },
    ],
    readouts: () => [
      ...BILL.map((c) => ({ label: c.name, value: `₹${int(c.perShare * WANT)}` })),
      {
        label: 'All of it',
        value: `₹${int(receiptTotal() * WANT)} (${pc(receiptTotal() / MID, 2)})`,
      },
    ],
    plot: () => ({
      title: 'Total cost per share, by order size',
      x: [100, 8000],
      y: [0, 1],
      xLabel: '100 to 8,000 shares, all at once',
      lines: [
        { points: curve(100, 8000, receiptTotal, 100), tone: 'option' },
        { points: curve(100, 8000, (n) => walk(n).average - MID, 100), tone: 'stock' },
      ],
      dot: [WANT, receiptTotal()],
    }),
  },
];

/** Asked after the last stage. Answers are worked out again in order.test.tsx. */
export const ORDER_CHECKS = [
  {
    prompt:
      'Sellers offer 300 shares at ₹50.00, 500 at ₹50.05 and 900 at ₹50.10. You buy 1,000 at once. Your average price in rupees?',
    answer: 50.045,
    shown: '₹50.045',
    abs: 0.0006,
    why: '300 at 50.00, 500 at 50.05 and 200 at 50.10 come to ₹50,045. Divide by 1,000.',
  },
  {
    prompt:
      'Taking costs ½ tick. Waiting costs −½ if you fill and 2½ if you miss. What chance of a fill makes them equal?',
    answer: 2 / 3,
    shown: '2/3',
    abs: 0.006,
    why: '−½P + 2½(1 − P) = ½ gives 3P = 2. A costlier miss needs a surer fill.',
  },
  {
    prompt:
      'Three times as many orders wait at the bid as at the ask. In the arctan model, what is the chance the price steps up first?',
    answer: 0.795,
    shown: '79.5%',
    abs: 0.006,
    why: '(2/π)·arctan(3) = 0.795. Three to one in size is about four to one in odds.',
  },
  {
    prompt:
      'Buying 10,000 shares moves a price by ₹0.40. By how much would 90,000 move it, in rupees?',
    answer: 1.2,
    shown: '₹1.20',
    abs: 0.006,
    why: 'Nine times the size is √9 = 3 times the push: 3 × 0.40.',
  },
  {
    prompt:
      'You decide at a mid of ₹200.00. You pay ₹200.06 on average, plus ₹0.24 a share in tax and fees. What is the shortfall, in percent of the mid?',
    answer: 0.0015,
    shown: '0.15%',
    abs: 0.00002,
    why: '0.06 + 0.24 = ₹0.30 a share, and 0.30 / 200 = 0.15%.',
  },
  {
    prompt:
      'You rest a buy order at place 1 with one order left at the ask. Sellers hit the bid 1 time a second, and the last ask order leaves 3 times a second. Nobody new arrives. Your chance of a fill?',
    answer: 0.25,
    shown: '1/4',
    abs: 0.002,
    why: 'Two clocks race. Yours wins with chance 1 / (1 + 3).',
  },
] as const;
