import { mentalMath } from '@trading-arena/engine';
import { Delete, RotateCcw, SkipForward } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { NumberTicker } from '@/components/fx/number-ticker';
import { GameBar } from '@/components/game/game-bar';
import { Button } from '@/components/ui/button';
import { Eyebrow, Kbd, Panel } from '@/components/ui/panel';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

export const TYPE_LABELS: Record<mentalMath.MathType, string> = {
  add_sub: 'Add / subtract',
  multiply: 'Multiply',
  divide: 'Divide',
  percent_of: 'Percent of',
  percent_change: 'Percent change',
  fractions: 'Fractions',
  approximation: 'Approximation',
};

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '.', '/', '%', '⌫'] as const;

interface Props extends SessionOptions {
  config: mentalMath.MentalMathConfig;
  onExit: () => void;
  onPlayAgain: () => void;
  onFinish?: (result: mentalMath.MentalMathResult) => void;
}

export function MentalMathGame({ config, onExit, onPlayAgain, onFinish, ...opts }: Props) {
  const { view, result, error, clock, send } = useEngineSession(
    mentalMath.mentalMath,
    config,
    opts,
  );
  const [typed, setTyped] = useState('');
  const [flash, setFlash] = useState(0);
  const [lastKey, setLastKey] = useState<string | null>(null);
  const auto = mentalMath.autoAdvance(config);
  const q = view.question;

  const finished = useRef(false);
  useEffect(() => {
    if (result && !finished.current) {
      finished.current = true;
      onFinish?.(result);
    }
  }, [result, onFinish]);

  const press = useCallback(
    (key: string) => {
      if (!q) return;
      setLastKey(key);
      const next =
        key === '⌫' ? typed.slice(0, -1) : (typed + key).slice(0, mentalMath.MAX_INPUT_LENGTH);
      if (auto && q.answer !== null) {
        const question = { ...q, answer: q.answer, level: 1, weight: 0 } as mentalMath.MathQuestion;
        if (mentalMath.isAccepted(question, next)) {
          send({ type: 'answer', q: view.index, text: next });
          setTyped('');
          setFlash((f) => f + 1);
          return;
        }
      }
      setTyped(next);
    },
    [auto, q, send, typed, view.index],
  );
  const submit = useCallback(() => {
    if (!typed) return;
    send({ type: 'answer', q: view.index, text: typed });
    setTyped('');
    setFlash((f) => f + 1);
  }, [send, typed, view.index]);
  const skip = useCallback(() => {
    send({ type: 'skip', q: view.index });
    setTyped('');
  }, [send, view.index]);

  const handlers = useRef({ press, submit, skip });
  useEffect(() => {
    handlers.current = { press, submit, skip };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const h = handlers.current;
      if (/^[0-9./%-]$/.test(e.key)) h.press(e.key);
      else if (e.key === 'Backspace') h.press('⌫');
      else if (e.key === 'Enter') h.submit();
      else if (e.key === 'Escape') h.skip();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (result) {
    const types = Object.entries(result.meanMsByType) as [mentalMath.MathType, number][];
    const slowest = Math.max(1, ...types.map(([, v]) => v));
    return (
      <div className="space-y-4">
        <Panel className="relative overflow-hidden text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
          />
          <Eyebrow>Mental Math Blitz</Eyebrow>
          <h2 className="mt-1 text-2xl font-semibold">Time!</h2>
          <div data-testid="final-score" className="mt-3 text-6xl font-semibold text-accent">
            <NumberTicker value={result.score} decimals={Number.isInteger(result.score) ? 0 : 1} />
          </div>
          <p className="num mt-2 text-sm text-muted">
            {result.correct} correct · {result.wrong} wrong · {result.skips} skipped
          </p>
        </Panel>
        {types.length > 0 && (
          <Panel>
            <Eyebrow>Seconds per answer</Eyebrow>
            <div className="mt-3 space-y-2.5">
              {types.map(([type, msPer]) => (
                <div key={type}>
                  <div className="flex justify-between text-sm">
                    <span className={cn(type === result.slowestType && 'text-warn')}>
                      {TYPE_LABELS[type]}
                      {type === result.slowestType ? ' · slowest' : ''}
                    </span>
                    <span className="num text-muted">{(msPer / 1000).toFixed(1)}s</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/8">
                    <motion.div
                      className={cn(
                        'h-full rounded-full',
                        type === result.slowestType ? 'bg-warn' : 'bg-info',
                      )}
                      initial={{ width: 0 }}
                      animate={{ width: `${(100 * msPer) / slowest}%` }}
                      transition={{ duration: 0.7 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        )}
        <div className="flex gap-3">
          <Button variant="primary" size="lg" className="flex-1" onClick={onPlayAgain}>
            <RotateCcw className="h-4 w-4" /> Play again
          </Button>
          <Button variant="secondary" size="lg" onClick={onExit}>
            Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <GameBar
        msLeft={view.endsAt - clock}
        totalMs={config.durationMs}
        timerLabel="Round timer"
        onQuit={onExit}
      >
        <div className="num flex flex-wrap gap-x-4 gap-y-1">
          <span>
            score <span className="text-fg">{view.score}</span>
          </span>
          <span>
            correct{' '}
            <span data-testid="correct" className="text-bid">
              {view.correct}
            </span>
          </span>
          {config.mode === 'test' && (
            <span>
              wrong{' '}
              <span data-testid="wrong" className="text-ask">
                {view.wrong}
              </span>
            </span>
          )}
          <span>
            Q{view.index + 1}
            {config.maxQuestions ? `/${config.maxQuestions}` : ''}
          </span>
        </div>
      </GameBar>

      {q && (
        <>
          <Panel className="relative overflow-hidden py-8 text-center">
            <AnimatePresence>
              <motion.div
                key={flash}
                aria-hidden
                initial={{ opacity: flash ? 0.5 : 0 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="pointer-events-none absolute inset-0 bg-bid/20"
              />
            </AnimatePresence>
            <Eyebrow>{TYPE_LABELS[q.type]}</Eyebrow>
            <motion.p
              key={view.index}
              data-testid="question"
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.22 }}
              className="num mt-3 text-4xl font-semibold tracking-tight sm:text-5xl"
            >
              {q.text}
            </motion.p>
            <div
              data-testid="typed"
              className={cn(
                'num mx-auto mt-6 flex h-14 max-w-xs items-center justify-center rounded-xl border bg-black/30 text-3xl',
                error ? 'border-ask/60' : 'border-line-strong',
              )}
            >
              {typed}
              {q.unit}
              <span className="ml-0.5 inline-block h-7 w-0.5 animate-blink bg-accent" />
            </div>
            {error && <p className="mt-2 text-sm text-ask">Not a number. Try again.</p>}
          </Panel>

          <div className="mx-auto grid max-w-sm grid-cols-3 gap-2">
            {KEYS.map((k) => (
              <motion.button
                key={k}
                type="button"
                aria-label={k === '⌫' ? 'Delete' : `Key ${k}`}
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  press(k);
                }}
                className={cn(
                  'num grid h-14 place-items-center rounded-xl border border-line bg-panel-strong text-2xl font-medium transition-colors hover:bg-white/10',
                  lastKey === k && 'border-accent/40',
                  /^[0-9]$/.test(k) ? 'text-fg' : 'text-muted',
                )}
              >
                {k === '⌫' ? <Delete className="h-5 w-5" /> : k === '-' ? '−' : k}
              </motion.button>
            ))}
          </div>
          <div className="mx-auto flex max-w-sm gap-2">
            <Button variant="secondary" size="lg" className="flex-1" onClick={skip}>
              <SkipForward className="h-4 w-4" /> Skip
            </Button>
            {!auto && (
              <Button variant="primary" size="lg" className="flex-1" onClick={submit}>
                Submit
              </Button>
            )}
          </div>
          <p className="text-center text-xs text-muted">
            {auto
              ? 'The next question appears the moment your answer is right.'
              : 'Submit each answer. Wrong costs half a point.'}{' '}
            <span className="hidden sm:inline">
              Keyboard: type, <Kbd>Enter</Kbd> submit, <Kbd>Esc</Kbd> skip.
            </span>
          </p>
        </>
      )}
    </div>
  );
}
