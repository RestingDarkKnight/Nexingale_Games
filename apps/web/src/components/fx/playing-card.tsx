/** A playing card that flips face-up when revealed. Red suits in rose, black in ink. */
import { AnimatePresence, motion } from 'motion/react';

import { cn } from '@/lib/utils';

interface Props {
  /** "K♠", or null while hidden. */
  label: string | null;
  red?: boolean;
  className?: string;
}

export function PlayingCard({ label, red, className }: Props) {
  return (
    <div className={cn('relative aspect-[5/7] w-14 [perspective:600px] sm:w-16', className)}>
      <AnimatePresence initial={false} mode="wait">
        {label === null ? (
          <motion.div
            key="back"
            aria-label="Hidden card"
            role="img"
            exit={{ rotateY: 90, transition: { duration: 0.18 } }}
            className="absolute inset-0 grid place-items-center rounded-lg border border-line-strong bg-[repeating-linear-gradient(45deg,color-mix(in_oklab,var(--color-accent)_10%,transparent)_0_6px,transparent_6px_12px)] bg-panel-strong"
          >
            <span className="num text-lg text-muted">?</span>
          </motion.div>
        ) : (
          <motion.div
            key="face"
            role="img"
            aria-label={label}
            initial={{ rotateY: -90 }}
            animate={{ rotateY: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className={cn(
              'absolute inset-0 flex flex-col justify-between rounded-lg bg-[#f4f6f8] p-1.5 shadow-[0_6px_24px_-6px_rgb(0_0_0/0.6)]',
              red ? 'text-rose-600' : 'text-zinc-900',
            )}
          >
            <span className="num text-xs leading-none font-bold">{label}</span>
            <span className="num self-center text-xl leading-none font-bold sm:text-2xl">
              {label.slice(-1)}
            </span>
            <span className="num rotate-180 text-xs leading-none font-bold">{label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
