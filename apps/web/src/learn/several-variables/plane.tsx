/** Points on a square plane, with guide lines: for pairs of results. */
import type { ReactNode } from 'react';

import { useWidth } from '../course/chart';

export type XY = readonly [number, number];

export function Plane({
  title,
  points,
  range: [lo, hi],
  xName,
  yName,
  lit = () => false,
  lines = [],
  strip,
  children,
}: {
  title: string;
  points: readonly XY[];
  range: XY;
  xName: string;
  yName: string;
  /** Points to pick out in yellow. */
  lit?: (p: XY) => boolean;
  lines?: readonly { from: XY; to: XY; dash?: boolean; thin?: boolean }[];
  /** A shaded band of x values. */
  strip?: XY;
  children?: ReactNode;
}) {
  const [frame, W] = useWidth();
  const S = Math.min(W, 420);
  const pad = 26;
  const at = (v: number) => pad + ((v - lo) / (hi - lo)) * (S - 2 * pad);
  const up = (v: number) => S - at(v);
  const zero = lo < 0 ? 0 : lo;
  return (
    <figure ref={frame} className="min-w-0">
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <svg
        viewBox={`0 0 ${S} ${S}`}
        width={S}
        className="mx-auto mt-3 block max-w-full"
        role="img"
        aria-label={title}
      >
        {strip && (
          <rect
            x={at(strip[0])}
            width={at(strip[1]) - at(strip[0])}
            y={pad}
            height={S - 2 * pad}
            fill="var(--color-line)"
          />
        )}
        <g stroke="var(--color-line-strong)">
          <line x1={pad} x2={S - pad} y1={up(zero)} y2={up(zero)} />
          <line x1={at(zero)} x2={at(zero)} y1={pad} y2={S - pad} />
        </g>
        {points.map((p, i) =>
          p[0] < lo || p[0] > hi || p[1] < lo || p[1] > hi ? null : (
            <circle
              key={i}
              cx={at(p[0])}
              cy={up(p[1])}
              r={lit(p) ? 3 : 2}
              fill={lit(p) ? 'var(--color-warn)' : 'var(--color-accent)'}
              fillOpacity={lit(p) ? 1 : 0.55}
            />
          ),
        )}
        {lines.map(({ from, to, dash, thin }, i) => (
          <line
            key={i}
            x1={at(from[0])}
            y1={up(from[1])}
            x2={at(to[0])}
            y2={up(to[1])}
            stroke={thin ? 'var(--color-line-strong)' : 'var(--color-warn)'}
            strokeWidth={thin ? 1 : 2.5}
            strokeDasharray={dash ? '6 5' : undefined}
          />
        ))}
        <g fontSize="12" fill="var(--color-muted)">
          <text x={S - pad} y={S - 8} textAnchor="end">
            {xName}
          </text>
          <text x={pad} y={14}>
            {yName}
          </text>
        </g>
        {children}
      </svg>
    </figure>
  );
}
