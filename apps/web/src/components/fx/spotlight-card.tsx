/**
 * Card with a soft light that follows the pointer, and a lit border under it. After Magic UI's
 * MagicCard (MIT, github.com/magicuidesign/magicui, listed on 21st.dev), reduced to CSS
 * variables so it costs no re-renders.
 */
import { useRef, type ComponentPropsWithoutRef, type PointerEvent } from 'react';

import { cn } from '@/lib/utils';

interface Props extends ComponentPropsWithoutRef<'div'> {
  glow?: string;
}

export function SpotlightCard({
  className,
  children,
  glow = 'color-mix(in oklab, var(--color-accent) 12%, transparent)',
  ...props
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--x', `${e.clientX - r.left}px`);
    el.style.setProperty('--y', `${e.clientY - r.top}px`);
  };
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      data-slot="card"
      className={cn(
        'group/spot relative overflow-hidden rounded-2xl border border-line bg-panel [--x:-400px] [--y:-400px]',
        className,
      )}
      style={{ '--glow': glow } as React.CSSProperties}
      {...props}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background:
            'radial-gradient(340px circle at var(--x) var(--y), var(--glow), transparent 70%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100 [mask:linear-gradient(#000,#000)_content-box_exclude,linear-gradient(#000,#000)] p-px"
        style={{
          background:
            'radial-gradient(240px circle at var(--x) var(--y), color-mix(in oklab, var(--color-fg) 35%, transparent), transparent 70%)',
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
