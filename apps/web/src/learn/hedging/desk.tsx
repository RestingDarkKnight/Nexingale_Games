/**
 * The hedging instrument: one sold book of 100 calls, a world you set, a plan you choose, and a
 * button that hunts for the world that hurts your plan most. Every control acts through runPlan.
 */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Histogram, Row, Slider, Track, money } from '@/journeys/controls';

import { RUN_DAYS, VOL, runPlan, shocksFor, summary, type Plan, type World } from './maths';

const CALLS = 100;
const AXIS = { lo: -2500, hi: 1000, step: 500 };
const CALM: World = { vol: 0.2, soldAt: VOL, jump: 0, cost: 0.001 };
const START: Plan = { every: 1, band: 0, wings: 0 };
const FUTURES = shocksFor(300, 21);
const SCOUTS = FUTURES.slice(0, 30);

const profits = (plan: Plan, world: World, on: readonly Float32Array[]) =>
  on.map((z) => CALLS * runPlan(plan, world, z).pnl);

/** The world, over every volatility and jump the sliders reach, with the worst average result. */
export function findWorst(plan: Plan, cost: number): World {
  let worst: World = CALM;
  let low = Infinity;
  for (const vol of [0.1, 0.2, 0.3, 0.4, 0.5])
    for (const jump of [-0.25, -0.15, -0.05, 0, 0.05, 0.15, 0.25]) {
      const world = { vol, jump, cost, soldAt: VOL };
      const { mean } = summary(profits(plan, world, SCOUTS));
      if (mean < low) {
        low = mean;
        worst = world;
      }
    }
  return worst;
}

function verdict(plan: Plan, world: World, worst: number): string {
  if (plan.every === 0 && plan.wings === 0)
    return 'No hedge at all. One good quarter for the buyer can empty the desk.';
  if (Math.abs(world.jump) >= 0.1 && plan.wings < 0.5)
    return 'The jump did the damage. Trading more often will not help; buying options back will.';
  if (world.vol > VOL + 0.05 && plan.wings < 0.5)
    return 'You sold calm and got a storm. Every hedge bought high and sold low.';
  if (world.cost >= 0.004 && plan.every === 1 && plan.band < 0.05)
    return 'The trading bill is eating you. Try patience: ignore small errors.';
  if (worst > -400) return 'Even the bad quarters are survivable here.';
  return 'Mostly steady, with a tail. Try your worst case.';
}

export function RiskDesk() {
  const [world, setWorld] = useState(CALM);
  const [plan, setPlan] = useState(START);
  const [seed, setSeed] = useState(0);
  const [hunted, setHunted] = useState(false);
  const pnls = useMemo(() => profits(plan, world, FUTURES), [plan, world]);
  const stats = useMemo(() => summary(pnls), [pnls]);
  const run = useMemo(
    () => runPlan(plan, world, FUTURES[seed] ?? new Float32Array(RUN_DAYS)),
    [plan, world, seed],
  );
  const setW = (part: Partial<World>) => {
    setHunted(false);
    setWorld((w) => ({ ...w, ...part }));
  };
  const setP = (part: Partial<Plan>) => {
    setHunted(false);
    setPlan((p) => ({ ...p, ...part }));
  };
  const pct = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <h3 className="text-sm font-medium">Profit across 300 futures</h3>
          <Histogram values={pnls} mean={stats.mean} axis={AXIS} />
          <p className="mt-3 text-sm" aria-live="polite">
            {hunted && `Your worst case: volatility ${pct(world.vol)}, jump ${pct(world.jump)}. `}
            {verdict(plan, world, stats.worst)}
          </p>
          <dl className="mt-3 divide-y divide-line border-t border-line text-sm">
            <Row label="Average" value={money(stats.mean)} />
            <Row label="Typical swing" value={`±${money(stats.sd)}`} />
            <Row label="Worst one in twenty, on average" value={money(stats.worst)} />
          </dl>
        </section>
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-medium">One of those futures</h3>
            <Button
              size="sm"
              className="ml-auto"
              onClick={() => {
                setSeed((s) => (s + 1) % FUTURES.length);
              }}
            >
              Another
            </Button>
          </div>
          <Track
            label="Share price and shares held over one quarter"
            prices={run.prices}
            held={run.held.map((h) => Math.min(CALLS, Math.max(0, h * CALLS)))}
            span={RUN_DAYS}
          />
          <p className="num mt-2 text-xs text-muted">Profit {money(run.pnl * CALLS)}</p>
        </section>
      </div>
      <div className="space-y-8">
        <fieldset className="space-y-5">
          <legend className="display text-2xl">Your plan</legend>
          <Segmented
            label="How often you hedge"
            value={plan.every}
            onChange={(every) => {
              setP({ every });
            }}
            options={[
              { value: 0, label: 'Never' },
              { value: 21, label: 'Monthly' },
              { value: 5, label: 'Weekly' },
              { value: 1, label: 'Daily' },
            ]}
          />
          <Slider
            label="Ignore errors up to"
            shown={`${Math.round(plan.band * CALLS)} shares`}
            min={0}
            max={30}
            value={Math.round(plan.band * 100)}
            onChange={(v) => {
              setP({ band: v / 100 });
            }}
          />
          <Slider
            label="Options bought back"
            shown={pct(plan.wings)}
            min={0}
            max={150}
            value={Math.round(plan.wings * 100)}
            onChange={(v) => {
              setP({ wings: v / 100 });
            }}
          />
        </fieldset>
        <fieldset className="space-y-5">
          <legend className="display text-2xl">The world</legend>
          <Slider
            label="Volatility that happens"
            shown={pct(world.vol)}
            min={10}
            max={50}
            value={Math.round(world.vol * 100)}
            onChange={(v) => {
              setW({ vol: v / 100 });
            }}
          />
          <Slider
            label="One overnight jump"
            shown={pct(world.jump)}
            min={-25}
            max={25}
            value={Math.round(world.jump * 100)}
            onChange={(v) => {
              setW({ jump: v / 100 });
            }}
          />
          <Slider
            label="Trading cost"
            shown={pct(world.cost, 2)}
            min={0}
            max={100}
            value={Math.round(world.cost * 10_000)}
            onChange={(v) => {
              setW({ cost: v / 10_000 });
            }}
          />
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              onClick={() => {
                setWorld(findWorst(plan, world.cost));
                setHunted(true);
              }}
            >
              Find my worst case
            </Button>
            <Button
              onClick={() => {
                setW(CALM);
              }}
            >
              Calm again
            </Button>
          </div>
        </fieldset>
        <p className="text-xs leading-relaxed text-muted">
          You sold 100 three-month calls, strike ₹100, priced at 20% volatility. “Options bought
          back” are calls struck at ₹115 and puts at ₹85, paid for on day one.
        </p>
      </div>
    </div>
  );
}
