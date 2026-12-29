/** Controls and small charts shared by the desks: a slider, a row of facts, outcomes, one future. */
import { CALLS } from './hedge';
import { STRIKE } from './maths';

export const money = (x: number) =>
  `${x < -0.5 ? '−' : ''}₹${Math.abs(Math.round(x)).toLocaleString('en-IN')}`;

export function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className="num shrink-0 whitespace-nowrap">{value}</dd>
    </div>
  );
}

export function Slider({
  label,
  shown,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  shown: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between">
        <span className="text-muted">{label}</span>
        <span className="num">{shown}</span>
      </span>
      <input
        type="range"
        className="mt-2 h-6 w-full accent-accent"
        aria-label={label}
        aria-valuetext={shown}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          onChange(Number(e.target.value));
        }}
      />
    </label>
  );
}

const HIST = { bins: 50, w: 500, h: 170 };

export interface Axis {
  readonly lo: number;
  readonly hi: number;
  /** Distance between the printed amounts. */
  readonly step: number;
}

export function Histogram({
  values,
  mean,
  axis,
}: {
  values: readonly number[];
  mean: number;
  axis: Axis;
}) {
  const { bins, w, h } = HIST;
  const { lo, hi, step } = axis;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  const counts = new Array<number>(bins).fill(0);
  for (const v of values) {
    // The end bars hold everything beyond the axis.
    const b = Math.min(bins - 1, Math.max(0, Math.floor(((v - lo) / (hi - lo)) * bins)));
    counts[b] = (counts[b] ?? 0) + 1;
  }
  const top = Math.max(...counts);
  const x = (v: number) => ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * w;
  return (
    <svg
      viewBox={`0 0 ${w} ${h + 18}`}
      className="mt-3 block w-full"
      role="img"
      aria-label={`Histogram of profit. Average ${money(mean)}.`}
    >
      {counts.map((c, i) => {
        const height = (c / top) * (h - 10);
        const right = lo + ((i + 1) * (hi - lo)) / bins;
        return (
          <rect
            key={i}
            x={(i * w) / bins + 0.75}
            y={h - height}
            width={w / bins - 1.5}
            height={height}
            rx="1"
            fill={right > 0 ? 'var(--color-bid)' : 'var(--color-ask)'}
          />
        );
      })}
      <line x1="0" x2={w} y1={h} y2={h} stroke="var(--color-line-strong)" />
      <line x1={x(mean)} x2={x(mean)} y1="0" y2={h} stroke="var(--color-fg)" strokeWidth="1.5" />
      {/* Long scales label every other tick, counted back from the end, so they never touch. */}
      {ticks.map((v, i) => (
        <text
          key={v}
          x={x(v)}
          y={h + 14}
          fontSize="11"
          textAnchor={v === lo ? 'start' : v === hi ? 'end' : 'middle'}
          fill="var(--color-muted)"
          className="num"
        >
          {(ticks.length - 1 - i) % (ticks.length > 7 ? 2 : 1) === 0 && money(v)}
        </text>
      ))}
    </svg>
  );
}

/** Share price as a line, shares held as bars beneath it. */
export function Track({
  label,
  prices,
  held,
  robot,
  span,
}: {
  label: string;
  prices: readonly number[];
  held: readonly number[];
  robot?: readonly number[];
  span: number;
}) {
  const w = 500;
  const top = 120;
  const base = 190;
  const lo = Math.min(80, ...prices);
  const hi = Math.max(120, ...prices);
  const x = (i: number) => 6 + (i / span) * (w - 12);
  const y = (s: number) => 8 + ((hi - s) / (hi - lo)) * (top - 16);
  const bar = (w - 12) / span;
  const now = prices.length - 1;
  return (
    <svg
      viewBox={`0 0 ${w} ${base + 4}`}
      className="mt-3 block w-full"
      role="img"
      aria-label={label}
    >
      <line
        x1="0"
        x2={w}
        y1={y(STRIKE)}
        y2={y(STRIKE)}
        stroke="var(--color-warn)"
        strokeDasharray="4 4"
      />
      <text x={w - 4} y={y(STRIKE) - 4} fontSize="11" textAnchor="end" fill="var(--color-muted)">
        strike
      </text>
      {held.map((q, i) =>
        i < span ? (
          <rect
            key={i}
            x={x(i) + bar * 0.1}
            width={bar * 0.8}
            y={base - (q / CALLS) * 55}
            height={(q / CALLS) * 55}
            fill="color-mix(in oklab, var(--color-accent) 45%, transparent)"
          />
        ) : null,
      )}
      {robot?.map((q, i) => (
        <line
          key={i}
          x1={x(i)}
          x2={x(i) + bar}
          y1={base - (q / CALLS) * 55}
          y2={base - (q / CALLS) * 55}
          stroke="var(--color-fg)"
          strokeWidth="2"
        />
      ))}
      <line x1="0" x2={w} y1={base} y2={base} stroke="var(--color-line-strong)" />
      <polyline
        fill="none"
        stroke="var(--color-info)"
        strokeWidth="2"
        strokeLinejoin="round"
        points={prices.map((s, i) => `${x(i).toFixed(1)},${y(s).toFixed(1)}`).join(' ')}
      />
      <circle cx={x(now)} cy={y(prices[now] ?? STRIKE)} r="4" fill="var(--color-fg)" />
    </svg>
  );
}
