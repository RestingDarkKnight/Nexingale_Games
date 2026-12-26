/**
 * Animated number. Ported from Magic UI's NumberTicker (MIT, github.com/magicuidesign/magicui,
 * listed on 21st.dev). Changes: springs from the previous value instead of only from 0, formats
 * with a caller-supplied function, and keeps the exact value in an sr-only span for screen
 * readers and tests.
 */
import { useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils';

interface Props extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  value: number;
  decimals?: number;
  format?: (n: number) => string;
}

export function NumberTicker({ value, decimals = 0, format, className, ...props }: Props) {
  const fmt = format ?? ((n: number) => n.toFixed(decimals));
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { damping: 40, stiffness: 180 });
  const fmtRef = useRef(fmt);
  useEffect(() => {
    fmtRef.current = fmt;
  });

  useEffect(() => {
    if (reduce) spring.jump(value);
    else mv.set(value);
  }, [mv, spring, value, reduce]);

  useEffect(
    () =>
      spring.on('change', (latest) => {
        if (ref.current) ref.current.textContent = fmtRef.current(latest);
      }),
    [spring],
  );

  return (
    <span className={cn('num inline-block', className)} {...props}>
      <span ref={ref} aria-hidden>
        {fmt(value)}
      </span>
      <span className="sr-only">{fmt(value)}</span>
    </span>
  );
}
