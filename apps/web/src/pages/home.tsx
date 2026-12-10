import {
  ArrowRight,
  BookOpen,
  Clock,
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
          label: daily.done ? `Daily #${daily.number} ✓` : `Solve Daily #${daily.number}`,
        }
      : { to: '/play/make_me_a_market', label: 'Make a market' };
  // Copy rulebook: one headline, four words at most, in the display face.
  const headline = info.todayMet
    ? 'Streak safe'
    : left === info.goal
      ? `${info.goal} rounds today`
      : `${left} more to go`;
  return (
    <TodayStrip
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
      <h2 className="sr-only">{track === 'play' ? 'Play games' : 'Prep games'}</h2>
      <Segmented
        label="Track"
        options={TRACKS}
        value={track}
        onChange={onTrack}
        className="mb-4 hidden sm:inline-flex"
      />
      {track === 'prep' && <DeskStrip />}
      <div className="grid gap-2 lg:grid-cols-2" data-tour="games">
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
      <Lock className="h-3 w-3" /> Soon
    </span>
  );
  return <WatchRow game={game} path={path} badge={badge} index={index} />;
}

/** Dense watchlist row: small live preview, name, time, badge and an arrow. No tagline (Pravir, 10 Dec 2026): the hook shows on the game's own page. */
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
          <span className="num ml-auto flex shrink-0 items-center gap-1 text-[11px] text-muted">
            <Clock className="h-3 w-3" aria-hidden />
            <span className="sr-only">Takes </span>
            {game.minutes}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          {badge}
          {game.playable ? (
            <ArrowRight className="ml-auto h-4 w-4 text-accent" aria-hidden />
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
        data-tour="goal"
        className="flex flex-1 items-center gap-1.5 py-2 pr-3"
      >
        <Flame className={cn('h-3.5 w-3.5', streakLit ? 'text-ask' : 'text-muted')} />
        <dt className="sr-only">Streak</dt>
        <dd className="ml-auto inline-flex font-semibold whitespace-nowrap">
          <NumberTicker value={streak} />
          <span className="text-muted">d</span>
        </dd>
        {freeze && <Snowflake className="h-3 w-3 text-info" aria-label="Freeze ready" />}
      </div>
      <div role="group" aria-label="XP" className="flex flex-1 items-center gap-1.5 px-3 py-2">
        <Zap className="h-3.5 w-3.5 text-accent" />
        <dt className="sr-only">XP</dt>
        <dd className="ml-auto inline-flex font-semibold whitespace-nowrap">
          <NumberTicker value={xp} />
          <span className="ml-1 text-muted">XP</span>
        </dd>
      </div>
      <div role="group" aria-label="Level" className="flex flex-1 items-center gap-1.5 py-2 pl-3">
        <Trophy className="h-3.5 w-3.5 text-warn" />
        <dt className="sr-only">Level</dt>
        <dd className="ml-auto inline-flex font-semibold whitespace-nowrap">
          <span className="mr-1 text-muted">Lv</span>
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
        <h1 className="display min-w-0 text-3xl text-balance sm:text-4xl">{headline}</h1>
      </div>
      <div className="mt-4">{ticker}</div>
      <div className="mt-4">{button}</div>
    </motion.section>
  );
}
