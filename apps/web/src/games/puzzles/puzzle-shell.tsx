/** Shared frame for the Daily set puzzles: header, first-time instructions + tutorial, timer, result. */
import { ArrowLeft, Check, GraduationCap, Share2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { Instructions, Tutorial } from '@/components/game/tutorial';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { GUIDE_TEXT, guideFor } from '@/content/guides';
import { clock, shareLine, type DailyGame } from '@/lib/daily';
import { guideSeen, markGuideSeen } from '@/lib/onboarding';

export const PUZZLE_TEXT = {
  back: 'Daily',
  solved: 'Solved',
  practice: 'Practice puzzle',
  share: 'Share',
  copied: 'Copied',
  today: 'Today',
} as const;

export function PuzzleShell({
  game,
  number,
  practice,
  children,
}: {
  game: DailyGame;
  number: number;
  practice: boolean;
  children: ReactNode;
}) {
  const guide = guideFor(game.guideId);
  const seenVersion = guideSeen(game.guideId);
  const [view, setView] = useState<'intro' | 'tutorial' | 'play'>(() =>
    guide && seenVersion < guide.version ? 'intro' : 'play',
  );
  const done = () => {
    if (guide) markGuideSeen(game.guideId, guide.version);
    setView('play');
  };
  const Icon = game.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-md pt-6"
    >
      <div className="flex items-center justify-between">
        <Link
          to="/daily"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" /> {PUZZLE_TEXT.back}
        </Link>
        {guide && view === 'play' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setView('tutorial');
            }}
          >
            <GraduationCap className="h-4 w-4" /> {GUIDE_TEXT.howToPlay}
          </Button>
        )}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Icon className="h-6 w-6 text-accent" />
        <h1 className="display text-2xl">{game.name}</h1>
        <span className="num ml-auto text-sm text-muted">
          {practice ? PUZZLE_TEXT.practice : `#${number}`}
        </span>
      </div>
      {guide && view === 'intro' && (
        <Instructions
          guide={guide}
          updated={seenVersion > 0}
          onTutorial={() => {
            setView('tutorial');
          }}
          onPlay={done}
        />
      )}
      {guide && view === 'tutorial' && (
        <Tutorial steps={guide.tutorial} onSkip={done} onDone={done} />
      )}
      {view === 'play' && <div className="mt-5">{children}</div>}
    </motion.div>
  );
}

export function SolvedCard({
  game,
  number,
  ms,
  slips,
  practice,
  onPractice,
}: {
  game: DailyGame;
  number: number;
  ms: number;
  slips: number;
  practice: boolean;
  onPractice: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const text = shareLine(game.name, number, ms, slips);
  return (
    <Panel className="mt-4 text-center" aria-label={PUZZLE_TEXT.solved}>
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-bid/15 text-bid"
      >
        <Check className="h-6 w-6" />
      </motion.div>
      <p className="display mt-3 text-3xl" data-testid="solve-time">
        {clock(ms)}
      </p>
      <p className="mt-1 text-sm text-muted">{PUZZLE_TEXT.solved}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {!practice && (
          <Button
            onClick={() => {
              void navigator.clipboard.writeText(text).then(() => {
                setCopied(true);
              });
            }}
          >
            <Share2 className="h-4 w-4" /> {copied ? PUZZLE_TEXT.copied : PUZZLE_TEXT.share}
          </Button>
        )}
        <Button variant="primary" className={practice ? 'col-span-2' : ''} onClick={onPractice}>
          {PUZZLE_TEXT.practice}
        </Button>
      </div>
    </Panel>
  );
}

/** Ticking clock from `start`, frozen at `stop` when given. */
export function Timer({ start, stop }: { start: number; stop: number | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (stop !== null) return undefined;
    const id = setInterval(() => {
      setNow(Date.now());
    }, 500);
    return () => {
      clearInterval(id);
    };
  }, [stop]);
  return (
    <span className="num text-sm text-muted" aria-label="Time">
      {clock(Math.max(0, (stop ?? now) - start))}
    </span>
  );
}
