/**
 * The games library (editorial redesign, Stage 3, 11 Dec 2026): every game and practice pack in
 * three categories, with difficulty, time and status. Live entries open a real game or Desk pack;
 * "soon" entries are planned and are never shown as playable.
 */
import type { GameId } from '@trading-arena/engine';

import { PUZZLES, type Topic } from '@/desk/puzzles';
import type { DeskState } from '@/desk/store';

import { CLASSIC_SITE } from './games';
import type { Progress } from './progress';

export type Category = 'public' | 'quant' | 'trading' | 'interview';

export const CATEGORIES: readonly { id: Category; label: string }[] = [
  { id: 'public', label: 'Public Games' },
  { id: 'quant', label: 'Quant & Mathematics' },
  { id: 'trading', label: 'Trading & Markets' },
  { id: 'interview', label: 'Interview Practice' },
];

export type ArtId =
  | GameId
  | 'market_of_cards'
  | 'order_book_wars'
  | 'advanced_probability'
  | 'ev_challenges'
  | 'mm_challenges'
  | 'risk_challenges';

export interface LibraryEntry {
  readonly id: ArtId;
  readonly name: string;
  readonly description: string;
  readonly category: Category;
  /** 1 easy, 2 medium, 3 hard. */
  readonly difficulty: 1 | 2 | 3;
  readonly minutes: string;
  /** Upper end of the usual session, for the time filter. */
  readonly maxMinutes: number;
  /** live = in this app; classic = the older build only; soon = planned. */
  readonly status: 'live' | 'classic' | 'soon';
  readonly href?: string;
  /** Whose personal best to show. */
  readonly gameId?: GameId;
  /** Desk pack: progress = solved puzzles in this topic. */
  readonly topic?: Topic;
  /** Day it joined the app, YYYY-MM-DD; "New" for 14 days. */
  readonly added?: string;
}

export const LIBRARY: readonly LibraryEntry[] = [
  // Public Games: simple, quick, for everyone
  {
    id: 'balloon_pop',
    name: 'Balloon Pop',
    description: 'Pump for reward, bank before it bursts. Trader Mode inside.',
    category: 'public',
    difficulty: 1,
    minutes: '2–6 min',
    maxMinutes: 6,
    status: 'live',
    href: '/play/balloon_pop?mode=basic',
    gameId: 'balloon_pop',
  },
  {
    id: 'higher_lower',
    name: 'Higher or Lower',
    description: 'Call the next card. Counting what has gone pays.',
    category: 'public',
    difficulty: 1,
    minutes: '1–2 min',
    maxMinutes: 2,
    status: 'live',
    href: '/play/higher_lower',
    gameId: 'higher_lower',
    added: '2026-12-10',
  },
  {
    id: 'guesstimate',
    name: 'Guesstimate',
    description: 'Prices, counts and layered market-sizing guesses.',
    category: 'public',
    difficulty: 1,
    minutes: '3–5 min',
    maxMinutes: 5,
    status: 'live',
    href: '/play/guesstimate',
    gameId: 'guesstimate',
    added: '2026-12-10',
  },
  {
    id: 'daily_number',
    name: 'Daily Number',
    description: 'Five tiles, one target. A new puzzle every day.',
    category: 'public',
    difficulty: 1,
    minutes: '2–5 min',
    maxMinutes: 5,
    status: 'live',
    href: '/play/daily_number',
    gameId: 'daily_number',
    added: '2026-12-10',
  },
  // Quant & Mathematics
  {
    id: 'mental_math',
    name: 'Mental Math Blitz',
    description: 'Arithmetic, fractions and percentages against the clock.',
    category: 'quant',
    difficulty: 1,
    minutes: '1–8 min',
    maxMinutes: 8,
    status: 'live',
    href: '/play/mental_math',
    gameId: 'mental_math',
  },
  {
    id: 'probability_arena',
    name: 'Probability Arena',
    description: 'Dice, cards and coins. Price the odds exactly.',
    category: 'quant',
    difficulty: 2,
    minutes: '4 min',
    maxMinutes: 4,
    status: 'live',
    href: '/play/probability_arena',
    gameId: 'probability_arena',
  },
  {
    id: 'fermi_estimation',
    name: 'Fermi Estimation',
    description: 'Estimate anything and name a range you trust.',
    category: 'quant',
    difficulty: 2,
    minutes: '5 min',
    maxMinutes: 5,
    status: 'classic',
    href: `${CLASSIC_SITE}fermi`,
  },
  // Trading & Markets
  {
    id: 'make_me_a_market',
    name: 'Make Me a Market',
    description: 'Quote a bid and an ask on a hidden value. Dodge informed traders.',
    category: 'trading',
    difficulty: 3,
    minutes: '3–5 min',
    maxMinutes: 5,
    status: 'live',
    href: '/play/make_me_a_market',
    gameId: 'make_me_a_market',
  },
  {
    id: 'etf_arbitrage',
    name: 'ETF Arbitrage',
    description: 'Trade the gap between a basket and its parts.',
    category: 'trading',
    difficulty: 3,
    minutes: '4 min',
    maxMinutes: 4,
    status: 'soon',
  },
  {
    id: 'beat_the_odds',
    name: 'Beat the Odds',
    description: 'Size every bet on a known edge. Kelly in practice.',
    category: 'trading',
    difficulty: 2,
    minutes: '3 min',
    maxMinutes: 3,
    status: 'classic',
    href: `${CLASSIC_SITE}beat-the-odds`,
  },
  {
    id: 'market_of_cards',
    name: 'Market of Cards',
    description: 'Trade a contract on the sum of hidden cards as they turn.',
    category: 'trading',
    difficulty: 2,
    minutes: '5 min',
    maxMinutes: 5,
    status: 'soon',
  },
  {
    id: 'order_book_wars',
    name: 'Order Book Wars',
    description: 'Queue, cancel and cross against other traders.',
    category: 'trading',
    difficulty: 3,
    minutes: '6 min',
    maxMinutes: 6,
    status: 'soon',
  },
  // Interview Practice (Desk puzzle packs)
  {
    id: 'advanced_probability',
    name: 'Advanced Probability',
    description: 'Conditional odds, Bayes and classic brainteasers.',
    category: 'interview',
    difficulty: 3,
    minutes: '5–15 min',
    maxMinutes: 15,
    status: 'live',
    href: '/desk/puzzles?topic=probability',
    topic: 'probability',
  },
  {
    id: 'ev_challenges',
    name: 'Expected Value Challenges',
    description: 'Games, bets and stopping rules. Find the fair price.',
    category: 'interview',
    difficulty: 2,
    minutes: '5–15 min',
    maxMinutes: 15,
    status: 'live',
    href: '/desk/puzzles?topic=expectation',
    topic: 'expectation',
  },
  {
    id: 'mm_challenges',
    name: 'Market Making Challenges',
    description: 'Interview-style quoting, edge and inventory questions.',
    category: 'interview',
    difficulty: 3,
    minutes: '5–15 min',
    maxMinutes: 15,
    status: 'live',
    href: '/desk/puzzles?topic=markets',
    topic: 'markets',
  },
  {
    id: 'risk_challenges',
    name: 'Risk Management Challenges',
    description: 'Position sizing, drawdowns and ruin.',
    category: 'interview',
    difficulty: 3,
    minutes: '10 min',
    maxMinutes: 10,
    status: 'soon',
  },
];

