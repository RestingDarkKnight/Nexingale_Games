/**
 * River & Rail rules for any seat: a pure `tryMove(state, seat, move)`. The rival players, the web
 * game and (later) online play all go through this one function.
 */
import {
  BUYERS,
  deckFor,
  HAND,
  incomeLevel,
  isGood,
  isWild,
  KIND_NAME,
  KINDS,
  LINE,
  LINK_COST,
  LINKS_EACH,
  LOAN,
  LOAN_LEVELS,
  MARKET,
  MARKET_LINK_VP,
  MAX_INCOME,
  MONEY_PER_VP,
  MONEY_VP_CAP,
  placeName,
  PRICES,
  RAIL_COST,
  RAIL_PAIR,
  RAILS_EACH,
  ROUNDS,
  START_INCOME,
  START_MONEY,
  TILES,
  topSpace,
  TOWN,
  WILD_INDUSTRY,
  WILD_TOWN,
  type Card,
  type Good,
  type Kind,
  type TileSpec,
} from './data';

import { MAPS, type MapId } from './maps';

export interface Tile {
  readonly owner: number;
  readonly kind: Kind;
  readonly level: number;
  /** Coal, iron or tea still on it. */
  left: number;
  flipped: boolean;
}

export interface Player {
  money: number;
  /** Space on the income track, not ₹. */
  income: number;
  vp: number;
  hand: Card[];
  /** Tiles left on the mat, lowest level first. */
  mat: Record<Kind, number[]>;
  links: number;
  spent: number;
  /** Points scored when the river era ended. */
  river: { links: number; tiles: number };
}

export type Era = 'river' | 'rail';

export interface Buyer {
  readonly market: string;
  readonly slot: number;
  readonly wants: readonly Good[];
  tea: boolean;
}

export interface Table {
  readonly map: MapId;
  /** 1 = the short game, river era only. 2 = the railway era follows. */
  readonly eras: 1 | 2;
  era: Era;
  /** The deck for the railway era, shuffled at the start so that a game can be replayed. */
  railDeck: Card[];
  readonly players: Player[];
  readonly buyers: Buyer[];
  deck: Card[];
  /** `<town>:<slot>` → tile. */
  readonly tiles: Record<string, Tile>;
  /** `<line id>` → owner. */
  links: Record<string, number>;
  readonly market: { coal: number; iron: number };
  order: number[];
  /** Index into `order`. */
  turn: number;
  round: number;
  /** Rounds in each era. */
  readonly rounds: number;
  actionsLeft: number;
  done: boolean;
  /** Points by source, filled in at the end. */
  scores: Breakdown[] | null;
}

export interface Breakdown {
  /** Bonus points won during play. */
  readonly bonus: number;
  /** Links and buildings scored at the end of the river era. */
  readonly river: number;
  readonly links: number;
  readonly tiles: number;
  /** Level 2+ tiles count a second time in the one-era game. */
  readonly again: number;
  readonly money: number;
  readonly income: number;
  readonly total: number;
}

/** 'market' = the buyer's own chest; otherwise the key of a tea garden tile. */
export interface Sale {
  readonly tile: string;
  /** `<market>:<slot>` */
  readonly buyer: string;
  readonly tea: readonly string[];
}

export type Move =
  | {
      readonly type: 'build';
      readonly card: Card;
      readonly at: string;
      readonly kind: Kind;
    }
  | {
      readonly type: 'link';
      readonly card: Card;
      readonly line: string;
      /** Railway era: a second track laid with the same action. */
      readonly second?: string | undefined;
    }
  | { readonly type: 'develop'; readonly card: Card; readonly kinds: readonly Kind[] }
  | { readonly type: 'sell'; readonly card: Card; readonly sales: readonly Sale[] }
  | { readonly type: 'loan'; readonly card: Card }
  | { readonly type: 'scout'; readonly cards: readonly Card[] }
  | { readonly type: 'pass'; readonly card: Card };

