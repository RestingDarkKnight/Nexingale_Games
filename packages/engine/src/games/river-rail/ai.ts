/**
 * Computer rivals. They list legal moves, play each one on a copy of the table and keep the one
 * with the best estimate. They only use what a person in that seat could see: their own hand, the
 * board and the prices, never the deck or another hand.
 */
import {
  incomeLevel,
  isGood,
  isWild,
  KINDS,
  LINE,
  MARKET,
  MONEY_PER_VP,
  MONEY_VP_CAP,
  RAIL_PAIR,
  TILES,
  TOWN,
  type Card,
  type Kind,
} from './data';
import { MAPS } from './maps';
import {
  cardProblem,
  linkValue,
  networkOf,
  outdated,
  reach,
  spacesOf,
  specOf,
  townOf,
  tryMove,
  type Move,
  type Sale,
  type Table,
} from './rules';

export type RivalLevel = 'easy' | 'normal' | 'hard';

/** Rounds of the railway era still to come. */
const later = (t: Table) => (t.eras === 2 && t.era === 'river' ? t.rounds : 0);

/** Actions seat still has in this era, this turn included. */
function actionsAhead(t: Table, seat: number): number {
  const at = t.order.indexOf(seat);
  const first = t.era === 'river' && t.round === 1 ? 1 : 2;
  const now = at === t.turn ? t.actionsLeft : at > t.turn ? first : 0;
  return now + 2 * (t.rounds - t.round);
}

/**
 * Weights of the estimate, in points. Set by hand; random search by self-play found nothing clearly
 * better (docs/game-design/RIVER_AND_RAIL.md).
 */
export interface Weights {
  /** A useful ₹ while there is time to spend it. */
  readonly cash: number;
  /** ₹ per action left that can still be put to use. */
  readonly spendRate: number;
  /** Per ₹ short of a working float. */
  readonly poor: number;
  readonly float: number;
  /** Chance a tile flips: goods with buyer and tea, buyer only, no route yet. */
  readonly ready: number;
  readonly route: number;
  readonly hope: number;
  readonly coal: number;
  readonly iron: number;
  readonly tea: number;
  /** Unflipped and future link points next to your links. */
  readonly linkSoon: number;
  readonly linkOpen: number;
  /** Next goods tile and next resource tile on the mat. */
  readonly matGoods: number;
  readonly matOther: number;
  readonly spread: number;
  readonly atMarket: number;
  readonly wild: number;
  /** Paydays to look ahead when valuing income. */
  readonly horizon: number;
}

export const WEIGHTS: Weights = {
  cash: 0.3,
  spendRate: 10,
  poor: 0.35,
  float: 12,
  ready: 0.88,
  route: 0.5,
  hope: 0.38,
  coal: 0.5,
  iron: 0.55,
  tea: 0.75,
  linkSoon: 0.5,
  linkOpen: 0.03,
  matGoods: 0.25,
  matOther: 0.15,
  spread: 0.15,
  atMarket: 0.8,
  wild: 0.35,
  horizon: 10,
};

/** How often a tile built now can score: level II and up twice, except in the railway era. */
const times = (t: Table, level: number) => (level >= 2 && t.era === 'river' ? 2 : 1);

