import type { GameId } from '@trading-arena/engine';

export interface GameInfo {
  readonly id: GameId;
  readonly name: string;
  readonly tagline: string;
  readonly skills: readonly string[];
  readonly minutes: string;
  /** Redesigned and playable in this app. */
  readonly playable: boolean;
  /** The older plain version on the current site, if live there. */
  readonly classicPath?: string;
}

/** All seven GDD games; the three MVP ones and Balloon Risk are playable here. */
export const GAMES: readonly GameInfo[] = [
  {
    id: 'make_me_a_market',
    name: 'Make Me a Market',
    tagline: 'Quote a bid and ask on a hidden card sum. Read the flow, dodge the informed.',
    skills: ['Market making', 'Adverse selection', 'Bayes'],
    minutes: '3–5 min',
    playable: true,
  },
  {
    id: 'probability_arena',
    name: 'Probability Arena',
    tagline: 'Dice, cards, Bayes and expected value, answered exactly.',
    skills: ['Probability', 'EV', 'Counting'],
    minutes: '4 min',
    playable: true,
  },
  {
    id: 'mental_math',
    name: 'Mental Math Blitz',
    tagline: 'Speed arithmetic, from a 60 s warm-up to the 80-in-8 test.',
    skills: ['Arithmetic', 'Speed', 'Percentages'],
    minutes: '1–8 min',
    playable: true,
  },
  {
    id: 'etf_arbitrage',
    name: 'ETF Arbitrage',
    tagline: 'Trade the ETF against its basket when they drift apart.',
    skills: ['Arbitrage', 'NAV'],
    minutes: '4 min',
    playable: false,
  },
  {
    id: 'fermi_estimation',
    name: 'Fermi Estimation',
    tagline: 'Estimate the unknowable, with a confidence range.',
    skills: ['Estimation', 'Calibration'],
    minutes: '5 min',
    playable: false,
    classicPath: 'fermi',
  },
  {
    id: 'balloon_pop',
    name: 'Balloon Risk',
    tagline:
      "Pump or bank. Balloon Pop for fun, Trader's Balloon for 18 rounds of optimal stopping.",
    skills: ['Optimal stopping', 'Risk', 'Bayes'],
    minutes: '2–6 min',
    playable: true,
    classicPath: 'balloon',
  },
  {
    id: 'beat_the_odds',
    name: 'Beat the Odds',
    tagline: 'Size your bets on offered odds: Kelly and log growth.',
    skills: ['Kelly', 'Bet sizing'],
    minutes: '3 min',
    playable: false,
    classicPath: 'beat-the-odds',
  },
];

/** The earlier Expo build, published under /classic/ beside the new app (Pravir, 9 Dec 2026). */
export const CLASSIC_SITE = 'https://restingdarkknight.github.io/Nexingale_Games/classic/';

export function gameById(id: string | undefined): GameInfo | undefined {
  return GAMES.find((g) => g.id === id);
}