export class RuleError extends Error {}
const no = (why: string): never => {
  throw new RuleError(why);
};

export function specOf(kind: Kind, level: number): TileSpec {
  const s = TILES[kind].find((t) => t.level === level);
  if (!s) throw new Error(`river_rail: no ${kind} level ${level}`);
  return s;
}

function seatOf(t: Table, seat: number): Player {
  const p = t.players[seat];
  if (!p) throw new Error('river_rail: bad seat');
  return p;
}

export const activeSeat = (t: Table): number => t.order[t.turn] ?? 0;
export const townOf = (key: string): string => key.slice(0, key.indexOf(':'));

/** Builds the starting table. `shuffle` is the caller's seeded shuffle. */
export function setupTable(
  players: number,
  map: MapId,
  eras: 1 | 2,
  shuffle: <T>(stream: string, xs: readonly T[]) => T[],
): Table {
  const deck = shuffle('deck', deckFor(players, map));
  const spaces = MAPS[map].markets
    .filter((m) => m.from <= players)
    .flatMap((m) => Array.from({ length: m.slots }, (_, slot) => ({ market: m.id, slot })));
  const wants = shuffle(
    'buyers',
    BUYERS.filter((b) => b.from <= players).map((b) => b.wants),
  );
  const order = shuffle(
    'order',
    Array.from({ length: players }, (_, i) => i),
  );
  const table: Table = {
    map,
    eras,
    era: 'river',
    railDeck: eras === 2 ? shuffle('rail deck', deckFor(players, map)) : [],
    players: Array.from({ length: players }, () => ({
      money: START_MONEY,
      income: START_INCOME,
      vp: 0,
      hand: deck.splice(0, HAND),
      mat: Object.fromEntries(
        KINDS.map((k) => [
          k,
          TILES[k].flatMap((s) => Array.from({ length: s.count }, () => s.level)),
        ]),
      ) as Record<Kind, number[]>,
      links: LINKS_EACH,
      spent: 0,
      river: { links: 0, tiles: 0 },
    })),
    buyers: spaces.map((s, i) => {
      const w = wants[i] ?? [];
      return { ...s, wants: w, tea: w.length > 0 };
    }),
    deck,
    tiles: {},
    links: {},
    market: { coal: PRICES.coal.start, iron: PRICES.iron.start },
    order,
    turn: 0,
    round: 1,
    rounds: ROUNDS[players] ?? 8,
    actionsLeft: 1,
    done: false,
    scores: null,
  };
  // One card each goes straight to the discards, so the deck runs out exactly on the last round.
  deck.splice(0, players);
  return table;
}

export function cloneTable(t: Table): Table {
  return {
    ...t,
    players: t.players.map((p) => ({
      ...p,
      hand: [...p.hand],
      river: { ...p.river },
      mat: {
        coal: [...p.mat.coal],
        iron: [...p.mat.iron],
        tea: [...p.mat.tea],
        textile: [...p.mat.textile],
        workshop: [...p.mat.workshop],
        silk: [...p.mat.silk],
      },
    })),
    buyers: t.buyers.map((b) => ({ ...b })),
    deck: [...t.deck],
    railDeck: [...t.railDeck],
    tiles: Object.fromEntries(Object.entries(t.tiles).map(([k, v]) => [k, { ...v }])),
    links: { ...t.links },
    market: { ...t.market },
    order: [...t.order],
  };
}

/* ---------- the network ---------- */

const NEXT: ReadonlyMap<string, readonly { readonly line: string; readonly to: string }[]> =
  (() => {
    const m = new Map<string, { line: string; to: string }[]>();
    const add = (from: string, to: string, line: string) => {
      const list = m.get(from) ?? [];
      list.push({ line, to });
      m.set(from, list);
    };
    for (const l of LINE.values()) {
      add(l.a, l.b, l.id);
      add(l.b, l.a, l.id);
    }
    return m;
  })();

