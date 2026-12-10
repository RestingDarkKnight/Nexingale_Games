import { priceGuess } from '@trading-arena/engine';
import { ArrowRight, ExternalLink, Target } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState, type SyntheticEvent } from 'react';

import { NumberTicker } from '@/components/fx/number-ticker';
import { GameBar } from '@/components/game/game-bar';
import { TraderVersion } from '@/components/game/trader-version';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel, Stat } from '@/components/ui/panel';
import type { GameInfo } from '@/lib/games';
import { useEngineSession, type SessionOptions } from '@/lib/use-engine-session';
import { cn } from '@/lib/utils';

import { describeRatio, formatRupees, parseRupees, wordsRupees } from './format';

const CATEGORY: Record<priceGuess.PriceItem['category'], string> = {
  food: 'Food',
  transport: 'Getting around',
  fees: 'Fees',
  vehicles: 'Vehicles',
  gadgets: 'Gadgets',
  home: 'Home',
  travel: 'Travel',
};

const CFG = priceGuess.defaultPriceGuessConfig();

/** Geometric-mean miss: "18%" when close, "3.2×" once guesses are off by a factor of 2 or more. */
function typicalMiss(meanLog10: number): string {
  const f = 10 ** meanLog10;
  return f >= 2 ? `${f.toFixed(1)}×` : `${Math.round(100 * (f - 1))}%`;
}

interface Props extends SessionOptions {
  game: GameInfo;
  onExit: () => void;
  onPlayAgain: () => void;
  onFinish: (r: priceGuess.PriceGuessResult) => void;
}

