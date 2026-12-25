import { describe, expect, it } from 'vitest';

import { replay, startSession, submitAction, type Session } from '../../core/session';
import { ms } from '../../types';
import { discardOrder, options } from './ai';
import {
  BUYERS,
  deckFor,
  HAND,
  incomeLevel,
  KINDS,
  LINES,
  MARKETS,
  PRICES,
  ROUNDS,
  topSpace,
  TOWNS,
  WILD_INDUSTRY,
  WILD_TOWN,
} from './data';
import {
  defaultRiverRailConfig,
  moveText,
  riverRail,
  YOU,
  type RiverRailAction,
  type RiverRailConfig,
  type RiverRailState,
} from './game';
import {
  activeSeat,
  cloneTable,
  endTurn,
  linkValue,
  priceOf,
  scoreSeat,
  setupTable,
  tryMove,
  type Move,
  type Table,
  type Tile,
} from './rules';

const keep = <T>(_: string, xs: readonly T[]) => [...xs];

/** A 2-player table with seat 0 to act, plenty of actions, money and wild cards. */
function table(edit?: (t: Table) => void): Table {
  const t = setupTable(2, keep);
  t.actionsLeft = 2;
  for (const p of t.players) {
    p.money = 100;
    p.hand = [WILD_TOWN, WILD_TOWN, WILD_INDUSTRY, WILD_INDUSTRY, 'i:coal', 't:howrah', 'i:silk'];
  }
  edit?.(t);
  return t;
}
function tile(owner: number, kind: Tile['kind'], level = 1, left = 0, flipped = false): Tile {
  return { owner, kind, level, left, flipped };
}
function play(t: Table, m: Move): Table {
  const r = tryMove(t, activeSeat(t), m);
  if (!r.ok) throw new Error(r.why);
  return r.table;
}
function why(t: Table, m: Move): string {
  const r = tryMove(t, activeSeat(t), m);
  return r.ok ? 'allowed' : r.why;
}
const me = (t: Table) => {
  const p = t.players[0];
  if (!p) throw new Error('no seat 0');
  return p;
};
const at = (t: Table, key: string) => {
  const x = t.tiles[key];
  if (!x) throw new Error(`nothing at ${key}`);
  return x;
};

describe('River & Rail data', () => {
  it('has a deck that runs out exactly at the end for every player count', () => {
    for (const n of [2, 3, 4]) {
      expect(deckFor(n)).toHaveLength(2 * n * (ROUNDS[n] ?? 0));
      const spaces = MARKETS.filter((m) => m.from <= n).reduce((a, m) => a + m.slots, 0);
      expect(BUYERS.filter((b) => b.from <= n)).toHaveLength(spaces);
    }
  });

  it('has lines that join known places and reach every town', () => {
    const places = new Set([...TOWNS, ...MARKETS].map((x) => x.id));
    const seen = new Set(['calcutta']);
    for (let grew = true; grew;) {
      grew = false;
      for (const l of LINES) {
        expect(places.has(l.a) && places.has(l.b)).toBe(true);
        if (seen.has(l.a) !== seen.has(l.b)) {
          seen.add(l.a).add(l.b);
          grew = true;
        }
      }
    }
    expect(seen.size).toBe(places.size);
  });

  it('has an income track where topSpace is the last space of its level', () => {
    expect(incomeLevel(0)).toBe(-10);
    expect(incomeLevel(10)).toBe(0);
    for (let level = -10; level < 30; level++) {
      expect(incomeLevel(topSpace(level))).toBe(level);
      expect(incomeLevel(topSpace(level) + 1)).toBe(level + 1);
    }
    expect(incomeLevel(99)).toBe(30);
  });
});

