/**
 * River & Rail: an industry and network game set in India before and after the railway came, the traditional
 * game of the pair, on a choice of three maps.
 * The full game plays a river era and a railway era (8 to 10 rounds each); the short game stops
 * after the first. Rivals are played by the computer.
 *
 * You are seat 0. Each action applies at once and can be undone until you end your turn; ending it
 * plays every rival up to your next turn. Points only: never purchasable, never redeemable.
 */
import { z } from 'zod';

import type { Rng } from '../../core/rng';
import { engineError, type GameDefinition, type GameEvent, type Step } from '../../types';
import { chooseMove, type RivalLevel } from './ai';
import { MAP_IDS, type MapId } from './maps';
import { KIND_NAME, KINDS, LINE, placeName, TOWN } from './data';
import {
  activeSeat,
  endTurn,
  ranking,
  setupTable,
  townOf,
  tryMove,
  type Breakdown,
  type Move,
  type Table,
} from './rules';

export const RIVER_RAIL_ENGINE_VERSION = '1.2.0';
export const YOU = 0;

export const riverRailConfigSchema = z
  .object({
    /** Seats at the table, you included. */
    players: z.number().int().min(2).max(4),
    rivals: z.enum(['easy', 'normal', 'hard']),
    map: z.enum(MAP_IDS),
    /** 1 = river era only, 2 = river and railway. */
    eras: z.union([z.literal(1), z.literal(2)]),
  })
  .strict();
export type RiverRailConfig = z.infer<typeof riverRailConfigSchema>;

export function defaultRiverRailConfig(
  rivals: RivalLevel = 'easy',
  players = 3,
  map: MapId = 'west',
  eras: 1 | 2 = 2,
): RiverRailConfig {
  return { players, rivals, map, eras };
}

const card = z.string().max(40);
const kind = z.enum(KINDS);
const moveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('build'), card, at: z.string().max(40), kind }).strict(),
  z
    .object({
      type: z.literal('link'),
      card,
      line: z.string().max(60),
      second: z.string().max(60).optional(),
    })
    .strict(),
  z.object({ type: z.literal('develop'), card, kinds: z.array(kind).min(1).max(2) }).strict(),
  z
    .object({
      type: z.literal('sell'),
      card,
      sales: z
        .array(
          z
            .object({
              tile: z.string().max(40),
              buyer: z.string().max(40),
              tea: z.array(z.string().max(40)).max(4),
            })
            .strict(),
        )
        .min(1)
        .max(20),
    })
    .strict(),
  z.object({ type: z.literal('loan'), card }).strict(),
  z.object({ type: z.literal('scout'), cards: z.array(card).length(3) }).strict(),
  z.object({ type: z.literal('pass'), card }).strict(),
]);

export type RiverRailAction =
  | { readonly type: 'move'; readonly move: Move }
  | { readonly type: 'undo' }
  | { readonly type: 'end' };

export const riverRailActionSchema: z.ZodType<RiverRailAction> = z.discriminatedUnion('type', [
  z.object({ type: z.literal('move'), move: moveSchema }).strict(),
  z.object({ type: z.literal('undo') }).strict(),
  z.object({ type: z.literal('end') }).strict(),
]);

export interface RiverRailState {
  readonly table: Table;
  /** Tables before each action of your current turn, for undo. */
  readonly undo: readonly Table[];
  /** The table when the rivals last started, and what they did since. */
  readonly before: Table;
  readonly rivalMoves: readonly Move[];
}

/** One rival action, with the table as it stood right after it. */
export interface Frame {
  readonly seat: number;
  readonly round: number;
  readonly move: Move;
  readonly table: Table;
}

export interface RiverRailView {
  /** Rival hands and the deck are emptied; `cards` has the counts. */
  readonly table: Table;
  readonly cards: { readonly hands: readonly number[]; readonly deck: number };
  readonly canUndo: boolean;
  /** You have used your actions: end the turn. */
  readonly canEnd: boolean;
  readonly frames: readonly Frame[];
  /** The table the first frame starts from. */
  readonly before: Table;
}

export interface RiverRailResult {
  /** 1 = first. */
  readonly place: number;
  readonly points: number;
  readonly scores: readonly Breakdown[];
  readonly ranking: readonly number[];
  /** 1 for a win, otherwise your points as a share of the winner's. */
  readonly quality: number;
}

function redact(t: Table): Table {
  return {
    ...t,
    deck: [],
    railDeck: [],
    players: t.players.map((p, i) => (i === YOU ? p : { ...p, hand: [] })),
  };
}

/** Plays rivals until it is your turn or the game ends. */
function runRivals(cfg: RiverRailConfig, start: Table, rng: Rng): RiverRailState {
  let table = start;
  const rivalMoves: Move[] = [];
  while (!table.done && activeSeat(table) !== YOU) {
    const seat = activeSeat(table);
    while (table.actionsLeft > 0) {
      const move = chooseMove(table, seat, cfg.rivals, (n) => rng.below('rivals', n));
      if (!move) throw new Error('river_rail: a rival has no move');
      const r = tryMove(table, seat, move);
      if (!r.ok) throw new Error(`river_rail: rival broke a rule: ${r.why}`);
      rivalMoves.push(move);
      table = r.table;
    }
    table = endTurn(table);
  }
  return { table, undo: [], before: start, rivalMoves };
}

