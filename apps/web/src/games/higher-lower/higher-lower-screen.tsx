import { higherLower } from '@trading-arena/engine';
import { useState } from 'react';

import { OptionGroup, Setup } from '@/components/game/setup';
import { Segmented } from '@/components/ui/segmented';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';
import type { SessionOptions } from '@/lib/use-engine-session';

import { HigherLowerGame } from './higher-lower-game';

type Level = higherLower.HigherLowerLevel;
const LEVELS = [
  { value: 'easy', label: 'Easy' },
  { value: 'standard', label: 'Standard' },
  { value: 'counter', label: 'Counter' },
] as const satisfies readonly { value: Level; label: string }[];
const BLURB: Record<Level, string> = {
  easy: 'A full deck, 20 calls, and the game shows how many higher and lower cards are left.',
  standard: 'A full deck and 20 calls. Keep your own count.',
  counter:
    'One suit of 13 cards, 12 calls. Every card you see changes the odds, so counting matters most here.',
};

export function HigherLowerScreen({
  game,
  sessionOptions,
}: {
  game: GameInfo;
  sessionOptions?: SessionOptions;
}) {
  const [level, setLevel] = useState<Level>('easy');
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { record } = useProgress();
  const cfg = higherLower.defaultHigherLowerConfig(level);

  if (playing) {
    return (
      <div className="mx-auto max-w-2xl pt-6">
        <HigherLowerGame
          key={run}
          game={game}
          config={cfg}
          {...sessionOptions}
          onExit={() => {
            setPlaying(false);
          }}
          onPlayAgain={() => {
            setRun((r) => r + 1);
          }}
          onFinish={(r) => {
            record({ gameId: game.id, score: r.points, quality: r.skill, at: new Date() });
          }}
        />
      </div>
    );
  }

  return (
    <Setup
      game={game}
      onStart={() => {
        setRun((r) => r + 1);
        setPlaying(true);
      }}
      rules={
        <>
          <p>
            A card is face up. Call whether the <b>next card</b> is <b>higher or lower</b>. Aces are
            high. Cards are not put back, so the deck changes as you play.
          </p>
          <p>
            A right call scores <b>10 × your run</b> (up to ×5). A wrong call resets the run. The
            same rank is a tie: no points, run kept.
          </p>
          <p className="text-muted">{BLURB[level]}</p>
        </>
      }
      options={
        <OptionGroup label="Level">
          <Segmented label="Level" options={LEVELS} value={level} onChange={setLevel} />
        </OptionGroup>
      }
      summary={
        <>
          {cfg.calls} calls · {cfg.deck === 'suit' ? '13-card deck' : '52-card deck'} · call skill
          is scored on the odds, not the luck
        </>
      }
    />
  );
}