/** Every place joined to `from` by links of any owner → how many links away. */
export function reach(t: Table, from: string): Map<string, number> {
  const dist = new Map([[from, 0]]);
  const queue = [from];
  for (let place = queue.shift(); place !== undefined; place = queue.shift()) {
    const d = dist.get(place) ?? 0;
    for (const n of NEXT.get(place) ?? [])
      if (t.links[n.line] !== undefined && !dist.has(n.to)) {
        dist.set(n.to, d + 1);
        queue.push(n.to);
      }
  }
  return dist;
}

/** Places that hold one of your tiles or touch one of your links. */
export function networkOf(t: Table, seat: number): Set<string> {
  const net = new Set<string>();
  for (const [key, tile] of Object.entries(t.tiles)) if (tile.owner === seat) net.add(townOf(key));
  for (const [id, owner] of Object.entries(t.links)) {
    const l = LINE.get(id);
    if (owner === seat && l) net.add(l.a).add(l.b);
  }
  return net;
}

export function hasNothing(t: Table, seat: number): boolean {
  return (
    !Object.values(t.tiles).some((x) => x.owner === seat) &&
    !Object.values(t.links).some((o) => o === seat)
  );
}

/** Coal can be bought or sold wherever a market town is reachable, buyers or not. */
export const touchesMarket = (dist: ReadonlyMap<string, number>): boolean =>
  [...dist.keys()].some((place) => MARKET.has(place));

/* ---------- money, cubes and flips ---------- */

export function priceOf(t: Table, what: 'coal' | 'iron'): number {
  const m = PRICES[what];
  return m.spaces[m.spaces.length - t.market[what]] ?? m.empty;
}

function pay(p: Player, amount: number) {
  if (p.money < amount) no(`You need ₹${amount} and have ₹${p.money}.`);
  p.money -= amount;
  p.spent += amount;
}

function addIncome(p: Player, spaces: number) {
  p.income = Math.min(MAX_INCOME, p.income + spaces);
}

function flip(t: Table, tile: Tile) {
  tile.flipped = true;
  addIncome(seatOf(t, tile.owner), specOf(tile.kind, tile.level).income);
}

function takeOne(t: Table, tile: Tile) {
  tile.left--;
  if (tile.left === 0) flip(t, tile);
}

/** Your own tile first, then the rival with the lowest income: the free choice the rules leave you. */
function kindest(t: Table, seat: number, keys: readonly string[]): string | undefined {
  const rank = (k: string) => {
    const tile = t.tiles[k];
    if (!tile) return Infinity;
    return tile.owner === seat ? -1 : (t.players[tile.owner]?.income ?? 0);
  };
  return [...keys].sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1))[0];
}

const stocked = (t: Table, kind: Kind) =>
  Object.keys(t.tiles).filter((k) => {
    const x = t.tiles[k];
    return x?.kind === kind && x.left > 0;
  });

/** Takes `n` coal for something at `place`: nearest connected colliery first, then the market. */
function useCoal(t: Table, seat: number, place: string, n: number) {
  if (n === 0) return;
  const dist = reach(t, place);
  for (let i = 0; i < n; i++) {
    const near = stocked(t, 'coal').filter((k) => dist.has(townOf(k)));
    const best = Math.min(...near.map((k) => dist.get(townOf(k)) ?? Infinity));
    const from = kindest(
      t,
      seat,
      near.filter((k) => dist.get(townOf(k)) === best),
    );
    const tile = from === undefined ? undefined : t.tiles[from];
    if (tile) takeOne(t, tile);
    else if (touchesMarket(dist)) buyCube(t, seat, 'coal');
    else no(`${placeName(place)} has no link to a colliery with coal or to a market town.`);
  }
}

function useIron(t: Table, seat: number, n: number) {
  for (let i = 0; i < n; i++) {
    const from = kindest(t, seat, stocked(t, 'iron'));
    const tile = from === undefined ? undefined : t.tiles[from];
    if (tile) takeOne(t, tile);
    else buyCube(t, seat, 'iron');
  }
}

