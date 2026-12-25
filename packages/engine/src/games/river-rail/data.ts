/**
 * River & Rail: tiles, cards and prices. The maps are in maps.ts. Everything here is our own.
 * Numbers are tuned by simulation (see docs/game-design/RIVER_AND_RAIL.md); bump the engine version
 * when they change.
 */
import {
  MAPS,
  type GameMap,
  type Line,
  type MapId,
  type Market,
  type MinPlayers,
  type Town,
} from './maps';

export const KINDS = ['coal', 'iron', 'tea', 'textile', 'workshop', 'silk'] as const;
export type Kind = (typeof KINDS)[number];
/** Goods are sold at a market town; coal, iron and tea are used up instead. */
export type Good = 'textile' | 'workshop' | 'silk';
export const isGood = (k: Kind): k is Good => k === 'textile' || k === 'workshop' || k === 'silk';

export const KIND_NAME: Readonly<Record<Kind, string>> = {
  coal: 'Colliery',
  iron: 'Ironworks',
  tea: 'Tea garden',
  textile: 'Textile mill',
  workshop: 'Workshop',
  silk: 'Silk house',
};

export interface TileSpec {
  readonly level: number;
  /** How many of this level each player starts with. */
  readonly count: number;
  readonly cost: number;
  readonly coal: number;
  readonly iron: number;
  /** Cubes (coal, iron) or chests (tea) placed on the tile when it is built. */
  readonly makes: number;
  /** Chests of tea needed to sell it. Goods only. */
  readonly tea: number;
  /** Points once flipped. */
  readonly vp: number;
  /** Spaces the income marker moves when it flips. */
  readonly income: number;
  /** Points this tile gives to every link touching its town, once flipped. */
  readonly link: number;
  /** Must be built: the Develop action cannot remove it. */
  readonly fixed?: true;
}

type Row = readonly [
  level: number,
  count: number,
  cost: number,
  coal: number,
  iron: number,
  makesOrTea: number,
  vp: number,
  income: number,
  link: number,
  fixed?: true,
];

const specs = (kind: Kind, rows: readonly Row[]): readonly TileSpec[] =>
  rows.map(([level, count, cost, coal, iron, n, vp, income, link, fixed]) => ({
    level,
    count,
    cost,
    coal,
    iron,
    makes: isGood(kind) ? 0 : n,
    tea: isGood(kind) ? n : 0,
    vp,
    income,
    link,
    ...(fixed ? { fixed } : {}),
  }));

/** Per level: count, cost, coal, iron, makes (or tea needed), points, income, link points. */
export const TILES: Readonly<Record<Kind, readonly TileSpec[]>> = {
  coal: specs('coal', [
    [1, 2, 5, 0, 0, 2, 2, 4, 1],
    [2, 2, 8, 0, 0, 3, 3, 6, 1],
    [3, 2, 9, 0, 1, 4, 5, 6, 1],
  ]),
  iron: specs('iron', [
    [1, 1, 6, 1, 0, 4, 3, 3, 1],
    [2, 1, 8, 1, 0, 4, 4, 3, 1],
    [3, 2, 11, 1, 0, 5, 6, 2, 1],
  ]),
  tea: specs('tea', [
    [1, 1, 5, 0, 1, 1, 3, 4, 1],
    [2, 2, 7, 0, 1, 1, 3, 5, 2],
    [3, 2, 9, 0, 1, 2, 5, 5, 1],
  ]),
  textile: specs('textile', [
    [1, 2, 10, 1, 0, 1, 5, 5, 1],
    [2, 2, 13, 1, 0, 1, 6, 4, 2],
    [3, 3, 15, 1, 1, 1, 8, 3, 1],
  ]),
  workshop: specs('workshop', [
    [1, 1, 8, 1, 0, 1, 4, 5, 1],
    [2, 2, 10, 0, 1, 1, 5, 4, 1],
    [3, 2, 12, 2, 0, 0, 4, 4, 2],
    [4, 2, 16, 1, 1, 2, 10, 4, 1],
  ]),
  silk: specs('silk', [
    [1, 1, 15, 0, 1, 1, 9, 4, 1, true],
    [2, 3, 20, 2, 0, 2, 13, 4, 1],
  ]),
};

/** Every link touching a market town scores this much from it. */
export const MARKET_LINK_VP = 2;