/** Rough worth of the table to `seat`, in final points. */
export function estimate(t: Table, seat: number, w: Weights = WEIGHTS): number {
  const p = t.players[seat];
  if (!p) return 0;
  // `ahead` counts this era, because links and level I buildings last no longer.
  const ahead = actionsAhead(t, seat);
  const all = ahead + 2 * later(t);
  const paydays = Math.min(w.horizon, t.rounds - t.round + later(t));

  // Money that can still be spent well is worth more than money at the end.
  const flow = p.money + incomeLevel(p.income) * paydays;
  const useful = Math.min(flow, w.spendRate * all);
  const spare = Math.max(0, Math.min(flow - useful, MONEY_PER_VP * MONEY_VP_CAP));
  let v = p.vp + w.cash * useful + spare / MONEY_PER_VP + incomeLevel(p.income);
  if (all > 2) v -= Math.max(0, w.float - p.money) * w.poor;

  const tiles = Object.entries(t.tiles);
  let ownTea = 0;
  let unsold = 0;
  for (const [, x] of tiles)
    if (x.owner === seat && !x.flipped) {
      if (x.kind === 'tea') ownTea += x.left;
      else if (isGood(x.kind)) unsold += specOf(x.kind, x.level).tea;
    }

  // What one space on the income track is worth: later pay plus the final level.
  const step = (w.cash * paydays + 1) * 0.45;
  for (const [key, x] of tiles) {
    if (x.owner !== seat) continue;
    const s = specOf(x.kind, x.level);
    const points = s.vp * times(t, x.level);
    if (x.flipped) {
      v += points;
      continue;
    }
    // A better building that is still unsold can be sold in the next era.
    const left = x.level >= 2 ? all : ahead;
    if (left === 0) continue;
    let chance: number;
    if (isGood(x.kind)) {
      const kind = x.kind;
      const dist = reach(t, townOf(key));
      const linked = t.buyers.filter((b) => b.wants.includes(kind) && dist.has(b.market));
      const tea =
        ownTea +
        (linked.some((b) => b.tea) ? 1 : 0) +
        tiles.filter(
          ([k, g]) => g.kind === 'tea' && g.owner !== seat && g.left > 0 && dist.has(townOf(k)),
        ).length;
      if (linked.length > 0 && tea >= s.tea) chance = w.ready;
      else if (linked.length > 0) chance = w.route * Math.min(1, (left - 1) / 3);
      else chance = w.hope * Math.min(1, (left - 1) / 5);
      if (unsold > tea + 1) chance *= 0.7;
    } else {
      const used = 1 - x.left / s.makes;
      const time = Math.min(1, left / 6);
      const base =
        x.kind === 'tea'
          ? unsold > 0
            ? w.tea
            : w.tea * 0.8
          : x.kind === 'iron'
            ? w.iron
            : reach(t, townOf(key)).size > 1
              ? w.coal
              : w.coal * 0.6;
      chance = (base + (0.95 - base) * used) * time;
    }
    v += chance * (points + s.income * step);
  }

  for (const [id, owner] of Object.entries(t.links)) {
    if (owner !== seat) continue;
    v += linkValue(t, id);
    const l = LINE.get(id);
    if (!l || ahead === 0) continue;
    for (const end of [l.a, l.b])
      TOWN.get(end)?.slots.forEach((_, i) => {
        const x = t.tiles[`${end}:${i}`];
        if (x && !x.flipped) v += w.linkSoon * specOf(x.kind, x.level).link;
        else if (!x) v += w.linkOpen * ahead;
      });
  }

  // Better tiles on top of the mat pay off only if there is time to build them.
  for (const kind of KINDS) {
    const level = p.mat[kind][0];
    if (level === undefined) continue;
    if (outdated(t, kind, level)) continue;
    const s = specOf(kind, level);
    const worth = s.vp * times(t, level) + s.income * step - s.cost * w.cash;
    v += (isGood(kind) ? w.matGoods : w.matOther) * Math.min(1, all / 12) * worth;
  }
  if (ahead > 1) {
    v += w.wild * p.hand.filter(isWild).length;
    const net = networkOf(t, seat);
    v += w.spread * net.size;
    if ([...net].some((n) => MARKET.has(n))) v += w.atMarket;
  }
  return v;
}