function framesOf(s: RiverRailState): Frame[] {
  const frames: Frame[] = [];
  let t = s.before;
  for (const move of s.rivalMoves) {
    const seat = activeSeat(t);
    const round = t.round;
    const r = tryMove(t, seat, move);
    if (!r.ok) throw new Error(`river_rail: bad replay: ${r.why}`);
    frames.push({ seat, round, move, table: redact(r.table) });
    t = r.table.actionsLeft > 0 ? r.table : endTurn(r.table);
  }
  return frames;
}

/** "built a colliery in Raniganj": what a move did, to follow a player's name. */
export function moveText(m: Move): string {
  switch (m.type) {
    case 'build': {
      const town = TOWN.get(townOf(m.at));
      const what = KIND_NAME[m.kind].toLowerCase();
      if (town?.garden) return `planted tea at ${town.name}`;
      return `built ${/^[aeiou]/.test(what) ? 'an' : 'a'} ${what} in ${town?.name ?? ''}`;
    }
    case 'link': {
      const ends = (id: string) => {
        const l = LINE.get(id);
        return `${placeName(l?.a ?? '')} and ${placeName(l?.b ?? '')}`;
      };
      return `linked ${ends(m.line)}${m.second === undefined ? '' : `, then ${ends(m.second)}`}`;
    }
    case 'develop':
      return `developed ${m.kinds.map((k) => KIND_NAME[k].toLowerCase()).join(' and ')}`;
    case 'sell':
      return `sold from ${m.sales.map((s) => placeName(townOf(s.tile))).join(', ')}`;
    case 'loan':
      return 'took a loan';
    case 'scout':
      return 'scouted for wild cards';
    case 'pass':
      return 'passed';
  }
}

export const riverRail: GameDefinition<
  RiverRailConfig,
  RiverRailState,
  RiverRailAction,
  RiverRailView,
  RiverRailResult
> = {
  id: 'river_rail',
  engineVersion: RIVER_RAIL_ENGINE_VERSION,
  configSchema: riverRailConfigSchema,
  actionSchema: riverRailActionSchema,

  init: (cfg, rng) =>
    runRivals(
      cfg,
      setupTable(cfg.players, cfg.map, cfg.eras, (stream, xs) => rng.shuffle(stream, xs)),
      rng,
    ),

  // No clock: think as long as you like.
  nextDeadline: () => null,
  onDeadline: (_cfg, s) => ({ state: s, events: [] }),

  validate(_cfg, s, a) {
    if (s.table.done) return engineError('E_PHASE', 'The game is over.');
    if (a.type === 'undo')
      return s.undo.length > 0 ? null : engineError('E_UNDO', 'There is nothing to undo.');
    if (a.type === 'end')
      return s.table.actionsLeft === 0
        ? null
        : engineError('E_ACTIONS', 'You still have an action. Pass if you do not want it.');
    const r = tryMove(s.table, YOU, a.move);
    return r.ok ? null : engineError('E_RULE', r.why);
  },

  apply(cfg, s, a, _now, rng): Step<RiverRailState> {
    if (a.type === 'undo') {
      const table = s.undo.at(-1) ?? s.table;
      return { state: { ...s, table, undo: s.undo.slice(0, -1) }, events: [{ type: 'undone' }] };
    }
    if (a.type === 'end')
      return { state: runRivals(cfg, endTurn(s.table), rng), events: [{ type: 'turn_ended' }] };
    const r = tryMove(s.table, YOU, a.move);
    if (!r.ok) throw new Error(`river_rail: ${r.why}`);
    const events: GameEvent[] = [{ type: 'moved' }];
    return { state: { ...s, table: r.table, undo: [...s.undo, s.table] }, events };
  },

  isTerminal: (s) => s.table.done,

  view: (_cfg, s) => ({
    table: redact(s.table),
    cards: { hands: s.table.players.map((p) => p.hand.length), deck: s.table.deck.length },
    canUndo: s.undo.length > 0,
    canEnd: !s.table.done && s.table.actionsLeft === 0,
    frames: framesOf(s),
    before: redact(s.before),
  }),

  score(_cfg, s) {
    const scores = s.table.scores ?? [];
    const order = ranking(s.table);
    const points = scores[YOU]?.total ?? 0;
    const best = scores[order[0] ?? 0]?.total ?? 0;
    const place = order.indexOf(YOU) + 1;
    return {
      place,
      points,
      scores,
      ranking: order,
      quality: place === 1 ? 1 : best > 0 ? Math.max(0, Math.min(1, points / best)) : 0,
    };
  },
};
