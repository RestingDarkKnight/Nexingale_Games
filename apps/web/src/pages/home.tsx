import { ArrowRight, ExternalLink, Flame, Lock, Snowflake, Trophy, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router';

import { BorderBeam } from '@/components/fx/border-beam';
import { GoalRing } from '@/components/fx/goal-ring';
import { NumberTicker } from '@/components/fx/number-ticker';
import { SpotlightCard } from '@/components/fx/spotlight-card';
import { GamePreview } from '@/components/previews/previews';
import { buttonVariants } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { dailyStatus } from '@/games/daily-number/daily-store';
import { CLASSIC_SITE, gamesFor, type GameInfo, type Track } from '@/lib/games';
import { levelFor, streakInfo, useProgress } from '@/lib/progress';
import { homeLayout, todayVariant, type HomeLayout, type TodayVariant } from '@/lib/theme';
import { useTrack } from '@/lib/track';
import { cn } from '@/lib/utils';

export { useTrack } from '@/lib/track';

const TRACKS = [
  { value: 'play', label: 'Play' },
  { value: 'prep', label: 'Prep' },
] as const;

export function HomePage() {
  const [track, setTrack] = useTrack();
  return (
    <div className="pt-5 sm:pt-8">
      <TodayCard track={track} />
      <Hub track={track} onTrack={setTrack} />
    </div>
  );
}

function greeting(d: Date): string {
  const h = d.getHours();
  return h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

/** The first thing on the page: today's goal, streak, XP and the one next action. */
function TodayCard({ track }: { track: Track }) {
  const { progress } = useProgress();
  const now = new Date();
  const info = streakInfo(progress, now);
  const lvl = levelFor(progress.xp);
  const daily = dailyStatus(now);
  const done = Math.min(info.todayRounds, info.goal);
  const left = info.goal - done;
  const cta =
    track === 'play'
      ? {
          to: '/play/daily_number',
          label: daily.done
            ? `Daily #${daily.number} solved · see result`
            : `Today's puzzle #${daily.number}`,
        }
      : { to: '/play/make_me_a_market', label: 'Make a market' };
  const variant = todayVariant();
  const headline = info.todayMet
    ? 'Goal done. Streak safe for today.'
    : left === info.goal
      ? `Play ${info.goal} rounds to keep your streak.`
      : `${left} more round${left === 1 ? '' : 's'} to keep your streak.`;
  if (variant !== 'hero') {
    return (
      <TodayCompact
        variant={variant}
        eyebrow={`${greeting(now)} · ${track === 'play' ? 'Play' : 'Prep'}`}
        headline={headline}
        done={done}
        goal={info.goal}
        cta={cta}
        streak={info.days}
        streakLit={info.todayMet}
        freeze={info.freezeReady}
        xp={progress.xp}
        level={lvl.level}
      />
    );
  }
  return (
    <motion.section
      aria-label="Today"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl border border-line bg-panel p-5 sm:p-7"
    >
      <BorderBeam
        size={140}
        duration={10}
        colorFrom="var(--color-info)"
        colorTo="var(--color-accent)"
      />
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute -top-32 -right-24 h-72 w-72 rounded-full blur-3xl',
          track === 'play' ? 'bg-info/15' : 'bg-accent/12',
        )}
      />
      <div className="relative grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-4 [grid-template-areas:'ring_text'_'cta_cta'_'stats_stats'] sm:grid-cols-[auto_1fr_15rem] sm:gap-x-6 sm:gap-y-3 sm:[grid-template-areas:'ring_text_stats'_'ring_cta_stats']">
        <div className="relative grid h-20 w-20 place-items-center [grid-area:ring] sm:h-28 sm:w-28">
          <GoalRing done={done} goal={info.goal} size={112} stroke={9} className="h-full w-full" />
          <div className="absolute text-center">
            <p className="num text-2xl font-semibold sm:text-3xl">
              {done}
              <span className="text-base text-muted sm:text-lg">/{info.goal}</span>
            </p>
            <p className="hidden text-[11px] text-muted sm:block">rounds</p>
          </div>
        </div>
        <div className="min-w-0 [grid-area:text] sm:self-end">
          <Eyebrow>
            {greeting(now)} · {track === 'play' ? 'Play' : 'Prep'}
          </Eyebrow>
          <h1 className="mt-1 text-lg leading-snug font-semibold tracking-tight text-balance sm:text-3xl">
            {info.todayMet
              ? 'Goal done. Streak safe for today.'
              : left === info.goal
                ? `Play ${info.goal} rounds to keep your streak.`
                : `${left} more round${left === 1 ? '' : 's'} to keep your streak.`}
          </h1>
          <p className="sr-only">
            {done} of {info.goal} rounds today
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 [grid-area:cta] sm:self-start">
          <Link
            to={cta.to}
            className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'w-full sm:w-auto')}
          >
            {cta.label} <ArrowRight className="h-4 w-4" />
          </Link>
          <span className="hidden text-xs text-muted sm:inline">
            {track === 'play'
              ? 'One try a day, same puzzle for everyone'
              : 'The flagship · 3–5 min'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 [grid-area:stats] sm:grid-cols-1">
          <Mini
            label="Day streak"
            icon={<Flame className={cn('h-4 w-4', info.todayMet ? 'text-ask' : 'text-muted')} />}
            note={
              info.freezeReady ? (
                <Snowflake className="h-3 w-3 text-info" aria-label="Freeze ready" />
              ) : null
            }
          >
            <NumberTicker value={info.days} />
          </Mini>
          <Mini label="XP" icon={<Zap className="h-4 w-4 text-accent" />}>
            <NumberTicker value={progress.xp} />
          </Mini>
          <Mini label="Level" icon={<Trophy className="h-4 w-4 text-warn" />}>
            <NumberTicker value={lvl.level} />
          </Mini>
        </div>
      </div>
    </motion.section>
  );
}

