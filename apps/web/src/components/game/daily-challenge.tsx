import { CalendarDays, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Eyebrow } from '@/components/ui/panel';
import {
  CHALLENGE_SETTINGS,
  challengeShare,
  challengeStatus,
  type ChallengeGame,
} from '@/lib/challenge';

/** The Daily Challenge box on a flagship game's setup screen. */
export function DailyChallengeCard({
  game,
  name,
  onPlay,
}: {
  game: ChallengeGame;
  name: string;
  onPlay: () => void;
}) {
  const s = challengeStatus(game, new Date());
  const [copied, setCopied] = useState(false);
  const share = async () => {
    if (!s.result) return;
    const text = challengeShare(
      name,
      s.result,
      `${location.origin}${location.pathname}#/play/${game}`,
    );
    try {
      if (typeof navigator.share === 'function') await navigator.share({ text });
      else await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Cancelled or blocked.
    }
  };
  return (
    <section
      aria-label="Daily Challenge"
      className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-info/30 bg-info/5 p-4"
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl border border-info/30 bg-info/10 text-info">
        <CalendarDays className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <Eyebrow>Daily #{s.number}</Eyebrow>
        {s.result ? (
          <p className="mt-0.5 text-sm" data-testid="challenge-done">
            <b>{s.result.line}</b> · skill {Math.round(100 * s.result.quality)}% · next at midnight
          </p>
        ) : (
          <p className="mt-0.5 text-sm text-muted">
            Same deal for all · {CHALLENGE_SETTINGS[game]} · first try counts
          </p>
        )}
      </div>
      {s.result ? (
        <Button size="sm" className="w-full sm:w-auto" onClick={() => void share()}>
          {copied ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}{' '}
          {copied ? 'Copied' : 'Share'}
        </Button>
      ) : (
        <Button
          size="sm"
          variant="primary"
          className="w-full sm:w-auto"
          aria-label="Play today's challenge"
          onClick={onPlay}
        >
          Play
        </Button>
      )}
    </section>
  );
}