/** How much a card is worth keeping: used to pick what to throw away. */
export function cardKeep(t: Table, seat: number, card: Card): number {
  if (isWild(card)) return 10;
  const hand = t.players[seat]?.hand ?? [];
  const twin = hand.filter((c) => c === card).length > 1 ? -1.5 : 0;
  if (card.startsWith('i:')) {
    const kinds = card.slice(2).split('+') as Kind[];
    return 4 + kinds.length * 0.6 + (kinds.some(isGood) ? 1 : 0) + twin;
  }
  const town = card.slice(2);
  const slots = TOWN.get(town)?.slots ?? [];
  const mine = slots.some((_, i) => t.tiles[`${town}:${i}`]?.owner === seat);
  const open = slots.filter((_, i) => !t.tiles[`${town}:${i}`]).length;
  if (mine || open === 0) return 0.5 + twin;
  // A town in your network can also be reached with an industry card.
  return (networkOf(t, seat).has(town) ? 2 : 3) + 0.3 * open + twin;
}

/** The hand from least to most worth keeping. */
export function discardOrder(t: Table, seat: number): Card[] {
  const hand = t.players[seat]?.hand ?? [];
  const keep = new Map(hand.map((c) => [c, cardKeep(t, seat, c)]));
  return [...hand].sort(
    (a, b) => (keep.get(a) ?? 0) - (keep.get(b) ?? 0) || (a < b ? -1 : a > b ? 1 : 0),
  );
}

/** Tea for one sale: `prefer` your own gardens or the buyer's chest first. */
export function findTea(
  t: Table,
  seat: number,
  town: string,
  buyerHasTea: boolean,
  need: number,
  prefer: 'own' | 'market',
): string[] | null {
  const dist = reach(t, town);
  const own: string[] = [];
  const rival: string[] = [];
  for (const [k, x] of Object.entries(t.tiles))
    if (x.kind === 'tea' && x.left > 0) {
      if (x.owner === seat) own.push(k);
      else if (dist.has(townOf(k))) rival.push(k);
    }
  own.sort();
  rival.sort();
  const market = buyerHasTea ? ['market'] : [];
  const all = prefer === 'own' ? [...own, ...market, ...rival] : [...market, ...own, ...rival];
  return all.length >= need ? all.slice(0, need) : null;
}

/** The best chain of sales one Sell action can make now, biggest tiles first. `skip` keeps tiles back. */
export function planSales(
  t0: Table,
  seat: number,
  prefer: 'own' | 'market',
  skip: readonly string[] = [],
): Sale[] {
  const card = t0.players[seat]?.hand[0];
  if (card === undefined) return [];
  const worth = (key: string) => {
    const x = t0.tiles[key];
    if (!x) return 0;
    const s = specOf(x.kind, x.level);
    return s.vp * times(t0, x.level) + s.income;
  };
  const goods = Object.entries(t0.tiles)
    .filter(([k, x]) => x.owner === seat && !x.flipped && isGood(x.kind) && !skip.includes(k))
    .map(([k]) => k)
    .sort((a, b) => worth(b) - worth(a) || (a < b ? -1 : 1));
  const sales: Sale[] = [];
  let t = t0;
  for (const key of goods) {
    const x = t0.tiles[key];
    if (!x || !isGood(x.kind)) continue;
    const kind = x.kind;
    const need = specOf(x.kind, x.level).tea;
    const dist = reach(t0, townOf(key));
    const buyers = t.buyers
      .filter((b) => b.wants.includes(kind) && dist.has(b.market))
      .sort((a, b) => Number(b.tea) - Number(a.tea));
    for (const b of buyers) {
      const tea = findTea(t, seat, townOf(key), b.tea, need, prefer);
      if (!tea) continue;
      const next = [...sales, { tile: key, buyer: `${b.market}:${b.slot}`, tea }];
      const r = tryMove(t0, seat, { type: 'sell', card, sales: next });
      if (r.ok) {
        sales.push(...next.slice(-1));
        t = r.table;
        break;
      }
    }
  }
  return sales;
}

interface Option {
  readonly move: Move;
  readonly table: Table;
}

/** How many first tracks a rival tries to extend with a second one. */
const PAIRS = 4;

