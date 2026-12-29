/** Two inputs, a model’s answer as colour, and the days as marks. */
import { useMemo } from 'react';

import { useWidth } from '../course/chart';
import type { Sample } from './net';

const CELLS = 26;

export function Field({
  title,
  model,
  days,
}: {
  title: string;
  /** Chance of a rise at two signals between −1 and 1. Keep it stable between renders. */
  model: (a: number, b: number) => number;
  days: readonly Sample[];
}) {
  const [frame, W] = useWidth();
  const S = Math.min(W, 380);
  const cell = S / CELLS;
  const grid = useMemo(
    () =>
      Array.from({ length: CELLS * CELLS }, (_, i) => {
        const [col, row] = [i % CELLS, Math.floor(i / CELLS)];
        return model((2 * (col + 0.5)) / CELLS - 1, 1 - (2 * (row + 0.5)) / CELLS);
      }),
    [model],
  );
  const at = (v: number) => ((v + 1) / 2) * S;
  return (
    <figure ref={frame} className="min-w-0">
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <p className="mt-1.5 text-xs text-muted">
        Shaded: the model says up. Yellow dots rose, pink squares fell.
      </p>
      <svg
        viewBox={`0 0 ${S} ${S}`}
        width={S}
        className="mx-auto mt-2 block max-w-full"
        role="img"
        aria-label={`${title}. ${days.length} days, shaded where the model expects a rise.`}
      >
        <rect width={S} height={S} fill="none" stroke="var(--color-line-strong)" />
        {grid.map((p, i) => (
          <rect
            key={i}
            x={(i % CELLS) * cell}
            y={Math.floor(i / CELLS) * cell}
            width={cell}
            height={cell}
            shapeRendering="crispEdges"
            fill="var(--color-accent)"
            opacity={(p > 0.5 ? 0.2 : 0) + 0.25 * p}
          />
        ))}
        {days.map(({ x, y }, i) =>
          y === 1 ? (
            <circle
              key={i}
              cx={at(x[0] ?? 0)}
              cy={S - at(x[1] ?? 0)}
              r={3.4}
              fill="var(--color-warn)"
            />
          ) : (
            <rect
              key={i}
              x={at(x[0] ?? 0) - 3}
              y={S - at(x[1] ?? 0) - 3}
              width={6}
              height={6}
              fill="var(--color-ask)"
            />
          ),
        )}
      </svg>
    </figure>
  );
}
