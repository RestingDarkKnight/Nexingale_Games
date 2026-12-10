import { probability } from '@trading-arena/engine';
import { ArrowRight, Check, Clock, RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { NumberTicker } from '@/components/fx/number-ticker';
import { GameBar } from '@/components/game/game-bar';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

import { ERROR_TEXT, TOPIC_LABELS, formatDecimal, formatExact, formatPoints } from './format';
import { labFor } from './lab';
import { LabPanel } from './lab-panel';

interface Props extends SessionOptions {
  config: probability.ProbabilityConfig;
  onExit: () => void;
  onPlayAgain: () => void;
  onFinish?: (result: probability.ProbabilityResult) => void;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function ProbabilityGame({ config, onExit, onPlayAgain, onFinish, ...opts }: Props) {
  const { view, result, error, clock, send, clearError } = useEngineSession(
    probability.probabilityArena,
    config,
    opts,
  );
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<number | null>(null);

  const finished = useRef(false);
  useEffect(() => {
    if (result && !finished.current) {
      finished.current = true;
      onFinish?.(result);
    }
  }, [result, onFinish]);

  // Number keys pick options, Enter moves on.
  const keys = useRef({ view, send });
  useEffect(() => {
    keys.current = { view, send };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const { view: v, send: s } = keys.current;
      const n = Number(e.key) - 1;
      if (v.phase === 'SHOWN' && v.question?.options && n >= 0 && n < v.question.options.length) {
        setPicked(n);
        s({ type: 'answer', q: v.index, choice: n });
      } else if (v.phase === 'FEEDBACK' && e.key === 'Enter') {
        setText('');
        setPicked(null);
        s({ type: 'next', q: v.index });
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (result)
    return <Results view={view} result={result} onExit={onExit} onPlayAgain={onPlayAgain} />;

  const q = view.question;
  const fb = view.feedback;
  const shown = view.phase === 'SHOWN';
  const lab = q ? labFor(q.templateId, q.params) : null;
  const msLeft = view.deadline === null ? null : view.deadline - clock;
  const next = () => {
    setText('');
    setPicked(null);
    send({ type: 'next', q: view.index });
  };

  return (
    <div className="space-y-4">
      <GameBar
        msLeft={msLeft}
        totalMs={shown ? config.questionMs : config.feedbackMs}
        timerLabel={shown ? 'Question timer' : 'Next question timer'}
        onQuit={onExit}
      >
        <div className="flex items-center justify-between gap-2">
          <span>
            <span className="num text-fg">
              Q{view.index + 1}/{view.total}
            </span>
            {q ? ` · ${TOPIC_LABELS[q.topic] ?? q.topic}` : ''}
          </span>
          <span className="num" data-testid="running-score">
            score <span className="text-fg">{formatDecimal(view.score, 2)}</span>
          </span>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden>
          {Array.from({ length: view.total }, (_, i) => {
            const h = view.history[i];
            return (
              <span
                key={i}
                className={cn(
                  'h-1 flex-1 rounded-full',
                  h?.outcome === 'correct' && 'bg-bid',
                  h?.outcome === 'wrong' && 'bg-ask',
                  h && h.outcome !== 'correct' && h.outcome !== 'wrong' && 'bg-warn',
                  !h && (i === view.index ? 'bg-fg/50' : 'bg-white/10'),
                )}
              />
            );
          })}
        </div>
      </GameBar>

      {q && (
        <motion.div key={view.index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Panel className="p-6 sm:p-8">
            <Eyebrow>Level {q.level}</Eyebrow>
            <p className="mt-3 text-xl leading-relaxed font-medium text-balance sm:text-2xl">
              {q.prompt}
            </p>
            {shown && lab && (
              <div className="mt-4">
                <LabPanel key={view.index} lab={lab} />
              </div>
            )}
          </Panel>
        </motion.div>
      )}

      {q?.options && (
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((value, i) => {
            const isRight = fb?.correctChoice === i;
            const isWrongPick = fb && picked === i && !isRight;
            return (
              <motion.button
                key={`${view.index}-${value}`}
                type="button"
                disabled={!shown}
                aria-label={`${LETTERS[i] ?? ''} ${formatExact(value)}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { delay: 0.05 * i } }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setPicked(i);
                  send({ type: 'answer', q: view.index, choice: i });
                }}
                className={cn(
                  'group flex items-center gap-3 rounded-xl border p-4 text-left transition-colors',
                  shown && 'border-line bg-panel hover:border-accent/50 hover:bg-accent/5',
                  !shown && 'cursor-default border-line bg-panel opacity-60',
                  isRight && 'border-bid/60 bg-bid/10 opacity-100',
                  isWrongPick && 'border-ask/60 bg-ask/10 opacity-100',
                )}
              >
                <span className="num grid h-7 w-7 place-items-center rounded-lg border border-line text-xs text-muted group-hover:border-accent/50 group-hover:text-accent">
                  {LETTERS[i]}
                </span>
                <span className="num text-lg">{formatExact(value)}</span>
              </motion.button>
            );
          })}
        </div>
      )}

      {shown && q && !q.options && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send({ type: 'answer', q: view.index, text });
          }}
        >
          <input
            aria-label="Your answer"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              clearError();
            }}
            placeholder={q.isProbability ? '5/36, 0.139 or 13.9%' : '161/36 or 4.472'}
            inputMode="decimal"
            autoComplete="off"
            autoFocus
            maxLength={24}
            className="num h-12 flex-1 rounded-xl border border-line-strong bg-black/30 px-4 text-lg outline-none placeholder:text-muted/60 focus:border-accent/60"
          />
          <Button type="submit" variant="primary" size="lg">
            Submit
          </Button>
        </form>
      )}
      {shown && q && !q.options && (
        <p className="text-xs text-muted">Decimals need at least 3 places (a % counts 2 more).</p>
      )}

      {error && <p className="text-sm text-ask">{ERROR_TEXT[error.code] ?? error.message}</p>}

      {fb && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Panel data-testid="feedback" className="space-y-3">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'grid h-8 w-8 place-items-center rounded-full',
                  fb.outcome === 'correct'
                    ? 'bg-bid/15 text-bid'
                    : fb.outcome === 'wrong'
                      ? 'bg-ask/15 text-ask'
                      : 'bg-warn/15 text-warn',
                )}
              >
                {fb.outcome === 'correct' ? (
                  <Check className="h-4 w-4" />
                ) : fb.outcome === 'wrong' ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
              </span>
              <span className="text-lg font-semibold">
                {fb.outcome === 'correct'
                  ? 'Correct'
                  : fb.outcome === 'wrong'
                    ? 'Not quite'
                    : 'Time is up'}
              </span>
              <span className="num ml-auto text-sm text-muted">{formatPoints(fb.points)}</span>
            </div>
            <p className="num text-sm">
              Answer {formatExact(fb.answer)}{' '}
              <span className="text-muted">≈ {formatDecimal(fb.answer)}</span>
            </p>
            <ol className="space-y-1 border-l-2 border-info/40 pl-3 text-sm text-fg/85">
              {fb.solution.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ol>
            <Button variant="primary" size="lg" className="w-full" onClick={next}>
              {view.index + 1 === view.total ? 'See results' : 'Next question'}{' '}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Panel>
        </motion.div>
      )}
    </div>
  );
}

function Results({
  view,
  result,
  onExit,
  onPlayAgain,
}: {
  view: probability.ProbabilityView;
  result: probability.ProbabilityResult;
  onExit: () => void;
  onPlayAgain: () => void;
}) {
  return (
    <div className="space-y-4">
      <Panel className="relative overflow-hidden text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
        />
        <Eyebrow>Probability Arena</Eyebrow>
        <h2 className="mt-1 text-2xl font-semibold">Round complete</h2>
        <div data-testid="final-score" className="mt-4 text-5xl font-semibold text-accent">
          <NumberTicker value={result.score} decimals={2} />
          <span className="num ml-2 text-xl text-muted">/ {formatExact(result.maxScore)}</span>
        </div>
        <p className="num mt-2 text-sm text-muted">
          {result.correct} correct · {result.wrong} wrong · {result.unanswered} unanswered
        </p>
      </Panel>
      <Panel>
        <Eyebrow>By topic</Eyebrow>
        <div className="mt-3 space-y-2.5">
          {Object.entries(result.byTopic).map(([topic, t]) => (
            <div key={topic}>
              <div className="flex justify-between text-sm">
                <span>{TOPIC_LABELS[topic] ?? topic}</span>
                <span className="num text-muted">
                  {t.correct}/{t.asked}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/8">
                <motion.div
                  className="h-full rounded-full bg-bid"
                  initial={{ width: 0 }}
                  animate={{ width: `${(100 * t.correct) / Math.max(1, t.asked)}%` }}
                  transition={{ duration: 0.7 }}
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>
      {view.review && (
        <Panel>
          <Eyebrow>Review</Eyebrow>
          <ol className="mt-3 divide-y divide-line">
            {view.review.map((q, i) => {
              const h = view.history[i];
              return (
                <li key={q.itemKey} className="py-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="num text-muted">Q{i + 1}</span>
                    <span className={cn('num', h?.outcome === 'correct' ? 'text-bid' : 'text-ask')}>
                      {formatPoints(h?.points ?? '0/1')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{q.prompt}</p>
                  <p className="num mt-1 text-sm text-accent">Answer {formatExact(q.answer)}</p>
                </li>
              );
            })}
          </ol>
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
