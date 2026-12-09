import { ArrowRight, ExternalLink, Flame, Lock, Sparkles, Trophy, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router';

import { BorderBeam } from '@/components/fx/border-beam';
import { GridBackground } from '@/components/fx/grid-background';
import { Marquee } from '@/components/fx/marquee';
import { NumberTicker } from '@/components/fx/number-ticker';
import { SpotlightCard } from '@/components/fx/spotlight-card';
import { GAME_ICONS } from '@/components/shell/game-icon';
import { buttonVariants } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/panel';
import { CLASSIC_SITE, GAMES, type GameInfo } from '@/lib/games';
import { levelFor, streak, useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

const TAPE = [
  ['E[X]', 'linearity'],
  ['P(A|B)', 'Bayes'],
  ['σ√n', 'scaling'],
  ['f* = p − q/b', 'Kelly'],
  ['bid / ask', 'spread'],
  ['NAV', 'arbitrage'],
  ['1/e', 'secretary'],
  ['80 in 8', 'mental math'],
  ['10^x', 'Fermi'],
  ['H(n)·n', 'coupon collector'],
] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.05 * i, duration: 0.45 } }),
};

export function HomePage() {
  return (
    <>
      <Hero />
      <Tape />
      <Desk />
      <Hub />
    </>
  );
}

