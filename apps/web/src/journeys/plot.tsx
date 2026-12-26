/** One small line chart for a stage's live panel. */
import type { Plot, Tone } from './option-stages';

const W = 264;
const H = 116;
const PAD = { l: 6, r: 6, t: 6, b: 16 };

export const TONE: Record<Tone, string> = {
  stock: 'var(--color-info)',
  option: 'var(--color-accent)',
  strike: 'var(--color-warn)',
  muted: 'color-mix(in oklab, var(--color-muted) 60%, transparent)',
};

export function StagePlot({ plot }: { plot: Plot }) {
  const [x0, x1] = plot.x;
  const [y0, y1] = plot.y;
  const px = (x: number) => PAD.l + ((x - x0) / (x1 - x0)) * (W - PAD.l - PAD.r);
  const py = (y: number) => H - PAD.b - ((y - y0) / (y1 - y0)) * (H - PAD.t - PAD.b);
  const zero = y0 < 0 ? py(0) : H - PAD.b;
  return (
    <figure>
      <figcaption className="mb-1 text-xs text-muted">{plot.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={plot.title}>
        <line x1={PAD.l} x2={W - PAD.r} y1={zero} y2={zero} stroke="var(--color-line-strong)" />
        {plot.cloud?.map(([x, y]) => (
          <circle key={x} cx={px(x)} cy={py(y)} r="2.5" fill="var(--color-info)" />
        ))}
        {plot.lines.map((l, i) => (
          <polyline
            key={i}
            fill="none"
            stroke={TONE[l.tone]}
            strokeWidth={l.tone === 'muted' ? 1.25 : 2}
            strokeLinejoin="round"
            points={l.points.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(' ')}
          />
        ))}
        {plot.dot && (
          <circle
            cx={px(plot.dot[0])}
            cy={py(plot.dot[1])}
            r="4"
            fill="var(--color-fg)"
            stroke="var(--color-card)"
            strokeWidth="1.5"
          />
        )}
        <text x={PAD.l} y={H - 3} fontSize="10" fill="var(--color-muted)" className="num">
          {plot.xLabel}
        </text>
      </svg>
    </figure>
  );
}
