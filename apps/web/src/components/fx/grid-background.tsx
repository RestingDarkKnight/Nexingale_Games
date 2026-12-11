/**
 * Faint trading-desk grid with a few cells that light up and fade, like quotes ticking.
 * After Magic UI's AnimatedGridPattern (MIT, github.com/magicuidesign/magicui, listed on
 * 21st.dev), simplified to a fixed cell count with CSS-driven fades.
 */
import { useEffect, useId, useState } from 'react';

import { cn } from '@/lib/utils';

const CELL = 44;
const COLS = 40;
const ROWS = 16;

interface Lit {
  key: number;
  x: number;
  y: number;
  up: boolean;
}

const pick = (key: number): Lit => ({
  key,
  x: Math.floor(Math.random() * COLS),
  y: Math.floor(Math.random() * ROWS),
  up: Math.random() < 0.5,
});

export function GridBackground({ className, cells = 14 }: { className?: string; cells?: number }) {
  const id = useId();
  const [lit, setLit] = useState<Lit[]>(() => Array.from({ length: cells }, (_, i) => pick(i)));

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let n = cells;
    const t = setInterval(() => {
      setLit((l) => [...l.slice(1), pick(n++)]);
    }, 420);
    return () => {
      clearInterval(t);
    };
  }, [cells]);

  return (
    <svg
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_top,#000_35%,transparent_85%)]',
        className,
      )}
    >
      <defs>
        <pattern id={id} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
          <path
            d={`M${CELL} 0H0V${CELL}`}
            fill="none"
            stroke="color-mix(in oklab, var(--color-fg) 7%, transparent)"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      {lit.map((c) => (
        <rect
          key={c.key}
          x={c.x * CELL + 1}
          y={c.y * CELL + 1}
          width={CELL - 1}
          height={CELL - 1}
          className="animate-[cell_3.2s_ease-in-out_forwards]"
          fill={c.up ? 'rgb(52 211 153 / 0.28)' : 'rgb(251 113 133 / 0.22)'}
        />
      ))}
    </svg>
  );
}
