import type { GameId } from '@trading-arena/engine';

export type Track = 'play' | 'prep';

export interface GameInfo {
  readonly id: GameId;
  /** Play = casual games for everyone; Prep = trading-interview games. A game can be in both. */
  readonly tracks: readonly Track[];
  /** How the game shows in the Play tab, if different (Balloon Risk shows as Balloon Pop). */
  readonly playCard?: { readonly name: string; readonly tagline: string; readonly path: string };
  /** The Prep game that teaches the same idea in depth, offered after a Play round. */
  readonly traderVersion?: { readonly id: GameId; readonly name: string; readonly path?: string };
  readonly name: string;
  /** A hook of five words or fewer (copy rulebook). The rules live behind "How to play". */
  readonly tagline: string;
  readonly skills: readonly string[];
  readonly minutes: string;
  /** Redesigned and playable in this app. */
  readonly playable: boolean;
  /** The older plain version on the current site, if live there. */
  readonly classicPath?: string;
}

/** The seven GDD games (Prep) and the Play-track games; playable ones run in this app. */
export const GAMES: readonly GameInfo[] = [
  {
    id: 'make_me_a_market',
    tracks: ['prep'],
    name: 'Make Me a Market',
    tagline: 'Quote tight. Dodge the sharks.',
    skills: ['Market making', 'Adverse selection', 'Bayes'],
    minutes: '3–5 min',
    playable: true,
  },
  {
    id: 'probability_arena',
    tracks: ['prep'],
    name: 'Probability Arena',
    tagline: 'Dice, cards, exact odds.',
    skills: ['Probability', 'EV', 'Counting'],
    minutes: '4 min',
    playable: true,
  },
  {
    id: 'mental_math',
    tracks: ['play', 'prep'],
    playCard: {
      name: 'Mental Math',
      tagline: 'Quick sums, randomly easy or tough.',
      path: '/play/mental_math?mode=mix',
    },
    name: 'Mental Math Blitz',
    tagline: 'Speed sums against the clock.',
    skills: ['Arithmetic', 'Speed', 'Percentages'],
    minutes: '1–8 min',
    playable: true,
  },
  {
    id: 'etf_arbitrage',
    tracks: ['prep'],
    name: 'ETF Arbitrage',
    tagline: 'Trade the basket gap.',
    skills: ['Arbitrage', 'NAV'],
    minutes: '4 min',
    playable: false,
  },
  {
    id: 'fermi_estimation',
    tracks: ['prep'],
    name: 'Fermi Estimation',
    tagline: 'Estimate anything. Name your range.',
    skills: ['Estimation', 'Calibration'],
    minutes: '5 min',
    playable: false,
    classicPath: 'fermi',
  },
  {
    id: 'balloon_pop',
    tracks: ['play', 'prep'],
    playCard: {
      name: 'Balloon Pop',
      tagline: 'Pump. Bank. Don’t pop.',
      path: '/play/balloon_pop?mode=basic',
    },
    traderVersion: {
      id: 'balloon_pop',
      name: "Trader's Balloon",
      path: '/play/balloon_pop?mode=trader',
    },
    name: 'Balloon Risk',
    tagline: 'Know when to stop pumping.',
    skills: ['Optimal stopping', 'Risk', 'Bayes'],
    minutes: '2–6 min',
    playable: true,
    classicPath: 'balloon',
  },
  {
    id: 'beat_the_odds',
    tracks: ['prep'],
    name: 'Beat the Odds',
    tagline: 'Size every bet right.',
    skills: ['Kelly', 'Bet sizing'],
    minutes: '3 min',
    playable: false,
    classicPath: 'beat-the-odds',
  },
  {
    id: 'daily_number',
    tracks: ['play'],
    name: 'Daily Number',
    tagline: 'Five tiles. One target.',
    skills: ['Arithmetic', 'Puzzles'],
    minutes: '2–5 min',
    playable: true,
    traderVersion: { id: 'mental_math', name: 'Mental Math Blitz' },
  },
  {
    id: 'higher_lower',
    tracks: ['play'],
    name: 'Higher or Lower',
    tagline: 'Count cards. Call it.',
    skills: ['Probability', 'Card counting'],
    minutes: '1–2 min',
    playable: true,
    traderVersion: { id: 'probability_arena', name: 'Probability Arena' },
  },
  {
    id: 'guesstimate',
    tracks: ['play'],
    name: 'Guesstimate',
    tagline: 'Prices, then counts, then layered consulting guesstimates. Climb the levels.',
    skills: ['Estimation', 'Structuring'],
    minutes: '3–5 min',
    playable: true,
    traderVersion: { id: 'fermi_estimation', name: 'Fermi Estimation' },
  },
  {
    id: 'river_rail',
    tracks: ['play'],
    name: 'River & Rail',
    tagline: 'Build Bengal. Outsell your rivals.',
    skills: ['Capital', 'Supply chains', 'Planning'],
    minutes: '15–25 min',
    playable: true,
  },
];

export function gamesFor(track: Track): readonly GameInfo[] {
  const list = GAMES.filter((g) => g.tracks.includes(track));
  if (track === 'prep') return list;
  // Play tab: the daily puzzle first, then the rest.
  return [...list].sort(
    (a, b) => Number(b.id === 'daily_number') - Number(a.id === 'daily_number'),
  );
}

/** The earlier Expo build, published under /classic/ beside the new app (Pravir, 9 Dec 2026). */
export const CLASSIC_SITE = 'https://restingdarkknight.github.io/Nexingale_Games/classic/';

export function gameById(id: string | undefined): GameInfo | undefined {
  return GAMES.find((g) => g.id === id);
}
