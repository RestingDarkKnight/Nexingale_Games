/**
 * Learn: short card lessons, one idea per card, a check at the end and a game to play next.
 * Words are kept to a line or two per card on purpose (Pravir, 10 Dec 2026: less clutter).
 */
import { isRight } from './answer';

export interface LessonCard {
  /** One line, shown large. */
  readonly big: string;
  /** Optional second line, shown small. */
  readonly small?: string;
  /** A worked line in mono, e.g. a formula. */
  readonly math?: string;
}

export const LESSON_GROUPS = ['Basics', 'Risk', 'Models', 'Testing ideas'] as const;
export type LessonGroup = (typeof LESSON_GROUPS)[number];

export interface Lesson {
  readonly id: string;
  readonly group: LessonGroup;
  readonly title: string;
  readonly minutes: number;
  readonly cards: readonly LessonCard[];
  readonly check: { readonly prompt: string; readonly answer: number; readonly shown: string };
  /** Where to use it next. The button reads "<verb> <label>"; the verb is Play unless given. */
  readonly next: { readonly verb?: string; readonly label: string; readonly path: string };
}

export const LESSONS: readonly Lesson[] = [
  {
    id: 'expected-value',
    group: 'Basics',
    title: 'Expected value',
    minutes: 2,
    cards: [
      { big: 'Price a bet by its average payout.', small: 'Not by what you hope happens.' },
      {
        big: 'Multiply each payout by its chance. Add.',
        math: 'EV = Σ payout × probability',
      },
      {
        big: 'A die pays its face in rupees.',
        math: '(1+2+3+4+5+6) / 6 = ₹3.50',
        small: 'Pay less than ₹3.50 and you win on average.',
      },
      { big: 'Traders quote around EV.', small: 'The spread is the price of not knowing more.' },
    ],
    check: {
      prompt: 'A coin pays ₹10 on heads, ₹0 on tails. Fair price?',
      answer: 5,
      shown: '₹5',
    },
    next: { label: 'Probability Arena', path: '/play/probability_arena' },
  },
  {
    id: 'bayes',
    group: 'Basics',
    title: 'Bayes in counts',
    minutes: 3,
    cards: [
      { big: 'New evidence moves your odds.', small: 'How far depends on how rare the thing was.' },
      { big: 'Think in people, not percentages.', small: 'Picture 1,000 of them.' },
      {
        big: '10 in 1,000 are sick. The test catches 9.',
        small: '50 healthy people also test positive.',
        math: '9 / (9 + 50) ≈ 15%',
      },
      { big: 'Rare things stay unlikely after one signal.', small: 'Ask: how many false alarms?' },
    ],
    check: {
      prompt:
        '20 of 100 cards are red. A filter flags all 20 red and 20 of the others. Flagged card: chance it is red?',
      answer: 0.5,
      shown: '50%',
    },
    next: { label: 'Make Me a Market', path: '/play/make_me_a_market' },
  },
  {
    id: 'bid-ask',
    group: 'Basics',
    title: 'Bid, ask, spread',
    minutes: 2,
    cards: [
      { big: 'Bid: the most anyone will pay now.' },
      { big: 'Ask: the least anyone will sell for now.' },
      { big: 'Spread = ask − bid.', math: '99 / 101 → spread 2, mid 100' },
      {
        big: 'Market makers earn the spread.',
        small: 'They lose it back to traders who know more. Quote wider when unsure.',
      },
    ],
    check: { prompt: 'Bid 248, ask 252. What is the mid?', answer: 250, shown: '250' },
    next: { label: 'Make Me a Market', path: '/play/make_me_a_market' },
  },
  {
    id: 'discounting',
    group: 'Basics',
    title: 'What later money is worth',
    minutes: 2,
    cards: [
      { big: '₹100 today beats ₹100 next year.', small: 'You could invest it in between.' },
      { big: 'So shrink future money by the rate.', math: 'today = later / (1 + r)^years' },
      { big: '₹110 in one year, at 10%:', math: '110 / 1.10 = ₹100' },
      {
        big: 'A company is its future cash, shrunk to today.',
        small: 'Add up every year. That is a discounted cash flow, or DCF.',
      },
      {
        big: 'The trap: tiny changes, huge swings.',
        small: '₹10 a year forever is worth ₹200 at 5%, but only ₹167 at 6%.',
        math: '10 / 0.05 = 200, 10 / 0.06 ≈ 167',
      },
    ],
    check: {
      prompt: '₹121 arrives in two years. The rate is 10%. Worth today?',
      answer: 100,
      shown: '₹100',
    },
    next: { label: 'Guesstimate', path: '/play/guesstimate' },
  },
  {
    id: 'kelly',
    group: 'Risk',
    title: 'Sizing a bet',
    minutes: 3,
    cards: [
      { big: 'A good bet, sized too big, can still ruin you.' },
      { big: 'Kelly sizes for the fastest long-run growth.', math: 'f = p − q / b' },
      {
        big: 'Even money, 55% to win:',
        math: 'f = 0.55 − 0.45 / 1 = 10%',
        small: 'Stake 10% of what you have, every time.',
      },
      { big: 'Many desks bet half Kelly.', small: 'Less growth, far smaller swings.' },
    ],
    check: {
      prompt: 'Even money, 70% to win. Kelly fraction?',
      answer: 0.4,
      shown: '40%',
    },
    next: { label: "Trader's Balloon", path: '/play/balloon_pop?mode=trader' },
  },
  {
    id: 'volatility',
    group: 'Risk',
    title: 'Volatility and time',
    minutes: 3,
    cards: [
      {
        big: 'Volatility is the size of a typical move.',
        small: 'It says nothing about direction.',
      },
      {
        big: 'Four times as long, only twice the move.',
        small: 'Ups and downs partly cancel, so moves grow with the square root of time.',
      },
      {
        big: 'A year has about 252 trading days.',
        math: 'yearly = daily × √252 ≈ daily × 16',
      },
      { big: '1% a day is about 16% a year.', small: 'Divide by 16 to go back.' },
      {
        big: 'The trap: calm and wild days cluster.',
        small: 'A quiet month can make tomorrow look safer than it is.',
      },
    ],
    check: {
      prompt: 'A share moves 1% on a typical day. How much over four days?',
      answer: 0.02,
      shown: '2%',
    },
    next: { verb: 'Open', label: 'Volatility', path: '/learn/volatility' },
  },
  {
    id: 'drawdown',
    group: 'Risk',
    title: 'Climbing out of a loss',
    minutes: 2,
    cards: [
      { big: 'Drawdown: how far you are below your peak.', math: '(peak − now) / peak' },
      { big: 'Lose 50% and you need 100% to get back.', math: '100 → 50 → 100' },
      {
        big: 'The deeper the hole, the steeper the climb.',
        math: 'gain needed = loss / (1 − loss)',
        small: 'Lose 10%, need 11%. Lose 80%, need 400%.',
      },
      {
        big: 'The trap: judging by the return alone.',
        small: 'Ask how deep the worst fall was, and whether you would have stayed.',
      },
    ],
    check: {
      prompt: 'Your account falls 20%. What gain gets you back to even?',
      answer: 0.25,
      shown: '25%',
    },
    next: { verb: 'Code:', label: 'Max drawdown', path: '/desk/code/drawdown' },
  },
  {
    id: 'value-at-risk',
    group: 'Risk',
    title: 'Value at risk',
    minutes: 3,
    cards: [
      { big: 'How bad is a bad day?', small: 'Value at risk, or VaR, puts a number on it.' },
      {
        big: '95% one-day VaR of ₹1 lakh:',
        small: 'On 95 days in 100 you lose less than ₹1 lakh. On the other 5 you lose more.',
      },
      {
        big: 'Simplest way: sort your past days.',
        small: 'With 100 past days, the 5th worst loss is a rough 95% VaR.',
      },
      {
        big: 'The trap: it stops at the edge.',
        small:
          'VaR never says how much more you lose on those 5 days. That average is called expected shortfall.',
      },
    ],
    check: {
      prompt: 'Your 95% one-day VaR is right. In 200 days, how many should break it?',
      answer: 10,
      shown: '10',
    },
    next: { label: "Trader's Balloon", path: '/play/balloon_pop?mode=trader' },
  },
  {
    id: 'diversification',
    group: 'Risk',
    title: 'Spreading your bets',
    minutes: 3,
    cards: [
      { big: 'Two unrelated bets rarely fail together.' },
      {
        big: 'Split money over n equal, unrelated bets:',
        math: 'risk = one bet’s risk / √n',
      },
      {
        big: 'Two shares, 20% risk each:',
        math: '20% / √2 ≈ 14%',
        small: 'Same average return, less risk.',
      },
      {
        big: 'Copies do not count.',
        small: 'Five banks move together. That is closer to one bet than five.',
      },
      {
        big: 'The trap: in a crash, most things fall together.',
        small: 'The spread helps least on the day you need it most.',
      },
    ],
    check: {
      prompt: 'Four unrelated shares, 20% risk each, equal money. Risk of the mix?',
      answer: 0.1,
      shown: '10%',
    },
    next: { verb: 'Open', label: 'Hedging', path: '/learn/hedging' },
  },
  {
    id: 'sharpe',
    group: 'Risk',
    title: 'Return per unit of risk',
    minutes: 2,
    cards: [
      { big: 'A 20% return means little on its own.', small: 'How bumpy was the ride?' },
      {
        big: 'Sharpe ratio: extra return per unit of risk.',
        math: '(return − safe rate) / volatility',
      },
      { big: '16% return, 6% safe rate, 20% volatility:', math: '(16 − 6) / 20 = 0.5' },
      {
        big: 'The trap: smooth until it is not.',
        small: 'Selling insurance looks brilliant every year except the one with the flood.',
      },
    ],
    check: {
      prompt: 'Return 15%, safe rate 7%, volatility 10%. Sharpe ratio?',
      answer: 0.8,
      shown: '0.8',
    },
    next: { label: "Trader's Balloon", path: '/play/balloon_pop?mode=trader' },
  },
  {
    id: 'monte-carlo',
    group: 'Models',
    title: 'Monte Carlo',
    minutes: 3,
    cards: [
      { big: 'Too hard to solve? Play it out many times.', small: 'Then count what happened.' },
      { big: '620 of 1,000 made-up futures end higher.', math: '620 / 1,000 = 62%' },
      {
        big: 'Half the error costs four times the runs.',
        math: 'error ∝ 1 / √runs',
      },
      {
        big: 'You get a range, not a forecast.',
        small: 'Read the bad end first: how low do the worst 5% finish?',
      },
      {
        big: 'The trap: more runs cannot fix a wrong guess.',
        small: 'A million futures built on the wrong volatility are a million wrong futures.',
      },
    ],
    check: {
      prompt: '1,000 runs give an error of ₹2. How many runs for an error of ₹1?',
      answer: 4000,
      shown: '4,000',
    },
    next: { label: 'Probability Arena', path: '/play/probability_arena' },
  },
  {
    id: 'delta',
    group: 'Models',
    title: 'Delta',
    minutes: 3,
    cards: [
      {
        big: 'A call option is a right to buy at a set price.',
        small: 'Its value rises with the share.',
      },
      {
        big: 'Delta: how much it moves per ₹1 in the share.',
        math: 'option move ≈ delta × share move',
      },
      { big: 'Delta 0.5, share up ₹2:', math: '0.5 × 2 = ₹1' },
      {
        big: 'Own calls on 100 shares? Sell 50 shares.',
        small: 'At delta 0.5, small moves now cancel out. That is a delta hedge.',
      },
      {
        big: 'The trap: delta itself moves.',
        small: 'When the share moves, the hedge goes stale. How fast is called gamma.',
      },
    ],
    check: {
      prompt: 'You own calls on 100 shares, delta 0.4. How many shares do you sell to hedge?',
      answer: 40,
      shown: '40',
    },
    next: { verb: 'Open', label: 'the option journey', path: '/journeys/option-price' },
  },
  {
    id: 'pairs-trading',
    group: 'Models',
    title: 'Pairs trading',
    minutes: 3,
    cards: [
      {
        big: 'Two similar companies often move together.',
        small: 'When the gap gets odd, bet that it closes.',
      },
      {
        big: 'Buy the cheap one, sell the dear one.',
        small: 'If the whole market falls, the two sides roughly cancel.',
      },
      {
        big: 'How odd is the gap? Use a z-score.',
        math: 'z = (gap − usual gap) / usual wobble',
        small: 'Many traders look for z beyond 2, and leave near 0.',
      },
      {
        big: 'Moving together is not enough.',
        small: 'The gap must keep coming back. The test for that is called cointegration.',
      },
      {
        big: 'The trap: sometimes the gap is news.',
        small: 'One company really did change. The gap keeps growing, and so does your loss.',
      },
    ],
    check: {
      prompt: 'The gap is usually ₹10 and wobbles by ₹2. Today it is ₹15. What is z?',
      answer: 2.5,
      shown: '2.5',
    },
    next: { label: 'Make Me a Market', path: '/play/make_me_a_market' },
  },
  {
    id: 'regimes',
    group: 'Models',
    title: 'Market moods',
    minutes: 3,
    cards: [
      { big: 'Markets have moods: calm, wild, falling.', small: 'Quants call them regimes.' },
      {
        big: 'You never see the mood, only the prices.',
        small: 'A hidden Markov model guesses it from them.',
      },
      {
        big: 'Moods stick. Say calm stays calm 90% of days.',
        math: 'average calm spell = 1 / (1 − 0.9) = 10 days',
      },
      {
        big: 'Use it to size, not to predict.',
        small: 'Trade smaller when the wild mood looks likely.',
      },
      {
        big: 'The trap: moods are obvious afterwards.',
        small:
          'Many charts colour the past using the future. On the day itself, you would not have known.',
      },
    ],
    check: {
      prompt: 'A calm day is followed by another 95% of the time. Average calm spell, in days?',
      answer: 20,
      shown: '20',
    },
    next: { verb: 'Open', label: 'Volatility', path: '/learn/volatility' },
  },
  {
    id: 'market-impact',
    group: 'Models',
    title: 'Moving the price',
    minutes: 3,
    cards: [
      {
        big: 'Big orders push the price against you.',
        small: 'Buying a lot uses up the cheap sellers first.',
      },
      {
        big: 'A rough rule: impact follows a square root.',
        math: 'impact ≈ daily volatility × √(your size / day’s volume)',
      },
      { big: '2% volatility, 1% of the day’s volume:', math: '2% × √0.01 = 0.2%' },
      {
        big: 'So traders slice orders through the day.',
        small: 'Slower is cheaper, but the price may drift away.',
      },
      {
        big: 'The trap: a small test ignores it.',
        small: 'A trade that works with ₹1 lakh can fail with ₹100 crore.',
      },
    ],
    check: {
      prompt: 'Volatility 2% a day. You buy 4% of the day’s volume. Rough impact?',
      answer: 0.004,
      shown: '0.4%',
    },
    next: { verb: 'Code:', label: 'Sweep the book', path: '/desk/code/sweep-book' },
  },
  {
    id: 'backtest-traps',
    group: 'Testing ideas',
    title: 'Why backtests lie',
    minutes: 3,
    cards: [
      {
        big: 'A backtest runs your idea on old prices.',
        small: 'Most great-looking ones are wrong.',
      },
      {
        big: 'Lie one: peeking.',
        small: 'If today’s close gives the signal, you cannot also have bought before that close.',
      },
      {
        big: 'Lie two: free trades.',
        math: '100 round trips × 0.2% = 20% a year gone',
      },
      {
        big: 'Lie three: trying until something works.',
        math: '1 − 0.95^20 ≈ 64%',
        small: 'Test 20 useless ideas, each with a 5% chance of a lucky pass. Odds are one passes.',
      },
      { big: 'Keep some data locked away.', small: 'Test on it once, at the very end.' },
    ],
    check: {
      prompt: '100 useless ideas, each with a 5% chance of a lucky pass. How many pass on average?',
      answer: 5,
      shown: '5',
    },
    next: { verb: 'Code:', label: 'Moving average', path: '/desk/code/moving-average' },
  },
  {
    id: 'hit-rate',
    group: 'Testing ideas',
    title: 'Is 58% right any good?',
    minutes: 3,
    cards: [
      {
        big: 'A model calls the month right 58% of the time.',
        small: 'Sounds good. Compared with what?',
      },
      {
        big: 'Say the market rises in 60% of months.',
        small: 'Always saying “up” scores 60%. The model is worse than no model.',
      },
      {
        big: 'Being right often is not the same as profit.',
        math: 'average = P(win) × win − P(loss) × loss',
      },
      {
        big: 'Right 40% of the time, and still ahead:',
        math: '0.4 × ₹3 − 0.6 × ₹1 = +₹0.60',
      },
      {
        big: 'The trap: a confident chart.',
        small: '“61% chance of up” is only as good as its record. Ask how often its 61% came true.',
      },
    ],
    check: {
      prompt: 'Right half the time. Wins make ₹3, losses cost ₹2. Average per trade?',
      answer: 0.5,
      shown: '₹0.50',
    },
    next: { label: 'Probability Arena', path: '/play/probability_arena' },
  },
];

export function lessonById(id: string | undefined): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

/** A lesson answer shown as a percent also accepts the bare number: "25" for 25%. */
export function lessonAnswerRight(raw: string, check: Lesson['check']): boolean {
  return (
    isRight(raw, check.answer) ||
    (check.shown.endsWith('%') && isRight(`${raw.trim()}%`, check.answer))
  );
}
