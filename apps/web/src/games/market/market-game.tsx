import { market } from '@trading-arena/engine';
import { ArrowDown, ArrowUp, Lightbulb, Lock, Minus, Plus, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { NumberTicker } from '@/components/fx/number-ticker';
import { PlayingCard } from '@/components/fx/playing-card';
import { GameBar } from '@/components/game/game-bar';
import { Button } from '@/components/ui/button';
import { Eyebrow, Kbd, Panel, Stat } from '@/components/ui/panel';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

import { ERROR_TEXT, cardLabel, isRed, percent, px, signed } from './format';

interface Props extends SessionOptions {
  config: market.MarketConfig;
  onExit: () => void;
  onPlayAgain: () => void;
  onFinish?: (result: market.MarketResult) => void;
}

const def = market.makeMeAMarket;

const clampQuote = (bid: number, ask: number, maxWidth: number) => {
  if (ask - bid <= maxWidth) return { bid, ask };
  const mid = Math.round(((bid + ask) / 2) * 2) / 2;
  const half = Math.floor((maxWidth / 2) * 2) / 2;
  return { bid: mid - half, ask: mid + half };
};

export function MarketGame({ config, onExit, onPlayAgain, onFinish, ...opts }: Props) {
  const { view, result, error, clock, send, clearError, session } = useEngineSession(
    def,
    config,
    opts,
  );
  const prior = 7 * config.cards;
  const [draft, setDraft] = useState({ bid: prior - 3, ask: prior + 3 });
  const quoting = view.phase === 'QUOTING';
  const quote = clampQuote(draft.bid, draft.ask, view.maxWidth);
  const { bid, ask } = quote;
  const localError = market.quoteError(quote, view.maxWidth / 2, view.cards);
  const pendingSame = view.pending?.bid === bid && view.pending.ask === ask;

  const lastRound = useMemo(
    () =>
      config.hints && session.state.phase === 'REVEAL'
        ? market.analyseRound(config, session.state, session.state.round)
        : null,
    [config, session.state],
  );

  // Keep the engine's pending quote in step, so the timer locks what the player sees.
  useEffect(() => {
    if (!quoting || localError || pendingSame) return undefined;
    const id = setTimeout(() => {
      send({ type: 'quote', round: view.round, bid, ask });
    }, 250);
    return () => {
      clearTimeout(id);
    };
  }, [quoting, localError, pendingSame, bid, ask, send, view.round]);

  const finished = useRef(false);
  useEffect(() => {
    if (result && !finished.current) {
      finished.current = true;
      onFinish?.(result);
    }
  }, [result, onFinish]);

  const move = useCallback(
    (db: number, da: number) => {
      clearError();
      setDraft({ bid: bid + db, ask: ask + da });
    },
    [ask, bid, clearError],
  );

  const lock = useCallback(() => {
    if (localError) return;
    if (!pendingSame && !send({ type: 'quote', round: view.round, bid, ask })) return;
    send({ type: 'lock', round: view.round });
  }, [ask, bid, localError, pendingSame, send, view.round]);

  const next = useCallback(() => {
    send({ type: 'next', round: view.round });
  }, [send, view.round]);

  // Desk shortcuts: ↑/↓ shift the market, W/S widen or tighten, Enter locks or continues.
  const keys = useRef({
    move,
    lock,
    next,
    quoting,
    width: ask - bid,
    reveal: view.phase === 'REVEAL',
  });
  useEffect(() => {
    keys.current = { move, lock, next, quoting, width: ask - bid, reveal: view.phase === 'REVEAL' };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = keys.current;
      if (e.target instanceof HTMLInputElement) return;
      if (k.quoting && e.key === 'ArrowUp') k.move(0.5, 0.5);
      else if (k.quoting && e.key === 'ArrowDown') k.move(-0.5, -0.5);
      else if (k.quoting && e.key.toLowerCase() === 'w') k.move(-0.5, 0.5);
      else if (k.quoting && e.key.toLowerCase() === 's') {
        if (k.width > 1) k.move(0.5, -0.5);
      } else if (e.key === 'Enter' && k.quoting) k.lock();
      else if (e.key === 'Enter' && k.reveal) k.next();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (result && view.value !== null) {
    return <Results view={view} result={result} onExit={onExit} onPlayAgain={onPlayAgain} />;
  }

  const rec = view.tape[view.round];
  const atShort = view.inv <= -view.limit;
  const atLong = view.inv >= view.limit;
  const msLeft = view.deadline === null ? null : view.deadline - clock;

  return (
    <div className="space-y-4">
      <GameBar
        msLeft={msLeft}
        totalMs={quoting ? config.quoteMs : config.revealMs}
        timerLabel={quoting ? 'Quote timer' : 'Next round timer'}
        onQuit={onExit}
      >
        <span className="num text-fg">
          Round {view.round + 1}/{view.cards}
        </span>{' '}
        · {view.arrivalsPerRound} customers per round
      </GameBar>

      <Panel className="overflow-hidden">
        <div className="flex items-center justify-between">
          <Eyebrow>X = sum of {view.cards} cards</Eyebrow>
          <span className="num text-xs text-muted">A=1 … K=13</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2" data-testid="cards">
          {Array.from({ length: view.cards }, (_, i) => {
            const c = view.revealed[i];
            return (
              <PlayingCard
                key={i}
                label={c === undefined ? null : cardLabel(c)}
                red={c !== undefined && isRed(c)}
              />
            );
          })}
        </div>
      </Panel>

      <div className="grid grid-cols-3 gap-2">
        <Stat
          label="Position"
          testId="inventory"
          tone={view.inv > 0 ? 'bid' : view.inv < 0 ? 'ask' : undefined}
        >
          {view.inv > 0 ? `+${view.inv}` : String(view.inv).replace('-', '−')}
          <span className="ml-1 text-xs text-muted">/ ±{view.limit}</span>
        </Stat>
        <Stat label="Cash" testId="cash">
          <NumberTicker value={view.cash} format={(n) => signed(n, 1)} />
        </Stat>
        <Stat label="Max width">{px(view.maxWidth)}</Stat>
      </div>

      {view.hints && (
        <div
          data-testid="hints"
          className="flex items-start gap-3 rounded-2xl border border-info/25 bg-info/5 p-4 text-sm"
        >
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-info" />
          <div>
            Fair value from the cards <b className="num text-fg">{view.hints.fair.toFixed(2)}</b>{' '}
            <span className="text-muted">(σ {view.hints.sigma.toFixed(2)})</span>
            {view.round > 0 && (
              <>
                {' '}
                · after the order flow{' '}
                <b className="num text-fg">{view.hints.flowFair.toFixed(2)}</b>
              </>
            )}
          </div>
        </div>
      )}

      {quoting && (
        <motion.div
          key={`q${view.round}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Panel className="space-y-4">
            <div className="flex items-center justify-between">
              <Eyebrow>Your market</Eyebrow>
              <span className="num text-xs text-muted">
                width{' '}
                <span data-testid="width" className="text-fg">
                  {px(ask - bid)}
                </span>{' '}
                / {px(view.maxWidth)}
              </span>
            </div>
            <PriceLine
              bid={bid}
              ask={ask}
              fair={view.hints?.flowFair ?? null}
              sigma={view.hints?.sigma ?? null}
            />
            <div className="grid grid-cols-2 gap-3">
              <QuoteSide
                side="bid"
                value={bid}
                off={atLong}
                onStep={(d) => {
                  move(d, 0);
                }}
              />
              <QuoteSide
                side="ask"
                value={ask}
                off={atShort}
                onStep={(d) => {
                  move(0, d);
                }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                aria-label="Shift market down 1"
                onClick={() => {
                  move(-1, -1);
                }}
              >
                <ArrowDown className="h-3.5 w-3.5" /> 1
              </Button>
              <Button
                size="sm"
                variant="secondary"
                aria-label="Shift market up 1"
                onClick={() => {
                  move(1, 1);
                }}
              >
                <ArrowUp className="h-3.5 w-3.5" /> 1
              </Button>
              <span className="mx-1 h-5 w-px bg-line" />
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  if (ask - bid > 1) move(0.5, -0.5);
                }}
              >
                Tighter
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  move(-0.5, 0.5);
                }}
              >
                Wider
              </Button>
              <span className="ml-auto hidden items-center gap-1 text-xs text-muted md:flex">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> shift · <Kbd>W</Kbd>
                <Kbd>S</Kbd> width · <Kbd>Enter</Kbd> lock
              </span>
            </div>
            {(atLong || atShort) && (
              <p className="text-sm text-warn">
                You are at your position limit: your {atLong ? 'bid' : 'ask'} is switched off this
                round.
              </p>
            )}
            {localError && (
              <p className="text-sm text-ask">{ERROR_TEXT[localError] ?? localError}</p>
            )}
            <Button
              variant="primary"
              size="lg"
              shine
              className="w-full"
              disabled={!!localError}
              onClick={lock}
            >
              <Lock className="h-4 w-4" /> Lock {px(bid)} / {px(ask)}
            </Button>
          </Panel>
        </motion.div>
      )}

      {error && <p className="text-sm text-ask">{ERROR_TEXT[error.code] ?? error.message}</p>}

      {view.phase === 'REVEAL' && rec && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Panel data-testid="reveal" className="space-y-3">
            <div className="flex items-center justify-between">
              <Eyebrow>Round {view.round + 1} fills</Eyebrow>
              <span className="text-sm">
                {rec.quote
                  ? `Your market ${px(rec.quote.bid)} / ${px(rec.quote.ask)}`
                  : 'No quote: you did not trade this round'}
              </span>
            </div>
            <ul className="space-y-1.5">
              {rec.arrivals.map((a, i) => (
                <motion.li
                  key={i}
                  data-testid="arrival"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 * i }}
                  className={cn(
                    'num flex items-center justify-between rounded-lg border px-3 py-2 text-sm',
                    a.outcome === 'buy' && 'border-ask/25 bg-ask/8 text-ask',
                    a.outcome === 'sell' && 'border-bid/25 bg-bid/8 text-bid',
                    a.outcome === 'pass' && 'border-line text-muted',
                  )}
                >
                  <span>Customer {i + 1}</span>
                  <span>
                    {a.outcome === 'buy' && `lifted your ask · you sold @ ${px(a.price ?? 0)}`}
                    {a.outcome === 'sell' && `hit your bid · you bought @ ${px(a.price ?? 0)}`}
                    {a.outcome === 'pass' && 'passed'}
                  </span>
                </motion.li>
              ))}
            </ul>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-well p-3">
              <PlayingCard
                label={cardLabel(view.revealed[view.round] ?? 0)}
                red={isRed(view.revealed[view.round] ?? 0)}
                className="w-11 sm:w-12"
              />
              <p className="text-sm">
                Card {view.round + 1} revealed:{' '}
                <b className="num">{cardLabel(view.revealed[view.round] ?? 0)}</b>
              </p>
            </div>
            {lastRound && (
              <p
                data-testid="coach"
                className="rounded-xl border border-info/25 bg-info/5 p-3 text-sm"
              >
                Expected value of your quote <b className="num">{signed(lastRound.ev)}</b>. Best
                quote was{' '}
                <b className="num">
                  {px(lastRound.best.bid)} / {px(lastRound.best.ask)}
                </b>{' '}
                ({signed(lastRound.best.ev)}).
              </p>
            )}
            <Button variant="primary" size="lg" className="w-full" onClick={next}>
              {view.round + 1 === view.cards ? 'Settle and see results' : 'Next round'}
            </Button>
          </Panel>
        </motion.div>
      )}

      {quoting && view.tape.length > 0 && <Tape tape={view.tape} />}
    </div>
  );
}

function QuoteSide({
  side,
  value,
  off,
  onStep,
}: {
  side: 'bid' | 'ask';
  value: number;
  off: boolean;
  onStep: (d: number) => void;
}) {
  const name = side === 'bid' ? 'bid' : 'ask';
  return (
    <div
      className={cn(
        'rounded-xl border p-3 transition-opacity',
        side === 'bid' ? 'border-bid/30 bg-bid/5' : 'border-ask/30 bg-ask/5',
        off && 'opacity-40',
      )}
    >
      <p className={cn('text-xs font-medium', side === 'bid' ? 'text-bid' : 'text-ask')}>
        {side === 'bid' ? 'Bid · you buy' : 'Ask · you sell'}
      </p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Lower ${name}`}
          onClick={() => {
            onStep(-0.5);
          }}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <motion.span
          key={value}
          data-testid={side}
          initial={{ y: -6, opacity: 0.4 }}
          animate={{ y: 0, opacity: 1 }}
          className={cn('num text-3xl font-semibold', side === 'bid' ? 'text-bid' : 'text-ask')}
        >
          {px(value)}
        </motion.span>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Raise ${name}`}
          onClick={() => {
            onStep(0.5);
          }}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/** Bid and ask on a price line, with the fair value and ±1σ band when hints are on. */
function PriceLine({
  bid,
  ask,
  fair,
  sigma,
}: {
  bid: number;
  ask: number;
  fair: number | null;
  sigma: number | null;
}) {
  const centre = fair ?? (bid + ask) / 2;
  const half = Math.max(8, (ask - bid) / 2 + 3, sigma ? sigma * 1.6 : 0);
  const lo = centre - half;
  const pct = (x: number) => `${Math.min(100, Math.max(0, ((x - lo) / (2 * half)) * 100))}%`;
  return (
    <div className="relative h-12" aria-hidden>
      <div className="absolute inset-x-0 top-6 h-px bg-line-strong" />
      {fair !== null && sigma !== null && (
        <div
          className="absolute top-4 h-4 rounded bg-info/15"
          style={{
            left: pct(fair - sigma),
            width: `calc(${pct(fair + sigma)} - ${pct(fair - sigma)})`,
          }}
        />
      )}
      <motion.div
        className="absolute top-[22px] h-1 rounded-full bg-linear-to-r from-bid to-ask"
        animate={{ left: pct(bid), width: `calc(${pct(ask)} - ${pct(bid)})` }}
        transition={{ type: 'spring', stiffness: 400, damping: 34 }}
      />
      <Marker at={pct(bid)} tone="bid" label={px(bid)} />
      <Marker at={pct(ask)} tone="ask" label={px(ask)} />
      {fair !== null && (
        <div className="absolute top-1 -translate-x-1/2 text-center" style={{ left: pct(fair) }}>
          <div className="num text-[10px] text-info">fair</div>
          <div className="mx-auto h-6 w-px bg-info" />
        </div>
      )}
    </div>
  );
}

function Marker({ at, tone, label }: { at: string; tone: 'bid' | 'ask'; label: string }) {
  return (
    <motion.div
      className="absolute top-[17px] -translate-x-1/2"
      animate={{ left: at }}
      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
    >
      <div
        className={cn(
          'mx-auto h-3.5 w-3.5 rounded-full border-2 border-ink',
          tone === 'bid' ? 'bg-bid' : 'bg-ask',
        )}
      />
      <div
        className={cn(
          'num mt-0.5 text-center text-[10px]',
          tone === 'bid' ? 'text-bid' : 'text-ask',
        )}
      >
        {label}
      </div>
    </motion.div>
  );
}

function Tape({ tape }: { tape: market.MarketView['tape'] }) {
  return (
    <Panel>
      <Eyebrow>Tape</Eyebrow>
      <ul className="num mt-2 space-y-1 text-sm">
        {tape.map((r) => (
          <li key={r.t} className="flex items-center gap-3">
            <span className="w-8 text-muted">R{r.t + 1}</span>
            <span className="w-24 text-muted">
              {r.quote ? `${px(r.quote.bid)}/${px(r.quote.ask)}` : 'no quote'}
            </span>
            <span className="flex gap-1">
              {r.arrivals.map((a, i) => (
                <span
                  key={i}
                  className={cn(
                    'grid h-5 w-5 place-items-center rounded text-[11px] font-semibold',
                    a.outcome === 'buy' && 'bg-ask/20 text-ask',
                    a.outcome === 'sell' && 'bg-bid/20 text-bid',
                    a.outcome === 'pass' && 'bg-fg/5 text-muted',
                  )}
                >
                  {a.outcome === 'buy' ? 'B' : a.outcome === 'sell' ? 'S' : '·'}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">
        B = a customer bought your ask, S = sold to your bid, · = passed.
      </p>
    </Panel>
  );
}

function Results({
  view,
  result,
  onExit,
  onPlayAgain,
}: {
  view: market.MarketView;
  result: market.MarketResult;
  onExit: () => void;
  onPlayAgain: () => void;
}) {
  const parts = [
    {
      label: 'Spread capture',
      value: result.spreadCapture,
      note: 'earned against fair value when you traded',
    },
    {
      label: 'Inventory moves',
      value: result.inventoryPnl,
      note: 'what your position did as cards came out',
    },
  ];
  const scale = Math.max(1, ...parts.map((p) => Math.abs(p.value)));
  return (
    <div className="space-y-4">
      <Panel className="relative overflow-hidden text-center">
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full blur-3xl',
            result.pnl >= 0 ? 'bg-bid/20' : 'bg-ask/20',
          )}
        />
        <Eyebrow>Game settled</Eyebrow>
        <h2 className="mt-1 text-2xl font-semibold">Settled at {result.value}</h2>
        <div className="mt-4 flex justify-center gap-2">
          {view.revealed.map((c, i) => (
            <PlayingCard key={i} label={cardLabel(c)} red={isRed(c)} className="w-11 sm:w-12" />
          ))}
        </div>
        <p className="mt-5 text-sm text-muted">P&L</p>
        <div
          data-testid="pnl"
          className={cn('text-5xl font-semibold', result.pnl >= 0 ? 'text-bid' : 'text-ask')}
        >
          <NumberTicker value={result.pnl} format={(n) => signed(n)} />
        </div>
        <p className="num mt-2 text-sm text-muted">
          {result.trades} trades · cash {signed(result.cash, 1)} · final position {result.inv} ×{' '}
          {result.value}
        </p>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel data-testid="skill">
          <Eyebrow>Skill, luck removed</Eyebrow>
          <SkillGauge value={result.skill} />
          <p className="num text-center text-sm text-muted">
            EV score {signed(result.evScore)} of a best possible {signed(result.benchmark)}
          </p>
          <p className="mt-2 text-xs text-muted">
            EV score is the expected profit of your quotes given what you knew (cards and order
            flow), so a lucky card cannot inflate it.
          </p>
        </Panel>
        <Panel>
          <Eyebrow>Where the P&L came from</Eyebrow>
          <div className="mt-4 space-y-4">
            {parts.map((p) => (
              <div key={p.label}>
                <div className="flex justify-between text-sm">
                  <span>{p.label}</span>
                  <span className={cn('num', p.value >= 0 ? 'text-bid' : 'text-ask')}>
                    {signed(p.value)}
                  </span>
                </div>
                <div className="relative mt-1.5 h-2 rounded-full bg-fg/8">
                  <div className="absolute inset-y-0 left-1/2 w-px bg-line-strong" />
                  <motion.div
                    className={cn(
                      'absolute inset-y-0 rounded-full',
                      p.value >= 0 ? 'left-1/2 bg-bid' : 'right-1/2 bg-ask',
                    )}
                    initial={{ width: 0 }}
                    animate={{ width: `${(50 * Math.abs(p.value)) / scale}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                </div>
                <p className="mt-1 text-xs text-muted">{p.note}</p>
              </div>
            ))}
            <p className="text-xs text-muted">
              When informed customers pick you off, it shows up in inventory moves: that is adverse
              selection.
            </p>
          </div>
        </Panel>
      </div>

      <Panel>
        <Eyebrow>Round by round</Eyebrow>
        <div className="mt-3 overflow-x-auto">
          <table className="num w-full min-w-[520px] text-sm">
            <thead className="text-left text-xs text-muted">
              <tr>
                <th className="py-1 font-normal">Round</th>
                <th className="font-normal">Fair → after flow</th>
                <th className="font-normal">You</th>
                <th className="font-normal">Best</th>
                <th className="font-normal">Flow</th>
              </tr>
            </thead>
            <tbody>
              {result.rounds.map((r) => (
                <tr key={r.t} className="border-t border-line">
                  <td className="py-2">R{r.t + 1}</td>
                  <td>
                    {r.fair.toFixed(1)} → {r.flowFair.toFixed(1)}
                  </td>
                  <td className={r.ev >= 0 ? 'text-bid' : 'text-ask'}>
                    {r.quote ? `${px(r.quote.bid)}/${px(r.quote.ask)}` : '—'} ({signed(r.ev)})
                  </td>
                  <td className="text-muted">
                    {px(r.best.bid)}/{px(r.best.ask)} ({signed(r.best.ev)})
                  </td>
                  <td>
                    <span className="flex gap-1">
                      {view.tape[r.t]?.arrivals.map((a, i) => (
                        <span
                          key={i}
                          title={a.informed ? 'informed' : 'noise'}
                          className={cn(
                            'grid h-5 w-5 place-items-center rounded text-[10px]',
                            a.informed ? 'bg-warn/20 text-warn' : 'bg-fg/5 text-muted',
                          )}
                        >
                          {a.outcome === 'buy' ? 'B' : a.outcome === 'sell' ? 'S' : '·'}
                        </span>
                      ))}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-muted">
          Amber = informed customer (they knew X). Grey = noise.
        </p>
      </Panel>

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

/** Half-ring gauge for a 0..1 skill ratio (negative shows as 0, with the real % in text). */
function SkillGauge({ value }: { value: number }) {
  const v = Math.min(1, Math.max(0, value));
  const r = 70;
  const c = Math.PI * r;
  return (
    <div className="relative mx-auto mt-2 w-48">
      <svg viewBox="0 0 160 90" className="w-full" aria-hidden>
        <path
          d="M10 80 A70 70 0 0 1 150 80"
          fill="none"
          stroke="color-mix(in oklab, var(--color-fg) 8%, transparent)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <motion.path
          d="M10 80 A70 70 0 0 1 150 80"
          fill="none"
          stroke="url(#skill)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - v) }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="skill">
            <stop offset="0" stopColor="var(--color-ask)" />
            <stop offset="0.5" stopColor="var(--color-warn)" />
            <stop offset="1" stopColor="var(--color-bid)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="num absolute inset-x-0 bottom-0 text-center text-3xl font-semibold">
        {percent(value)}
      </div>
    </div>
  );
}
