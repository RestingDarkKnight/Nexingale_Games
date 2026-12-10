import { dailyNumber } from '@trading-arena/engine';
import { Check, Copy, Divide, Flag, Minus, Plus, Share2, Undo2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { GameBar } from '@/components/game/game-bar';
import { TraderVersion } from '@/components/game/trader-version';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel, Stat } from '@/components/ui/panel';
import type { GameInfo } from '@/lib/games';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

import { shareText, type DailyResult } from './daily-store';

type Op = dailyNumber.Op;
const OPS: { op: Op; label: string; Icon: typeof Plus }[] = [
  { op: '+', label: 'Add', Icon: Plus },
  { op: '-', label: 'Subtract', Icon: Minus },
  { op: '*', label: 'Multiply', Icon: X },
  { op: '/', label: 'Divide', Icon: Divide },
];
const SYM: Record<Op, string> = { '+': '+', '-': '−', '*': '×', '/': '÷' };

interface Props extends SessionOptions {
  game: GameInfo;
  /** Daily puzzle number, or null for a practice puzzle. */
  daily: { number: number; day: string } | null;
  onExit: () => void;
  onPractice: () => void;
  onFinish: (r: dailyNumber.DailyNumberResult) => void;
}

const CFG = dailyNumber.defaultDailyNumberConfig();

const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function DailyNumberGame({ game, daily, onExit, onPractice, onFinish, ...opts }: Props) {
  const { view, result, error, clock, send, clearError, session } = useEngineSession(
    dailyNumber.dailyNumber,
    CFG,
    opts,
  );
  const [first, setFirst] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);

  const finished = useRef(false);
  useEffect(() => {
    if (result && !finished.current) {
      finished.current = true;
      onFinish(result);
    }
  }, [result, onFinish]);

  const tap = (id: number) => {
    clearError();
    if (first === null || op === null) {
      setFirst(first === id ? null : id);
      return;
    }
    if (id === first) return;
    const a = view.tiles[first];
    const b = view.tiles[id];
    if (!a || !b) return;
    // Order the pair so subtraction stays positive and division comes out whole, if it can.
    const swap =
      (op === '-' && a.value < b.value) ||
      (op === '/' && a.value % b.value !== 0 && b.value % a.value === 0);
    const ok = send({
      type: 'combine',
      n: view.n,
      a: swap ? id : first,
      b: swap ? first : id,
      op,
    });
    if (ok) {
      setFirst(null);
      setOp(null);
    }
  };

  if (result) {
    return (
      <Result
        game={game}
        result={result}
        daily={daily}
        onExit={onExit}
        onPractice={onPractice}
        moves={view.moves.map((m) => describe(view, m))}
      />
    );
  }

  const live = view.tiles.filter((t) => !t.used);
  const closest = dailyNumber.closestTile(view);
  const elapsed = clock - session.startedAt;

  return (
    <div className="space-y-4">
      <GameBar msLeft={null} totalMs={1} onQuit={onExit}>
        <span className="num">
          {daily ? `Daily #${daily.number}` : 'Practice puzzle'} · {mmss(elapsed)}
        </span>
      </GameBar>

      <Panel className="text-center">
        <Eyebrow>Make this number</Eyebrow>
        <div data-testid="target" className="num mt-1 text-6xl font-semibold text-accent">
          {view.target}
        </div>
        <p className="num mt-1 text-xs text-muted">
          par {view.par} tiles · each tile once · whole numbers above zero
        </p>
      </Panel>

      <Panel>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Tiles">
          <AnimatePresence initial={false} mode="popLayout">
            {live.map((t) => (
              <motion.button
                key={t.id}
                layout
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                type="button"
                aria-pressed={first === t.id}
                aria-label={`Tile ${t.value}`}
                onClick={() => {
                  tap(t.id);
                }}
                className={cn(
                  'num grid h-16 min-w-16 place-items-center rounded-xl border px-3 text-2xl font-semibold transition-colors',
                  first === t.id
                    ? 'border-accent bg-accent/20 text-accent'
                    : t.from
                      ? 'border-info/40 bg-info/10 text-fg hover:bg-info/20'
                      : 'border-line-strong bg-panel-strong text-fg hover:bg-white/10',
                )}
              >
                {t.value}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
        <div className="mt-4 flex justify-center gap-2" role="group" aria-label="Operations">
          {OPS.map(({ op: o, label, Icon }) => (
            <Button
              key={o}
              aria-label={label}
              aria-pressed={op === o}
              variant={op === o ? 'primary' : 'secondary'}
              size="icon"
              disabled={first === null}
              onClick={() => {
                clearError();
                setOp(op === o ? null : o);
              }}
            >
              <Icon className="h-5 w-5" />
            </Button>
          ))}
        </div>
        <p className="mt-3 min-h-5 text-center text-sm" aria-live="polite">
          {error ? (
            <span className="text-ask">{error.message}</span>
          ) : first === null ? (
            <span className="text-muted">Tap a tile to start.</span>
          ) : op === null ? (
            <span className="text-muted">Now pick + − × or ÷.</span>
          ) : (
            <span className="text-muted">
              {view.tiles[first]?.value} {SYM[op]} … tap the second tile.
            </span>
          )}
        </p>
      </Panel>

      {view.moves.length > 0 && (
        <Panel>
          <Eyebrow>Your steps</Eyebrow>
          <ol className="num mt-2 space-y-1 text-sm">
            {view.moves.map((m, i) => (
              <li key={i}>{describe(view, m)}</li>
            ))}
          </ol>
        </Panel>
      )}

      <div className="grid grid-cols-3 gap-2">
        <Button
          disabled={view.moves.length === 0}
          onClick={() => {
            setFirst(null);
            setOp(null);
            send({ type: 'undo', n: view.n });
          }}
        >
          <Undo2 className="h-4 w-4" /> Undo
        </Button>
        <Button
          variant="primary"
          disabled={!closest}
          onClick={() => {
            if (closest) send({ type: 'submit', n: view.n, tile: closest.id });
          }}
        >
          <Check className="h-4 w-4" /> Submit {closest?.value}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            send({ type: 'give_up', n: view.n });
          }}
        >
          <Flag className="h-4 w-4" /> Give up
        </Button>
      </div>
    </div>
  );
}