export function PriceGuessGame({ game, onExit, onPlayAgain, onFinish, ...opts }: Props) {
  const { view, result, send } = useEngineSession(priceGuess.priceGuess, CFG, opts);
  const [text, setText] = useState('');
  const [revealing, setRevealing] = useState(false);
  const finished = useRef(false);
  const [showResult, setShowResult] = useState(false);
  useEffect(() => {
    if (result && !finished.current) {
      finished.current = true;
      onFinish(result);
    }
  }, [result, onFinish]);

  const paise = parseRupees(text);
  const submit = (e: SyntheticEvent) => {
    e.preventDefault();
    if (paise === null || revealing) return;
    if (send({ type: 'guess', i: view.i, paise })) {
      setRevealing(true);
      setText('');
    }
  };

  if (result && showResult) {
    return (
      <div className="space-y-4">
        <Panel className="relative overflow-hidden text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
          />
          <Eyebrow>Price Guess</Eyebrow>
          <h2 className="mt-1 text-2xl font-semibold">Bill, please</h2>
          <div data-testid="final-points" className="mt-3 text-6xl font-semibold text-accent">
            <NumberTicker value={result.points} />
          </div>
          <p className="num mt-2 text-sm text-muted">
            out of {100 * result.guesses.length} · {result.bullseyes} bullseyes (within 10%)
          </p>
        </Panel>
        <Panel>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Typical miss">{typicalMiss(result.meanLogError)}</Stat>
            <Stat label="Your lean">
              {result.overShare > 0.6
                ? 'Too high'
                : result.overShare < 0.4
                  ? 'Too low'
                  : 'Balanced'}
            </Stat>
          </div>
          <ul className="mt-4 divide-y divide-line text-sm">
            {result.guesses.map((g) => (
              <li key={g.i} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate">{g.item.name}</span>
                  <span className="num block text-xs text-muted">
                    you {wordsRupees(g.paise)} · real {wordsRupees(g.price)}
                  </span>
                </span>
                <span
                  className={cn(
                    'num shrink-0 font-semibold',
                    g.points >= 80 ? 'text-bid' : g.points > 0 ? 'text-warn' : 'text-ask',
                  )}
                >
                  {g.points}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">
            Scored on ratios: guessing double the price costs as much as guessing half. That is how
            traders and Fermi estimators judge a guess.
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
  if (revealing && last) {
    return (
      <div className="space-y-4">
        <GameBar msLeft={null} totalMs={1} onQuit={onExit}>
          <span className="num">
            Item {last.i + 1} of {view.total} · {view.points} points
          </span>
        </GameBar>
        <Panel className="text-center">
          <Eyebrow>{last.item.name}</Eyebrow>
          <p className="text-xs text-muted">{last.item.detail}</p>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            data-testid="real-price"
            className="num mt-3 text-5xl font-semibold text-accent"
          >
            {formatRupees(last.price)}
          </motion.div>
          {wordsRupees(last.price) !== formatRupees(last.price) && (
            <p className="num mt-1 text-sm text-muted">{wordsRupees(last.price)}</p>
          )}
          <p className="num mt-3 text-sm">
            You said {formatRupees(last.paise)}: {describeRatio(last.ratio)}
          </p>
          <p
            className={cn(
              'num mt-2 text-3xl font-semibold',
              last.points >= 80 ? 'text-bid' : last.points > 0 ? 'text-warn' : 'text-ask',
            )}
            data-testid="item-points"
          >
            +{last.points}
            {last.bullseye && (
              <span className="ml-2 inline-flex items-center gap-1 align-middle text-sm text-bid">
                <Target className="h-4 w-4" /> bullseye
              </span>
            )}
          </p>
          {last.item.note && <p className="mt-3 text-sm text-muted">{last.item.note}</p>}
          <a
            href={last.item.source}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs text-muted underline-offset-2 hover:text-fg hover:underline"
          >
            Source, as of {last.item.asOf}
            {last.item.volatile ? ' (changes often)' : ''} <ExternalLink className="h-3 w-3" />
          </a>
        </Panel>
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          autoFocus
          onClick={() => {
            setRevealing(false);
            if (view.done) setShowResult(true);
          }}
        >
          {view.done ? 'See your bill' : 'Next item'} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  const item = view.item;
  if (!item) return null;
  return (
    <div className="space-y-4">
      <GameBar msLeft={null} totalMs={1} onQuit={onExit}>
        <span className="num">
          Item {view.i + 1} of {view.total} · {view.points} points
        </span>
      </GameBar>
      <Panel className="text-center">
        <Eyebrow>{CATEGORY[item.category]}</Eyebrow>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight" data-testid="item-name">
          {item.name}
        </h2>
        <p className="mt-1 text-muted">{item.detail}</p>
      </Panel>
      <Panel>
        <form onSubmit={submit} className="space-y-3">
          <label htmlFor="guess" className="block text-sm text-muted">
            Your guess in rupees (try 15, 2.5k, 1.8 lakh or 3 crore)
          </label>
          <div className="flex gap-2">
            <input
              id="guess"
              inputMode="decimal"
              autoComplete="off"
              autoFocus
              value={text}
              onChange={(e) => {
                setText(e.target.value);
              }}
              placeholder="₹"
              className="num h-12 min-w-0 flex-1 rounded-xl border border-line-strong bg-black/30 px-4 text-xl outline-none focus:border-accent"
            />
            <Button type="submit" variant="primary" size="lg" disabled={paise === null}>
              Guess
            </Button>
          </div>
          <p className="num min-h-5 text-sm text-muted" aria-live="polite">
            {text &&
              (paise === null
                ? 'Type an amount, like 250 or 1.5 lakh'
                : `= ${formatRupees(paise)}`)}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              ['k', '× thousand'],
              [' lakh', '× lakh'],
              [' crore', '× crore'],
            ].map(([suffix, label]) => (
              <button
                key={label}
                type="button"
                className="rounded-lg border border-line px-2.5 py-1 text-xs text-muted hover:text-fg"
                onClick={() => {
                  setText((t) => t.replace(/\s*(k|lakh|crore)$/i, '') + (suffix ?? ''));
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </form>
      </Panel>
    </div>
  );
}
