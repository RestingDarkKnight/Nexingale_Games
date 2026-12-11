import { ArrowLeft, Bookmark, ChevronDown, GraduationCap, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { GamePreview } from '@/components/previews/previews';
import { GAME_ICONS } from '@/components/shell/game-icon';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import { GUIDE_TEXT, guideFor } from '@/content/guides';
import { useBookmarks } from '@/lib/bookmarks';
import type { GameInfo } from '@/lib/games';
import { guideSeen, markGuideSeen } from '@/lib/onboarding';
import { useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

import { Instructions, Tutorial } from './tutorial';

/**
 * Game landing. A player new to the game (or to a new version of its guide) first sees the short
 * instructions and picks "Try tutorial" or "Play now". After that: title, options and a big start
 * button first, then the rules (folded on phones), with the tutorial one tap away.
 */
export function Setup({
  game,
  rules,
  options,
  summary,
  onStart,
  startLabel = 'Start game',
  banner,
  guideId,
}: {
  game: GameInfo;
  rules: ReactNode;
  options: ReactNode;
  summary: ReactNode;
  onStart: () => void;
  startLabel?: string;
  /** Shown under the title, e.g. the Daily Challenge card. */
  banner?: ReactNode;
  /** Which guide to use, if not the game's own (e.g. a daily puzzle on a shared screen). */
  guideId?: string;
}) {
  const Icon = GAME_ICONS[game.id];
  const gid = guideId ?? game.id;
  const guide = guideFor(gid);
  const seenVersion = guideSeen(gid);
  const [view, setView] = useState<'intro' | 'tutorial' | 'setup'>(() =>
    guide && seenVersion < guide.version ? 'intro' : 'setup',
  );
  const seen = () => {
    if (guide) markGuideSeen(gid, guide.version);
  };
  const best = useProgress().progress.games[game.id];
  const { list: saved, toggle: toggleSaved } = useBookmarks();
  const isSaved = saved.includes(game.id);
  // jsdom has no matchMedia; read it defensively.
  const mm = (window as { matchMedia?: Window['matchMedia'] }).matchMedia;
  const wide = mm ? mm('(min-width: 1024px)').matches : false;
  const controls = (
    <>
      {options}
      <div className="num rounded-xl border border-line bg-well p-3 text-xs leading-relaxed text-muted">
        {summary}
      </div>
      {best && (
        <p className="num text-xs text-muted">
          {best.plays}× · best {Number.isInteger(best.best) ? best.best : best.best.toFixed(2)}
        </p>
      )}
    </>
  );
  const start = (
    <Button variant="primary" size="lg" shine className="w-full" onClick={onStart}>
      <Play className="h-4 w-4" /> {startLabel}
    </Button>
  );
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pt-8">
      <div className="flex items-center justify-between">
        <Link
          to={game.tracks.includes('play') ? '/play' : '/prep'}
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" /> Games
        </Link>
        <button
          type="button"
          aria-pressed={isSaved}
          onClick={() => {
            toggleSaved(game.id);
          }}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors',
            isSaved
              ? 'border-accent/40 bg-accent/10 text-accent'
              : 'border-line text-muted hover:text-fg',
          )}
        >
          <Bookmark className={cn('h-3.5 w-3.5', isSaved && 'fill-current')} />
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>
      <div className="mt-5 grid items-center gap-4 md:grid-cols-[1fr_20rem]">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
            <Icon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="display text-2xl text-balance sm:text-4xl">{game.name}</h1>
            <p className="text-sm text-muted">{game.tagline}</p>
          </div>
        </div>
        <GamePreview id={game.id} />
      </div>
      {banner}
      {guide && view === 'intro' && (
        <Instructions
          guide={guide}
          updated={seenVersion > 0}
          onTutorial={() => {
            setView('tutorial');
          }}
          onPlay={() => {
            seen();
            setView('setup');
            onStart();
          }}
        />
      )}
      {guide && view === 'tutorial' && (
        <Tutorial
          steps={guide.tutorial}
          onSkip={() => {
            seen();
            setView('setup');
          }}
          onDone={() => {
            seen();
            setView('setup');
            onStart();
          }}
        />
      )}
      {view === 'setup' && (
        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          <Panel className="space-y-5 lg:order-last lg:col-span-2">
            {controls}
            {start}
          </Panel>
          <Panel className="text-[15px] leading-relaxed text-fg/90 lg:col-span-3">
            <details open={wide} className="group space-y-3">
              <summary className="flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
                <Eyebrow>How to play</Eyebrow>
                <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-3 space-y-3">{rules}</div>
            </details>
            {guide && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setView('tutorial');
                }}
              >
                <GraduationCap className="h-4 w-4" /> {GUIDE_TEXT.howToPlay}
              </Button>
            )}
          </Panel>
        </div>
      )}
    </motion.div>
  );
}

export function OptionGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Eyebrow>{label}</Eyebrow>
      {children}
    </div>
  );
}
