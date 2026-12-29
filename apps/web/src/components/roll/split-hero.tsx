/** The opening screen of a section: a two-part giant headline with the rolling object between its halves. */
import { Link } from 'react-router';

import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { ROLL_KINDS, type RollKind } from './kinds';
import { Beam, RollStop } from './roll';

export function SplitHero({
  label,
  kind,
  title,
  top,
  bottom,
  size,
  stop,
  meta,
  text,
  action,
  className,
}: {
  label: string;
  kind: RollKind;
  title: string;
  top: string;
  bottom: string;
  /** Headline size, set so the longer half fills the width. */
  size: string;
  /** Height of the object. */
  stop: string;
  meta: readonly string[];
  text: string;
  action: { to: string; label: string } | null;
  className?: string;
}) {
  const headline = cn('display leading-[0.92] whitespace-nowrap', size);
  return (
    <section
      aria-label={label}
      className={cn(
        'relative flex min-h-[calc(100svh-7.5rem)] flex-col justify-between px-4 pb-6 md:min-h-[max(calc(100svh-4.5rem),46vw)] md:px-[3.6%] md:pb-12',
        className,
      )}
    >
      {!className && <Beam />}
      <h2 aria-label={title} className={cn(headline, 'relative')}>
        {top}
      </h2>
      <p className="num relative z-10 mt-6 hidden self-end text-right text-[13px] leading-snug text-muted uppercase md:block">
        {meta.map((m) => (
          <span key={m} className="block">
            {m}
          </span>
        ))}
      </p>
      <div className="pointer-events-none relative flex flex-1 items-center justify-center max-md:-my-[4vw] md:absolute md:inset-0 md:pt-4">
        <div className={cn('max-w-full', stop)} style={{ aspectRatio: ROLL_KINDS[kind].aspect }}>
          <RollStop still={kind} className="h-full w-full" />
        </div>
      </div>
      <div className="relative flex items-end justify-between gap-4">
        <div className="relative z-10 flex flex-col items-start gap-6 md:max-w-[26rem]">
          <p className="hidden text-2xl leading-tight md:block">{text}</p>
          {action && (
            <Link to={action.to} className={buttonVariants({ variant: 'primary', size: 'lg' })}>
              {action.label}
            </Link>
          )}
        </div>
        <p aria-hidden className={cn(headline, 'max-md:text-[13vw]')}>
          {bottom}
        </p>
      </div>
    </section>
  );
}
