import {
  ArrowRight,
  BookOpen,
  Code2,
  ExternalLink,
  Flame,
  Lock,
  Newspaper,
  Puzzle as PuzzleIcon,
  Snowflake,
  Trophy,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router';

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
  const headline = info.todayMet
    ? 'Goal done. Streak safe for today.'
    : left === info.goal
      ? `Play ${info.goal} rounds to keep your streak.`
      : `${left} more round${left === 1 ? '' : 's'} to keep your streak.`;
  return (
    <TodayStrip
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

function Hub({ track, onTrack }: { track: Track; onTrack: (t: Track) => void }) {
  const games = gamesFor(track);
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
      {track === 'prep' && <DeskStrip />}
      <div className="grid gap-2 lg:grid-cols-2">
        {games.map((g, i) => (
          <GameCard key={`${track}-${g.id}`} game={g} track={track} index={i} />
        ))}
      </div>
    </section>
  );
}

/** Prep only: the way into the Desk (puzzles, lessons, news, code). */
function DeskStrip() {
  const doors = [
    { to: '/desk/puzzles', icon: PuzzleIcon, label: 'Puzzles' },
    { to: '/desk/learn', icon: BookOpen, label: 'Learn' },
    { to: '/desk/wire', icon: Newspaper, label: 'Wire' },
    { to: '/desk/code', icon: Code2, label: 'Code' },
  ];
  return (
    <nav aria-label="Desk" className="mb-4 grid grid-cols-4 gap-2">
      {doors.map((d) => (
        <Link
          key={d.to}
          to={d.to}
          className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-panel py-3 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-fg"
        >
          <d.icon className="h-5 w-5 text-accent" aria-hidden />
          {d.label}
        </Link>
      ))}
    </nav>
  );
}

function GameCard({ game: info, track, index }: { game: GameInfo; track: Track; index: number }) {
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
  return <WatchRow game={game} path={path} badge={badge} index={index} />;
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
          {game.playable ? (
            <span className="ml-auto flex items-center gap-1 text-xs font-medium text-accent">
              Play <ArrowRight className="h-3 w-3" />
            </span>
          ) : (
            game.classicPath && (
              <span className="ml-auto flex items-center gap-1 text-xs text-muted">
                Classic <ExternalLink className="h-3 w-3" />
              </span>
            )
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
        ) : game.classicPath ? (
          <a
            href={CLASSIC_SITE + game.classicPath}
            aria-label={`${game.name}: try the classic version`}
            className="flex items-center gap-3 p-2.5"
          >
            {row}
          </a>
        ) : (
          <div className="flex items-center gap-3 p-2.5">{row}</div>
        )}
      </SpotlightCard>
    </motion.article>
  );
}

/** Today card: goal ring and headline, a ticker line of streak, XP and level, then the next action. */
function TodayStrip({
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
    <Link
      to={cta.to}
      className={cn(buttonVariants({ variant: 'primary', size: 'lg' }), 'w-full sm:w-auto')}
    >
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
      <div className="mt-4">{ticker}</div>
      <div className="mt-4">{button}</div>
    </motion.section>
  );
}