function Mini({
  label,
  icon,
  note,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  note?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-col items-center gap-1 rounded-xl border border-line bg-black/20 px-2 py-2.5 sm:flex-row sm:gap-3 sm:px-3"
    >
      {icon}
      <span className="num text-lg font-semibold sm:order-last sm:ml-auto">{children}</span>
      <span className="flex items-center gap-1 text-[11px] text-muted">
        {label}
        {note}
      </span>
    </div>
  );
}

function Hub({ track, onTrack }: { track: Track; onTrack: (t: Track) => void }) {
  const games = gamesFor(track);
  const layout = homeLayout();
  return (
    <section id="games" aria-label="Games" className="mt-8 scroll-mt-20">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Eyebrow>
            {track === 'play' ? 'Play · for everyone' : 'Prep · for trading interviews'}
          </Eyebrow>
          <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
            {track === 'play' ? 'Quick games, sharp mind' : 'The desk tests'}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <Segmented
            label="Track"
            options={TRACKS}
            value={track}
            onChange={onTrack}
            className="hidden sm:inline-flex"
          />
          <Link to="/progress" className="hidden text-sm text-muted hover:text-fg sm:inline">
            Your progress →
          </Link>
          <Link to="/leaderboard" className="hidden text-sm text-muted hover:text-fg sm:inline">
            Boards
          </Link>
        </div>
      </div>
      <p className="mb-4 text-sm text-muted">
        {track === 'play'
          ? 'Short rounds, no maths background needed. Streaks and XP are shared with Prep.'
          : 'What trading firms test for, scored on skill rather than luck. Streaks and XP are shared with Play.'}
      </p>
      <div
        data-layout={layout}
        className={cn(
          layout === 'tiles' && 'grid gap-3 sm:grid-cols-2',
          layout === 'tiles' && (track === 'play' ? 'xl:grid-cols-4' : 'lg:grid-cols-3'),
          layout === 'watchlist' && 'grid gap-2 lg:grid-cols-2',
          layout === 'rails' &&
            '-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]',
        )}
      >
        {games.map((g, i) => (
          <GameCard key={`${track}-${g.id}`} game={g} track={track} index={i} layout={layout} />
        ))}
      </div>
    </section>
  );
}

