import { guesstimate as G } from '@trading-arena/engine';
import { ArrowRight, ChevronsUp, ExternalLink, Layers, TrendingDown } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { NumberTicker } from '@/components/fx/number-ticker';
import { GameBar } from '@/components/game/game-bar';
import { TraderVersion } from '@/components/game/trader-version';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import type { GameInfo } from '@/lib/games';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

import { words } from './amount';
import { AnswerInput } from './answer-input';

export const GT_TEXT = {
  level: 'Level',
  lock: 'Lock in',
  next: 'Next',
  cleared: 'Level cleared',
  fell: 'Climb over',
  real: 'Real',
  you: 'You',
  yourTotal: 'Your total',
  again: 'Climb again',
  back: 'Back',
  reached: 'Levels cleared',
  source: 'Source',
  answer: 'Your answer',
} as const;

const CFG = G.defaultGuesstimateConfig();

const fmt = (unit: string, x: number) => (unit === '₹' ? `₹${words(x)}` : `${words(x)} ${unit}`);
const tone = (p: number) => (p >= 80 ? 'text-bid' : p >= 40 ? 'text-warn' : 'text-ask');

interface Props extends SessionOptions {
  game: GameInfo;
  onExit: () => void;
  onPlayAgain: () => void;
  onFinish: (r: G.GuesstimateResult) => void;
}

