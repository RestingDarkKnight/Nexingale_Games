/** Paper replay: Deep Hedging. The reader sets the cost and the goal, then watches a network learn. */
import { useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Histogram, Slider } from '@/journeys/controls';
import { seeded } from '@/journeys/maths';
import { StagePlot } from '@/journeys/plot';

import { curve, rs } from '../format';
import {
  HedgeNet,
  deltaRule,
  evaluate,
  paths,
  shortfall,
  type Goal,
  type HedgeRun,
} from './policy';

const ROUNDS = 500;
const BATCH = 128;
const AXIS = { lo: -8, hi: 4, step: 2 };
/** Futures the network never practises on. */
const EXAM = paths(1500, seeded(4242));
const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

interface Shown {
  readonly rounds: number;
  readonly run: HedgeRun;
  readonly score: number;
  readonly history: readonly (readonly [number, number])[];
  /** What it holds at each price mid-way, when it already holds none, half or all. */
  readonly holds: readonly (readonly (readonly [number, number])[])[];
}

export function DeepHedgeReplay() {
  const [cost, setCost] = useState(50);
  const [tail, setTail] = useState(0.5);
  const [shown, setShown] = useState<Shown | null>(null);
  const [busy, setBusy] = useState(false);
  const raf = useRef(0);
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
    },
    [],
  );
  const goal: Goal = { tail, cost: cost / 10_000 };
  const delta = useMemo(() => evaluate(deltaRule, EXAM, cost / 10_000), [cost]);
  const deltaScore = shortfall(delta.pnls, tail);

  const stop = () => {
    cancelAnimationFrame(raf.current);
    setBusy(false);
  };
  const reset = () => {
    stop();
    setShown(null);
  };
  const start = () => {
    const net = new HedgeNet(goal, 1 + Math.floor(Math.random() * 1000));
    const history: (readonly [number, number])[] = [];
    const show = () => {
      const run = evaluate(net.rule, EXAM, goal.cost);
      const score = shortfall(run.pnls, tail);
      history.push([net.steps, score]);
      setShown({
        rounds: net.steps,
        run,
        score,
        history: [...history],
        holds: [0, 0.5, 1].map((held) => curve(88, 112, (s) => net.rule(s, 15, held), 24)),
      });
    };
    setBusy(true);
    show();
    const tick = () => {
      // A few rounds a frame, so the page stays responsive on slow phones.
      const until = performance.now() + 14;
      while (performance.now() < until && net.steps < ROUNDS) {
        net.train(BATCH);
        if (net.steps % 25 === 0) {
          show();
          break;
        }
      }
      if (net.steps < ROUNDS) raf.current = requestAnimationFrame(tick);
      else setBusy(false);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const gain = shown ? deltaScore - shown.score : 0;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="space-y-6">
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed marker:text-accent">
          <li>You sold one 30-day call. You may trade the share once a day.</li>
          <li>A small network decides how many shares to hold. At first it guesses.</li>
          <li>It practises on random futures and keeps what makes the bad ones less bad.</li>
          <li>It is marked on 1,500 futures it never practised on, against plain delta hedging.</li>
        </ol>
        <Slider
          label="Trading cost"
          shown={`${(cost / 100).toFixed(2)}%`}
          min={0}
          max={100}
          value={cost}
          onChange={(v) => {
            reset();
            setCost(v);
          }}
        />
        <div>
          <p className="mb-2 text-sm text-muted">Which futures should it care about?</p>
          <Segmented
            label="Which futures it cares about"
            value={tail}
            onChange={(v) => {
              reset();
              setTail(v);
            }}
            options={[
              { value: 0.5, label: 'Worse half' },
              { value: 0.95, label: 'Worst 1 in 20' },
            ]}
          />
        </div>
        <Button variant="primary" size="lg" onClick={busy ? stop : start}>
          {busy ? 'Stop' : shown ? 'Train again' : 'Train it'}
        </Button>
        <div className="space-y-2 text-xs leading-relaxed text-muted">
          <p>
            The paper: a separate network for each day, prices with changing volatility, and a
            second thing to trade. Here: one small network, constant 20% volatility, one share. The
            goal, expected shortfall, and the memory of the last holding are the paper’s.
          </p>
        </div>
      </div>
      <div className="space-y-4">
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-medium">Average loss in the futures that count</h3>
            <span className="num text-xs text-muted">
              {shown ? `Round ${shown.rounds} of ${ROUNDS}` : 'Not trained'}
            </span>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-4">
            <div>
              <dt className="text-xs text-muted">Delta hedging</dt>
              <dd className="display mt-1 text-4xl">{rs(deltaScore)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">The network</dt>
              <dd className="display mt-1 text-4xl text-accent">{shown ? rs(shown.score) : '–'}</dd>
            </div>
          </dl>
          {shown && (
            <>
              <Histogram values={shown.run.pnls} mean={mean(shown.run.pnls)} axis={AXIS} />
              <p className="mt-3 text-sm" aria-live="polite">
                {!busy &&
                  (gain > 0.1
                    ? `It beats delta by ${rs(gain)}. It trades ${rs(shown.run.traded, 0)} of stock; delta trades ${rs(delta.traded, 0)}.`
                    : Math.abs(gain) <= 0.1
                      ? 'A draw. With cheap trading, delta is already close to the best you can do.'
                      : 'Delta is still ahead. Stopping early or a tiny cost makes that likely.')}
              </p>
            </>
          )}
        </section>
        {shown && (
          <div className="grid gap-4 sm:grid-cols-2">
            <section data-slot="card" className="rounded-2xl border border-line bg-card p-4">
              <StagePlot
                plot={{
                  title: 'Loss as it learns (grey: delta)',
                  x: [0, ROUNDS],
                  y: [0, Math.max(6, deltaScore * 1.2)],
                  xLabel: 'rounds of practice',
                  lines: [
                    { points: curve(0, ROUNDS, () => deltaScore, 1), tone: 'muted' },
                    {
                      points: shown.history.map(
                        ([n, v]) => [n, Math.min(v, Math.max(6, deltaScore * 1.2))] as const,
                      ),
                      tone: 'option',
                    },
                  ],
                }}
              />
            </section>
            <section data-slot="card" className="rounded-2xl border border-line bg-card p-4">
              <StagePlot
                plot={{
                  title: 'What it holds, if it had 0, ½ or 1 share',
                  x: [88, 112],
                  y: [0, 1],
                  xLabel: 'share price, day 15',
                  lines: [
                    ...shown.holds.map((points, i) => ({
                      points,
                      tone: i === 1 ? ('option' as const) : ('stock' as const),
                    })),
                    { points: curve(88, 112, (s) => deltaRule(s, 15, 0), 24), tone: 'muted' },
                  ],
                }}
              />
              <p className="mt-2 text-xs text-muted">
                A gap between the lines means it leaves small errors alone.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
