/** Live miniatures for the subject cards: computed from the same maths as the pages. */
import { useEffect, useRef, useState } from 'react';

import { DELTA0, soldCall } from './hedging/maths';
import { ROWS, roughHeight } from './volatility/space';

const W = 480;
const H = 208;

/** Seconds since the card appeared; frozen for readers who prefer less motion, and off screen. */
function useClock() {
  const ref = useRef<SVGSVGElement>(null);
  const [t, setT] = useState(1.2);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let last = 0;
    let seen = false;
    const watch = new IntersectionObserver(([e]) => {
      seen = e?.isIntersecting ?? false;
    });
    if (ref.current) watch.observe(ref.current);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!seen || now - last < 33) return;
      const dt = last ? Math.min(now - last, 100) / 1000 : 0;
      last = now;
      setT((x) => x + dt);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
    };
  }, []);
  return { ref, t };
}

const line = (n: number, f: (x: number) => readonly [number, number]) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = f(i / n);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

/** The profit of a sold call as its hedge swings from none to delta and back. */
export function HedgeArt({ className }: { className?: string }) {
  const { ref, t } = useClock();
  const now = 0.5 - 0.5 * Math.cos(t * 0.7);
  const rows = 9;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden>
      {Array.from({ length: rows }, (_, r) => {
        const h = (r / (rows - 1)) * DELTA0;
        const lit = Math.max(0, 1 - Math.abs(r / (rows - 1) - now) * 5);
        const shift = (rows - 1 - r) * 13;
        return (
          <polyline
            key={r}
            fill="none"
            stroke={lit > 0.05 ? 'var(--color-accent)' : 'var(--color-info)'}
            strokeOpacity={0.3 + 0.7 * lit}
            strokeWidth={1.2 + 2 * lit}
            points={line(50, (x) => [
              30 + x * 310 + shift,
              82 + r * 11 - soldCall(76 + x * 48, h) * 3.1,
            ])}
          />
        );
      })}
    </svg>
  );
}

/** Rough to smooth, front to back, slowly zooming. */
export function VolArt({ className }: { className?: string }) {
  const { ref, t } = useClock();
  const zoom = 0.5 - 0.5 * Math.cos(t * 0.25);
  const rows = ROWS.filter((_, i) => i % 2 === 0).reverse();
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden>
      {rows.map((h, r) => {
        const front = r === rows.length - 1;
        return (
          <polyline
            key={h}
            fill="none"
            stroke={front ? 'var(--color-accent)' : 'var(--color-info)'}
            strokeOpacity={front ? 1 : 0.3 + (r / rows.length) * 0.5}
            strokeWidth={front ? 2 : 1.2}
            strokeLinejoin="round"
            points={line(110, (x) => [
              30 + x * 330 + (rows.length - 1 - r) * 11,
              46 + r * 14 - Math.max(-1.3, Math.min(1.3, roughHeight(h, zoom, x))) * 20,
            ])}
          />
        );
      })}
    </svg>
  );
}
