/** Every journey, live or planned, and the questions that lead into the platform. */
import { OPTION_CHECKS, STAGES } from './option-stages';
import { FOLIO_OUTLINE, MAKER_OUTLINE, ORDER_OUTLINE, type Outline } from './outlines';

export type JourneyId = 'option-price' | 'order-life' | 'market-maker' | 'portfolio';

export interface JourneyEntry {
  readonly id: JourneyId;
  readonly name: string;
  readonly blurb: string;
  /** Missing = planned: shown as "Soon" and not a link. */
  readonly to?: string;
  readonly outline?: Outline;
}

export const OPTION_JOURNEY = 'option-price';
/** Key for the end-of-journey checks in the shared check store. */
export const checksKey = (id: JourneyId) => `journey:${id}`;
export const OPTION_CHECKS_ID = checksKey(OPTION_JOURNEY);
export const stageLink = (id: JourneyId, stage: string) => `/journeys/${id}?stage=${stage}`;
export const optionLink = (stage: string) => stageLink(OPTION_JOURNEY, stage);

export const JOURNEYS: readonly JourneyEntry[] = [
  {
    id: OPTION_JOURNEY,
    name: 'Coin flip to option price',
    blurb: 'Follow one option from a single flip to a hedged book.',
    to: `/journeys/${OPTION_JOURNEY}`,
  },
  {
    id: 'order-life',
    name: 'Life of an order',
    blurb: 'One order, from click to fill, inside a live order book.',
    to: '/journeys/order-life',
    outline: ORDER_OUTLINE,
  },
  {
    id: 'market-maker',
    name: 'Inside a market maker',
    blurb: 'Quote, get filled, manage inventory, survive informed traders.',
    to: '/journeys/market-maker',
    outline: MAKER_OUTLINE,
  },
  {
    id: 'portfolio',
    name: 'Building a portfolio',
    blurb: 'Correlation, the efficient frontier, Kelly bets and drawdowns.',
    to: '/journeys/portfolio',
    outline: FOLIO_OUTLINE,
  },
];

export const JOURNEY_FACTS = { stages: STAGES.length, checks: OPTION_CHECKS.length };

export interface Answer {
  readonly kind: 'Journey' | 'Game' | 'Paper' | 'Puzzle';
  readonly label: string;
  readonly to: string;
}

/** Start from the question: each row links to the places that answer it. */
export const QUESTIONS: readonly { readonly ask: string; readonly answers: readonly Answer[] }[] = [
  {
    ask: 'What is this option worth?',
    answers: [
      { kind: 'Journey', label: 'One coin flip', to: optionLink('coin-flip') },
      { kind: 'Journey', label: 'Black–Scholes', to: optionLink('surface') },
    ],
  },
  {
    ask: 'How many shares hedge it?',
    answers: [
      { kind: 'Journey', label: 'Delta', to: optionLink('delta') },
      { kind: 'Game', label: 'Beat the robot', to: optionLink('desk') },
    ],
  },
  {
    ask: 'How far can a price move?',
    answers: [
      { kind: 'Journey', label: 'Random walk', to: optionLink('random-walk') },
      { kind: 'Paper', label: 'The story of GARCH', to: '/prep/research/story-of-garch' },
    ],
  },
  {
    ask: 'Why do crash options cost more?',
    answers: [
      { kind: 'Journey', label: 'The smile', to: optionLink('smile') },
      { kind: 'Paper', label: 'Arbitrage-free SVI', to: '/prep/research/svi-arbitrage-free' },
    ],
  },
  {
    ask: 'What bid and ask should I quote?',
    answers: [
      { kind: 'Game', label: 'Make Me a Market', to: '/play/make_me_a_market' },
      { kind: 'Paper', label: 'Avellaneda–Stoikov', to: '/prep/research/avellaneda-stoikov' },
    ],
  },
  {
    ask: 'Which way will the book tick?',
    answers: [
      { kind: 'Journey', label: 'The race', to: stageLink('order-life', 'race') },
      { kind: 'Paper', label: 'Cont and de Larrard', to: '/prep/research/cont-de-larrard' },
    ],
  },
  {
    ask: 'What does a trade really cost?',
    answers: [
      { kind: 'Journey', label: 'The receipt', to: stageLink('order-life', 'receipt') },
      { kind: 'Journey', label: 'Market impact', to: stageLink('order-life', 'impact') },
    ],
  },
  {
    ask: 'When should I stop pushing my luck?',
    answers: [
      { kind: 'Game', label: 'Balloon Pop', to: '/play/balloon_pop?mode=basic' },
      { kind: 'Puzzle', label: 'Reroll once', to: '/desk/puzzles/reroll-once' },
    ],
  },
  {
    ask: 'How much should I bet?',
    answers: [{ kind: 'Puzzle', label: 'Kelly', to: '/desk/puzzles/kelly-sixty' }],
  },
];
