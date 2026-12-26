/**
 * Infinite horizontal scroller. Ported from Magic UI's Marquee (MIT,
 * github.com/magicuidesign/magicui, listed on 21st.dev); horizontal only.
 */
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface Props extends ComponentPropsWithoutRef<'div'> {
  reverse?: boolean;
  pauseOnHover?: boolean;
  repeat?: number;
  children: ReactNode;
}

export function Marquee({
  className,
  reverse = false,
  pauseOnHover = false,
  repeat = 4,
  children,
  ...props
}: Props) {
  return (
    <div
      {...props}
      className={cn(
        'group flex gap-(--gap) overflow-hidden [--duration:40s] [--gap:1rem]',
        className,
      )}
    >
      {Array.from({ length: repeat }, (_, i) => (
        <div
          key={i}
          aria-hidden={i > 0}
          className={cn(
            'flex shrink-0 animate-marquee flex-row justify-around gap-(--gap)',
            pauseOnHover && 'group-hover:[animation-play-state:paused]',
            reverse && '[animation-direction:reverse]',
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
