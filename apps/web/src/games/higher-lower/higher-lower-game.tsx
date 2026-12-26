import { higherLower } from '@trading-arena/engine';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';

import { NumberTicker } from '@/components/fx/number-ticker';
import { PlayingCard } from '@/components/fx/playing-card';
import { GameBar } from '@/components/game/game-bar';
import { TraderVersion } from '@/components/game/trader-version';
import { Button } from '@/components/ui/button';
import { Eyebrow, Kbd, Panel, Stat } from '@/components/ui/panel';
import type { GameInfo } from '@/lib/games';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

const SUITS = ['♠', '♥', '♦', '♣'];
export const cardLabel = (c: number) =>
  `${higherLower.rankLabel(higherLower.rankOf(c))}${SUITS[higherLower.suitOf(c)] ?? ''}`;
const isRed = (c: number) => [1, 2].includes(higherLower.suitOf(c));
const pct = (p: number) => `${Math.round(100 * p)}%`;

interface Props extends SessionOptions {
  game: GameInfo;
  config: higherLower.HigherLowerConfig;
  onExit: () => void;
  onPlayAgain: () => void;
  onFinish: (r: higherLower.HigherLowerResult) => void;
}

export function HigherLowerGame({ game, config, onExit, onPlayAgain, onFinish, ...opts }: Props) {
  const { view, result, send } = useEngineSession(higherLower.higherLower, config, opts);
  const finished = useRef(false);
  useEffect(() => {
    if (result && !finished.current) {
      finished.current = true;
      onFinish(result);
    }
  }, [result, onFinish]);

  const call = useRef<(dir: higherLower.Direction) => void>(() => undefined);
  useEffect(() => {
    call.current = (dir) => {
      if (!view.done) send({ type: 'call', i: view.i, dir });
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'h') call.current('higher');
      else if (e.key === 'ArrowDown' || e.key === 'l') call.current('lower');
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (result) {
    return (
      <div className="space-y-4">
        <Panel className="relative overflow-hidden text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
          />
          <Eyebrow>Higher or Lower</Eyebrow>
          <h2 className="mt-1 text-2xl font-semibold">Deck done</h2>
          <div data-testid="final-points" className="mt-3 text-6xl font-semibold text-accent">
            <NumberTicker value={result.points} />
          </div>
          <p className="num mt-2 text-sm text-muted">
            {result.wins} right · {result.losses} wrong · {result.pushes} ties · best run{' '}
            {result.bestRun}
          </p>
        </Panel>
        <Panel>
          <Eyebrow>How good were your calls?</Eyebrow>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="Call skill" tone="bid" testId="skill">
              {pct(result.skill)}
            </Stat>
            <Stat label="Your odds">{pct(result.meanPWin)}</Stat>
            <Stat label="Best odds">{pct(result.meanPBest)}</Stat>
          </div>
          <p className="mt-3 text-sm text-muted">
            {result.bestCalls} of {view.history.length} calls picked the side with more cards left.
            Luck decides each card, but the odds decide the long run: counting which cards are gone
            is how traders and card players find an edge.
          </p>
        </Panel>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="primary" onClick={onPlayAgain}>
            Play again
          </Button>
          <Button variant="ghost" onClick={onExit}>
            Back
          </Button>
        </div>
        <TraderVersion game={game} />
      </div>
    );
  }

  const last = view.last;
  return (
    <div className="space-y-4">
      <GameBar msLeft={null} totalMs={1} onQuit={onExit}>
        <span className="num">
          Call {view.i + 1} of {view.calls}
        </span>
      </GameBar>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Points" tone="bid" testId="points">
          {view.points}
        </Stat>
        <Stat label="Run">{view.run}</Stat>
        <Stat label="Next win" tone={view.multiplier > 1 ? 'warn' : undefined}>
          {10 * view.multiplier}
        </Stat>
      </div>
      <Panel className="flex flex-col items-center">
        <div className="flex items-end gap-6">
          {last && (
            <div className="text-center opacity-60">
              <PlayingCard
                label={cardLabel(last.from)}
                red={isRed(last.from)}
                className="w-14 sm:w-16"
              />
              <p className="mt-1 text-xs text-muted">before</p>
            </div>
          )}
          <motion.div
            key={view.card}
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="text-center"
          >
            <PlayingCard
              label={cardLabel(view.card)}
              red={isRed(view.card)}
              className="w-24 sm:w-28"
            />
            <p className="mt-1 text-xs text-muted" data-testid="current-card">
              {cardLabel(view.card)}
            </p>
          </motion.div>
        </div>
        <p className="mt-3 min-h-5 text-sm" aria-live="polite" data-testid="last-call">
          {last &&
            (last.outcome === 'win' ? (
              <span className="text-bid">Right! +{last.points}</span>
            ) : last.outcome === 'push' ? (
              <span className="text-warn">Same rank: tie, run kept</span>
            ) : (
              <span className="text-ask">Wrong: run reset</span>
            ))}
        </p>
        {view.counts && (
          <p className="num mt-1 text-xs text-muted" data-testid="counts">
            Cards left: {view.counts.higher} higher ({pct(view.counts.higher / view.counts.unseen)})
            · {view.counts.lower} lower ({pct(view.counts.lower / view.counts.unseen)}) ·{' '}
            {view.counts.equal} same
          </p>
        )}
        <div className="mt-4 grid w-full max-w-sm grid-cols-2 gap-3">
          <Button
            variant="bid"
            size="lg"
            onClick={() => {
              call.current('higher');
            }}
          >
            <ArrowUp className="h-5 w-5" /> Higher
          </Button>
          <Button
            variant="ask"
            size="lg"
            onClick={() => {
              call.current('lower');
            }}
          >
            <ArrowDown className="h-5 w-5" /> Lower
          </Button>
        </div>
        <p className="mt-3 hidden text-xs text-muted sm:block">
          Keys: <Kbd>↑</Kbd> higher · <Kbd>↓</Kbd> lower
        </p>
      </Panel>
      {view.history.length > 0 && (
        <div className="flex flex-wrap gap-1" aria-label="Cards so far">
          {view.history.map((c) => (
            <span
              key={c.i}
              className={cn(
                'num rounded-md border px-1.5 py-0.5 text-xs',
                c.outcome === 'win'
                  ? 'border-bid/30 text-bid'
                  : c.outcome === 'loss'
                    ? 'border-ask/30 text-ask'
                    : 'border-warn/30 text-warn',
              )}
            >
              {cardLabel(c.to)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
