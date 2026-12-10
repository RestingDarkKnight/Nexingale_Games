import { puzzles } from '@trading-arena/engine';
import { useCallback, useState } from 'react';

import {
  dailyNumberFor,
  dailySolve,
  saveDailySolve,
  solvePoints,
  todayKey,
  type DailyId,
} from '@/lib/daily';
import { useProgress } from '@/lib/progress';
import { randomSeed } from '@/lib/use-engine-session';

/** Today's seed for a Daily set puzzle, or a random practice seed once today's is solved. */
export function useDailyPuzzle(id: DailyId, opts: { seed?: string; now?: Date } = {}) {
  const day = todayKey(opts.now);
  const number = dailyNumberFor(day);
  const solvedToday = dailySolve(id, day);
  const [run, setRun] = useState<{ seed: string; practice: boolean; key: number }>(() => ({
    seed: opts.seed ?? puzzles.dailyPuzzleSeed(id, day),
    practice: false,
    key: 0,
  }));
  const { record } = useProgress();
  const practice = useCallback(() => {
    setRun((r) => ({ seed: randomSeed(), practice: true, key: r.key + 1 }));
  }, []);
  const finish = useCallback(
    (ms: number, slips: number) => {
      const daily = !run.practice && saveDailySolve(id, { day, number, ms, slips });
      record({
        gameId: id,
        score: solvePoints(ms),
        quality: slips === 0 ? 1 : Math.max(0.3, 1 - 0.1 * slips),
        at: new Date(),
        daily,
      });
    },
    [day, id, number, record, run.practice],
  );
  return { day, number, run, solvedToday, practice, finish };
}
