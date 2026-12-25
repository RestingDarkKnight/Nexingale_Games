/**
 * The end of the option journey. Desk: sell 100 calls, set the world, see 400 futures. Play: hedge
 * twelve weeks by hand against a robot that knows delta. Both run on hedge.ts.
 */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { cn } from '@/lib/utils';

import {
  CALLS,
  DESK_DAYS,
  GAME_VOL,
  WEEKS,
  deskStats,
  robotShares,
  runDesk,
  scoreGame,
  weeklyPrices,
  type DeskSettings,
} from './hedge';
import { STRIKE } from './maths';

const money = (x: number) =>
  `${x < -0.5 ? '−' : ''}₹${Math.abs(Math.round(x)).toLocaleString('en-IN')}`;
const newSeed = () => Math.floor(Math.random() * 1e9);

export function HedgeDesk() {
  const [mode, setMode] = useState<'desk' | 'play'>('desk');
  return (
    <div>
      <Segmented
        label="Desk or game"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'desk', label: 'Run the desk' },
          { value: 'play', label: 'Beat the robot' },
        ]}
      />
      <div className="mt-6">{mode === 'desk' ? <Desk /> : <Play />}</div>
    </div>
  );
}

/* ---------- desk ---------- */

const PRESETS: readonly { readonly name: string; readonly set: DeskSettings }[] = [
  { name: 'Fair price', set: { implied: 0.2, realised: 0.2, every: 1, costBps: 0 } },
  { name: 'Sold rich', set: { implied: 0.25, realised: 0.18, every: 1, costBps: 2 } },
  { name: 'Volatility jumps', set: { implied: 0.2, realised: 0.35, every: 1, costBps: 2 } },
  { name: 'No hedge', set: { implied: 0.2, realised: 0.2, every: 0, costBps: 0 } },
];
const DEFAULT: DeskSettings = { implied: 0.2, realised: 0.2, every: 1, costBps: 0 };

function verdict(set: DeskSettings, mean: number, sd: number): string {
  if (set.every === 0)
    return 'You are betting on the share price. One bad quarter can take it all.';
  if (mean > sd * 0.5)
    return 'You sold volatility for more than it turned out to be. Hedging kept the gap.';
  if (mean < -sd * 0.5)
    return set.realised > set.implied
      ? 'The share moved more than you charged for. Each hedge bought high and sold low.'
      : 'Trading costs ate the profit. Hedge less often, or charge more.';
  return 'Roughly break-even. What is left is the noise between hedges.';
}

function Desk() {
  const [set, setSet] = useState<DeskSettings>(DEFAULT);
  const [seed, setSeed] = useState(4);
  const stats = useMemo(() => deskStats(set), [set]);
  const run = useMemo(() => runDesk(set, seed), [set, seed]);
  const change = (part: Partial<DeskSettings>) => {
    setSet((s) => ({ ...s, ...part }));
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <h3 className="text-sm font-medium">Profit across 400 futures</h3>
          <Histogram values={stats.pnls} mean={stats.mean} />
          <p className="mt-3 text-sm" aria-live="polite">
            {verdict(set, stats.mean, stats.sd)}
          </p>
        </section>
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-medium">One future, day by day</h3>
            <Button
              size="sm"
              className="ml-auto"
              onClick={() => {
                setSeed(newSeed());
              }}
            >
              New future
            </Button>
          </div>
          <Track
            label="Share price and shares held over one quarter"
            prices={run.prices}
            held={run.shares}
            span={DESK_DAYS}
          />
          <p className="num mt-2 text-xs text-muted">
            Ends at ₹{(run.prices[DESK_DAYS] ?? 0).toFixed(1)} · profit {money(run.pnl)}
          </p>
        </section>
      </div>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.name}
              size="sm"
              onClick={() => {
                setSet(p.set);
              }}
            >
              {p.name}
            </Button>
          ))}
        </div>
        <Slider
          label="Volatility you sold at"
          shown={`${Math.round(set.implied * 100)}%`}
          min={10}
          max={50}
          value={Math.round(set.implied * 100)}
          onChange={(v) => {
            change({ implied: v / 100 });
          }}
        />
        <Slider
          label="Volatility that happens"
          shown={`${Math.round(set.realised * 100)}%`}
          min={10}
          max={50}
          value={Math.round(set.realised * 100)}
          onChange={(v) => {
            change({ realised: v / 100 });
          }}
        />
        <Slider
          label="Trading cost"
          shown={`${(set.costBps / 100).toFixed(2)}%`}
          min={0}
          max={50}
          value={set.costBps}
          onChange={(v) => {
            change({ costBps: v });
          }}
        />
        <div>
          <p className="mb-2 text-sm text-muted">Hedge</p>
          <Segmented
            label="How often to hedge"
            value={set.every}
            onChange={(every) => {
              change({ every });
            }}
            options={[
              { value: 1, label: 'Daily' },
              { value: 5, label: 'Weekly' },
              { value: 21, label: 'Monthly' },
              { value: 0, label: 'Never' },
            ]}
          />
        </div>
        <dl className="divide-y divide-line border-y border-line text-sm">
          <Row label="Average profit" value={money(stats.mean)} />
          <Row label="Usual swing" value={`±${money(stats.sd)}`} />
          <Row label="Worst 1 in 20" value={money(stats.bad)} />
          <Row label="Edge you sold" value={money(stats.edge)} />
        </dl>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className="num">{value}</dd>
    </div>
  );
}