function buyCube(t: Table, seat: number, what: 'coal' | 'iron') {
  pay(seatOf(t, seat), priceOf(t, what));
  if (t.market[what] > 0) t.market[what]--;
}

/** A new colliery or ironworks sells into the open market spaces, dearest first. */
function sellCubes(t: Table, tile: Tile, what: 'coal' | 'iron') {
  const { spaces } = PRICES[what];
  const p = seatOf(t, tile.owner);
  while (tile.left > 0 && t.market[what] < spaces.length) {
    p.money += spaces[spaces.length - 1 - t.market[what]] ?? 0;
    t.market[what]++;
    takeOne(t, tile);
  }
}

/* ---------- moves ---------- */

function spendCard(t: Table, seat: number, card: Card) {
  const hand = seatOf(t, seat).hand;
  const i = hand.indexOf(card);
  if (i < 0) no('That card is not in your hand.');
  hand.splice(i, 1);
}

/** Can `card` be used to build `kind` in `town`? Null = yes, otherwise why not. */
export function cardProblem(
  t: Table,
  seat: number,
  card: Card,
  town: string,
  kind: Kind,
  network: ReadonlySet<string> = networkOf(t, seat),
): string | null {
  const garden = TOWN.get(town)?.garden === true;
  if (card === WILD_TOWN) return garden ? 'A tea garden needs an industry card.' : null;
  if (card.startsWith('t:'))
    return card === `t:${town}` ? null : `That card only builds in ${placeName(card.slice(2))}.`;
  if (card !== WILD_INDUSTRY && !card.slice(2).split('+').includes(kind))
    return `That card does not build a ${KIND_NAME[kind].toLowerCase()}.`;
  if (network.has(town) || hasNothing(t, seat)) return null;
  return `${placeName(town)} is not in your network. Link to it, or use its town card.`;
}

/** Level I buildings cannot be built once the railway has come, unless they can only be built. */
export const outdated = (t: Table, kind: Kind, level: number): boolean =>
  t.era === 'rail' && level === 1 && !specOf(kind, level).fixed;

function build(t: Table, seat: number, m: Extract<Move, { type: 'build' }>) {
  const p = seatOf(t, seat);
  const town = townOf(m.at);
  const where = TOWN.get(town);
  const slot = where?.slots[Number(m.at.slice(town.length + 1))];
  if (!where || !slot) return no('There is no building space there.');
  if (!slot.includes(m.kind))
    return no(`That space does not take a ${KIND_NAME[m.kind].toLowerCase()}.`);
  const level = p.mat[m.kind][0];
  if (level === undefined) return no(`You have no ${KIND_NAME[m.kind].toLowerCase()} left.`);
  if (outdated(t, m.kind, level))
    no('Level I buildings belong to the river era. Develop to reach the next level.');
  const why = cardProblem(t, seat, m.card, town, m.kind);
  if (why) no(why);

  const old = t.tiles[m.at];
  if (old) {
    if (old.kind !== m.kind || old.level >= level)
      no('You can only build over a lower level of the same industry.');
    if (old.owner !== seat) {
      if (m.kind !== 'coal' && m.kind !== 'iron')
        return no("You can only build over a rival's colliery or ironworks.");
      if (t.market[m.kind] > 0 || stocked(t, m.kind).length > 0)
        no(`You can only build over a rival when no ${m.kind} is left anywhere.`);
    }
  } else if (
    slot.length > 1 &&
    where.slots.some(
      (s, i) => s.length === 1 && s[0] === m.kind && t.tiles[`${town}:${i}`] === undefined,
    )
  )
    no(`Use the space that only takes a ${KIND_NAME[m.kind].toLowerCase()} first.`);
  const other =
    t.era === 'river' &&
    where.slots.some((_, i) => {
      const key = `${town}:${i}`;
      return key !== m.at && t.tiles[key]?.owner === seat;
    });
  if (other) no(`You already have a building in ${where.name}. One per town in the river era.`);

  const spec = specOf(m.kind, level);
  spendCard(t, seat, m.card);
  pay(p, spec.cost);
  // The replaced tile's leftover cubes go back to the supply before you look for new ones.
  if (old) old.left = 0;
  useCoal(t, seat, town, spec.coal);
  useIron(t, seat, spec.iron);
  p.mat[m.kind].shift();
  const tile: Tile = { owner: seat, kind: m.kind, level, left: spec.makes, flipped: false };
  t.tiles[m.at] = tile;
  if (m.kind === 'iron' || (m.kind === 'coal' && touchesMarket(reach(t, town))))
    sellCubes(t, tile, m.kind);
}

