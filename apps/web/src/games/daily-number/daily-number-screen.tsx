import { dailyNumber } from '@trading-arena/engine';
import { useCallback, useState } from 'react';

import { Setup } from '@/components/game/setup';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';
import { randomSeed, type SessionOptions } from '@/lib/use-engine-session';

import { DailyNumberGame } from './daily-number-game';
import { dailyStatus, saveDaily } from './daily-store';

/**
 * Daily Number: today's puzzle (one scored try, the same for everyone) or practice puzzles.
 * Opening a finished daily shows its result again; replays are practice.
 */
export function DailyNumberScreen({
  game,
  sessionOptions,
}: {
  game: GameInfo;
  sessionOptions?: SessionOptions;
}) {
  const { record } = useProgress();
  const [status, setStatus] = useState(() => dailyStatus(new Date()));
  const [run, setRun] = useState<{ key: number; daily: boolean; seed: string } | null>(null);

  const start = (daily: boolean) => {
    setRun((r) => ({
      key: (r?.key ?? 0) + 1,
      daily,
      seed: daily ? dailyNumber.dailySeed(status.day) : (sessionOptions?.seed ?? randomSeed()),
    }));
  };

  const onFinish = useCallback(
    (r: dailyNumber.DailyNumberResult, daily: boolean) => {
      record({ gameId: game.id, score: r.points, quality: r.quality, at: new Date() });
      if (daily) {
        saveDaily({
          day: status.day,
          number: status.number,
          target: r.target,
          answer: r.answer,
          stars: r.stars,
          points: r.points,
          tilesUsed: r.tilesUsed,
          par: r.par,
          elapsedMs: r.elapsedMs,
          gaveUp: r.gaveUp,
        });
        setStatus(dailyStatus(new Date()));
      }
    },
    [game.id, record, status.day, status.number],
  );

  if (run) {
    const daily = run.daily;
    return (
      <div className="mx-auto max-w-2xl pt-6">
        <DailyNumberGame
          key={run.key}
          game={game}
          daily={daily ? { number: status.number, day: status.day } : null}
          {...sessionOptions}
          seed={run.seed}
          onExit={() => {
            setRun(null);
          }}
          onPractice={() => {
            start(false);
          }}
          onFinish={(r) => {
            onFinish(r, daily);
          }}
        />
      </div>
    );
  }

  const r = status.result;
  return (
    <Setup
      game={game}
      startLabel={status.done ? 'Play a practice puzzle' : `Play Daily #${status.number}`}
      onStart={() => {
        start(!status.done);
      }}
      rules={
        <>
          <p>
            You get <b>five number tiles</b> and a <b>target</b>. Pick two tiles and + − × or ÷ to
            make a new tile. Keep going until a tile hits the target, or submit the closest one.
          </p>
          <p>
            Every step must give a whole number above zero. Each tile is used once. Par is the
            fewest tiles that can make the target: hit it exactly at par for three stars.
          </p>
          <p className="text-muted">
            Daily puzzles are the same for everyone and count once a day. Practice puzzles are
            unlimited.
          </p>
        </>
      }
      options={
        r ? (
          <p className="text-sm">
            <b>Daily #{r.number} done:</b> {'★'.repeat(r.stars) || 'no stars'} · {r.points} points.
            A new puzzle arrives at midnight.
          </p>
        ) : (
          <p className="text-sm">
            Today is <b>Daily #{status.number}</b>. You have one scored try.
          </p>
        )
      }
      summary={<>Exact = 100 points · 10 fewer per number away · ★★★ exact at par</>}
    />
  );
}
