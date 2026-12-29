/**
 * Learn: short card lessons, one idea per card, a check at the end and a game to play next.
 * Words are kept to a line or two per card on purpose (Pravir, 10 Dec 2026: less clutter).
 */
import type { GameId } from '@trading-arena/engine';

export interface LessonCard {
  /** One line, shown large. */
  readonly big: string;
  /** Optional second line, shown small. */
  readonly small?: string;
  /** A worked line in mono, e.g. a formula. */
  readonly math?: string;
}

export interface Lesson {
  readonly id: string;
  readonly title: string;
  readonly minutes: number;
  readonly cards: readonly LessonCard[];
  readonly check: { readonly prompt: string; readonly answer: number; readonly shown: string };
  readonly next: { readonly game: GameId; readonly label: string; readonly path?: string };
}

export const LESSONS: readonly Lesson[] = [
  {
    id: 'expected-value',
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
    next: { game: 'probability_arena', label: 'Probability Arena' },
  },
  {
    id: 'bayes',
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
    next: { game: 'make_me_a_market', label: 'Make Me a Market' },
  },
  {
    id: 'bid-ask',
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
    next: { game: 'make_me_a_market', label: 'Make Me a Market' },
  },
  {
    id: 'kelly',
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
    next: { game: 'balloon_pop', label: "Trader's Balloon", path: '/play/balloon_pop?mode=trader' },
  },
];

export function lessonById(id: string | undefined): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
