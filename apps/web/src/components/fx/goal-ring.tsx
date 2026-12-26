/** A small ring split into segments, one per round of today's goal; lit segments glow. */

import { cn } from '@/lib/utils';

export function GoalRing({
  done,
  goal,
  size = 22,
  stroke = 3,
  className,
}: {
  done: number;
  goal: number;
  size?: number;
  stroke?: number;
  className?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = goal > 1 ? 0.08 * (c / goal) : 0;
  const seg = c / goal - gap;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={cn('-rotate-90', className)}
      aria-hidden
    >
      {Array.from({ length: goal }, (_, i) => {
        const lit = i < done;
        return (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${seg} ${c - seg}`}
            strokeDashoffset={-i * (seg + gap)}
            style={{
              stroke: lit
                ? 'var(--color-accent)'
                : 'color-mix(in oklab, var(--color-fg) 12%, transparent)',
              transition: `stroke 0.4s ease ${0.1 * i}s`,
            }}
          />
        );
      })}
    </svg>
  );
}