function describe(view: dailyNumber.DailyNumberView, m: dailyNumber.Move): string {
  const a = view.tiles[m.a]?.value;
  const b = view.tiles[m.b]?.value;
  const c = view.tiles[m.made]?.value;
  return `${a} ${SYM[m.op]} ${b} = ${c}`;
}

function Result({
  game,
  result,
  daily,
  moves,
  onExit,
  onPractice,
}: {
  game: GameInfo;
  result: dailyNumber.DailyNumberResult;
  daily: { number: number; day: string } | null;
  moves: string[];
  onExit: () => void;
  onPractice: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const exact = result.distance === 0;
  const record: DailyResult | null = daily
    ? {
        day: daily.day,
        number: daily.number,
        target: result.target,
        answer: result.answer,
        stars: result.stars,
        points: result.points,
        tilesUsed: result.tilesUsed,
        par: result.par,
        elapsedMs: result.elapsedMs,
        gaveUp: result.gaveUp,
      }
    : null;
  const share = async () => {
    if (!record) return;
    const text = shareText(record, `${location.origin}${location.pathname}#/play/daily_number`);
    try {
      if (typeof navigator.share === 'function') await navigator.share({ text });
      else await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Cancelled or blocked: nothing to do.
    }
  };
  return (
    <div className="space-y-4">
      <Panel className="relative overflow-hidden text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
        />
        <Eyebrow>{daily ? `Daily Number #${daily.number}` : 'Practice puzzle'}</Eyebrow>
        <h2 className="mt-1 text-2xl font-semibold">
          {result.gaveUp
            ? 'Here is one way'
            : exact
              ? result.stars === 3
                ? 'Perfect: exact at par!'
                : 'Exact!'
              : `${result.distance} away`}
        </h2>
        <div
          data-testid="stars"
          className="mt-3 text-4xl tracking-widest"
          aria-label={`${result.stars} of 3 stars`}
        >
          <span className="text-warn">{'★'.repeat(result.stars)}</span>
          <span className="text-white/15">{'★'.repeat(3 - result.stars)}</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-left">
          <Stat label="Points" tone="bid" testId="points">
            {result.points}
          </Stat>
          <Stat label="Tiles / par">
            {result.answer === null ? '–' : `${result.tilesUsed} / ${result.par}`}
          </Stat>
          <Stat label="Time">{mmss(result.elapsedMs)}</Stat>
        </div>
      </Panel>
      <Panel>
        <Eyebrow>Target {result.target}</Eyebrow>
        {moves.length > 0 && (
          <p className="num mt-2 text-sm">
            You: {moves.join(' · ')}
            {result.answer !== null ? ` → ${result.answer}` : ''}
          </p>
        )}
        <p className="num mt-2 text-sm text-muted" data-testid="solution">
          A par solution: {result.solution} = {result.target}
        </p>
      </Panel>
      <div className="grid gap-2 sm:grid-cols-3">
        {record && (
          <Button variant="primary" onClick={() => void share()}>
            {copied ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}{' '}
            {copied ? 'Copied' : 'Share result'}
          </Button>
        )}
        <Button onClick={onPractice}>Practice puzzle</Button>
        <Button variant="ghost" onClick={onExit}>
          Back
        </Button>
      </div>
      <TraderVersion game={game} />
    </div>
  );
}
