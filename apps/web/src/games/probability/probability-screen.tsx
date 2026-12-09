import { probability } from '@trading-arena/engine';
import { useState } from 'react';

import { OptionGroup, Setup } from '@/components/game/setup';
import { Segmented } from '@/components/ui/segmented';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';

import { ProbabilityGame } from './probability-game';

type Mode = probability.ProbabilityConfig['mode'];
type Level = probability.Level;

const MODES = [
  { value: 'quick', label: 'Quick · choices' },
  { value: 'exact', label: 'Exact · type it' },
] as const satisfies readonly { value: Mode; label: string }[];
const LEVELS = [
  { value: 1, label: 'Easy' },
  { value: 2, label: 'Standard' },
  { value: 3, label: 'Hard' },
  { value: 4, label: 'Expert' },
] as const satisfies readonly { value: Level; label: string }[];

export function ProbabilityScreen({ game }: { game: GameInfo }) {
  const [mode, setMode] = useState<Mode>('quick');
  const [level, setLevel] = useState<Level>(1);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { record } = useProgress();
  const cfg = probability.defaultProbabilityConfig(mode, level);

  if (playing) {
    return (
      <div className="mx-auto max-w-3xl pt-6">
        <ProbabilityGame
          key={run}
          config={cfg}
          onExit={() => {
            setPlaying(false);
          }}
          onPlayAgain={() => {
            setRun((r) => r + 1);
          }}
          onFinish={(r) => {
            const max = Number(r.maxScore.split('/')[0]) / Number(r.maxScore.split('/')[1] ?? 1);
            record({
              gameId: game.id,
              score: r.score,
              quality: max > 0 ? r.score / max : 0,
              at: new Date(),
            });
          }}
        />
      </div>
    );
  }

  const total = cfg.mix.below + cfg.mix.at + cfg.mix.above;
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
            {total} questions on dice, cards, conditional probability, Bayes and expected value, the
            staples of trading interviews. Each has a timer.
          </p>
          <p>
            Answers are exact fractions: 5/36, not “about 14%”. After every question you get the
            worked solution.
          </p>
          <p className="text-muted">
            {mode === 'quick'
              ? 'Quick: right scores +level, wrong costs level/3, so random guessing averages zero. Keys 1–4 pick an option.'
              : 'Exact: right scores up to +level, more the faster you answer. Wrong scores 0. Fractions, decimals or %.'}
          </p>
        </>
      }
      options={
        <>
          <OptionGroup label="Mode">
            <Segmented label="Mode" options={MODES} value={mode} onChange={setMode} />
          </OptionGroup>
          <OptionGroup label="Level">
            <Segmented label="Level" options={LEVELS} value={level} onChange={setLevel} />
          </OptionGroup>
        </>
      }
      summary={
        <>
          {total} questions · {cfg.questionMs / 1000}s each · mix {cfg.mix.below}/{cfg.mix.at}/
          {cfg.mix.above} below/at/above level
        </>
      }
    />
  );
}
