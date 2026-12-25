import { riverRail as rr } from '@trading-arena/engine';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import { cn } from '@/lib/utils';

import { bonusText, KIND_ICON, ROMAN, seat, signed } from './look';

export function KindIcon({ kind, className }: { kind: rr.Kind; className?: string }) {
  const Icon = KIND_ICON[kind];
  return <Icon className={cn('h-4 w-4 shrink-0', className)} aria-hidden />;
}

/** Everyone at the table, in this round's turn order. */
export function Players({ table, cards }: { table: rr.Table; cards: readonly number[] }) {
  return (
    <Panel className="p-3 sm:p-4">
      <Eyebrow>Players, in turn order</Eyebrow>
      <ul className="mt-2 space-y-1.5" aria-label="Players">
        {table.order.map((i, at) => {
          const p = table.players[i];
          if (!p) return null;
          return (
            <li
              key={i}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm',
                at === table.turn && !table.done ? 'border-accent/60' : 'border-line',
              )}
            >
              <span
                aria-hidden
                className="h-3 w-3 shrink-0 rounded-sm"
                style={{ background: seat(i).color }}
              />
              <span className="min-w-0 flex-1 truncate font-medium">{seat(i).name}</span>
              <span className="num text-xs text-muted">
                ₹{p.money} · {signed(rr.incomeLevel(p.income))}/round
                <span className="hidden sm:inline lg:hidden xl:inline">
                  {' '}
                  · {cards[i] ?? 0} cards
                </span>
              </span>
              <span className="num w-14 text-right text-xs font-semibold">
                {rr.scoreSeat(table, i).total} pts
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-muted">Points are what the board is worth right now.</p>
    </Panel>
  );
}

function Ladder({ what, table }: { what: 'coal' | 'iron'; table: rr.Table }) {
  const { spaces, empty } = rr.PRICES[what];
  const open = spaces.length - table.market[what];
  return (
    <div>
      <p className="flex items-center gap-1.5 text-sm">
        <KindIcon kind={what} />
        <span className="flex-1">{what === 'coal' ? 'Coal' : 'Iron'}</span>
        <b className="num">₹{rr.priceOf(table, what)}</b>
      </p>
      <div className="mt-1 flex gap-0.5" aria-hidden>
        {spaces.map((price, i) => (
          <span
            key={i}
            className={cn(
              'num grid h-5 flex-1 place-items-center rounded-xs text-[9px]',
              i < open ? 'border border-dashed border-line-strong text-muted' : 'bg-fg/80 text-ink',
            )}
          >
            {price}
          </span>
        ))}
        <span className="num grid h-5 flex-1 place-items-center text-[9px] text-muted">
          {empty}
        </span>
      </div>
    </div>
  );
}

export function Prices({ table }: { table: rr.Table }) {
  return (
    <Panel className="space-y-3 p-3 sm:p-4">
      <Eyebrow>Next cube costs</Eyebrow>
      <Ladder what="coal" table={table} />
      <Ladder what="iron" table={table} />
    </Panel>
  );
}

/** What a tile costs and earns, in one compact card. */
export function TileFacts({ kind, spec }: { kind: rr.Kind; spec: rr.TileSpec }) {
  const cost = [
    `₹${spec.cost}`,
    spec.coal ? `${spec.coal} coal` : '',
    spec.iron ? `${spec.iron} iron` : '',
  ];
  const does = rr.isGood(kind)
    ? spec.tea
      ? `sell with ${spec.tea} tea`
      : 'sells without tea'
    : `makes ${spec.makes} ${kind}`;
  return (
    <span className="num text-xs leading-snug text-muted">
      {cost.filter(Boolean).join(' + ')} · {does}
      <br />
      {spec.vp} pts{spec.level >= 2 ? ' ×2' : ''} · +{spec.income} income · {spec.link} per link
    </span>
  );
}

/** The next tile of each industry. With `onPick` it doubles as the Develop chooser. */
export function Mat({
  player,
  table,
  picked = [],
  onPick,
}: {
  player: rr.Player;
  table: rr.Table;
  picked?: readonly rr.Kind[];
  onPick?: (kind: rr.Kind) => void;
}) {
  return (
    <ul className="grid gap-1.5 sm:grid-cols-2" aria-label="Your next buildings">
      {rr.KINDS.map((kind) => {
        const times = picked.filter((k) => k === kind).length;
        const level = player.mat[kind][times] ?? player.mat[kind][0];
        const spec = level === undefined ? null : rr.specOf(kind, level);
        const body: ReactNode = (
          <>
            <KindIcon kind={kind} className="mt-0.5" />
            <span className="min-w-0 flex-1">
              <span className="flex justify-between gap-2 text-sm font-medium">
                <span>
                  {rr.KIND_NAME[kind]} {level === undefined ? '' : ROMAN[level]}
                </span>
                <span className="num text-xs text-muted">{player.mat[kind].length} left</span>
              </span>
              {level !== undefined && rr.outdated(table, kind, level) ? (
                <span className="text-xs text-muted">River era only. Develop to move on.</span>
              ) : spec ? (
                <TileFacts kind={kind} spec={spec} />
              ) : (
                <span className="text-xs text-muted">All used</span>
              )}
              {onPick && spec?.fixed && (
                <span className="block text-xs text-warn">Must be built</span>
              )}
              {times > 0 && (
                <span className="block text-xs font-medium text-accent">Removes {times}</span>
              )}
            </span>
          </>
        );
        const box = 'flex w-full gap-2 rounded-lg border px-2.5 py-2 text-left';
        return (
          <li key={kind}>
            {onPick ? (
              <button
                type="button"
                disabled={!spec || spec.fixed === true}
                aria-pressed={times > 0}
                onClick={() => {
                  onPick(kind);
                }}
                className={cn(
                  box,
                  'disabled:opacity-50',
                  times > 0 ? 'border-accent bg-accent/8' : 'border-line hover:border-line-strong',
                )}
              >
                {body}
              </button>
            ) : (
              <div className={cn(box, 'border-line')}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Hand({
  cards,
  chosen,
  onPick,
}: {
  cards: readonly rr.Card[];
  /** Positions in the hand that the current action would use. */
  chosen: ReadonlySet<number>;
  onPick: (at: number) => void;
}) {
  return (
    <ul
      className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pt-1 pb-1.5 lg:mx-0 lg:flex-wrap lg:px-0"
      aria-label="Your cards"
    >
      {cards.map((c, i) => {
        const on = chosen.has(i);
        const isTown = c.startsWith('t:') || c === rr.WILD_TOWN;
        const kinds = c.startsWith('i:') ? (c.slice(2).split('+') as rr.Kind[]) : [];
        return (
          <li key={i} className="shrink-0">
            <button
              type="button"
              aria-pressed={on}
              onClick={() => {
                onPick(i);
              }}
              className={cn(
                'flex h-14 w-[88px] flex-col items-start justify-between rounded-lg border bg-card p-1.5 text-left transition-transform',
                on ? '-translate-y-1 border-accent ring-2 ring-accent/40' : 'border-line-strong',
                rr.isWild(c) && 'bg-accent/8',
              )}
            >
              <span className="flex items-center gap-1 text-[10px] text-muted">
                {kinds.map((k) => (
                  <KindIcon key={k} kind={k} className="h-3.5 w-3.5 text-fg" />
                ))}
                {kinds.length === 0 && (rr.isWild(c) ? 'Wild' : isTown ? 'Town' : '')}
              </span>
              <span className="line-clamp-2 text-[11.5px] leading-[1.15] font-medium">
                {rr.cardName(c)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const ROWS = [
  ['river', 'River era'],
  ['links', 'Links'],
  ['tiles', 'Buildings'],
  ['again', 'Level II and up, again'],
  ['bonus', 'Tea bonuses'],
  ['money', 'Money'],
  ['income', 'Income'],
] as const;

/** Shown once, when the river era has been scored and the railway arrives. */
export function RailwayBreak({ table, onGo }: { table: rr.Table; onGo: () => void }) {
  const seats = table.players
    .map((p, i) => ({ i, points: p.river.links + p.river.tiles }))
    .sort((a, b) => b.points - a.points);
  return (
    <div className="space-y-3 py-1" role="status">
      <h2 className="display text-2xl">The railway arrives</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="River era points">
        {seats.map(({ i, points }) => (
          <li key={i} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-2.5 w-2.5 rounded-xs"
              style={{ background: seat(i).color }}
            />
            {seat(i).name} <b className="num font-semibold">{points}</b>
          </li>
        ))}
      </ul>
      <ul className="list-disc space-y-1 pl-5 text-sm">
        <li>Old roads and level I buildings are gone. Level II and up will score again.</li>
        <li>
          A track costs ₹{rr.RAIL_COST} and 1 coal. Lay two for ₹{rr.RAIL_PAIR}, 2 coal and 1 tea.
        </li>
        <li>You may now have several buildings in one town.</li>
      </ul>
      <Button variant="primary" className="w-full" onClick={onGo}>
        Start the railway era
      </Button>
    </div>
  );
}

export function Results({
  result,
  onPlayAgain,
  onExit,
}: {
  result: rr.RiverRailResult;
  onPlayAgain: () => void;
  onExit: () => void;
}) {
  const place = ['', 'You won', 'Second', 'Third', 'Fourth'][result.place] ?? '';
  return (
    <Panel>
      <h2 className="display text-3xl" data-testid="place">
        {place}
      </h2>
      <p className="mt-1 text-sm text-muted">
        <span data-testid="points">{result.points}</span> points
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="num w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-1.5 pr-2 font-medium text-muted">Points from</th>
              {result.ranking.map((i) => (
                <th key={i} className="px-2 text-right font-medium">
                  <span
                    aria-hidden
                    className="mr-1.5 inline-block h-2.5 w-2.5 rounded-xs"
                    style={{ background: seat(i).color }}
                  />
                  {seat(i).name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.filter(
              ([key]) =>
                (key !== 'river' && key !== 'again') || result.scores.some((s) => s[key] !== 0),
            ).map(([key, label]) => (
              <tr key={key} className="border-b border-line">
                <td className="py-1.5 pr-2 text-muted">{label}</td>
                {result.ranking.map((i) => (
                  <td key={i} className="px-2 text-right">
                    {result.scores[i]?.[key] ?? 0}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="font-semibold">
              <td className="py-1.5 pr-2">Total</td>
              {result.ranking.map((i) => (
                <td key={i} className="px-2 text-right">
                  {result.scores[i]?.total ?? 0}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button variant="primary" onClick={onPlayAgain}>
          Play again
        </Button>
        <Button variant="ghost" onClick={onExit}>
          Back
        </Button>
      </div>
    </Panel>
  );
}

/** What a tapped town or market is, when no action is being chosen. */
export function PlaceInfo({ id, table }: { id: string; table: rr.Table }) {
  const market = rr.MARKET.get(id);
  if (market) {
    const buyers = table.buyers.filter((b) => b.market === id);
    return (
      <div className="text-sm">
        <p className="font-medium">{market.name}, market town</p>
        <ul className="mt-1 space-y-0.5 text-muted">
          {buyers.length === 0 && <li>No buyers in this game, but coal can be traded here.</li>}
          {buyers.map((b) => (
            <li key={b.slot}>
              {b.wants.length === 0
                ? 'An empty stall.'
                : `Buys from: ${b.wants.map((k) => rr.KIND_NAME[k].toLowerCase()).join(', ')}. ${
                    b.tea ? `Its tea gives you ${bonusText(market)}.` : 'Its tea is gone.'
                  }`}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const town = rr.TOWN.get(id);
  if (!town) return null;
  return (
    <div className="text-sm">
      <p className="font-medium">{town.name}</p>
      <ul className="mt-1 space-y-0.5 text-muted">
        {town.slots.map((kinds, i) => {
          const t = table.tiles[`${id}:${i}`];
          return (
            <li key={i}>
              {t
                ? `${seat(t.owner).name}: ${rr.KIND_NAME[t.kind]} ${ROMAN[t.level] ?? ''}${
                    t.flipped
                      ? `, scored ${rr.specOf(t.kind, t.level).vp} pts`
                      : t.left > 0
                        ? `, ${t.left} ${t.kind} left`
                        : ', not sold yet'
                  }`
                : `Open space: ${kinds.map((k) => rr.KIND_NAME[k].toLowerCase()).join(' or ')}`}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
