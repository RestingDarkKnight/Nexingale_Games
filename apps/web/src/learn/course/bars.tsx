/** Bars for the chances of whole-number results: 0, 1, 2 and so on, or from `from`. */
import { useWidth } from './chart';

export function Bars({
  title,
  values,
  show,
  lit = () => true,
  from = 0,
  top,
}: {
  title: string;
  values: readonly number[];
  show: (v: number) => string;
  /** Which bars belong to the event in question. */
  lit?: (k: number) => boolean;
  from?: number;
  /** Fixes the height of the axis, so bars can be compared as a slider moves. */
  top?: number;
}) {
  const [frame, W] = useWidth();
  const H = 200;
  const w = W / values.length;
  const max = top ?? Math.max(...values);
  const best = values.indexOf(Math.max(...values)) + from;
  const every = Math.ceil(24 / w);
  return (
    <figure ref={frame}>
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <svg
        viewBox={`0 0 ${W} ${H + 22}`}
        className="mt-3 block w-full"
        role="img"
        aria-label={`${title}. Most likely: ${best}, at ${show(values[best - from] ?? 0)}.`}
      >
        {values.map((v, i) => {
          const h = Math.min(v / max, 1) * (H - 20);
          const k = i + from;
          return (
            <g key={k}>
              <rect
                x={i * w + Math.min(w * 0.1, 2)}
                width={w - 2 * Math.min(w * 0.1, 2)}
                y={H - h}
                height={h}
                rx="2"
                fill={lit(k) ? 'var(--color-accent)' : 'var(--color-line-strong)'}
              >
                <title>{`${k}: ${show(v)}`}</title>
              </rect>
              {w >= 44 && (
                <text
                  x={(i + 0.5) * w}
                  y={H - h - 5}
                  textAnchor="middle"
                  fontSize="11"
                  fill="var(--color-muted)"
                  className="num"
                >
                  {show(v)}
                </text>
              )}
              {i % every === 0 && (
                <text
                  x={(i + 0.5) * w}
                  y={H + 16}
                  textAnchor="middle"
                  fontSize="12"
                  fill="var(--color-muted)"
                  className="num"
                >
                  {String(k).replace('-', '−')}
                </text>
              )}
            </g>
          );
        })}
        <line x1="0" x2={W} y1={H} y2={H} stroke="var(--color-line-strong)" />
      </svg>
    </figure>
  );
}
