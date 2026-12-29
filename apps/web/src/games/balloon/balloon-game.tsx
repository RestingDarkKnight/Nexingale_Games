/**
 * Balloon Risk play screen for both modes: Balloon Pop (basic) and Trader's Balloon (advanced).
 * Input is never blocked by an animation: bursts and banks play on overlay layers while the next
 * balloon is already live. Space pumps, Enter banks.
 */
import { balloon } from '@trading-arena/engine';
import { ArrowUpFromLine, ShieldCheck, ShieldAlert, Wind } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { NumberTicker } from '@/components/fx/number-ticker';
import { GameBar } from '@/components/game/game-bar';
import { Button } from '@/components/ui/button';
import { Eyebrow, Kbd, Panel } from '@/components/ui/panel';
import { cn } from '@/lib/utils';

import { BalloonArt, BankFx, BurstFx, type BalloonTone } from './balloon-art';
import { BasicResults, TearSheet, type AwardSummary } from './tear-sheet';
import type { BalloonPlay, BalloonView } from './use-balloon';

const ROMAN = ['I', 'II', 'III'] as const;

export function toneFor(cfg: balloon.BalloonConfig, j: number): BalloonTone {
  if (!('mode' in cfg)) return 'sky';
  if (cfg.mode === 'basic')
    return cfg.difficulty === 'easy' ? 'emerald' : cfg.difficulty === 'normal' ? 'sky' : 'amber';
  const a = balloon.actOf(j).act;
  return a === 1 ? 'lime' : a === 2 ? 'sky' : 'violet';
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

interface Props {
  play: BalloonPlay;
  award: AwardSummary | null;
  onExit: () => void;
  onPlayAgain: () => void;
}

export function BalloonGame({ play, award, onExit, onPlayAgain }: Props) {
  const { view, report, config } = play;
  if (report && view?.done) {
    return 'mode' in config && config.mode === 'trader' ? (
      <TearSheet
        report={report}
        award={award}
        verified={play.verified}
        onExit={onExit}
        onPlayAgain={onPlayAgain}
      />
    ) : (
      <BasicResults
        report={report}
        award={award}
        verified={play.verified}
        onExit={onExit}
        onPlayAgain={onPlayAgain}
      />
    );
  }
  if (!view) {
    return (
      <div className="grid place-items-center pt-32" role="status" aria-label="Starting session">
        {play.error ? (
          <p className="text-ask">Could not start: {play.error}</p>
        ) : (
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
        )}
      </div>
    );
  }
  return <Table play={play} view={view} onExit={onExit} />;
}

function Table({
  play,
  view,
  onExit,
}: {
  play: BalloonPlay;
  view: BalloonView;
  onExit: () => void;
}) {
  const trader = view.mode === 'trader';
  const tone = toneFor(play.config, view.j);
  const [actSeen, setActSeen] = useState(0);
  // Burst/bank animation and announcement come from the revealed history, not from timing.
  const last = view.history.at(-1) ?? null;
  const lastTone = last ? toneFor(play.config, last.j) : tone;
  const said = !last
    ? ''
    : last.outcome === 'popped'
      ? `Popped on pump ${last.popPoint}. Lost ${last.n * view.pointsPerPump} points${last.points < 0 ? ` and ${-last.points} more as a penalty` : ''}.`
      : `${last.timeout ? 'Time up: banked' : 'Banked'} ${last.points} points. It would have popped on pump ${last.popPoint}.`;

  const act = trader ? view.act : null;
  const showActCard =
    act !== null &&
    view.n === 0 &&
    actSeen < act.act &&
    view.j === balloon.ACTS[act.act - 1]?.first;
  const dismissAct = () => {
    if (view.act) setActSeen(view.act.act);
  };

  const pump = () => {
    dismissAct();
    play.pump();
  };
  const bank = () => {
    dismissAct();
    play.bank();
  };

  const handlers = useRef({ pump, bank });
  useEffect(() => {
    handlers.current = { pump, bank };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === ' ' || e.key === 'ArrowUp') handlers.current.pump();
      else if (e.key === 'Enter' || e.key === 'b') handlers.current.bank();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const msLeft = view.decisionDeadline !== null ? view.decisionDeadline - play.clock : null;
  const status = trader
    ? `BALLOON ${pad(view.j + 1)}/${pad(view.balloons)} · ACT ${ROMAN[(view.act?.act ?? 1) - 1]}`
    : `Balloon ${view.j + 1} of ${view.balloons} · ${view.levelName}`;

  return (
    <div className="space-y-4">
      <GameBar
        msLeft={msLeft}
        totalMs={view.decisionMs ?? 1}
        {...(msLeft !== null
          ? { timerLabel: `${Math.max(0, Math.ceil(msLeft / 1000))} seconds to decide` }
          : {})}
        onQuit={onExit}
      >
        <span data-testid="balloon-status" className={cn(trader && 'num tracking-wider text-fg')}>
          {status}
        </span>
        {trader && <span className="ml-2 text-muted">{view.act?.name}</span>}
      </GameBar>

      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5',
            play.verified ? 'border-bid/40 text-bid' : 'border-warn/40 text-warn',
          )}
        >
          {play.verified ? (
            <ShieldCheck className="h-3 w-3" />
          ) : (
            <ShieldAlert className="h-3 w-3" />
          )}
          {play.verified ? 'Server-verified' : 'Practice: not verified'}
        </span>
        {view.penalty === 'half' && (
          <span className="text-ask">Burst penalty: half the balloon again</span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Readout label="Bank" testId="bank" tone={view.banked < 0 ? 'ask' : undefined}>
          <NumberTicker value={view.banked} />
        </Readout>
        <Readout label="At risk" testId="at-risk" tone="warn">
          {view.value}
        </Readout>
        <Readout label={trader ? 'Remaining' : 'Pumps'} testId="third">
          {trader ? view.remaining : view.n}
        </Readout>
      </div>

      {trader ? <Tape view={view} /> : <Dots view={view} />}

      <Panel className="relative h-80 overflow-hidden p-0 sm:h-96">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--color-fg)_5%,transparent),transparent_60%)]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(color-mix(in_oklab,var(--color-fg)_4%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_oklab,var(--color-fg)_4%,transparent)_1px,transparent_1px)] bg-[size:28px_28px]"
        />
        <BalloonArt
          key={view.j}
          n={view.n}
          tone={tone}
          pressure={view.nMax ? view.n / view.nMax : 0}
          label={`Balloon ${view.j + 1}, ${view.n} pumps, worth ${view.value} points`}
        />
        <BurstFx burstKey={last?.outcome === 'popped' ? `b${last.j}` : null} tone={lastTone} />
        <BankFx
          bankKey={last?.outcome === 'banked' ? `k${last.j}` : null}
          points={last?.points ?? 0}
          tone={lastTone}
        />
        <div className="num absolute top-3 left-3 text-xs text-muted">
          {view.n} pump{view.n === 1 ? '' : 's'} · {view.pointsPerPump}/pump
        </div>
        <AnimatePresence>
          {act && showActCard && (
            <motion.div
              key={act.act}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="absolute inset-3 grid place-items-center rounded-2xl border border-line-strong bg-ink/90 p-5 text-center backdrop-blur"
              data-testid="act-card"
            >
              <div className="max-w-sm space-y-3">
                <Eyebrow>
                  Act {ROMAN[act.act - 1]} · balloons {view.j + 1}–{view.j + 6}
                </Eyebrow>
                <h3 className="text-2xl font-semibold">{act.name}</h3>
                <p className="text-sm leading-relaxed text-fg/85">{act.rule}</p>
                <Button variant="primary" onClick={dismissAct}>
                  Start act {ROMAN[act.act - 1]}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Panel>

      {view.coach && (
        <Panel className="grid grid-cols-3 gap-2 py-3 text-center text-xs" data-testid="coach">
          <div>
            <Eyebrow>Burst chance</Eyebrow>
            <p className="num mt-1 text-base text-warn">
              {(100 * view.coach.burstChance).toFixed(1)}%
            </p>
          </div>
          <div>
            <Eyebrow>EV: pump</Eyebrow>
            <p
              className={cn(
                'num mt-1 text-base',
                view.coach.evPump > view.coach.evBank ? 'text-bid' : 'text-muted',
              )}
            >
              {view.coach.evPump.toFixed(1)}
            </p>
          </div>
          <div>
            <Eyebrow>EV: bank</Eyebrow>
            <p
              className={cn(
                'num mt-1 text-base',
                view.coach.evBank >= view.coach.evPump ? 'text-bid' : 'text-muted',
              )}
            >
              {view.coach.evBank.toFixed(1)}
            </p>
          </div>
        </Panel>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="primary"
          size="lg"
          className="h-16 text-lg"
          onClick={pump}
          disabled={play.busy || view.n >= view.nMax}
          aria-keyshortcuts="Space"
        >
          <Wind className="h-5 w-5" /> Pump
        </Button>
        <Button
          variant="bid"
          size="lg"
          className="h-16 text-lg"
          onClick={bank}
          disabled={play.busy}
          aria-keyshortcuts="Enter"
        >
          <ArrowUpFromLine className="h-5 w-5" /> Bank {view.value}
        </Button>
      </div>
      <p className="hidden text-center text-xs text-muted sm:block">
        <Kbd>Space</Kbd> pump · <Kbd>Enter</Kbd> bank
        {view.decisionMs ? ' · when time runs out the balloon is banked for you' : ''}
      </p>
      {play.error && (
        <p role="alert" className="text-center text-sm text-ask">
          {play.error}
        </p>
      )}
      <p aria-live="polite" className="sr-only" data-testid="announce">
        {said}
      </p>
    </div>
  );
}

function Readout({
  label,
  children,
  tone,
  testId,
}: {
  label: string;
  children: React.ReactNode;
  tone?: 'ask' | 'warn' | undefined;
  testId: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-panel px-3 py-2">
      <Eyebrow>{label}</Eyebrow>
      <p
        data-testid={testId}
        className={cn(
          'num mt-0.5 text-xl font-semibold',
          tone === 'ask' && 'text-ask',
          tone === 'warn' && 'text-warn',
        )}
      >
        {children}
      </p>
    </div>
  );
}

/** Basic mode: one dot per balloon, coloured by outcome. */
function Dots({ view }: { view: BalloonView }) {
  return (
    <div className="flex flex-wrap justify-center gap-1.5" aria-label="Balloons so far">
      {Array.from({ length: view.balloons }, (_, j) => {
        const h = view.history[j];
        return (
          <span
            key={j}
            title={h ? `${h.outcome === 'banked' ? 'Banked' : 'Popped'} at ${h.n}` : undefined}
            className={cn(
              'h-2.5 w-2.5 rounded-full border',
              h?.outcome === 'banked' && 'border-bid bg-bid',
              h?.outcome === 'popped' && 'border-ask bg-ask',
              !h && j === view.j && 'border-accent bg-accent/30',
              !h && j !== view.j && 'border-line-strong',
            )}
          />
        );
      })}
    </div>
  );
}

const TAPE_SCALE = 36;

/**
 * Trader mode: the tape. One cell per balloon; a finished balloon becomes a bar of pumps
 * survived, with a tick where it would have burst.
 */
export function Tape({ view }: { view: BalloonView }) {
  return (
    <div
      className="rounded-xl border border-line bg-well p-2"
      aria-label="Tape of finished balloons"
    >
      <div className="flex h-24 items-end gap-[3px]">
        {Array.from({ length: view.balloons }, (_, j) => {
          const h = view.history[j];
          const cur = !h && j === view.j;
          const height = h
            ? Math.max(4, (100 * h.n) / TAPE_SCALE)
            : cur
              ? Math.max(4, (100 * view.n) / TAPE_SCALE)
              : 0;
          return (
            <div
              key={j}
              className={cn(
                'relative h-full flex-1',
                (j === 6 || j === 12) && 'ml-1.5 border-l border-line-strong pl-[3px]',
              )}
            >
              <div className="absolute inset-x-0 bottom-0 h-full rounded-sm bg-fg/[0.03]" />
              <motion.div
                className={cn(
                  'absolute inset-x-0 bottom-0 rounded-sm',
                  h?.outcome === 'banked' && 'bg-bid/80',
                  h?.outcome === 'popped' && 'bg-ask/80',
                  cur && 'bg-accent/50',
                )}
                animate={{ height: `${Math.min(100, height)}%` }}
                transition={{ duration: 0.2 }}
              />
              {h && h.popPoint <= TAPE_SCALE && (
                <div
                  className="absolute inset-x-[-1px] h-[2px] bg-fg/80"
                  style={{ bottom: `${(100 * h.popPoint) / TAPE_SCALE}%` }}
                  title={`Would have burst on pump ${h.popPoint}`}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="num mt-1 flex justify-between text-[10px] text-muted">
        <span>I · memoryless</span>
        <span>II · rising</span>
        <span>III · unknown batch</span>
      </div>
    </div>
  );
}
