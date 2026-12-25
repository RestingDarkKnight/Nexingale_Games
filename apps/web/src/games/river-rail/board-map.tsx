import { riverRail as rr } from '@trading-arena/engine';
import type { KeyboardEvent } from 'react';

import { bonusText, KIND_ICON, ROMAN, seat } from './look';

const S = 28; // building space, in map units

interface Props {
  table: rr.Table;
  /** Places and waterways that answer a tap for the action you are choosing. */
  hotTowns: ReadonlySet<string>;
  hotLines: ReadonlySet<string>;
  /** Town, or line, that the current choice or the latest rival move is about. */
  focus: string | null;
  onTown: (id: string) => void;
  onLine: (id: string) => void;
}

const pointOf = (id: string) => rr.TOWN.get(id) ?? rr.MARKET.get(id) ?? { x: 0, y: 0 };
const onEnter = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fn();
  }
};

/** What a building space shows: the industries it takes, or the building on it. */
function Space({
  x,
  y,
  kinds,
  tile,
}: {
  x: number;
  y: number;
  kinds: readonly rr.Kind[];
  tile: rr.Tile | undefined;
}) {
  if (!tile) {
    const size = kinds.length > 1 ? 11 : 15;
    return (
      <g>
        <rect
          x={x + 1}
          y={y + 1}
          width={S - 2}
          height={S - 2}
          rx={4}
          fill="var(--color-card)"
          stroke="var(--color-line-strong)"
        />
        {kinds.map((k, i) => {
          const Icon = KIND_ICON[k];
          const off = kinds.length > 1 ? (i === 0 ? -5.5 : 5.5) : 0;
          return (
            <Icon
              key={k}
              x={x + S / 2 - size / 2 + off}
              y={y + S / 2 - size / 2 + off}
              width={size}
              height={size}
              stroke="var(--color-muted)"
              strokeWidth={1.8}
              aria-hidden
            />
          );
        })}
      </g>
    );
  }
  const Icon = KIND_ICON[tile.kind];
  const color = seat(tile.owner).color;
  return (
    <g>
      <rect
        x={x + 1}
        y={y + 1}
        width={S - 2}
        height={S - 2}
        rx={4}
        fill={tile.flipped ? color : 'var(--color-card)'}
        stroke={color}
        strokeWidth={2}
      />
      <Icon
        x={x + 4}
        y={y + 4}
        width={13}
        height={13}
        stroke={tile.flipped ? 'var(--color-on-accent)' : color}
        strokeWidth={2.2}
        aria-hidden
      />
      <text
        x={x + S - 4}
        y={y + S - 5}
        textAnchor="end"
        fontSize={8.5}
        fontWeight={700}
        fill={tile.flipped ? 'var(--color-on-accent)' : color}
      >
        {ROMAN[tile.level]}
      </text>
      <text
        x={x + S - 4}
        y={y + 10}
        textAnchor="end"
        fontSize={7.5}
        fontWeight={700}
        fill={tile.flipped ? 'var(--color-on-accent)' : color}
      >
        {seat(tile.owner).initial}
      </text>
      {Array.from({ length: tile.left }, (_, i) => (
        <circle
          key={i}
          cx={x + 5.5 + i * 4}
          cy={y + S - 6}
          r={1.7}
          fill={
            tile.kind === 'coal'
              ? 'var(--color-fg)'
              : tile.kind === 'tea'
                ? 'var(--color-bid)'
                : 'var(--color-ask)'
          }
        />
      ))}
    </g>
  );
}

function tileText(t: rr.Tile): string {
  const what = `${seat(t.owner).name}: ${rr.KIND_NAME[t.kind]} level ${t.level}`;
  return t.flipped ? `${what}, scored` : t.left > 0 ? `${what}, ${t.left} left` : what;
}

