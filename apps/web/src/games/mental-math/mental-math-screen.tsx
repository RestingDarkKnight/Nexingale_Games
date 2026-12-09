import { mentalMath } from '@trading-arena/engine';
import { useState } from 'react';

import { OptionGroup, Setup } from '@/components/game/setup';
import { Segmented } from '@/components/ui/segmented';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';

import { MentalMathGame } from './mental-math-game';

type Mode = mentalMath.MentalMathMode;

const MODES = [
  { value: 'warmup', label: 'Warm-up 60s' },
  { value: 'sprint', label: 'Sprint 120s' },
  { value: 'test', label: '80 in 8' },
] as const satisfies readonly { value: Mode; label: string }[];
const BLURB: Record<Mode, string> = {
  warmup:
    'Easy and medium questions that advance the moment you are right. Unrated, just to get warm.',
  sprint: 'One level, auto-advance. Harder questions score more.',
  test: 'Like trading-firm number tests: 80 questions or 8 minutes. Submit each; a wrong answer costs half a point.',
};
const LEVELS = [
  { value: 1, label: 'Easy' },
  { value: 2, label: 'Standard' },
  { value: 3, label: 'Hard' },
  { value: 4, label: 'Expert' },
] as const satisfies readonly { value: mentalMath.MathLevel; label: string }[];

export function MentalMathScreen({ game }: { game: GameInfo }) {
  const [mode, setMode] = useState<Mode>('warmup');
  const [level, setLevel] = useState<mentalMath.MathLevel>(2);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { record } = useProgress();
  const cfg = mentalMath.defaultMentalMathConfig(mode, level);

  if (playing) {
    return (
      <div className="mx-auto max-w-2xl pt-6">
        <MentalMathGame
          key={run}
          config={cfg}
          onExit={() => {
            setPlaying(false);
          }}
          onPlayAgain={() => {
            setRun((r) => r + 1);
          }}
          onFinish={(r) => {
            const n = r.correct + r.wrong + r.skips;
            record({
              gameId: game.id,
              score: r.score,
              quality: n ? r.correct / n : 0,
              at: new Date(),
            });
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
            Fast, exact arithmetic, percentages and fractions, the number tests trading firms use to
            screen candidates.
          </p>
          <p>{BLURB[mode]}</p>
          <p className="text-muted">
            Type on the keypad or your keyboard. Fractions like 3/8 and answers like 12.5% are fine.
          </p>
        </>
      }
      options={
        <>
          <OptionGroup label="Mode">
            <Segmented label="Mode" options={MODES} value={mode} onChange={setMode} />
          </OptionGroup>
          {mode === 'sprint' && (
            <OptionGroup label="Level">
              <Segmented label="Level" options={LEVELS} value={level} onChange={setLevel} />
            </OptionGroup>
          )}
        </>
      }
      summary={
        <>
          {cfg.durationMs / 1000}s{cfg.maxQuestions ? ` · up to ${cfg.maxQuestions} questions` : ''}{' '}
          · {mentalMath.autoAdvance(cfg) ? 'auto-advance' : 'submit each answer'}
        </>
      }
    />
  );
}