function link(t: Table, seat: number, m: Extract<Move, { type: 'link' }>) {
  const l = LINE.get(m.line);
  if (!l) return no('There is no route there.');
  if (t.links[m.line] !== undefined) no('That route is taken.');
  const p = seatOf(t, seat);
  if (p.links === 0) no('You have no links left.');
  if (!hasNothing(t, seat)) {
    const net = networkOf(t, seat);
    if (!net.has(l.a) && !net.has(l.b)) no('A new link must touch your network.');
  }
  if (m.second !== undefined && t.era === 'river') no('Only railways are laid two at a time.');
  spendCard(t, seat, m.card);
  if (t.era === 'river') pay(p, LINK_COST);
  else pay(p, m.second === undefined ? RAIL_COST : RAIL_PAIR);
  p.links--;
  t.links[m.line] = seat;
  if (t.era === 'river') return;
  useCoal(t, seat, l.a, 1);
  if (m.second === undefined) return;

  const l2 = LINE.get(m.second);
  if (!l2) return no('There is no route there.');
  if (t.links[m.second] !== undefined) no('That route is taken.');
  if (p.links === 0) no('You have no links left.');
  const net = networkOf(t, seat);
  if (!net.has(l2.a) && !net.has(l2.b)) no('A new link must touch your network.');
  p.links--;
  t.links[m.second] = seat;
  useCoal(t, seat, l2.a, 1);
  const dist = reach(t, l2.a);
  const garden = kindest(
    t,
    seat,
    stocked(t, 'tea').filter((k) => t.tiles[k]?.owner === seat || dist.has(townOf(k))),
  );
  const tile = garden === undefined ? undefined : t.tiles[garden];
  if (!tile) return no('Two tracks at once need 1 tea from a garden: yours, or one they reach.');
  takeOne(t, tile);
}

function develop(t: Table, seat: number, m: Extract<Move, { type: 'develop' }>) {
  if (m.kinds.length < 1 || m.kinds.length > 2) no('Choose one or two tiles.');
  const p = seatOf(t, seat);
  spendCard(t, seat, m.card);
  for (const kind of m.kinds) {
    const level = p.mat[kind][0];
    if (level === undefined) return no(`You have no ${KIND_NAME[kind].toLowerCase()} left.`);
    if (specOf(kind, level).fixed) no(`This ${KIND_NAME[kind].toLowerCase()} must be built.`);
    useIron(t, seat, 1);
    p.mat[kind].shift();
  }
}