function Hero() {
  return (
    <section className="relative -mx-4 overflow-hidden px-4 pt-14 pb-10 sm:-mx-6 sm:px-6 sm:pt-20">
      <GridBackground />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
      />
      <motion.div initial="hidden" animate="show" className="relative max-w-2xl">
        <motion.div
          custom={0}
          variants={fadeUp}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs text-muted"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bid opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-bid" />
          </span>
          Practice build · no real money, ever
        </motion.div>
        <motion.h1
          custom={1}
          variants={fadeUp}
          className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-6xl"
        >
          Play the market.{' '}
          <span className="bg-linear-to-r from-accent via-bid to-info bg-clip-text text-transparent">
            Master the mind.
          </span>
        </motion.h1>
        <motion.p
          custom={2}
          variants={fadeUp}
          className="mt-4 max-w-xl text-base text-muted sm:text-lg"
        >
          Short, sharp games for the maths behind trading: market making, probability and speed
          arithmetic. Built for quant interviews, scored on skill, not luck.
        </motion.p>
        <motion.div custom={3} variants={fadeUp} className="mt-7 flex flex-wrap gap-3">
          <Link
            to="/play/make_me_a_market"
            className={buttonVariants({ variant: 'primary', size: 'lg' })}
          >
            Make a market <ArrowRight className="h-4 w-4" />
          </Link>
          <a href="#games" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
            Browse games
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Tape() {
  return (
    <div
      className="-mx-4 border-y border-line bg-black/30 py-2.5 sm:-mx-6"
      aria-label="Concepts you will practise"
    >
      <Marquee pauseOnHover className="[--duration:45s] [--gap:2.5rem]">
        {TAPE.map(([sym, name], i) => (
          <span key={sym} className="num flex items-center gap-2 text-sm">
            <span className="font-semibold text-fg">{sym}</span>
            <span className={i % 3 === 1 ? 'text-ask' : 'text-bid'}>{i % 3 === 1 ? '▼' : '▲'}</span>
            <span className="text-muted">{name}</span>
          </span>
        ))}
      </Marquee>
    </div>
  );
}

function Desk() {
  const { progress } = useProgress();
  const plays = Object.values(progress.games).reduce((n, g) => n + g.plays, 0);
  const lvl = levelFor(progress.xp);
  const days = streak(progress.days, new Date());
  return (
    <section aria-label="Your desk" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <DeskStat icon={<Zap className="h-4 w-4 text-accent" />} label="XP" value={progress.xp} />
      <DeskStat icon={<Trophy className="h-4 w-4 text-warn" />} label="Level" value={lvl.level}>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${(100 * lvl.into) / lvl.needed}%` }}
            transition={{ duration: 0.8 }}
          />
        </div>
      </DeskStat>
      <DeskStat icon={<Flame className="h-4 w-4 text-ask" />} label="Day streak" value={days} />
      <DeskStat icon={<Sparkles className="h-4 w-4 text-info" />} label="Sessions" value={plays} />
    </section>
  );
}

function DeskStat({
  icon,
  label,
  value,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  children?: React.ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-center gap-2">
        {icon}
        <Eyebrow>{label}</Eyebrow>
      </div>
      <NumberTicker value={value} className="mt-2 text-2xl font-semibold" />
      {children}
    </div>
  );
}

function Hub() {
  return (
    <section id="games" aria-label="Games" className="mt-12 scroll-mt-20">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <Eyebrow>The arena</Eyebrow>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Pick a desk</h2>
        </div>
        <Link to="/progress" className="text-sm text-muted hover:text-fg">
          Your progress →
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((g, i) => (
          <GameCard key={g.id} game={g} flagship={i === 0} index={i} />
        ))}
      </div>
    </section>
  );
}

function GameCard({ game, flagship, index }: { game: GameInfo; flagship: boolean; index: number }) {
  const Icon = GAME_ICONS[game.id];
  const { progress } = useProgress();
  const best = progress.games[game.id]?.best;
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            'grid h-11 w-11 place-items-center rounded-xl border',
            game.playable
              ? 'border-accent/30 bg-accent/10 text-accent'
              : 'border-line bg-white/5 text-muted',
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        {game.playable ? (
          best !== undefined ? (
            <span className="num rounded-full border border-line px-2 py-0.5 text-xs text-muted">
              best {Number.isInteger(best) ? best : best.toFixed(2)}
            </span>
          ) : (
            <span className="rounded-full border border-bid/30 bg-bid/10 px-2 py-0.5 text-xs text-bid">
              {flagship ? 'Flagship' : 'Live'}
            </span>
          )
        ) : (
          <span className="flex items-center gap-1 text-xs text-muted">
            <Lock className="h-3 w-3" /> Coming to the arena
          </span>
        )}
      </div>
      <h3 className={cn('mt-4 font-semibold tracking-tight', flagship ? 'text-2xl' : 'text-lg')}>
        {game.name}
      </h3>
      <p className="mt-1.5 text-sm text-muted">{game.tagline}</p>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {game.skills.map((s) => (
          <span key={s} className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-muted">
            {s}
          </span>
        ))}
        <span className="num ml-auto text-xs text-muted">{game.minutes}</span>
      </div>
    </>
  );
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 + 0.05 * index, duration: 0.4 }}
      className={cn(flagship && 'sm:col-span-2 lg:row-span-2')}
    >
      <SpotlightCard className={cn('h-full', !game.playable && 'opacity-70')}>
        {flagship && <BorderBeam size={120} duration={9} />}
        {game.playable ? (
          <Link
            to={`/play/${game.id}`}
            className={cn(
              'block h-full p-5 transition-transform hover:-translate-y-0.5',
              flagship && 'sm:p-7',
            )}
          >
            {body}
            {flagship && <FlagshipPreview />}
          </Link>
        ) : (
          <div className="p-5">
            {body}
            {game.classicPath && (
              <a
                href={CLASSIC_SITE + game.classicPath}
                className="mt-3 inline-flex items-center gap-1 text-xs text-muted underline-offset-2 hover:text-fg hover:underline"
              >
                Try the classic version <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}
      </SpotlightCard>
    </motion.article>
  );
}

/** A tiny live-looking order book for the flagship card. */
function FlagshipPreview() {
  const rows = [
    { px: '36.5', q: 3, side: 'ask' },
    { px: '36.0', q: 5, side: 'ask' },
    { px: '35.0', q: 4, side: 'bid' },
    { px: '34.5', q: 2, side: 'bid' },
  ] as const;
  return (
    <div className="mt-6 hidden rounded-xl border border-line bg-black/30 p-3 sm:block" aria-hidden>
      <div className="num flex justify-between text-[11px] text-muted">
        <span>PRICE</span>
        <span>SIZE</span>
      </div>
      {rows.map((r, i) => (
        <motion.div
          key={r.px}
          className="num relative mt-1 flex justify-between overflow-hidden rounded px-1 text-sm"
          animate={{ opacity: [0.75, 1, 0.75] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.3 }}
        >
          <span
            className={cn(
              'absolute inset-y-0 right-0',
              r.side === 'ask' ? 'bg-ask/15' : 'bg-bid/15',
            )}
            style={{ width: `${r.q * 16}%` }}
          />
          <span className={cn('relative', r.side === 'ask' ? 'text-ask' : 'text-bid')}>{r.px}</span>
          <span className="relative text-muted">{r.q}</span>
        </motion.div>
      ))}
      <div className="num mt-2 text-center text-xs text-muted">X = Σ 5 cards · spread 1.0</div>
    </div>
  );
}
