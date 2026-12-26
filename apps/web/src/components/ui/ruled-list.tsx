/** A numbered list with a thin rule above each row: how the Arcade look lists things, in place of cards. */
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { cn } from '@/lib/utils';

export function RuledList({ children, className }: { children: ReactNode; className?: string }) {
  return <ol className={cn('border-b border-line', className)}>{children}</ol>;
}

export function RuledRow({
  n,
  to,
  href,
  meta,
  label,
  children,
}: {
  n: number;
  /** Missing = nothing to open yet. */
  to?: string;
  /** A page outside this app. */
  href?: string;
  /** Right-hand detail: a count, a time or links of its own. */
  meta?: ReactNode;
  label?: string;
  children: ReactNode;
}) {
  const cls = 'flex items-baseline gap-4 py-4 md:gap-5';
  const body = (
    <>
      <span aria-hidden className="num w-7 shrink-0 text-[13px] text-muted">
        {String(n).padStart(2, '0')}
      </span>
      <span className="min-w-0 flex-1 text-lg leading-tight font-medium md:text-2xl">
        {children}
      </span>
      {meta && <span className="num text-right text-[13px] text-muted uppercase">{meta}</span>}
    </>
  );
  return (
    <li className="border-t border-line" aria-label={label}>
      {to ? (
        <Link to={to} className={cn(cls, 'transition-[padding] hover:pl-2')}>
          {body}
        </Link>
      ) : href ? (
        <a href={href} className={cn(cls, 'transition-[padding] hover:pl-2')}>
          {body}
        </a>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}