function sell(t: Table, seat: number, m: Extract<Move, { type: 'sell' }>) {
  if (m.sales.length === 0) no('Choose something to sell.');
  const p = seatOf(t, seat);
  spendCard(t, seat, m.card);
  for (const s of m.sales) {
    const tile = t.tiles[s.tile];
    if (!tile || tile.owner !== seat || tile.flipped || !isGood(tile.kind))
      return no('You can only sell your own unsold goods.');
    const buyer = t.buyers.find((b) => `${b.market}:${b.slot}` === s.buyer);
    if (!buyer?.wants.includes(tile.kind)) return no('That buyer does not want these goods.');
    const town = townOf(s.tile);
    const dist = reach(t, town);
    if (!dist.has(buyer.market))
      no(`${placeName(town)} is not linked to ${placeName(buyer.market)}.`);
    const need = specOf(tile.kind, tile.level).tea;
    if (s.tea.length !== need) no(`This sale needs ${need} tea.`);
    for (const src of s.tea) {
      if (src === 'market') {
        if (!buyer.tea) no('That buyer has no tea left.');
        buyer.tea = false;
        const mk = MARKET.get(buyer.market);
        if (mk?.bonus === 'money') p.money += mk.amount;
        else if (mk?.bonus === 'income') addIncome(p, mk.amount);
        else if (mk) p.vp += mk.amount;
        continue;
      }
      const garden = t.tiles[src];
      if (garden?.kind !== 'tea' || garden.left < 1) return no('There is no tea there.');
      if (garden.owner !== seat && !dist.has(townOf(src)))
        no("A rival's tea must be linked to the town you sell from.");
      takeOne(t, garden);
    }
    flip(t, tile);
  }
}

function loan(t: Table, seat: number, m: Extract<Move, { type: 'loan' }>) {
  const p = seatOf(t, seat);
  const level = incomeLevel(p.income) - LOAN_LEVELS;
  if (level < -10) no('Your income is too low for another loan.');
  spendCard(t, seat, m.card);
  p.money += LOAN;
  p.income = topSpace(level);
}

function scout(t: Table, seat: number, m: Extract<Move, { type: 'scout' }>) {
  const p = seatOf(t, seat);
  if (p.hand.some(isWild)) no('Use the wild card you have first.');
  if (m.cards.length !== 3) no('Choose three cards to swap.');
  for (const c of m.cards) spendCard(t, seat, c);
  p.hand.push(WILD_TOWN, WILD_INDUSTRY);
}

/** Plays one action. Returns the new table, or why the rules do not allow it. */
export function tryMove(
  t0: Table,
  seat: number,
  m: Move,
): { readonly ok: true; readonly table: Table } | { readonly ok: false; readonly why: string } {
  if (t0.done) return { ok: false, why: 'The game is over.' };
  if (activeSeat(t0) !== seat) return { ok: false, why: 'It is not your turn.' };
  if (t0.actionsLeft === 0) return { ok: false, why: 'You have no actions left this turn.' };
  const t = cloneTable(t0);
  try {
    if (m.type === 'build') build(t, seat, m);
    else if (m.type === 'link') link(t, seat, m);
    else if (m.type === 'develop') develop(t, seat, m);
    else if (m.type === 'sell') sell(t, seat, m);
    else if (m.type === 'loan') loan(t, seat, m);
    else if (m.type === 'scout') scout(t, seat, m);
    else spendCard(t, seat, m.card);
  } catch (e) {
    if (e instanceof RuleError) return { ok: false, why: e.message };
    throw e;
  }
  t.actionsLeft--;
  return { ok: true, table: t };
}

/* ---------- turns, rounds and scoring ---------- */

/** What a shortfall sale would pay for a tile: half its cost, rounded down. */
const salvage = (x: Tile) => Math.floor(specOf(x.kind, x.level).cost / 2);

function payDebt(t: Table, seat: number) {
  const p = seatOf(t, seat);
  while (p.money < 0) {
    // Give up the tile worth least: unflipped first, then fewest points.
    const worst = Object.entries(t.tiles)
      .filter(([, x]) => x.owner === seat)
      .sort(
        ([ka, a], [kb, b]) =>
          Number(a.flipped) - Number(b.flipped) ||
          specOf(a.kind, a.level).vp - specOf(b.kind, b.level).vp ||
          (ka < kb ? -1 : 1),
      )[0];
    if (!worst) {
      p.vp = Math.max(0, p.vp + p.money);
      p.money = 0;
      return;
    }
    p.money += salvage(worst[1]);
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- the board is a plain JSON map
    delete t.tiles[worst[0]];
  }
}

