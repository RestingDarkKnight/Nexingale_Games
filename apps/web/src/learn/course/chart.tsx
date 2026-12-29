/** A line chart for the sections: axes, a legend, and the values under the pointer or finger. */
import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';

export type Tone = 'main' | 'other' | 'loss' | 'quiet';

/** Lilac, yellow and pink stay apart for colour-blind readers; dashes and the legend help too. */
const INK: Record<Tone, string> = {
  main: 'var(--color-accent)',
  other: 'var(--color-warn)',
  loss: 'var(--color-ask)',
  quiet: 'var(--color-muted)',
};

export type Pt = readonly [number, number];

export interface Series {
  readonly name: string;
  readonly points: readonly Pt[];
  readonly tone: Tone;
  readonly dash?: boolean;
  /** Fill down to zero. */
  readonly fill?: boolean;
}

export interface ChartProps {
  readonly title: string;
  readonly series: readonly Series[];
  readonly x: Pt;
  readonly y: Pt;
  readonly xLabel: string;
  readonly showX?: (x: number) => string;
  readonly showY?: (y: number) => string;
  /** A shaded range between two lines, such as a margin of error. */
  readonly band?: {
    readonly name: string;
    readonly points: readonly (readonly [number, number, number])[];
  };
  readonly mark?: { readonly x: number; readonly label: string };
  /** Each step along x multiplies, for counts that run from tens to thousands. */
  readonly logX?: boolean;
}

/** The drawn width of a chart, so its text stays one size on every screen. */
export function useWidth() {
  const ref = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => {
      if (el.clientWidth > 0) setWidth(el.clientWidth);
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
    };
  }, []);
  return [ref, width] as const;
}

const PAD = { l: 44, r: 14, t: 14, b: 40 };

/** About `want` round numbers across a range. */
export function ticks(lo: number, hi: number, want = 5): readonly number[] {
  const raw = (hi - lo) / want;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5].find((m) => m * mag >= raw) ?? 10) * mag;
  const from = Math.ceil(lo / step - 1e-9);
  const to = Math.floor(hi / step + 1e-9);
  return Array.from({ length: to - from + 1 }, (_, i) =>
    Number(((from + i) * step).toPrecision(12)),
  );
}

const plain = (v: number) => String(v).replace('-', '−');

