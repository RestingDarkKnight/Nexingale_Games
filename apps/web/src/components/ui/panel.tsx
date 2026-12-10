import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function Panel({ className, ...props }: ComponentPropsWithoutRef<'section'>) {
  return (
    <section
      data-slot="panel"
      className={cn(
        'rounded-2xl border border-line bg-panel p-4 backdrop-blur-sm sm:p-5',
        className,
      )}
      {...props}
    />
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'num text-[11px] font-medium uppercase tracking-[0.18em] text-muted',
        className,
      )}
    >
      {children}
    </p>
  );
}

export function Stat({
  label,
  children,
  tone,
  className,
  testId,
}: {
  label: string;
  children: ReactNode;
  tone?: 'bid' | 'ask' | 'warn' | undefined;
  className?: string;
  testId?: string;
}) {
  return (
    <div
      data-slot="stat"
      className={cn('rounded-xl border border-line bg-panel px-3 py-2.5', className)}
    >
      <Eyebrow>{label}</Eyebrow>
      <div
        data-testid={testId}
        className={cn(
          'num mt-1 text-lg font-semibold',
          tone === 'bid' && 'text-bid',
          tone === 'ask' && 'text-ask',
          tone === 'warn' && 'text-warn',
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="num rounded-md border border-line-strong bg-white/5 px-1.5 py-0.5 text-[11px] text-muted">
      {children}
    </kbd>
  );
}
