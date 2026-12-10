/** Small shared pieces for the Desk screens. */
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { cn } from '@/lib/utils';

export function BackBar({ to, label, right }: { to: string; label: string; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 pt-4 pb-2 sm:pt-6">
      <Link
        to={to}
        aria-label={`Back to ${label}`}
        className="grid h-9 w-9 place-items-center rounded-xl border border-line text-muted transition-colors hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>
      <span className="num text-[11px] tracking-[0.18em] text-muted uppercase">{label}</span>
      <div className="ml-auto flex items-center gap-2">{right}</div>
    </div>
  );
}

/** The big display title: the one place a screen gets the brand face. */
export function Display({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1 className={cn('font-display text-3xl font-semibold tracking-tight sm:text-4xl', className)}>
      {children}
    </h1>
  );
}

export function LevelDots({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="flex gap-0.5" aria-label={`Level ${level} of 3`}>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn('h-1.5 w-1.5 rounded-full', i <= level ? 'bg-accent' : 'bg-white/10')}
        />
      ))}
    </span>
  );
}

export function Chip({
  on,
  children,
  onClick,
}: {
  on: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
        on ? 'border-accent/50 bg-accent/15 text-accent' : 'border-line text-muted hover:text-fg',
      )}
    >
      {children}
    </button>
  );
}