function Slider({
  label,
  shown,
  min,
  max,
  value,
  onChange,
}: {
  label: string;
  shown: string;
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between">
        <span className="text-muted">{label}</span>
        <span className="num">{shown}</span>
      </span>
      <input
        type="range"
        className="mt-2 h-6 w-full accent-accent"
        aria-label={label}
        aria-valuetext={shown}
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          onChange(Number(e.target.value));
        }}
      />
    </label>
  );
}

const HIST = { lo: -1500, hi: 1000, bins: 50, w: 500, h: 170 };

function Histogram({ values, mean }: { values: readonly number[]; mean: number }) {
  const { lo, hi, bins, w, h } = HIST;
  const counts = new Array<number>(bins).fill(0);
  for (const v of values) {
    // The end bars hold everything beyond the axis.
    const b = Math.min(bins - 1, Math.max(0, Math.floor(((v - lo) / (hi - lo)) * bins)));
    counts[b] = (counts[b] ?? 0) + 1;
  }
  const top = Math.max(...counts);
  const x = (v: number) => ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * w;
  return (
    <svg
      viewBox={`0 0 ${w} ${h + 18}`}
      className="mt-3 block w-full"
      role="img"
      aria-label={`Histogram of profit. Average ${money(mean)}.`}
    >
      {counts.map((c, i) => {
        const height = (c / top) * (h - 10);
        const right = lo + ((i + 1) * (hi - lo)) / bins;
        return (
          <rect
            key={i}
            x={(i * w) / bins + 0.75}
            y={h - height}
            width={w / bins - 1.5}
            height={height}
            rx="1"
            fill={right > 0 ? 'var(--color-bid)' : 'var(--color-ask)'}
          />
        );
      })}
      <line x1="0" x2={w} y1={h} y2={h} stroke="var(--color-line-strong)" />
      <line x1={x(mean)} x2={x(mean)} y1="0" y2={h} stroke="var(--color-fg)" strokeWidth="1.5" />
      {[-1500, -1000, -500, 0, 500, 1000].map((v) => (
        <text
          key={v}
          x={x(v)}
          y={h + 14}
          fontSize="11"
          textAnchor={v === lo ? 'start' : v === hi ? 'end' : 'middle'}
          fill="var(--color-muted)"
          className="num"
        >
          {money(v)}
        </text>
      ))}
    </svg>
  );
}

/** Share price as a line, shares held as bars beneath it. */
function Track({
  label,
  prices,
  held,
  robot,
  span,
}: {
  label: string;
  prices: readonly number[];
  held: readonly number[];
  robot?: readonly number[];
  span: number;
}) {
  const w = 500;
  const top = 120;
  const base = 190;
  const lo = Math.min(80, ...prices);
  const hi = Math.max(120, ...prices);
  const x = (i: number) => 6 + (i / span) * (w - 12);
  const y = (s: number) => 8 + ((hi - s) / (hi - lo)) * (top - 16);
  const bar = (w - 12) / span;
  const now = prices.length - 1;
  return (
    <svg
      viewBox={`0 0 ${w} ${base + 4}`}
      className="mt-3 block w-full"
      role="img"
      aria-label={label}
    >
      <line
        x1="0"
        x2={w}
        y1={y(STRIKE)}
        y2={y(STRIKE)}
        stroke="var(--color-warn)"
        strokeDasharray="4 4"
      />
      <text x={w - 4} y={y(STRIKE) - 4} fontSize="11" textAnchor="end" fill="var(--color-muted)">
        strike
      </text>
      {held.map((q, i) =>
        i < span ? (
          <rect
            key={i}
            x={x(i) + bar * 0.1}
            width={bar * 0.8}
            y={base - (q / CALLS) * 55}
            height={(q / CALLS) * 55}
            fill="color-mix(in oklab, var(--color-accent) 45%, transparent)"
          />
        ) : null,
      )}
      {robot?.map((q, i) => (
        <line
          key={i}
          x1={x(i)}
          x2={x(i) + bar}
          y1={base - (q / CALLS) * 55}
          y2={base - (q / CALLS) * 55}
          stroke="var(--color-fg)"
          strokeWidth="2"
        />
      ))}
      <line x1="0" x2={w} y1={base} y2={base} stroke="var(--color-line-strong)" />
      <polyline
        fill="none"
        stroke="var(--color-info)"
        strokeWidth="2"
        strokeLinejoin="round"
        points={prices.map((s, i) => `${x(i).toFixed(1)},${y(s).toFixed(1)}`).join(' ')}
      />
      <circle cx={x(now)} cy={y(prices[now] ?? STRIKE)} r="4" fill="var(--color-fg)" />
    </svg>
  );
}