describe('Build', () => {
  it('uses a town card anywhere, and an industry card only in your network', () => {
    const t = table((x) => {
      x.tiles['jharia:0'] = tile(0, 'coal', 1, 2);
    });
    expect(why(t, { type: 'build', card: 'i:silk', at: 'malda:0', kind: 'silk' })).toMatch(
      /not in your network/,
    );
    const built = play(t, { type: 'build', card: WILD_TOWN, at: 'malda:0', kind: 'silk' });
    expect(at(built, 'malda:0')).toMatchObject({ owner: 0, kind: 'silk', level: 1 });
    expect(why(t, { type: 'build', card: 't:howrah', at: 'malda:0', kind: 'silk' })).toMatch(
      /only builds in Howrah/,
    );
  });

  it('lets an industry card build anywhere while you have nothing on the map', () => {
    expect(why(table(), { type: 'build', card: 'i:coal', at: 'jharia:0', kind: 'coal' })).toBe(
      'allowed',
    );
  });

  it('allows one building per town, and the single-industry space comes first', () => {
    const t = table((x) => {
      x.tiles['jharia:0'] = tile(0, 'coal', 1, 2);
    });
    expect(why(t, { type: 'build', card: 'i:coal', at: 'jharia:1', kind: 'coal' })).toMatch(
      /One per town/,
    );
    expect(
      why(table(), { type: 'build', card: 't:howrah', at: 'howrah:2', kind: 'workshop' }),
    ).toMatch(/first/);
  });

  it('keeps tea gardens for industry cards', () => {
    const m = { type: 'build', at: 'west_garden:0', kind: 'tea' } as const;
    expect(why(table(), { ...m, card: WILD_TOWN })).toMatch(/industry card/);
    expect(why(table(), { ...m, card: WILD_INDUSTRY })).toBe('allowed');
  });

  it('needs a coal route, takes the nearest colliery first and flips it when empty', () => {
    const m = { type: 'build', card: WILD_TOWN, at: 'burdwan:0', kind: 'textile' } as const;
    expect(why(table(), m)).toMatch(/no link to a colliery/);
    const t = table((x) => {
      x.tiles['raniganj:0'] = tile(1, 'coal', 1, 1);
      x.tiles['jharia:0'] = tile(0, 'coal', 1, 1);
      x.links['raniganj-burdwan'] = 1;
      x.links['jharia-raniganj'] = 1;
    });
    const after = play(t, m);
    // The rival's colliery is nearer, so it is used even though you own one further away.
    expect(at(after, 'raniganj:0')).toMatchObject({ left: 0, flipped: true });
    expect(at(after, 'jharia:0').left).toBe(1);
    expect(after.players[1]?.income).toBe(14);
    expect(me(after).money).toBe(90);
  });

  it('buys coal from the market only when linked to a market town', () => {
    const t = table((x) => {
      x.links['howrah-calcutta'] = 1;
    });
    const price = priceOf(t, 'coal');
    const after = play(t, { type: 'build', card: 't:howrah', at: 'howrah:0', kind: 'workshop' });
    expect(me(after).money).toBe(100 - 8 - price);
    expect(after.market.coal).toBe(PRICES.coal.start - 1);
  });

  it('sells a new colliery into the market when linked, dearest space first', () => {
    const t = table((x) => {
      x.links['patna-monghyr'] = 0;
      x.links['monghyr-bhagalpur'] = 0;
      x.links['bhagalpur-birbhum'] = 0;
      x.market.coal = 8;
    });
    const after = play(t, { type: 'build', card: WILD_INDUSTRY, at: 'birbhum:1', kind: 'coal' });
    expect(me(after).money).toBe(100 - 5 + 2 + 2);
    expect(at(after, 'birbhum:1').flipped).toBe(true);
    expect(after.market.coal).toBe(10);
  });

  it('builds over a rival colliery only when no coal is left anywhere', () => {
    const t = table((x) => {
      x.tiles['jharia:0'] = tile(1, 'coal', 1, 0, true);
      me(x).mat.coal = [2, 2];
    });
    const m = { type: 'build', card: WILD_TOWN, at: 'jharia:0', kind: 'coal' } as const;
    expect(why(t, m)).toMatch(/no coal is left/);
    t.market.coal = 0;
    expect(at(play(t, m), 'jharia:0')).toMatchObject({ owner: 0, level: 2 });
  });
});

