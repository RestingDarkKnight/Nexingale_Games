import { ArrowLeft, Bookmark, ChevronDown, Clock, GraduationCap, Play } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { GameArt } from '@/components/art/game-art';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import { GUIDE_TEXT, guideFor } from '@/content/guides';
import { useBookmarks } from '@/lib/bookmarks';
import type { GameInfo } from '@/lib/games';
import { CATEGORIES, DIFFICULTY, LIBRARY } from '@/lib/library';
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
  eyebrow,
  headerAction,
  best: bestOverride,
  objective,
  tone = 'default',
  difficulty,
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
  /** Small line over the title (defaults to the library category). */
  eyebrow?: ReactNode;
  /** Shown under the tagline, e.g. Balloon Pop's "Switch to Trader Mode". */
  headerAction?: ReactNode;
  /** A mode-specific personal best (Balloon keeps Public and Trader bests apart). null = none yet. */
  best?: { label: string; value: string } | null;
  /** One line on what you are trying to do (defaults to the library description). */
  objective?: string;
  /** 'trader' = the analytical variant of a game's intro. */
  tone?: 'default' | 'trader';
  /** Overrides the library difficulty (Trader Mode is harder than Public Mode). */
  difficulty?: 1 | 2 | 3;
}) {
  const entry = LIBRARY.find((e) => e.gameId === game.id || e.id === game.id);
  const category = CATEGORIES.find((c) => c.id === entry?.category)?.label;
  const level = difficulty ?? entry?.difficulty;
  const gid = guideId ?? game.id;
  const guide = guideFor(gid);
  const seenVersion = guideSeen(gid);
  const [view, setView] = useState<'intro' | 'tutorial' | 'setup'>(() =>
    guide && seenVersion < guide.version ? 'intro' : 'setup',
  );
  const seen = () => {
    if (guide) markGuideSeen(gid, guide.version);
  };
  const record = useProgress().progress.games[game.id];
  const best =
    bestOverride !== undefined
      ? bestOverride
      : record
        ? {
            label: 'Your best',
            value: Number.isInteger(record.best) ? String(record.best) : record.best.toFixed(2),
          }
        : null;
  const facts: { label: string; value: ReactNode }[] = [
    ...(level
      ? [
          {
            label: 'Difficulty',
            value: (
              <span className="inline-flex items-center gap-2">
                <span className="inline-flex gap-1" aria-hidden>
                  {[1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        i <= level ? 'bg-accent' : 'bg-fg/12',
                      )}
                    />
                  ))}
                </span>
                {DIFFICULTY[level - 1]}
              </span>
            ),
          },
        ]
      : []),
    {
      label: 'Duration',
      value: (
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" aria-hidden /> {game.minutes}
        </span>
      ),
    },
    { label: best?.label ?? 'Your best', value: best ? best.value : '–' },
    { label: 'Played', value: record ? `${record.plays}×` : '0×' },
    { label: 'Rewards', value: '20–50 XP' },
  ];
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
      <section
        aria-label="About this game"
        data-tone={tone}
        className="mt-5 grid overflow-hidden rounded-2xl border border-line bg-card md:grid-cols-[1fr_minmax(0,20rem)]"
        data-slot="card"
      >
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <p
            className={cn(
              'num text-xs',
              tone === 'trader' ? 'tracking-[0.2em] text-accent uppercase' : 'text-accent',
            )}
          >
            {eyebrow ?? category}
          </p>
          <h1 className="display mt-2 text-4xl text-balance sm:text-5xl">{game.name}</h1>
          <p className="mt-2 text-[15px] text-muted">{game.tagline}</p>
          {headerAction && <div className="mt-5">{headerAction}</div>}
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 sm:grid-cols-5">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[11px] text-muted">{f.label}</dt>
                <dd className="num mt-0.5 text-sm">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <GameArt
          id={game.id}
          label={`${game.name} illustration`}
          className="order-first h-36 border-b border-line md:order-none md:h-auto md:border-b-0 md:border-l"
        />
      </section>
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
            <div className="mt-5 grid gap-4 border-t border-line pt-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-muted">Objective</p>
                <p className="mt-1">{objective ?? entry?.description ?? game.tagline}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted">Skills tested</p>
                <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Skills tested">
                  {game.skills.map((k) => (
                    <li
                      key={k}
                      className="rounded-full border border-line bg-well px-2.5 py-0.5 text-xs"
                    >
                      {k}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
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
