/**
 * Animated segmented control (a radio group) with a sliding pill, in the style of the
 * 21st.dev tab/segmented components. Arrow keys move the choice.
 */
import { motion } from 'motion/react';
import { useId, useRef, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

export interface SegmentOption<T> {
  value: T;
  label: string;
  hint?: string;
}

interface Props<T> {
  label: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className,
}: Props<T>) {
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const onKey = (e: KeyboardEvent) => {
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const next = (index + d + options.length) % options.length;
    const o = options[next];
    if (!o) return;
    onChange(o.value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      data-slot="segmented"
      aria-label={label}
      onKeyDown={onKey}
      className={cn(
        'relative inline-flex flex-wrap gap-1 rounded-xl border border-line bg-panel p-1',
        className,
      )}
    >
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            data-slot="segmented-option"
            tabIndex={on ? 0 : -1}
            onClick={() => {
              onChange(o.value);
            }}
            className={cn(
              'relative z-0 shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors',
              on ? 'text-on-accent' : 'text-muted hover:text-fg',
            )}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                data-slot="segmented-pill"
                aria-hidden
                className="absolute inset-0 -z-10 rounded-lg bg-accent shadow-[0_0_24px_-4px_color-mix(in_oklab,var(--color-accent)_60%,transparent)]"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