describe('Link, develop, loan and scout', () => {
  it('links must touch your network', () => {
    const t = table((x) => {
      x.tiles['howrah:0'] = tile(0, 'workshop');
    });
    expect(why(t, { type: 'link', card: 'i:coal', line: 'patna-monghyr' })).toMatch(/touch/);
    const after = play(t, { type: 'link', card: 'i:coal', line: 'howrah-calcutta' });
    expect(after.links['howrah-calcutta']).toBe(0);
    expect(me(after).money).toBe(97);
    expect(why(after, { type: 'link', card: 'i:silk', line: 'howrah-calcutta' })).toMatch(/taken/);
  });

  it('develops with iron, but never the first silk house', () => {
    const t = table((x) => {
      x.market.iron = 8;
    });
    const after = play(t, { type: 'develop', card: 'i:coal', kinds: ['textile', 'textile'] });
    expect(me(after).mat.textile[0]).toBe(2);
    expect(me(after).money).toBe(100 - 2 - 2);
    expect(why(t, { type: 'develop', card: 'i:coal', kinds: ['silk'] })).toMatch(/must be built/);
  });

  it('a loan gives £30 and drops three income levels, never below −10', () => {
    const after = play(table(), { type: 'loan', card: 'i:coal' });
    expect(me(after).money).toBe(130);
    expect(incomeLevel(me(after).income)).toBe(-3);
    const poor = table((x) => {
      me(x).income = 2;
    });
    expect(why(poor, { type: 'loan', card: 'i:coal' })).toMatch(/too low/);
  });

  it('scouting swaps three cards for two wilds, one set at a time', () => {
    const t = table((x) => {
      me(x).hand = ['i:coal', 'i:iron', 'i:tea', 't:malda'];
    });
    const after = play(t, { type: 'scout', cards: ['i:coal', 'i:iron', 'i:tea'] });
    expect(me(after).hand).toEqual(['t:malda', WILD_TOWN, WILD_INDUSTRY]);
    expect(why(after, { type: 'scout', cards: ['t:malda', WILD_TOWN, WILD_INDUSTRY] })).toMatch(
      /wild/,
    );
  });
});

describe('Sell', () => {
  const ready = () =>
    table((x) => {
      x.tiles['howrah:2'] = tile(0, 'textile');
      x.links['howrah-calcutta'] = 1;
      x.buyers.splice(0, x.buyers.length, {
        market: 'calcutta',
        slot: 0,
        wants: ['textile'],
        tea: true,
      });
    });
  const sale = (tea: string[]): Move => ({
    type: 'sell',
    card: 'i:coal',
    sales: [{ tile: 'howrah:2', buyer: 'calcutta:0', tea }],
  });

  it("uses the buyer's tea for a bonus and flips the tile", () => {
    const after = play(ready(), sale(['market']));
    expect(at(after, 'howrah:2').flipped).toBe(true);
    expect(me(after).money).toBe(106);
    expect(me(after).income).toBe(15);
    expect(after.buyers[0]?.tea).toBe(false);
  });

  it('needs tea, a buyer and a route', () => {
    expect(why(ready(), sale([]))).toMatch(/needs 1 tea/);
    const cut = { ...ready(), links: {} };
    expect(why(cut, sale(['market']))).toMatch(/not linked/);
    const wrong = ready();
    wrong.tiles['howrah:2'] = tile(0, 'workshop');
    expect(why(wrong, sale(['market']))).toMatch(/does not want/);
  });

  it("takes your own tea from anywhere, but a rival's only when linked", () => {
    const t = ready();
    t.tiles['west_garden:0'] = tile(1, 'tea', 1, 1);
    expect(why(t, sale(['west_garden:0']))).toMatch(/must be linked/);
    t.tiles['west_garden:0'] = tile(0, 'tea', 1, 1);
    expect(at(play(t, sale(['west_garden:0'])), 'west_garden:0').flipped).toBe(true);
  });
});

describe('Turns and scoring', () => {
  it('puts the lowest spender first and pays income between rounds', () => {
    let t = table((x) => {
      x.actionsLeft = 1;
      me(x).income = 14;
    });
    t = endTurn(play(t, { type: 'build', card: 'i:coal', at: 'jharia:0', kind: 'coal' }));
    expect(activeSeat(t)).toBe(1);
    t = endTurn(play(t, { type: 'pass', card: 'i:coal' }));
    expect(t.order).toEqual([1, 0]);
    expect(t.round).toBe(2);
    expect(t.actionsLeft).toBe(2);
    expect(me(t).money).toBe(100 - 5 + 2);
    expect(me(t).hand).toHaveLength(HAND);
  });

  it('sells a building to cover a debt, then takes points', () => {
    const t = table((x) => {
      x.turn = 1;
      x.actionsLeft = 0;
      me(x).money = 1;
      me(x).income = 5;
      me(x).vp = 1;
      x.tiles['jharia:0'] = tile(0, 'coal', 1, 2);
    });
    const after = endTurn(t);
    // Owes £5 with £1: the colliery (cost £5) brings £2, and the last £2 cost points.
    expect(after.tiles['jharia:0']).toBeUndefined();
    expect(me(after)).toMatchObject({ money: 0, vp: 0 });
  });

  it('scores links from both ends and counts level 2 tiles twice', () => {
    const t = table((x) => {
      x.links['howrah-calcutta'] = 0;
      x.tiles['howrah:2'] = tile(0, 'textile', 2, 0, true);
      x.tiles['howrah:0'] = tile(1, 'workshop', 1, 0, false);
      me(x).money = 45;
      me(x).income = 14;
    });
    expect(linkValue(t, 'howrah-calcutta')).toBe(4);
    expect(scoreSeat(t, 0)).toEqual({
      bonus: 0,
      links: 4,
      tiles: 6,
      again: 6,
      money: 4,
      income: 2,
      total: 22,
    });
  });
});