/** What each buyer wants. Dealt at random to the buyer spaces in play. */
export const BUYERS: readonly { readonly from: MinPlayers; readonly wants: readonly Good[] }[] = [
  { from: 2, wants: ['textile', 'workshop', 'silk'] },
  { from: 2, wants: ['textile'] },
  { from: 2, wants: ['workshop'] },
  { from: 2, wants: ['silk'] },
  { from: 2, wants: [] },
  { from: 3, wants: ['textile', 'workshop', 'silk'] },
  { from: 3, wants: [] },
  { from: 4, wants: ['textile'] },
  { from: 4, wants: ['workshop'] },
];

/** Card ids: `t:<town>`, `i:<kind>` (or `i:<kind>+<kind>`), and the two wilds. */
export type Card = string;
export const WILD_TOWN: Card = 'w:town';
export const WILD_INDUSTRY: Card = 'w:industry';
export const isWild = (c: Card): boolean => c.startsWith('w:');

/** Industry cards in the deck at 2, 3 and 4 players. */
const INDUSTRY_CARDS: readonly (readonly [Card, number, number, number])[] = [
  ['i:coal', 2, 4, 5],
  ['i:iron', 3, 4, 4],
  ['i:tea', 4, 6, 7],
  ['i:textile+workshop', 3, 6, 7],
  ['i:silk', 2, 4, 5],
];

/** Rounds per game. Every card is used exactly once, so the deck is 2 × players × rounds. */
export const ROUNDS: Readonly<Record<number, number>> = { 2: 10, 3: 9, 4: 8 };
export const HAND = 8;

export function deckFor(players: number, map: MapId): Card[] {
  const deck: Card[] = [];
  for (const t of MAPS[map].towns)
    if (!t.garden && t.cardsFrom <= players) deck.push(`t:${t.id}`, `t:${t.id}`);
  for (const [card, two, three, four] of INDUSTRY_CARDS) {
    const n = players === 2 ? two : players === 3 ? three : four;
    for (let i = 0; i < n; i++) deck.push(card);
  }
  return deck;
}

/** Price of each market space, cheapest first; the last number is the price when it is empty. */
export const PRICES = {
  coal: { spaces: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6], empty: 7, start: 8 },
  iron: { spaces: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], empty: 6, start: 8 },
} as const;

export const START_MONEY = 17;
export const START_INCOME = 10;
export const LOAN = 30;
export const LOAN_LEVELS = 3;
export const LINK_COST = 3;
/** At the end, ₹10 left scores a point, up to 10. A late loan is then worth nothing. */
export const MONEY_PER_VP = 10;
export const MONEY_VP_CAP = 10;
export const LINKS_EACH = 12;
/** Railway era: a track costs this and 1 coal; two at once cost RAIL_PAIR, 2 coal and 1 tea. */
export const RAIL_COST = 5;
export const RAIL_PAIR = 13;
export const RAILS_EACH = 14;
export const MAX_INCOME = 99;

/** Income level (₹ a round) at a space of the income track: −10 at 0, 0 at 10, 30 at 97 and up. */
export function incomeLevel(space: number): number {
  if (space <= 10) return space - 10;
  if (space <= 30) return Math.ceil((space - 10) / 2);
  if (space <= 60) return 10 + Math.ceil((space - 30) / 3);
  return Math.min(30, 20 + Math.ceil((space - 60) / 4));
}

/** The highest space that still pays `level`. */
export function topSpace(level: number): number {
  if (level <= 0) return level + 10;
  if (level <= 10) return 10 + 2 * level;
  if (level <= 20) return 30 + 3 * (level - 10);
  return Math.min(MAX_INCOME, 60 + 4 * (level - 20));
}

/** Places and routes of every map by id: ids are unique across maps. */
const byId = <T extends { readonly id: string }>(
  pick: (m: GameMap) => readonly T[],
): ReadonlyMap<string, T> =>
  new Map(
    Object.values(MAPS)
      .flatMap(pick)
      .map((x) => [x.id, x]),
  );
export const TOWN: ReadonlyMap<string, Town> = byId((m) => m.towns);
export const MARKET: ReadonlyMap<string, Market> = byId((m) => m.markets);
export const LINE: ReadonlyMap<string, Line> = byId((m) => m.lines);

export function placeName(id: string): string {
  return TOWN.get(id)?.name ?? MARKET.get(id)?.name ?? id;
}
export function cardName(c: Card): string {
  if (c === WILD_TOWN) return 'Any town';
  if (c === WILD_INDUSTRY) return 'Any industry';
  if (c.startsWith('t:')) return placeName(c.slice(2));
  return c
    .slice(2)
    .split('+')
    .map((k) => KIND_NAME[k as Kind])
    .join(' or ');
}
