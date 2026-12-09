/**
 * The balloon, the burst shards and the bank lift-off (BALLOON_DESIGN_DECISIONS D11).
 * Pure SVG + motion; every animation sits on its own layer with pointer-events off, so it never
 * blocks the next decision. Honours prefers-reduced-motion.
 */
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';

export type BalloonTone = 'emerald' | 'sky' | 'amber' | 'lime' | 'violet' | 'rose';

const TONES: Record<BalloonTone, { from: string; to: string; glow: string }> = {
  emerald: { from: '#6ee7b7', to: '#047857', glow: 'rgb(52 211 153 / 0.45)' },
  sky: { from: '#7dd3fc', to: '#0369a1', glow: 'rgb(56 189 248 / 0.45)' },
  amber: { from: '#fcd34d', to: '#b45309', glow: 'rgb(251 191 36 / 0.45)' },
  lime: { from: '#d9f99d', to: '#4d7c0f', glow: 'rgb(163 230 53 / 0.45)' },
  violet: { from: '#c4b5fd', to: '#6d28d9', glow: 'rgb(167 139 250 / 0.45)' },
  rose: { from: '#fda4af', to: '#be123c', glow: 'rgb(251 113 133 / 0.45)' },
};

/** Visual scale for k pumps: grows fast at first, then slowly, capped so it stays on screen. */
export function balloonScale(n: number): number {
  return Math.min(2.1, 0.62 + 0.075 * n - 0.0006 * n * n);
}

export function BalloonArt({
  n,
  tone,
  pressure,
  label,
}: {
  n: number;
  tone: BalloonTone;
  /** 0..1 cosmetic gauge (share of the cap), never the burst chance. */
  pressure: number;
  label: string;
}) {
  const id = useId();
  const t = TONES[tone];
  const reduce = useReducedMotion();
  const scale = balloonScale(n);
  return (
    <div className="relative grid h-full w-full place-items-center" role="img" aria-label={label}>
      <motion.div
        className="relative origin-bottom"
        animate={{ scale }}
        transition={
          reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 16, mass: 0.6 }
        }
      >
        <motion.svg
          width="120"
          height="170"
          viewBox="0 0 120 170"
          animate={reduce ? {} : { rotate: [-1.5, 1.5, -1.5], y: [0, -3, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 12px 28px ${t.glow})` }}
        >
          <defs>
            <radialGradient id={`${id}-g`} cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor={t.from} />
              <stop offset="100%" stopColor={t.to} />
            </radialGradient>
          </defs>
          <path
            d="M60 128 C 58 140, 64 150, 58 168"
            stroke="rgb(255 255 255 / 0.35)"
            strokeWidth="1.5"
            fill="none"
          />
          <path
            d="M60 8 C 98 8, 112 42, 108 70 C 104 100, 80 122, 60 126 C 40 122, 16 100, 12 70 C 8 42, 22 8, 60 8 Z"
            fill={`url(#${id}-g)`}
          />
          <path d="M54 125 L 66 125 L 62 132 L 58 132 Z" fill={t.to} />
          <ellipse
            cx="40"
            cy="38"
            rx="11"
            ry="17"
            fill="white"
            opacity="0.28"
            transform="rotate(-22 40 38)"
          />
          <ellipse cx="35" cy="28" rx="3.5" ry="5" fill="white" opacity="0.55" />
        </motion.svg>
      </motion.div>
      <div
        className="pointer-events-none absolute inset-x-6 bottom-1 h-1 overflow-hidden rounded-full bg-white/6"
        aria-hidden
      >
        <motion.div
          className="h-full rounded-full bg-linear-to-r from-accent/60 via-warn/70 to-ask/80"
          animate={{ width: `${Math.round(100 * Math.min(1, pressure))}%` }}
          transition={{ duration: 0.2 }}
        />
      </div>
    </div>
  );
}

/** Shards for a burst, keyed by balloon so each burst plays once. */
export function BurstFx({ burstKey, tone }: { burstKey: string | null; tone: BalloonTone }) {
  const reduce = useReducedMotion();
  const t = TONES[tone];
  return (
    <AnimatePresence>
      {burstKey && (
        <motion.div
          key={burstKey}
          className="pointer-events-none absolute inset-0 grid place-items-center"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.3 : 0.9, delay: 0.25 }}
          aria-hidden
        >
          {!reduce &&
            Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  className="absolute h-3 w-1.5 rounded-sm"
                  style={{ background: i % 2 ? t.from : 'var(--color-ask)' }}
                  initial={{ x: 0, y: 0, rotate: 0, scale: 1 }}
                  animate={{
                    x: Math.cos(a) * 120,
                    y: Math.sin(a) * 120 + 40,
                    rotate: 220,
                    scale: 0.4,
                  }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                />
              );
            })}
          <motion.span
            className="num text-3xl font-black tracking-tight text-ask"
            initial={{ scale: 0.6 }}
            animate={{ scale: 1.15 }}
            transition={{ duration: 0.25 }}
          >
            POP
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Banked: a ghost balloon floats up and the points rise towards the bank counter. */
export function BankFx({
  bankKey,
  points,
  tone,
}: {
  bankKey: string | null;
  points: number;
  tone: BalloonTone;
}) {
  const reduce = useReducedMotion();
  const t = TONES[tone];
  return (
    <AnimatePresence>
      {bankKey && (
        <motion.div
          key={bankKey}
          className="pointer-events-none absolute inset-0 grid place-items-center"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.4, delay: reduce ? 0.2 : 0.7 }}
          aria-hidden
        >
          {!reduce && (
            <motion.span
              className="absolute h-16 w-12 rounded-[50%]"
              style={{ background: `radial-gradient(circle at 35% 30%, ${t.from}, ${t.to})` }}
              initial={{ y: 0, opacity: 0.7 }}
              animate={{ y: -220, opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeIn' }}
            />
          )}
          <motion.span
            className="num text-3xl font-semibold text-bid"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: -60, opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            +{points}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