/* ---------- whole games ---------- */

const SEED = (n: number) => n.toString(16).padStart(2, '0').repeat(32);

/** Plays seat 0 with the first sensible option, through the session runner. */
function fullGame(cfg: RiverRailConfig, seed: string) {
  let s: Session<RiverRailState, RiverRailAction> = startSession(riverRail, cfg, seed, ms(0));
  const send = (action: RiverRailAction) => {
    const out = submitAction(riverRail, cfg, seed, s, { seq: s.lastSeq + 1, action }, ms(0));
    if (!out.ok) throw new Error(out.error.message);
    s = out.session;
  };
  while (s.status === 'ACTIVE') {
    const { table: t } = s.state;
    if (t.actionsLeft === 0) {
      send({ type: 'end' });
      continue;
    }
    const list = options(t, YOU);
    const move = list[(t.round * 7 + t.actionsLeft) % list.length]?.move;
    if (!move) throw new Error('no move');
    send({ type: 'move', move });
  }
  return s;
}

describe('River & Rail sessions', () => {
  it.each([
    [2, 'easy'],
    [3, 'normal'],
    [4, 'hard'],
  ] as const)('plays %i seats against %s rivals to the last card', (players, rivals) => {
    const cfg = defaultRiverRailConfig(rivals, players);
    const s = fullGame(cfg, SEED(players));
    const t = s.state.table;
    expect(t.deck).toHaveLength(0);
    for (const p of t.players) {
      expect(p.hand).toHaveLength(0);
      expect(p.money).toBeGreaterThanOrEqual(0);
    }
    const r = riverRail.score(cfg, s.state, s.log);
    expect(r.scores).toHaveLength(players);
    expect(r.ranking[r.place - 1]).toBe(YOU);
    const again = replay(riverRail, cfg, SEED(players), ms(0), s.log);
    expect(again.state).toEqual(s.state);
  });

  it('hides rival hands and the deck, and its frames lead to the current table', () => {
    const cfg = defaultRiverRailConfig('normal', 4);
    let s = startSession(riverRail, cfg, SEED(9), ms(0));
    const act = (action: RiverRailAction) => {
      const out = submitAction(riverRail, cfg, SEED(9), s, { seq: s.lastSeq + 1, action }, ms(0));
      expect(out.ok).toBe(true);
      s = out.session;
    };
    act({ type: 'move', move: { type: 'loan', card: discardOrder(s.state.table, YOU)[0] ?? '' } });
    expect(riverRail.view(cfg, s.state).canUndo).toBe(true);
    act({ type: 'undo' });
    expect(s.state.table.players[YOU]?.money).toBe(17);
    // Spend each turn, so rivals move before our next one.
    for (let turn = 0; turn < 2; turn++) {
      while (s.state.table.actionsLeft > 0) {
        const link = options(s.state.table, YOU).find((o) => o.move.type === 'link');
        if (!link) throw new Error('no link to build');
        act({ type: 'move', move: link.move });
      }
      act({ type: 'end' });
    }
    const v = riverRail.view(cfg, s.state);
    expect(v.table.deck).toEqual([]);
    expect(v.table.players.slice(1).every((p) => p.hand.length === 0)).toBe(true);
    expect(v.cards.hands).toEqual([8, 8, 8, 8]);
    expect(v.frames.length).toBeGreaterThan(0);
    expect(v.frames.at(-1)?.table.tiles).toEqual(v.table.tiles);
    for (const f of v.frames) {
      expect(moveText(f.move)).not.toBe('');
      expect(f.table.deck).toEqual([]);
    }
  });

  it('never lets a move change the table it was played from', () => {
    const t = setupTable(3, keep);
    const copy = cloneTable(t);
    for (const o of options(t, activeSeat(t))) expect(o.table).not.toBe(t);
    expect(t).toEqual(copy);
    expect(KINDS.every((k) => (t.players[0]?.mat[k].length ?? 0) > 0)).toBe(true);
  });
});