function GameCard({
  game: info,
  track,
  index,
  layout,
}: {
  game: GameInfo;
  track: Track;
  index: number;
  layout: HomeLayout;
}) {
  const game =
    track === 'play' && info.playCard
      ? { ...info, name: info.playCard.name, tagline: info.playCard.tagline }
      : info;
  const path = track === 'play' && info.playCard ? info.playCard.path : `/play/${info.id}`;
  const { progress } = useProgress();
  const best = progress.games[game.id]?.best;
  const badge = game.playable ? (
    best !== undefined ? (
      <span className="num rounded-full border border-line bg-ink/70 px-2 py-0.5 text-[11px] text-muted backdrop-blur">
        best {Number.isInteger(best) ? best : best.toFixed(2)}
      </span>
    ) : (
      <span className="rounded-full border border-bid/30 bg-ink/70 px-2 py-0.5 text-[11px] text-bid backdrop-blur">
        {index === 0 ? (track === 'play' ? 'Daily' : 'Flagship') : 'New'}
      </span>
    )
  ) : (
    <span className="flex items-center gap-1 rounded-full border border-line bg-ink/70 px-2 py-0.5 text-[11px] text-muted backdrop-blur">
      <Lock className="h-3 w-3" /> Coming to the arena
    </span>
  );
  if (layout === 'watchlist') {
    return <WatchRow game={game} path={path} badge={badge} index={index} />;
  }
  const body = (
    <>
      <div className="relative">
        <GamePreview id={game.id} still={!game.playable} />
        <div className="absolute top-2 right-2">{badge}</div>
      </div>
      <div className="flex items-baseline justify-between gap-2 px-1 pt-4">
        <h3 className="text-lg font-semibold tracking-tight">{game.name}</h3>
        <span className="num shrink-0 text-xs text-muted">{game.minutes}</span>
      </div>
      <p className="mt-1 px-1 text-sm text-muted">{game.tagline}</p>
      <div className="mt-3 flex flex-wrap gap-1.5 px-1">
        {game.skills.map((s) => (
          <span key={s} className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-muted">
            {s}
          </span>
        ))}
      </div>
    </>
  );
  return (
    <motion.article
      className={cn(layout === 'rails' && 'w-[78%] max-w-72 shrink-0 snap-start')}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + 0.05 * index, duration: 0.4 }}
    >
      <SpotlightCard className={cn('h-full', !game.playable && 'opacity-75')}>
        {game.playable ? (
          <Link
            to={path}
            className="group block h-full p-3 pb-4 transition-transform active:scale-[0.99] sm:hover:-translate-y-0.5"
          >
            {body}
            <span className="mt-3 flex items-center gap-1 px-1 text-sm font-medium text-accent opacity-80 transition-opacity group-hover:opacity-100">
              Play{' '}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ) : (
          <div className="p-3 pb-4">
            {body}
            {game.classicPath && (
              <a
                href={CLASSIC_SITE + game.classicPath}
                className="mt-3 inline-flex items-center gap-1 px-1 text-xs text-muted underline-offset-2 hover:text-fg hover:underline"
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

/** Dense watchlist row: small live preview, name, tagline, time and a chevron. */
function WatchRow({
  game,
  path,
  badge,
  index,
}: {
  game: GameInfo;
  path: string;
  badge: React.ReactNode;
  index: number;
}) {
  const row = (
    <>
      <div className="relative h-[72px] w-[104px] shrink-0 overflow-hidden rounded-lg">
        <div className="pointer-events-none w-[208px] origin-top-left scale-50">
          <GamePreview id={game.id} still={!game.playable} />
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-semibold">{game.name}</h3>
          <span className="num ml-auto shrink-0 text-[11px] text-muted">{game.minutes}</span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted">{game.tagline}</p>
        <div className="mt-1.5 flex items-center gap-2">
          {badge}
          {game.playable && (
            <span className="ml-auto flex items-center gap-1 text-xs font-medium text-accent">
              Play <ArrowRight className="h-3 w-3" />
            </span>
          )}
        </div>
      </div>
    </>
  );
  return (
    <motion.article
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.05 + 0.04 * index, duration: 0.3 }}
    >
      <SpotlightCard className={cn(!game.playable && 'opacity-70')}>
        {game.playable ? (
          <Link to={path} className="flex items-center gap-3 p-2.5 active:scale-[0.99]">
            {row}
          </Link>
        ) : (
          <div className="flex items-center gap-3 p-2.5">{row}</div>
        )}
      </SpotlightCard>
    </motion.article>
  );
}

/** Today card, terminal styles: a ticker strip (default) or a big price-quote readout. */
function TodayCompact({
  variant,
  eyebrow,
  headline,
  done,
  goal,
  cta,
  streak,
  streakLit,
  freeze,
  xp,
  level,
}: {
  variant: Exclude<TodayVariant, 'hero'>;
  eyebrow: string;
  headline: string;
  done: number;
  goal: number;
  cta: { to: string; label: string };
  streak: number;
  streakLit: boolean;
  freeze: boolean;
  xp: number;
  level: number;
}) {
  const ticker = (
    <dl className="num flex items-center divide-x divide-line border-y border-line text-xs">
      <div
        role="group"
        aria-label="Day streak"
        className="flex flex-1 items-center gap-1.5 py-2 pr-3"
      >
        <Flame className={cn('h-3.5 w-3.5', streakLit ? 'text-ask' : 'text-muted')} />
        <dt className="text-muted uppercase tracking-wider">Streak</dt>
        <dd className="ml-auto inline-flex font-semibold whitespace-nowrap">
          <NumberTicker value={streak} />d
        </dd>
        {freeze && <Snowflake className="h-3 w-3 text-info" aria-label="Freeze ready" />}
      </div>
      <div role="group" aria-label="XP" className="flex flex-1 items-center gap-1.5 px-3 py-2">
        <Zap className="h-3.5 w-3.5 text-accent" />
        <dt className="text-muted uppercase tracking-wider">XP</dt>
        <dd className="ml-auto inline-flex font-semibold whitespace-nowrap">
          <NumberTicker value={xp} />
        </dd>
      </div>
      <div role="group" aria-label="Level" className="flex flex-1 items-center gap-1.5 py-2 pl-3">
        <Trophy className="h-3.5 w-3.5 text-warn" />
        <dt className="text-muted uppercase tracking-wider">Lv</dt>
        <dd className="ml-auto inline-flex font-semibold whitespace-nowrap">
          <NumberTicker value={level} />
        </dd>
      </div>
    </dl>
  );
  const button = (
    <Link to={cta.to} className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'w-full')}>
      {cta.label} <ArrowRight className="h-4 w-4" />
    </Link>
  );
  return (
    <motion.section
      aria-label="Today"
      data-slot="panel"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative rounded-2xl border border-line bg-panel p-4 sm:p-6"
    >
      <p className="sr-only">
        {done} of {goal} rounds today
      </p>
      {variant === 'strip' ? (
        <div className="flex items-center gap-4">
          <div className="relative grid h-16 w-16 shrink-0 place-items-center">
            <GoalRing done={done} goal={goal} size={64} stroke={6} className="h-full w-full" />
            <span className="num absolute text-lg font-semibold">
              {done}
              <span className="text-xs text-muted">/{goal}</span>
            </span>
          </div>
          <div className="min-w-0">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="mt-1 text-lg leading-snug font-semibold text-balance">{headline}</h1>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-baseline justify-between">
            <Eyebrow>{eyebrow}</Eyebrow>
            <span className="num text-[11px] text-muted uppercase">Today&apos;s goal</span>
          </div>
          <div className="mt-2 flex items-end gap-3">
            <span className="num text-6xl leading-none font-semibold tracking-tight">
              {done}
              <span className="text-3xl text-muted">/{goal}</span>
            </span>
            <span className="num pb-1 text-sm text-muted">rounds</span>
          </div>
          <div className="mt-3 flex gap-1" aria-hidden>
            {Array.from({ length: goal }, (_, i) => (
              <span
                key={i}
                className={cn('h-1.5 flex-1', i < done ? 'bg-accent' : 'bg-white/10')}
              />
            ))}
          </div>
          <h1 className="mt-3 text-base font-medium text-balance">{headline}</h1>
        </div>
      )}
      <div className="mt-4">{ticker}</div>
      <div className="mt-4">{button}</div>
    </motion.section>
  );
}
