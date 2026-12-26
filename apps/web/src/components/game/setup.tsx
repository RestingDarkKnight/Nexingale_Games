import { ArrowLeft, Bookmark, ChevronDown, GraduationCap } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';

import { GAME_OBJECT, ROLL_KINDS } from '@/components/roll/kinds';
import { Beam, Roll, RollStop } from '@/components/roll/roll';
import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/panel';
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
      value: game.minutes,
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
  const kind = GAME_OBJECT[game.id] ?? 'coin';
  const lines = nameLines(game.name);
  // Sized so the longest line fills its half of the screen (the whole width on phones).
  const longest = Math.max(...lines.map((w) => w.length), 5);
  const size = {
    '--name': `${Math.min(7.4, 50 / longest).toFixed(2)}vw`,
    '--name-sm': `${Math.min(16, 104 / longest).toFixed(2)}vw`,
  } as CSSProperties;
  return (
    <Roll
      kind={kind}
      className="full-bleed -mb-10 grid grid-cols-[minmax(0,1fr)] md:-mb-16 md:min-h-[calc(100svh-4.5rem)] md:grid-cols-2"
    >
      <section
        aria-label="About this game"
        data-tone={tone}
        className="relative flex flex-col px-4 pt-3 pb-8 md:px-[7.2%] md:pb-10"
      >
        <Beam />
        <Link
          to="/games"
          className="relative z-10 inline-flex min-h-11 items-center gap-1 self-start text-sm text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" /> All games
        </Link>
        <h1
          aria-label={game.name}
          style={size}
          className="display relative mt-2 text-[length:var(--name-sm)] leading-[0.95] md:text-[length:var(--name)]"
        >
          {lines.map((w) => (
            <span key={w} className="block">
              {w}
            </span>
          ))}
        </h1>
        <div className="relative z-10 mt-5 max-w-lg">
          <p
            className={cn(
              'num text-xs uppercase',
              tone === 'trader' ? 'text-accent' : 'text-muted',
            )}
          >
            {eyebrow ?? category}
          </p>
          <p className="mt-2 text-xl leading-tight md:text-2xl">{game.tagline}</p>
        </div>
        <div
          className="relative mx-auto my-6 h-[24svh] max-w-full md:h-[42svh]"
          style={{ aspectRatio: ROLL_KINDS[kind].aspect }}
        >
          <RollStop still={kind} className="h-full w-full" />
        </div>
        {headerAction && <div className="relative z-10 mt-4 max-w-lg">{headerAction}</div>}
        <RollStop className="mx-auto mt-auto hidden h-[34svh] w-full md:block" />
      </section>

      <div className="lilac flex flex-col gap-10 px-4 pt-6 pb-10 md:px-[7.2%]">
        <div className="flex-1">
          <div
            className={cn(
              'relative z-10 space-y-10',
              // The short first-visit screen stays in view while the object comes down beside it.
              view !== 'setup' && 'md:sticky md:top-[6rem]',
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <dl className="num grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-[13px] uppercase">
                {facts.map((f) => (
                  <div key={f.label} className="contents">
                    <dt className="text-muted">{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
              <Button
                variant="primary"
                aria-pressed={isSaved}
                onClick={() => {
                  toggleSaved(game.id);
                }}
              >
                <Bookmark className={cn('h-4 w-4', isSaved && 'fill-current')} />
                {isSaved ? 'Saved' : 'Save'}
              </Button>
            </div>

            {banner}
            <div>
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
                <div className="space-y-10">
                  <div className="space-y-6">
                    {options}
                    <p className="num text-xs leading-relaxed text-muted">{summary}</p>
                    <Button
                      variant="primary"
                      size="lg"
                      className="h-14 w-full text-lg"
                      onClick={onStart}
                    >
                      {startLabel}
                    </Button>
                  </div>
                  <details open={wide} className="group border-y border-line py-5">
                    <summary className="flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
                      <h2 className="display text-2xl md:text-3xl">How to play</h2>
                      <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="mt-5 space-y-3 text-[17px] leading-relaxed">{rules}</div>
                    {guide && (
                      <Button
                        className="mt-5"
                        onClick={() => {
                          setView('tutorial');
                        }}
                      >
                        <GraduationCap className="h-4 w-4" /> {GUIDE_TEXT.howToPlay}
                      </Button>
                    )}
                  </details>
                </div>
              )}
            </div>
          </div>
        </div>
        <dl className="relative z-10 space-y-4 border-t border-line pt-5">
          <div>
            <dt className="num text-xs text-muted uppercase">Objective</dt>
            <dd className="mt-1 text-lg leading-snug">
              {objective ?? entry?.description ?? game.tagline}
            </dd>
          </div>
          <div>
            <dt className="num text-xs text-muted uppercase">Skills tested</dt>
            <dd className="mt-1 text-lg">{game.skills.join(', ')}</dd>
          </div>
        </dl>
        <RollStop className="mx-auto h-40 w-full md:hidden" />
      </div>
    </Roll>
  );
}

/** Breaks a name into lines, keeping short words together: Make / Me a / Market. */
function nameLines(name: string): string[] {
  const words = name.split(' ');
  const longest = Math.max(...words.map((w) => w.length));
  const lines: string[] = [];
  for (const w of words) {
    const joined = `${lines.at(-1) ?? ''} ${w}`;
    if (lines.length > 0 && joined.length <= longest) lines[lines.length - 1] = joined;
    else lines.push(w);
  }
  return lines;
}

export function OptionGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Eyebrow>{label}</Eyebrow>
      {children}
    </div>
  );
}