/** Scores the river era, clears what does not last, and deals the railway era. */
function startRailEra(t: Table) {
  t.players.forEach((p, seat) => {
    const s = scoreSeat(t, seat);
    p.river = { links: s.links, tiles: s.tiles };
  });
  t.links = {};
  for (const [key, x] of Object.entries(t.tiles))
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- the board is a plain JSON map
    if (x.level === 1) delete t.tiles[key];
  for (const b of t.buyers) b.tea = b.wants.length > 0;
  t.deck = t.railDeck;
  t.railDeck = [];
  for (const p of t.players) {
    p.links = RAILS_EACH;
    p.hand = t.deck.splice(0, HAND);
  }
  t.era = 'rail';
  t.round = 1;
}

/** Ends the active seat's turn: draw up, pass the turn, and close the round or the game. */
export function endTurn(t0: Table): Table {
  const t = cloneTable(t0);
  const p = seatOf(t, activeSeat(t));
  p.hand.push(...t.deck.splice(0, Math.max(0, HAND - p.hand.length)));
  t.turn++;
  if (t.turn === t.order.length) {
    // Whoever spent least goes first next round; ties keep their order (sort is stable).
    t.order.sort((a, b) => seatOf(t, a).spent - seatOf(t, b).spent);
    t.turn = 0;
    const eraOver = t.round === t.rounds;
    const last = eraOver && (t.eras === 1 || t.era === 'rail');
    t.players.forEach((x, seat) => {
      x.spent = 0;
      if (last) return;
      x.money += incomeLevel(x.income);
      payDebt(t, seat);
    });
    if (last) {
      t.done = true;
      t.actionsLeft = 0;
      t.scores = t.players.map((_, seat) => scoreSeat(t, seat));
      return t;
    }
    if (eraOver) startRailEra(t);
    else t.round++;
  }
  t.actionsLeft = t.era === 'river' && t.round === 1 ? 1 : 2;
  return t;
}

/** Points a link earns now: the link icons on flipped tiles at both ends, plus market towns. */
export function linkValue(t: Table, line: string): number {
  const l = LINE.get(line);
  if (!l) return 0;
  let n = 0;
  for (const end of [l.a, l.b]) {
    if (MARKET.has(end)) n += MARKET_LINK_VP;
    TOWN.get(end)?.slots.forEach((_, i) => {
      const x = t.tiles[`${end}:${i}`];
      if (x?.flipped) n += specOf(x.kind, x.level).link;
    });
  }
  return n;
}

export function scoreSeat(t: Table, seat: number): Breakdown {
  const p = seatOf(t, seat);
  let links = 0;
  for (const [id, owner] of Object.entries(t.links)) if (owner === seat) links += linkValue(t, id);
  let tiles = 0;
  let again = 0;
  for (const x of Object.values(t.tiles))
    if (x.owner === seat && x.flipped) {
      const vp = specOf(x.kind, x.level).vp;
      tiles += vp;
      if (x.level >= 2 && t.eras === 1) again += vp;
    }
  const money = Math.min(MONEY_VP_CAP, Math.floor(p.money / MONEY_PER_VP));
  const income = incomeLevel(p.income);
  const river = p.river.links + p.river.tiles;
  return {
    bonus: p.vp,
    river,
    links,
    tiles,
    again,
    money,
    income,
    total: p.vp + river + links + tiles + again + money + income,
  };
}

/** Seats from first to last: points, then income, then money. */
export function ranking(t: Table): number[] {
  const s = t.scores ?? t.players.map((_, i) => scoreSeat(t, i));
  return t.players
    .map((_, i) => i)
    .sort(
      (a, b) =>
        (s[b]?.total ?? 0) - (s[a]?.total ?? 0) ||
        seatOf(t, b).income - seatOf(t, a).income ||
        seatOf(t, b).money - seatOf(t, a).money,
    );
}

/** Every building space on a map. */
export const spacesOf = (map: MapId): readonly { key: string; kinds: readonly Kind[] }[] =>
  MAPS[map].towns.flatMap((x) => x.slots.map((kinds, i) => ({ key: `${x.id}:${i}`, kinds })));
