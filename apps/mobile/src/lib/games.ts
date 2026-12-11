import type { Href } from 'expo-router';

/** Home-screen list. A game gets an `href` once it is playable. One line per game. */
export interface GameEntry {
  readonly id: string;
  readonly label: string;
  readonly blurb: string;
  readonly href: Href | null;
}

export const GAMES: readonly GameEntry[] = [
  {
    id: 'mental_math',
    label: 'Mental Math Blitz',
    blurb: 'Speed arithmetic, 60 s warm-up to 80-in-8',
    href: '/mental-math',
  },
  {
    id: 'probability_arena',
    label: 'Probability Arena',
    blurb: 'Dice, cards, Bayes, expected value',
    href: '/probability',
  },
  {
    id: 'make_me_a_market',
    label: 'Make Me a Market',
    blurb: 'Quote a bid and ask on a hidden card sum',
    href: '/make-me-a-market',
  },
  {
    id: 'etf_arbitrage',
    label: 'ETF Arbitrage',
    blurb: 'Trade the ETF against its basket',
    href: null,
  },
  {
    id: 'fermi_estimation',
    label: 'Fermi Estimation',
    blurb: 'Estimate the unknowable, with a range',
    href: '/fermi',
  },
  {
    id: 'balloon_pop',
    label: 'Balloon Pop',
    blurb: 'Pump or bank: optimal stopping',
    href: '/balloon',
  },
  {
    id: 'beat_the_odds',
    label: 'Beat the Odds',
    blurb: 'Size your bets: Kelly and log growth',
    href: null,
  },
];
