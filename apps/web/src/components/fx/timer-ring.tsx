/** Countdown ring: drains clockwise, amber under 50%, rose under 20%. */
import { cn } from '@/lib/utils';

interface Props {
  msLeft: number;
  totalMs: number;
  size?: number;
  label?: string;
  className?: string;
}

const TONE = {
  calm: 'var(--color-accent)',
  warn: 'var(--color-warn)',
  urgent: 'var(--color-ask)',
} as const;

export function TimerRing({ msLeft, totalMs, size = 56, label, className }: Props) {
  const left = Math.max(0, msLeft);
  const frac = totalMs > 0 ? Math.min(1, left / totalMs) : 0;
  const tone = frac <= 0.2 ? 'urgent' : frac <= 0.5 ? 'warn' : 'calm';
  const r = size / 2 - 4;
  const c = 2 * Math.PI * r;
  const secs = Math.ceil(left / 1000);
  return (
    <div
      role="timer"
      aria-label={label ?? `${secs} seconds left`}
      data-tone={tone}
      className={cn('relative inline-grid shrink-0 place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="color-mix(in oklab, var(--color-fg) 8%, transparent)"
          strokeWidth={4}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={TONE[tone]}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          className="transition-[stroke-dashoffset,stroke] duration-200 ease-linear"
        />
      </svg>
      <span className={cn('num absolute text-sm font-semibold', tone === 'urgent' && 'text-ask')}>
        {secs}
      </span>
    </div>
  );
}