export function GuesstimateGame({ game, onExit, onPlayAgain, onFinish, ...opts }: Props) {
  const { view, result, send } = useEngineSession(G.guesstimate, CFG, opts);
  const [value, setValue] = useState<number | null>(null);
  const [steps, setSteps] = useState<(number | null)[]>([]);
  const [revealing, setRevealing] = useState(false);
  const finished = useRef(false);
  useEffect(() => {
    if (result && !finished.current) {
      finished.current = true;
      onFinish(result);
    }
  }, [result, onFinish]);

  if (result && !revealing) {
    return (
      <div className="space-y-4">
        <Panel className="text-center">
          <p className="text-sm text-muted">{GT_TEXT.yourTotal}</p>
          <div data-testid="final-points" className="display mt-1 text-6xl text-accent">
            <NumberTicker value={result.points} />
          </div>
          <div className="mt-4 flex justify-center gap-1.5" aria-label={GT_TEXT.reached}>
            {G.LEVELS.map((L) => (
              <span
                key={L.level}
                className={cn(
                  'num rounded-lg border px-2.5 py-1 text-xs',
                  L.level <= result.cleared
                    ? 'border-bid/40 bg-bid/10 text-bid'
                    : 'border-line text-muted',
                )}
              >
                {L.name}
              </span>
            ))}
          </div>
        </Panel>
        <Panel>
          <ul className="divide-y divide-line text-sm">
            {result.answers.map((a) => {
              const card = cardFor(a);
              return (
                <li key={a.i} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0">
                    <span className="block truncate">{card.title}</span>
                    <span className="num block text-xs text-muted">
                      {GT_TEXT.you} {fmt(card.unit, a.value)} · {GT_TEXT.real} {a.answerText}
                    </span>
                  </span>
                  <span className={cn('num shrink-0 font-semibold', tone(a.points))}>
                    {a.points}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="primary" onClick={onPlayAgain}>
            {GT_TEXT.again}
          </Button>
          <Button variant="ghost" onClick={onExit}>
            {GT_TEXT.back}
          </Button>
        </div>
        <TraderVersion game={game} />
      </div>
    );
  }

  const bar = (
    <GameBar msLeft={null} totalMs={1} onQuit={onExit}>
      <span className="num">
        {GT_TEXT.level} {view.level ?? view.last?.ref.level} · {view.points}
      </span>
    </GameBar>
  );

  const last = view.last;
  if (revealing && last) {
    const card = cardFor(last);
    const ld = view.levelDone;
    return (
      <div className="space-y-4">
        {bar}
        <Panel className="text-center">
          <p className="text-sm text-muted">{card.title}</p>
          <motion.p
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={cn('display mt-2 text-5xl', tone(last.points))}
            data-testid="reveal-points"
          >
            +{last.points}
          </motion.p>
          <div className="num mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-xl border border-line p-2">
              <p className="text-xs text-muted">{GT_TEXT.you}</p>
              <p>{fmt(card.unit, last.value)}</p>
            </div>
            <div className="rounded-xl border border-bid/30 p-2">
              <p className="text-xs text-muted">{GT_TEXT.real}</p>
              <p>{last.answerText}</p>
            </div>
          </div>
          {last.stepPoints && card.steps.length > 0 && (
            <ul className="mt-3 space-y-1 text-left text-xs">
              {card.steps.map((s, k) => (
                <li key={s.label} className="num flex justify-between gap-2">
                  <span className="text-muted">{s.label}</span>
                  <span>
                    {s.scale === 'pct' ? `${last.steps?.[k] ?? 0}%` : words(last.steps?.[k] ?? 0)}{' '}
                    <span className="text-muted">
                      (ref{' '}
                      {s.scale === 'pct'
                        ? `${last.stepBands?.[k]?.[0]}–${last.stepBands?.[k]?.[1]}%`
                        : `${words(last.stepBands?.[k]?.[0] ?? 0)}–${words(last.stepBands?.[k]?.[1] ?? 0)}`}
                      )
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {last.source.startsWith('http') && (
            <a
              href={last.source}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-xs text-muted hover:text-fg"
            >
              {GT_TEXT.source} <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </Panel>
        {ld && (
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            role="status"
            className={cn(
              'flex items-center gap-3 rounded-2xl border p-4',
              ld.cleared ? 'border-bid/40 bg-bid/10 text-bid' : 'border-ask/40 bg-ask/10 text-ask',
            )}
          >
            {ld.cleared ? <ChevronsUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
            <span className="display text-lg">{ld.cleared ? GT_TEXT.cleared : GT_TEXT.fell}</span>
            <span className="num ml-auto text-sm">{Math.round(ld.mean)}</span>
          </motion.div>
        )}
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => {
            setRevealing(false);
          }}
        >
          {GT_TEXT.next} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  const q = view.question;
  if (!q) return null;
  const layered = q.kind === 'layered';
  const stepVals = q.steps.map((_, k) => steps[k] ?? null);
  const ready = layered ? stepVals.every((v) => v !== null) : value !== null;
  const lock = () => {
    if (!ready) return;
    const ok = layered
      ? send({ type: 'answer', i: view.i, steps: stepVals.map((v) => v ?? 1) })
      : send({ type: 'answer', i: view.i, value: value ?? 1 });
    if (ok) {
      setRevealing(true);
      setValue(null);
      setSteps([]);
    }
  };
  return (
    <div className="space-y-4">
      {bar}
      <LevelLadder level={view.level ?? 1} inLevel={view.inLevel} />
      <motion.div key={view.i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
        <Panel className="space-y-5">
          <div>
            <h2 className="text-xl font-semibold" data-testid="question-text">
              {q.text}
            </h2>
            {q.detail && <p className="text-sm text-muted">{q.detail}</p>}
          </div>
          {layered ? (
            <div className="space-y-5">
              {q.steps.map((s, k) => (
                <div key={s.label} className="rounded-xl border border-line p-3">
                  <p className="num mb-2 flex items-center gap-1.5 text-[11px] text-muted uppercase">
                    <Layers className="h-3 w-3" />
                    {k === 0 ? 'Start' : s.op === 'mul' ? '×' : '÷'}
                  </p>
                  <AnswerInput
                    label={s.label}
                    unit={s.unit}
                    scale={s.scale}
                    range={s.range}
                    value={stepVals[k] ?? null}
                    onChange={(v) => {
                      setSteps((xs) => {
                        const next = q.steps.map((_, j) => xs[j] ?? null);
                        next[k] = v;
                        return next;
                      });
                    }}
                  />
                </div>
              ))}
              <p className="num text-right text-sm" data-testid="layered-total">
                = {ready ? fmt(q.unit, combineSteps(q, stepVals)) : '…'}
              </p>
            </div>
          ) : (
            <AnswerInput
              label={GT_TEXT.answer}
              unit={q.unit}
              scale="log"
              range={q.range}
              value={value}
              onChange={setValue}
            />
          )}
          <Button variant="primary" size="lg" className="w-full" disabled={!ready} onClick={lock}>
            {GT_TEXT.lock}
          </Button>
        </Panel>
      </motion.div>
    </div>
  );
}

function combineSteps(q: G.QuestionCard, vals: readonly (number | null)[]): number {
  return q.steps.reduce((acc, s, k) => {
    const v = (vals[k] ?? 1) / (s.scale === 'pct' ? 100 : 1);
    return k === 0 ? v : s.op === 'mul' ? acc * v : acc / v;
  }, 1);
}

function cardFor(a: G.Reveal): { title: string; unit: string; steps: G.QuestionCard['steps'] } {
  const c = G.questionCard(a.ref);
  return { title: c.text, unit: c.unit, steps: c.steps };
}

function LevelLadder({ level, inLevel }: { level: number; inLevel: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`${GT_TEXT.level} ${level}`}>
      {G.LEVELS.map((L) => (
        <div key={L.level} className="flex-1">
          <div className="flex gap-0.5">
            {Array.from({ length: L.count }, (_, k) => (
              <span
                key={k}
                className={cn(
                  'h-1.5 flex-1 rounded-full',
                  L.level < level || (L.level === level && k < inLevel)
                    ? 'bg-accent'
                    : L.level === level && k === inLevel
                      ? 'bg-accent/50'
                      : 'bg-white/10',
                )}
              />
            ))}
          </div>
          <p
            className={cn(
              'num mt-1 truncate text-[10px]',
              L.level === level ? 'text-fg' : 'text-muted',
            )}
          >
            {L.name}
          </p>
        </div>
      ))}
    </div>
  );
}