/** Points a link could be worth once the buildings beside it have scored. */
function promise(t: Table, line: string): number {
  const l = LINE.get(line);
  if (!l) return 0;
  let n = linkValue(t, line);
  for (const end of [l.a, l.b])
    TOWN.get(end)?.slots.forEach((_, i) => {
      const x = t.tiles[`${end}:${i}`];
      if (x && !x.flipped) n += specOf(x.kind, x.level).link * 0.5;
    });
  return n;
}

/** Moves worth thinking about for the active seat, each already played on a copy. */
export function options(t: Table, seat: number): Option[] {
  const hand = discardOrder(t, seat);
  const spare = hand[0];
  if (spare === undefined) return [];
  const p = t.players[seat];
  if (!p) return [];
  const out: Option[] = [];
  const add = (move: Move) => {
    const r = tryMove(t, seat, move);
    if (r.ok) out.push({ move, table: r.table });
  };
  const net = networkOf(t, seat);
  for (const { key, kinds } of spacesOf(t.map))
    for (const kind of kinds) {
      const level = p.mat[kind][0];
      if (level === undefined || p.money < specOf(kind, level).cost) continue;
      if (outdated(t, kind, level)) continue;
      const card = hand.find((c) => cardProblem(t, seat, c, townOf(key), kind, net) === null);
      if (card !== undefined) add({ type: 'build', card, at: key, kind });
    }
  const open = MAPS[t.map].lines.filter((l) => t.links[l.id] === undefined);
  const before = out.length;
  for (const l of open) add({ type: 'link', card: spare, line: l.id });
  if (t.era === 'rail' && p.money >= RAIL_PAIR) {
    // Two tracks at once: follow up only the most promising first tracks.
    const best = out
      .slice(before)
      .flatMap(({ move }) => (move.type === 'link' ? [move.line] : []))
      .sort((a, b) => promise(t, b) - promise(t, a))
      .slice(0, PAIRS);
    for (const line of best)
      for (const l of open)
        if (l.id !== line) add({ type: 'link', card: spare, line, second: l.id });
  }
  for (const prefer of ['own', 'market'] as const) {
    const sales = planSales(t, seat, prefer);
    if (sales.length > 0) add({ type: 'sell', card: spare, sales });
  }
  const top = KINDS.filter((k) => {
    const level = p.mat[k][0];
    return level !== undefined && level < TILES[k].length && !specOf(k, level).fixed;
  });
  top.forEach((a, i) => {
    add({ type: 'develop', card: spare, kinds: [a] });
    for (const b of top.slice(i)) add({ type: 'develop', card: spare, kinds: [a, b] });
  });
  if (p.money < 40) add({ type: 'loan', card: spare });
  if (hand.length >= 3 && !hand.some(isWild)) add({ type: 'scout', cards: hand.slice(0, 3) });
  add({ type: 'pass', card: spare });
  return out;
}

/** How many first actions a hard rival follows up with a second one. */
const BEAM = 6;

/** Picks a move. `noise(n)` gives a whole number in [0, n) from the caller's seeded stream. */
export function chooseMove(
  t: Table,
  seat: number,
  level: RivalLevel,
  noise: (n: number) => number,
  w: Weights = WEIGHTS,
): Move | null {
  const list = options(t, seat).map((o) => ({ ...o, value: estimate(o.table, seat, w) }));
  if (list.length === 0) return null;
  if (level === 'easy') for (const o of list) o.value += (noise(1000) / 1000) * 14;
  list.sort((a, b) => b.value - a.value);
  if (level === 'hard' && t.actionsLeft > 1)
    for (const o of list.slice(0, BEAM))
      o.value = Math.max(...options(o.table, seat).map((n) => estimate(n.table, seat, w)));
  const pool = level === 'hard' && t.actionsLeft > 1 ? list.slice(0, BEAM) : list;
  pool.sort((a, b) => b.value - a.value);
  return pool[0]?.move ?? null;
}
