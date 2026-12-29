/** The sandpile from above: brighter fields hold more grains, and the last slide is outlined. */
import { useWidth } from '../course/chart';

export function PileBoard({
  side,
  cells,
  slid,
}: {
  side: number;
  cells: readonly number[];
  slid: ReadonlySet<number>;
}) {
  const [frame, W] = useWidth();
  const S = Math.min(W, 380);
  const c = S / side;
  return (
    <figure ref={frame} className="min-w-0">
      <figcaption className="text-sm font-medium">The pile from above</figcaption>
      <p className="mt-1.5 text-xs text-muted">
        The brighter a field, the more grains it holds. Pink fields slipped in the last slide.
      </p>
      <svg
        viewBox={`0 0 ${S} ${S}`}
        width={S}
        className="mx-auto mt-2 block max-w-full"
        role="img"
        aria-label={`A board of ${side} by ${side} fields. ${slid.size} fields slipped in the last slide.`}
      >
        {cells.map((n, i) => (
          <rect
            key={i}
            x={(i % side) * c + 0.5}
            y={Math.floor(i / side) * c + 0.5}
            width={c - 1}
            height={c - 1}
            fill={slid.has(i) ? 'var(--color-ask)' : 'var(--color-accent)'}
            opacity={slid.has(i) ? 0.55 + 0.15 * n : 0.08 + 0.25 * n}
          />
        ))}
      </svg>
    </figure>
  );
}

/** A line of people. Round: thought for themselves. Square: copied. */
export function Line({
  people,
}: {
  people: readonly { readonly choice: boolean; readonly copied: boolean; readonly clue: boolean }[];
}) {
  const [frame, W] = useWidth();
  const across = W < 480 ? 10 : 20;
  const c = Math.min(W / across, 34);
  const rows = Math.ceil(people.length / across);
  return (
    <figure ref={frame} className="min-w-0">
      <figcaption className="text-sm font-medium">The queue, in order</figcaption>
      <p className="mt-1.5 text-xs text-muted">
        Green chose the good place, pink the bad one. Round: followed the own clue. Square: copied.
        The small dot inside is the clue that the person had.
      </p>
      <svg
        viewBox={`0 0 ${c * across} ${c * rows}`}
        width={c * across}
        className="mx-auto mt-3 block max-w-full"
        role="img"
        aria-label={`${people.length} people, ${people.filter((p) => p.choice).length} chose the good place.`}
      >
        {people.map((p, i) => {
          const x = ((i % across) + 0.5) * c;
          const y = (Math.floor(i / across) + 0.5) * c;
          const r = c * 0.38;
          const colour = (good: boolean) => (good ? 'var(--color-bid)' : 'var(--color-ask)');
          return (
            <g key={i}>
              <rect
                x={x - r}
                y={y - r}
                width={2 * r}
                height={2 * r}
                rx={p.copied ? 3 : r}
                fill={colour(p.choice)}
                fillOpacity={0.25}
                stroke={colour(p.choice)}
                strokeWidth="2"
              />
              <circle cx={x} cy={y} r={c * 0.12} fill={colour(p.clue)} />
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
