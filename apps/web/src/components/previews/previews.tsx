/**
 * Small animated scenes for the game cards, one per game, so a visitor sees what a game is
 * before opening it. Pure decoration: aria-hidden, no game logic, paused off screen.
 */
import type { GameId } from '@trading-arena/engine';
import { ArrowDown, ArrowUp, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { useTicker } from './use-ticker';

interface PreviewProps {
  still?: boolean;
}

function Stage({
  children,
  className,
  innerRef,
}: {
  children: ReactNode;
  className?: string;
  innerRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={innerRef}
      aria-hidden
      className={cn(
        'relative h-36 overflow-hidden rounded-xl border border-line bg-[radial-gradient(120%_120%_at_50%_0%,color-mix(in_oklab,var(--color-fg)_5%,transparent),transparent_60%)] bg-well',
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- Daily Number */

const DAILY_STEPS = [
  { tiles: ['3', '7', '25', '50', '4'], hi: [] as number[], note: 'make 312' },
  { tiles: ['3', '7', '25', '50', '4'], hi: [2, 1], note: '25 − 7 = 18' },
  { tiles: ['3', '18', '50', '4'], hi: [1, 0], note: '18 × 3 = 54' },
  { tiles: ['54', '50', '4'], hi: [1, 2], note: '50 + 4 = 54 … hmm' },
  { tiles: ['3', '7', '25', '50', '4'], hi: [3, 3], note: '50 × 7 = 350' },
  { tiles: ['350', '3', '25', '4'], hi: [0, 0], note: '350 − 25 − 3×4 = 313' },
];

function DailyPreview({ still }: PreviewProps) {
  const [ref, step] = useTicker(1400, still);
  const s = DAILY_STEPS[step % DAILY_STEPS.length] ?? DAILY_STEPS[0];
  if (!s) return null;
  return (
    <Stage innerRef={ref} className="flex flex-col items-center justify-center gap-3">
      <div className="num rounded-lg border border-accent/40 bg-accent/10 px-3 py-1 text-lg font-semibold text-accent">
        312
      </div>
      <div className="flex gap-1.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {s.tiles.map((t, i) => (
            <motion.span
              key={`${t}-${i}-${step % DAILY_STEPS.length}`}
              layout
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              className={cn(
                'num grid h-9 min-w-9 place-items-center rounded-lg border px-1.5 text-sm font-semibold',
                s.hi.includes(i)
                  ? 'border-info/60 bg-info/15 text-info'
                  : 'border-line-strong bg-panel-strong',
              )}
            >
              {t}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      <motion.p
        key={s.note}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="num text-xs text-muted"
      >
        {s.note}
      </motion.p>
    </Stage>
  );
}

/* ---------------------------------------------------------------- Higher or Lower */

const HL = [
  { from: '7♠', to: 'J♥', call: 'up', red: true },
  { from: 'J♥', to: '4♣', call: 'down', red: false },
  { from: '4♣', to: '9♦', call: 'up', red: true },
  { from: '9♦', to: '2♠', call: 'down', red: false },
] as const;

function MiniCard({ label, red }: { label: string; red?: boolean }) {
  return (
    <div
      className={cn(
        'num flex h-20 w-14 flex-col justify-between rounded-lg bg-[#f4f6f8] p-1.5 text-xs font-bold shadow-[0_6px_20px_-6px_rgb(0_0_0/0.7)]',
        red ? 'text-rose-600' : 'text-zinc-900',
      )}
    >
      <span>{label}</span>
      <span className="self-center text-xl">{label.slice(-1)}</span>
    </div>
  );
}

function HigherLowerPreview({ still }: PreviewProps) {
  const [ref, step] = useTicker(1600, still);
  const r = HL[step % HL.length] ?? HL[0];
  const prevRed = r.from.includes('♥') || r.from.includes('♦');
  return (
    <Stage innerRef={ref} className="flex items-center justify-center gap-4">
      <MiniCard label={r.from} red={prevRed} />
      <motion.div
        key={`call-${step}`}
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={cn(
          'grid h-9 w-9 place-items-center rounded-full border',
          r.call === 'up' ? 'border-bid/50 bg-bid/15 text-bid' : 'border-ask/50 bg-ask/15 text-ask',
        )}
      >
        {r.call === 'up' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
      </motion.div>
      <div className="[perspective:500px]">
        <motion.div
          key={`card-${step}`}
          initial={{ rotateY: 90 }}
          animate={{ rotateY: 0 }}
          transition={{ delay: 0.35, duration: 0.3 }}
        >
          <MiniCard label={r.to} red={r.red} />
        </motion.div>
      </div>
      <span className="num absolute right-3 bottom-2 text-[11px] text-muted">
        streak ×{(step % HL.length) + 1}
      </span>
    </Stage>
  );
}

/* ---------------------------------------------------------------- Price Guess */

const ITEMS = [
  { name: 'Maggi, 70 g', guess: [5, 9, 12, 14], actual: '₹14' },
  { name: 'Passport, 36 pages', guess: [800, 1200, 1400, 1500], actual: '₹1,500' },
  { name: 'Royal Enfield Classic', guess: [150000, 180000, 190000, 193000], actual: '₹1.93 lakh' },
];

function PricePreview({ still }: PreviewProps) {
  const [ref, step] = useTicker(700, still);
  const item = ITEMS[Math.floor(step / 5) % ITEMS.length] ?? ITEMS[0];
  if (!item) return null;
  const k = step % 5;
  const g = item.guess[Math.min(k, 3)] ?? 0;
  const max = (item.guess[3] ?? 1) * 1.6;
  return (
    <Stage innerRef={ref} className="flex flex-col justify-center gap-3 px-5">
      <div className="flex items-center justify-between">
        <span className="rounded-md bg-fg/8 px-2 py-1 text-xs">{item.name}</span>
        <span className="num text-lg font-semibold text-warn">₹{g.toLocaleString('en-IN')}</span>
      </div>
      <div className="relative h-2 rounded-full bg-fg/8">
        <motion.span
          className="absolute -top-1 h-4 w-1 rounded-full bg-warn"
          animate={{ left: `${(100 * g) / max}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        />
      </div>
      <AnimatePresence>
        {k === 4 && (
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="num flex items-center gap-1 text-xs text-bid"
          >
            <Check className="h-3.5 w-3.5" /> actual {item.actual}
          </motion.p>
        )}
      </AnimatePresence>
    </Stage>
  );
}

/* ---------------------------------------------------------------- Balloon */

function BalloonPreview({ still }: PreviewProps) {
  const [ref, step] = useTicker(520, still);
  const k = step % 9; // 0..6 pumps, 7 pop, 8 reset
  const popped = k === 7;
  const size = 34 + Math.min(k, 6) * 9;
  const risk = Math.min(k, 7) / 7;
  return (
    <Stage innerRef={ref} className="flex items-end justify-center gap-6 pb-4">
      <div className="relative grid h-28 w-28 place-items-end justify-center">
        <AnimatePresence mode="wait">
          {popped ? (
            <motion.div
              key="pop"
              className="relative h-20 w-20"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {Array.from({ length: 8 }, (_, i) => (
                <motion.span
                  key={i}
                  className="absolute top-1/2 left-1/2 h-2 w-2 rounded-full bg-ask"
                  initial={{ x: 0, y: 0 }}
                  animate={{
                    x: Math.cos((i / 8) * 2 * Math.PI) * 36,
                    y: Math.sin((i / 8) * 2 * Math.PI) * 36,
                  }}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="balloon"
              className="flex flex-col items-center"
              exit={{ scale: 1.3, opacity: 0 }}
            >
              <motion.div
                className="rounded-[50%_50%_48%_48%] bg-linear-to-br from-ask to-rose-700 shadow-[inset_-6px_-8px_0_rgb(0_0_0/0.18)]"
                animate={{ width: size, height: size * 1.15 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              />
              <span className="h-6 w-px bg-fg/30" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mb-1 w-20 space-y-1.5">
        <p className="num text-[11px] text-muted">pumps {Math.min(k, 7)}</p>
        <div className="h-1.5 overflow-hidden rounded-full bg-fg/10">
          <motion.div
            className="h-full rounded-full bg-linear-to-r from-bid via-warn to-ask"
            animate={{ width: `${risk * 100}%` }}
          />
        </div>
        <p className="num text-[11px] text-muted">{popped ? 'popped!' : 'bank?'}</p>
      </div>
    </Stage>
  );
}

/* ---------------------------------------------------------------- Make Me a Market */

function MarketPreview({ still }: PreviewProps) {
  const [ref, step] = useTicker(900, still);
  const mid = 35 + ((step % 6) - 2) * 0.5;
  const rows = [
    { px: mid + 1.5, q: 2 + (step % 3), side: 'ask' },
    { px: mid + 0.5, q: 4 + ((step + 1) % 3), side: 'ask' },
    { px: mid - 0.5, q: 3 + ((step + 2) % 3), side: 'bid' },
    { px: mid - 1.5, q: 1 + (step % 4), side: 'bid' },
  ] as const;
  return (
    <Stage innerRef={ref} className="px-4 py-3">
      <div className="num flex justify-between text-[10px] text-muted">
        <span>PRICE</span>
        <span>X = Σ 5 cards</span>
        <span>SIZE</span>
      </div>
      {rows.map((r, i) => (
        <div
          key={i}
          className="num relative mt-1 flex justify-between overflow-hidden rounded px-1.5 py-0.5 text-sm"
        >
          <motion.span
            className={cn(
              'absolute inset-y-0 right-0',
              r.side === 'ask' ? 'bg-ask/15' : 'bg-bid/15',
            )}
            animate={{ width: `${r.q * 14}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          />
          <span className={cn('relative', r.side === 'ask' ? 'text-ask' : 'text-bid')}>
            {r.px.toFixed(1)}
          </span>
          <span className="relative text-muted">{r.q}</span>
        </div>
      ))}
    </Stage>
  );
}

/* ---------------------------------------------------------------- Probability */

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [
    [0, 0],
    [2, 2],
  ],
  3: [
    [0, 0],
    [1, 1],
    [2, 2],
  ],
  4: [
    [0, 0],
    [0, 2],
    [2, 0],
    [2, 2],
  ],
  5: [
    [0, 0],
    [0, 2],
    [1, 1],
    [2, 0],
    [2, 2],
  ],
  6: [
    [0, 0],
    [0, 1],
    [0, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
};

function Die({ n, spin }: { n: number; spin: number }) {
  return (
    <motion.div
      key={spin}
      initial={{ rotate: -90, scale: 0.8 }}
      animate={{ rotate: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
      className="grid h-12 w-12 grid-cols-3 grid-rows-3 gap-0.5 rounded-xl bg-[#f4f6f8] p-1.5 shadow-[0_6px_20px_-6px_rgb(0_0_0/0.7)]"
    >
      {Array.from({ length: 9 }, (_, i) => {
        const on = (PIPS[n] ?? []).some(([r, c]) => r * 3 + c === i);
        return (
          <span
            key={i}
            className={cn('m-auto h-1.5 w-1.5 rounded-full', on ? 'bg-zinc-900' : '')}
          />
        );
      })}
    </motion.div>
  );
}

const ROLLS = [
  [4, 6],
  [2, 5],
  [6, 4],
  [3, 3],
  [5, 5],
] as const;

function ProbabilityPreview({ still }: PreviewProps) {
  const [ref, step] = useTicker(1300, still);
  const [a, b] = ROLLS[step % ROLLS.length] ?? ROLLS[0];
  const hit = a + b === 10;
  return (
    <Stage innerRef={ref} className="flex items-center justify-center gap-5">
      <div className="flex gap-2">
        <Die n={a} spin={step * 2} />
        <Die n={b} spin={step * 2 + 1} />
      </div>
      <div className="num text-sm">
        <p className="text-muted">P(sum = 10)</p>
        <p className="text-xl font-semibold text-info">3/36 = 1/12</p>
        <p className={cn('text-xs', hit ? 'text-bid' : 'text-muted')}>
          {a + b}
          {hit ? ' ✓ hit' : ''}
        </p>
      </div>
    </Stage>
  );
}

/* ---------------------------------------------------------------- Mental Math */

const SUMS = [
  { q: '17 × 24', a: '408' },
  { q: '15% of 360', a: '54' },
  { q: '1/8 as %', a: '12.5%' },
  { q: '999 + 487', a: '1486' },
];

function MentalMathPreview({ still }: PreviewProps) {
  const [ref, step] = useTicker(260, still);
  const per = 10;
  const item = SUMS[Math.floor(step / per) % SUMS.length] ?? SUMS[0];
  if (!item) return null;
  const k = step % per;
  const typed = item.a.slice(0, Math.max(0, k - 2));
  const done = typed === item.a;
  return (
    <Stage innerRef={ref} className="flex flex-col items-center justify-center gap-2">
      <p className="num text-2xl font-semibold tracking-tight">{item.q}</p>
      <div
        className={cn(
          'num flex h-10 min-w-28 items-center justify-center rounded-lg border px-3 text-xl transition-colors',
          done ? 'border-bid/60 bg-bid/10 text-bid' : 'border-line-strong bg-well',
        )}
      >
        {typed}
        {!done && <span className="ml-0.5 h-5 w-0.5 animate-blink bg-accent" />}
        {done && <Check className="ml-1 h-4 w-4" />}
      </div>
    </Stage>
  );
}

/* ---------------------------------------------------------------- Coming-soon games */

function Spark({ pts, className }: { pts: number[]; className: string }) {
  const d = pts
    .map((y, i) => `${i === 0 ? 'M' : 'L'}${(i / (pts.length - 1)) * 200} ${y}`)
    .join(' ');
  return <path d={d} fill="none" strokeWidth={2} className={className} />;
}

function EtfPreview() {
  return (
    <Stage className="p-3">
      <svg viewBox="0 0 200 100" className="h-full w-full" preserveAspectRatio="none">
        <Spark pts={[60, 55, 58, 45, 50, 40, 44, 35, 38, 30]} className="stroke-info" />
        <Spark pts={[62, 58, 56, 50, 47, 46, 40, 39, 34, 33]} className="stroke-warn" />
      </svg>
      <span className="num absolute top-2 left-3 text-[10px] text-info">ETF</span>
      <span className="num absolute top-2 right-3 text-[10px] text-warn">NAV</span>
    </Stage>
  );
}

function FermiPreview() {
  return (
    <Stage className="flex flex-col justify-center gap-3 px-5">
      <p className="text-xs text-muted">Piano tuners in Mumbai?</p>
      <div className="num relative flex justify-between text-[10px] text-muted">
        {['10', '10²', '10³', '10⁴', '10⁵'].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <div className="relative h-2 rounded-full bg-fg/8">
        <span className="absolute inset-y-0 left-[30%] w-[28%] rounded-full bg-info/40" />
      </div>
    </Stage>
  );
}

function OddsPreview() {
  return (
    <Stage className="p-3">
      <svg viewBox="0 0 200 100" className="h-full w-full" preserveAspectRatio="none">
        <Spark pts={[90, 85, 80, 82, 70, 64, 66, 52, 44, 30]} className="stroke-bid" />
        <Spark pts={[90, 70, 92, 60, 95, 75, 98, 88, 99, 97]} className="stroke-ask/70" />
      </svg>
      <span className="num absolute top-2 left-3 text-[10px] text-bid">Kelly f* = p − q/b</span>
    </Stage>
  );
}

function RiverRailPreview() {
  return (
    <Stage className="p-3">
      <svg viewBox="0 0 200 100" className="h-full w-full" fill="none">
        <path d="M30 72L82 34L132 62L172 24" className="stroke-line-strong" strokeDasharray="3 4" />
        <path d="M30 72L82 34L132 62" className="stroke-accent" strokeWidth={4} />
        {[
          [30, 72, 'fill-accent'],
          [82, 34, 'fill-accent'],
          [132, 62, 'fill-info'],
          [172, 24, 'fill-panel-strong'],
        ].map(([x, y, c]) => (
          <rect
            key={String(x)}
            x={Number(x) - 9}
            y={Number(y) - 9}
            width={18}
            height={18}
            rx={3}
            className={`stroke-fg/40 ${String(c)}`}
          />
        ))}
      </svg>
    </Stage>
  );
}

export function GamePreview({ id, still }: { id: GameId; still?: boolean }) {
  const p = still === undefined ? {} : { still };
  switch (id) {
    case 'daily_number':
      return <DailyPreview {...p} />;
    case 'higher_lower':
      return <HigherLowerPreview {...p} />;
    case 'price_guess':
    case 'guesstimate':
      return <PricePreview {...p} />;
    case 'balloon_pop':
      return <BalloonPreview {...p} />;
    case 'make_me_a_market':
      return <MarketPreview {...p} />;
    case 'probability_arena':
      return <ProbabilityPreview {...p} />;
    case 'mental_math':
      return <MentalMathPreview {...p} />;
    case 'etf_arbitrage':
      return <EtfPreview />;
    case 'fermi_estimation':
      return <FermiPreview />;
    case 'river_rail':
      return <RiverRailPreview />;
    case 'beat_the_odds':
      return <OddsPreview />;
  }
}