/* ---------- game ---------- */

/** The lazy strategy, shown beside the score so a player can tell whether adjusting helped. */
const STEADY = new Array<number>(WEEKS).fill(50);

const BEST_KEY = 'nexingale.hedge.best.v1';
function loadBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function Play() {
  const [seed, setSeed] = useState(newSeed);
  const [held, setHeld] = useState<readonly number[]>([]);
  const [pick, setPick] = useState(50);
  const [best, setBest] = useState(loadBest);
  const prices = useMemo(() => weeklyPrices(seed), [seed]);
  const week = held.length;
  const over = week === WEEKS;
  const price = prices[week] ?? STRIKE;
  const robot = prices.slice(0, week).map((s, w) => Math.round(robotShares(w, s)));
  const result = over ? scoreGame(prices, held) : null;

  const next = () => {
    const all = [...held, pick];
    setHeld(all);
    if (all.length < WEEKS) return;
    const { score } = scoreGame(prices, all);
    if (score <= best) return;
    setBest(score);
    try {
      localStorage.setItem(BEST_KEY, String(score));
    } catch {
      // Private mode: keep it for this visit.
    }
  };
  const again = () => {
    setSeed(newSeed());
    setHeld([]);
    setPick(50);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-medium">
            {over ? 'Expiry' : `Week ${week + 1} of ${WEEKS}`}
          </h3>
          <span className="num text-sm">₹{price.toFixed(1)}</span>
        </div>
        <Track
          label="Share price so far, your hedge and the robot’s"
          prices={prices.slice(0, week + 1)}
          held={over ? held : [...held, pick]}
          robot={robot}
          span={WEEKS}
        />
        <p className="mt-2 text-xs text-muted">Bars: your shares. Dark lines: the robot’s.</p>
      </section>
      {result ? (
        <section aria-label="Result" className="space-y-5">
          <div aria-live="polite">
            <p className="display text-6xl">{result.score}</p>
            <p className="mt-1 text-sm text-muted">
              out of 100 · best {best}. Scored on your hedges, not on luck.
            </p>
          </div>
          <dl className="divide-y divide-line border-y border-line text-sm">
            <Row
              label="Score for holding 50 all game"
              value={String(scoreGame(prices, STEADY).score)}
            />
            <Row label="Your profit" value={money(result.you)} />
            <Row label="Robot’s profit" value={money(result.robot)} />
            <Row label="With no hedge" value={money(result.unhedged)} />
          </dl>
          <Button variant="primary" size="lg" onClick={again}>
            Play again
          </Button>
        </section>
      ) : (
        <section aria-label="Your hedge" className="space-y-5">
          <p className="text-sm">
            You sold {CALLS} calls, strike ₹{STRIKE}, at {Math.round(GAME_VOL * 100)}% volatility.
            Each week, choose how many shares to hold. Too few and a rally hurts. Too many and a
            fall does.
          </p>
          <Slider
            label="Shares to hold"
            shown={String(pick)}
            min={0}
            max={CALLS}
            value={pick}
            onChange={setPick}
          />
          <dl className="divide-y divide-line border-y border-line text-sm">
            <Row label="Weeks left" value={String(WEEKS - week)} />
            <Row
              label="Robot held last week"
              value={week ? `${robot[week - 1] ?? 0} (you ${held[week - 1] ?? 0})` : '–'}
            />
          </dl>
          <Button variant="primary" size="lg" className={cn('w-full sm:w-auto')} onClick={next}>
            {week === WEEKS - 1 ? 'Finish' : 'Next week'}
          </Button>
        </section>
      )}
    </div>
  );
}