/** The flagship shown at the top of the library. */
export const FEATURED_ID: ArtId = 'balloon_pop';

export const DIFFICULTY = ['Easy', 'Medium', 'Hard'] as const;

export const TIME_BUCKETS = [
  { id: 'short', label: 'Under 3 min', test: (m: number) => m <= 3 },
  { id: 'medium', label: '3–6 min', test: (m: number) => m > 3 && m <= 6 },
  { id: 'long', label: 'Over 6 min', test: (m: number) => m > 6 },
] as const;

export type TimeBucket = (typeof TIME_BUCKETS)[number]['id'];

export interface LibraryFilter {
  readonly q: string;
  readonly category: Category | 'all';
  readonly difficulty: 1 | 2 | 3 | 'all';
  readonly time: TimeBucket | 'all';
}

export const NO_FILTER: LibraryFilter = { q: '', category: 'all', difficulty: 'all', time: 'all' };

export function filterLibrary(
  f: LibraryFilter,
  list: readonly LibraryEntry[] = LIBRARY,
): readonly LibraryEntry[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const bucket = TIME_BUCKETS.find((b) => b.id === f.time);
  return list.filter((e) => {
    if (f.category !== 'all' && e.category !== f.category) return false;
    if (f.difficulty !== 'all' && e.difficulty !== f.difficulty) return false;
    if (bucket && !bucket.test(e.maxMinutes)) return false;
    const text = `${e.name} ${e.description}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

export function isNew(e: LibraryEntry, today: Date): boolean {
  if (!e.added) return false;
  const days = (today.getTime() - new Date(`${e.added}T00:00:00`).getTime()) / 864e5;
  return days >= 0 && days < 14;
}

/** What to show for "your progress": a best score for games, solved/total for Desk packs. */
export function entryProgress(
  e: LibraryEntry,
  p: Progress,
  desk: DeskState,
): { label: string; value: string } | null {
  if (e.topic) {
    const pack = PUZZLES.filter((x) => x.topic === e.topic);
    const solved = pack.filter((x) => desk.puzzles[x.id] === 'solved').length;
    return { label: 'Solved', value: `${solved}/${pack.length}` };
  }
  if (!e.gameId) return null;
  const g = p.games[e.gameId];
  if (!g) return null;
  return { label: 'Best', value: Number.isInteger(g.best) ? String(g.best) : g.best.toFixed(2) };
}
