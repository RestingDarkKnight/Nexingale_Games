import {
  ArrowRight,
  BookOpen,
  Clock,
  Code2,
  ExternalLink,
  Lock,
  Newspaper,
  Puzzle as PuzzleIcon,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link, Navigate, useNavigate } from 'react-router';

import { SpotlightCard } from '@/components/fx/spotlight-card';
import { GamePreview } from '@/components/previews/previews';
import { Segmented } from '@/components/ui/segmented';
import { CLASSIC_SITE, gamesFor, type GameInfo, type Track } from '@/lib/games';
import { useProgress } from '@/lib/progress';
import { TRACK_KEY } from '@/lib/track';
import { cn } from '@/lib/utils';

const TRACKS = [
  { value: 'play', label: 'Play' },
  { value: 'prep', label: 'Prep' },
] as const;

/** The Play and Prep game lists (/play, /prep). The dashboard lives at / since Stage 2. */
export function HomePage({ track }: { track: Track }) {
  const navigate = useNavigate();
  const setTrack = (t: Track) => {
    try {
      localStorage.setItem(TRACK_KEY, t);
    } catch {
      // Private mode: the tab still switches for this visit.
    }
    void navigate(`/${t}`, { replace: true });
  };
  return (
    <div className="pt-8 sm:pt-12">
      <h1 className="display text-4xl sm:text-5xl">{track === 'play' ? 'Play' : 'Prep'}</h1>
      <Hub track={track} onTrack={setTrack} />
    </div>
  );
}

/** Old links (/?track=prep) land on the right list. */
export function TrackRedirect({ track }: { track: Track }) {
  return <Navigate to={`/${track}`} replace />;
}

function Hub({ track, onTrack }: { track: Track; onTrack: (t: Track) => void }) {
  const games = gamesFor(track);
  return (
    <section id="games" aria-label="Games" className="mt-6 scroll-mt-20">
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
