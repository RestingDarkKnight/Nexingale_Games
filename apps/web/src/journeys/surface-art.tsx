/** The option price sheet as line art, projected from the real formula. */
import { STRIKE, VOL, bsCall } from './maths';

const W = 420;
const H = 250;
const at = (t: number, s: number): string => {
  const v = bsCall(s, STRIKE, 1 - t, VOL).price;
  const depth = (s - 60) / 80;
  const x = 40 + t * 250 + depth * 95;
  const y = 222 - t * 22 - depth * 62 - v * 2.6;
  return `${x.toFixed(1)},${y.toFixed(1)}`;
};
const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);
const PRICES = steps(40).map((k) => 60 + 80 * k);
const ACROSS = steps(16).map((t) => ({ t, d: PRICES.map((s) => at(t, s)).join(' ') }));
const ALONG = steps(8).map((k) =>
  steps(24)
    .map((t) => at(t, 60 + 80 * k))
    .join(' '),
);

export function SurfaceArt({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} aria-hidden fill="none">
      {ALONG.map((d) => (
        <polyline key={d} points={d} stroke="var(--color-accent)" strokeOpacity="0.3" />
      ))}
      {ACROSS.map(({ t, d }) => (
        <polyline
          key={d}
          points={d}
          stroke="var(--color-accent)"
          strokeOpacity={0.35 + 0.4 * t}
          strokeWidth={t === 1 ? 3 : 1.2}
        />
      ))}
    </svg>
  );
}