export function BoardMap({ table, hotTowns, hotLines, focus, onTown, onLine }: Props) {
  return (
    <svg
      viewBox="0 0 400 632"
      role="group"
      aria-label="Map of Bengal"
      className="block w-full touch-manipulation select-none"
      fontFamily="var(--font-sans)"
    >
      {/* The Ganges and the Hooghly, for a sense of place only. */}
      <g fill="none" stroke="var(--color-info)" strokeLinecap="round" opacity={0.1}>
        <path
          d="M-10 78 C60 100 90 150 170 158 S230 250 300 268 S370 380 410 440"
          strokeWidth={26}
        />
        <path d="M196 172 C176 250 212 330 218 430 S262 540 244 650" strokeWidth={16} />
      </g>

      {rr.LINES.map((l) => {
        const a = pointOf(l.a);
        const b = pointOf(l.b);
        const owner = table.links[l.id];
        const hot = hotLines.has(l.id);
        const line = { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
        return (
          <g key={l.id}>
            {owner === undefined ? (
              <line
                {...line}
                stroke={hot ? 'var(--color-accent)' : 'var(--color-info)'}
                strokeWidth={hot ? 5 : 2}
                strokeDasharray={hot ? '7 5' : '3 4'}
                opacity={hot ? 1 : 0.55}
              />
            ) : (
              <>
                <line {...line} stroke="var(--color-card)" strokeWidth={9} />
                <line {...line} stroke={seat(owner).color} strokeWidth={5} />
              </>
            )}
            {focus === l.id && (
              <line {...line} stroke="var(--color-accent)" strokeWidth={13} opacity={0.35} />
            )}
          </g>
        );
      })}

      {rr.TOWNS.map((t) => {
        const w = t.slots.length * S;
        const box = Math.max(w + 6, 54);
        const x = t.x - w / 2;
        const y = t.y - S / 2;
        const hot = hotTowns.has(t.id);
        const built = t.slots.flatMap((_, i) => {
          const tile = table.tiles[`${t.id}:${i}`];
          return tile ? [tileText(tile)] : [];
        });
        const label = [t.name, hot ? 'can build' : '', ...built].filter(Boolean).join('. ');
        const pick = () => {
          onTown(t.id);
        };
        return (
          <g
            key={t.id}
            role="button"
            tabIndex={0}
            aria-label={label}
            data-hot={hot}
            onClick={pick}
            onKeyDown={onEnter(pick)}
            className="cursor-pointer"
          >
            <rect
              x={t.x - box / 2}
              y={y - 3}
              width={box}
              height={S + 17}
              rx={7}
              fill="var(--color-ink)"
              stroke={hot || focus === t.id ? 'var(--color-accent)' : 'var(--color-line-strong)'}
              strokeWidth={hot || focus === t.id ? 2.5 : 1}
            />
            {t.slots.map((kinds, i) => (
              <Space key={i} x={x + i * S} y={y} kinds={kinds} tile={table.tiles[`${t.id}:${i}`]} />
            ))}
            <text
              x={t.x}
              y={y + S + 10}
              textAnchor="middle"
              fontSize={t.name.length * 5.4 > box ? 8.5 : 9.5}
              fontWeight={600}
              fill="var(--color-fg)"
              stroke="var(--color-ink)"
              strokeWidth={3}
              paintOrder="stroke"
            >
              {t.name}
            </text>
          </g>
        );
      })}

      {rr.MARKETS.map((m) => {
        const buyers = table.buyers.filter((b) => b.market === m.id);
        const n = Math.max(1, buyers.length);
        const w = Math.max(n * S, 52);
        const x = m.x - w / 2;
        const y = m.y - S / 2;
        const wants = buyers
          .map((b) =>
            b.wants.length === 0
              ? 'no buyer'
              : `buys ${b.wants.map((k) => rr.KIND_NAME[k].toLowerCase()).join(', ')}${b.tea ? ' and has tea' : ''}`,
          )
          .join('; ');
        const pick = () => {
          onTown(m.id);
        };
        return (
          <g
            key={m.id}
            role="button"
            tabIndex={0}
            aria-label={`${m.name}, market town. ${wants || 'no buyers in this game'}`}
            onClick={pick}
            onKeyDown={onEnter(pick)}
            className="cursor-pointer"
          >
            <rect
              x={x - 4}
              y={y - 15}
              width={w + 8}
              height={S + 30}
              rx={7}
              fill="var(--color-fg)"
              stroke={focus === m.id ? 'var(--color-accent)' : 'none'}
              strokeWidth={3}
            />
            <text
              x={m.x}
              y={y - 4}
              textAnchor="middle"
              fontSize={10}
              fontWeight={700}
              fill="var(--color-ink)"
            >
              {m.name}
            </text>
            {buyers.map((b, i) => {
              const bx = m.x - (n * S) / 2 + i * S;
              const size = b.wants.length > 1 ? 10 : 15;
              return (
                <g key={b.slot}>
                  <rect
                    x={bx + 1.5}
                    y={y + 1}
                    width={S - 3}
                    height={S - 2}
                    rx={4}
                    fill="var(--color-card)"
                    opacity={b.wants.length === 0 ? 0.25 : 1}
                  />
                  {b.wants.map((k, j) => {
                    const Icon = KIND_ICON[k];
                    const spots = [
                      [-5.5, -5],
                      [5.5, -5],
                      [-5.5, 6],
                    ] as const;
                    const [dx, dy] = b.wants.length > 1 ? (spots[j] ?? [0, 0]) : [0, 0];
                    return (
                      <Icon
                        key={k}
                        x={bx + S / 2 - size / 2 + dx}
                        y={y + S / 2 - size / 2 + dy}
                        width={size}
                        height={size}
                        stroke="var(--color-fg)"
                        strokeWidth={2}
                        aria-hidden
                      />
                    );
                  })}
                  {b.tea && <circle cx={bx + S - 6} cy={y + S - 6} r={3} fill="var(--color-bid)" />}
                </g>
              );
            })}
            <text
              x={m.x}
              y={buyers.length > 0 ? y + S + 10 : y + S / 2 + 3}
              textAnchor="middle"
              fontSize={8}
              fill="var(--color-ink)"
            >
              {buyers.length > 0 ? bonusText(m) : 'No buyers'}
            </text>
          </g>
        );
      })}

      {/* Wide, invisible targets sit on top only while you are choosing a waterway. */}
      {[...hotLines].map((id) => {
        const l = rr.LINE.get(id);
        if (!l) return null;
        const a = pointOf(l.a);
        const b = pointOf(l.b);
        const pick = () => {
          onLine(id);
        };
        return (
          <line
            key={id}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="transparent"
            strokeWidth={26}
            role="button"
            tabIndex={0}
            aria-label={`Link ${rr.placeName(l.a)} and ${rr.placeName(l.b)}`}
            onClick={pick}
            onKeyDown={onEnter(pick)}
            className="cursor-pointer"
          />
        );
      })}
    </svg>
  );
}
