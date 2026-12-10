/**
 * One answer: a horizontal slider (log scale for amounts, linear for shares) and a typed box.
 * Either can be used; they stay in step.
 */
import { useId, useState } from 'react';

import { cn } from '@/lib/utils';

import { parseAmount, round2, words } from './amount';

export const INPUT_TEXT = { slide: 'Slide', type: 'or type' } as const;

const STEPS = 1000;

export function AnswerInput({
  label,
  unit,
  scale,
  range,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  scale: 'log' | 'pct';
  /** Powers of ten for log; ignored for pct (0–100). */
  range: readonly [number, number];
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  const id = useId();
  const [text, setText] = useState('');
  const [lo, hi] = range;
  const toSlider = (v: number) =>
    scale === 'pct'
      ? Math.round((v / 100) * STEPS)
      : Math.round(((Math.log10(v) - lo) / (hi - lo)) * STEPS);
  const fromSlider = (k: number) =>
    scale === 'pct' ? Math.round((k / STEPS) * 100) : round2(10 ** (lo + ((hi - lo) * k) / STEPS));
  const pos = value === null ? STEPS / 2 : Math.min(STEPS, Math.max(0, toSlider(value)));
  const shown =
    value === null
      ? '—'
      : scale === 'pct'
        ? `${value}%`
        : `${unit === '₹' ? '₹' : ''}${words(value)}`;

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={`${id}-r`} className="text-sm text-muted">
          {label}
        </label>
        <span className="display num text-2xl text-accent" data-testid="answer-shown">
          {shown}
          {unit !== '₹' && unit !== '%' && value !== null && (
            <span className="ml-1 text-sm text-muted">{unit}</span>
          )}
        </span>
      </div>
      <input
        id={`${id}-r`}
        type="range"
        min={0}
        max={STEPS}
        value={pos}
        aria-label={`${label}: slider`}
        onChange={(e) => {
          const v = fromSlider(Number(e.target.value));
          setText('');
          onChange(scale === 'pct' ? Math.max(1, v) : v);
        }}
        className={cn('w-full accent-[var(--color-accent)]', value === null && 'opacity-60')}
      />
      <input
        aria-label={`${label}: type`}
        inputMode="decimal"
        placeholder={
          scale === 'pct' ? '45' : unit === '₹' ? '2.5k, 1.8 lakh' : '3 lakh, 2 crore, 5e9'
        }
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const v = parseAmount(e.target.value);
          onChange(v === null ? null : scale === 'pct' ? Math.min(100, v) : v);
        }}
        className="num h-11 w-full rounded-xl border border-line-strong bg-black/30 px-3 outline-none focus:border-accent"
      />
    </div>
  );
}