export function Chart({
  title,
  series,
  x: [x0, x1],
  y: [y0, y1],
  xLabel,
  showX = plain,
  showY = plain,
  band,
  mark,
  logX = false,
}: ChartProps) {
  const clip = useId();
  const [frame, W] = useWidth();
  const H = W < 480 ? 230 : 300;
  const [at, setAt] = useState<number | null>(null);
  const f = logX ? Math.log : (v: number) => v;
  const px = (v: number) => PAD.l + ((f(v) - f(x0)) / (f(x1) - f(x0))) * (W - PAD.l - PAD.r);
  const py = (v: number) => H - PAD.b - ((v - y0) / (y1 - y0)) * (H - PAD.t - PAD.b);
  const xs = series[0]?.points.map((p) => p[0]) ?? [];
  const floor = Math.min(Math.max(0, y0), y1);
  const line = (pts: readonly Pt[]) =>
    pts.map(([a, b]) => `${px(a).toFixed(1)},${py(b).toFixed(1)}`).join(' ');

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    xs.forEach((v, i) => {
      if (Math.abs(px(v) - mx) < Math.abs(px(xs[best] ?? 0) - mx)) best = i;
    });
    setAt(best);
  };
  const here = at === null ? undefined : xs[at];
  const xTicks = logX
    ? Array.from({ length: 9 }, (_, i) => 10 ** i).filter((v) => v >= x0 && v <= x1)
    : ticks(x0, x1, W < 480 ? 4 : 6);
  const named = [
    ...series.map((s) => ({ name: s.name, ink: INK[s.tone], dash: s.dash })),
    ...(band ? [{ name: band.name, ink: 'var(--color-line-strong)', dash: false }] : []),
  ];
  return (
    <figure ref={frame} className="min-w-0">
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <div className="mt-1.5 flex min-h-5 flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {named.length > 1 &&
          named.map((s, i) => {
            const v = at === null ? undefined : series[i]?.points[at]?.[1];
            return (
              <span key={s.name} className="inline-flex items-center gap-1.5">
                <svg width="18" height="6" aria-hidden>
                  <line
                    x1="0"
                    x2="18"
                    y1="3"
                    y2="3"
                    stroke={s.ink}
                    strokeWidth="3"
                    strokeDasharray={s.dash ? '5 3' : undefined}
                  />
                </svg>
                {s.name}
                {v !== undefined && <span className="num text-fg">{showY(v)}</span>}
              </span>
            );
          })}
        {here !== undefined && (
          <span className="num ml-auto text-fg">
            {named.length === 1 && at !== null && `${showY(series[0]?.points[at]?.[1] ?? 0)} at `}
            {showX(here)}
          </span>
        )}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 block w-full touch-pan-y"
        role="img"
        aria-label={`${title}. ${named.map((n) => n.name).join(', ')}, against ${xLabel}.`}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => {
          setAt(null);
        }}
      >
        <clipPath id={clip}>
          <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} />
        </clipPath>
        {ticks(y0, y1, 4).map((v) => (
          <g key={v}>
            <line
              x1={PAD.l}
              x2={W - PAD.r}
              y1={py(v)}
              y2={py(v)}
              stroke={v === 0 ? 'var(--color-line-strong)' : 'var(--color-line)'}
            />
            <text
              x={PAD.l - 8}
              y={py(v) + 4}
              textAnchor="end"
              fontSize="13"
              fill="var(--color-muted)"
              className="num"
            >
              {showY(v)}
            </text>
          </g>
        ))}
        {xTicks.map((v) => (
          <text
            key={v}
            x={px(v)}
            y={H - PAD.b + 17}
            textAnchor={px(v) > W - 24 ? 'end' : 'middle'}
            fontSize="13"
            fill="var(--color-muted)"
            className="num"
          >
            {showX(v)}
          </text>
        ))}
        <text x={W - PAD.r} y={H - 4} textAnchor="end" fontSize="13" fill="var(--color-muted)">
          {xLabel}
        </text>
        <g clipPath={`url(#${clip})`}>
          {band && (
            <polygon
              fill="var(--color-accent)"
              opacity="0.16"
              points={line([
                ...band.points.map(([a, , hi]) => [a, hi] as const),
                ...[...band.points].reverse().map(([a, lo]) => [a, lo] as const),
              ])}
            />
          )}
          {series
            .filter((s) => s.fill)
            .map((s) => (
              <polygon
                key={s.name}
                fill={INK[s.tone]}
                opacity="0.14"
                points={line([
                  [s.points[0]?.[0] ?? 0, floor],
                  ...s.points,
                  [s.points[s.points.length - 1]?.[0] ?? 0, floor],
                ])}
              />
            ))}
          {mark && (
            <line
              x1={px(mark.x)}
              x2={px(mark.x)}
              y1={PAD.t}
              y2={H - PAD.b}
              stroke="var(--color-fg)"
              strokeDasharray="2 4"
            />
          )}
          {series.map((s) => (
            <polyline
              key={s.name}
              fill="none"
              stroke={INK[s.tone]}
              strokeWidth={s.tone === 'quiet' ? 1.75 : 2.5}
              strokeLinejoin="round"
              strokeDasharray={s.dash ? '7 5' : undefined}
              points={line(s.points)}
            />
          ))}
          {here !== undefined && at !== null && (
            <g>
              <line
                x1={px(here)}
                x2={px(here)}
                y1={PAD.t}
                y2={H - PAD.b}
                stroke="var(--color-line-strong)"
              />
              {series.map((s) => {
                const p = s.points[at];
                return (
                  p && (
                    <circle
                      key={s.name}
                      cx={px(p[0])}
                      cy={py(p[1])}
                      r="4.5"
                      fill={INK[s.tone]}
                      stroke="var(--color-card)"
                      strokeWidth="2"
                    />
                  )
                );
              })}
            </g>
          )}
        </g>
        {mark && (
          <text
            x={px(mark.x) + (px(mark.x) > W * 0.75 ? -6 : 6)}
            y={PAD.t + 12}
            fontSize="13"
            textAnchor={px(mark.x) > W * 0.75 ? 'end' : 'start'}
            fill="var(--color-fg)"
          >
            {mark.label}
          </text>
        )}
      </svg>
    </figure>
  );
}
