import { guesstimate as G } from '@trading-arena/engine';
import { useState } from 'react';

import { Setup } from '@/components/game/setup';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';
import type { SessionOptions } from '@/lib/use-engine-session';

import { GuesstimateGame } from './guesstimate-game';

export function GuesstimateScreen({
  game,
  sessionOptions,
}: {
  game: GameInfo;
  sessionOptions?: SessionOptions;
}) {
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { record } = useProgress();

  if (playing) {
    return (
      <div className="mx-auto max-w-2xl pt-6">
        <GuesstimateGame
          key={run}
          game={game}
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
          <p>Slide or type your estimate. Closer in ratio scores more.</p>
          <p>Average {G.PASS_MARK}+ on a level to climb.</p>
        </>
      }
      options={null}
      summary={<>{G.LEVELS.map((L) => L.name).join(' → ')}</>}
    />
  );
}
