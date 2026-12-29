/** The things to try in part 11. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Bars } from '../course/bars';
import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import {
  EX,
  afterHedge,
  books,
  callAt,
  extraShares,
  freeRange,
  incomes,
  jumpLoss,
  lelandVol,
  meanSd,
  meanSquaredMiss,
  minVariance,
  rho,
  roughError,
  sellAhead,
  shortfall,
  solve,
  transport,
} from './maths';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};

const SHOWN = {
  delta: { label: 'Delta', of: (s: number, t: number) => solve({ ...EX, s, t }).delta, top: 1 },
  gamma: { label: 'Gamma', of: (s: number, t: number) => solve({ ...EX, s, t }).gamma, top: 0.08 },
  vega: {
    label: 'Vega',
    of: (s: number, t: number) => solve({ ...EX, s, t }).vega / 100,
    top: 0.5,
  },
  theta: {
    label: 'Theta',
    of: (s: number, t: number) => solve({ ...EX, s, t }).theta / 252,
    top: 0,
  },
} as const;
type Greek = keyof typeof SHOWN;

function Greeks() {
  const [which, setWhich] = useState<Greek>('gamma');
  const [months, setMonths] = useState(3);
  const [s, setS] = useState(100);
  const { label, of, top } = SHOWN[which];
  const now = { ...EX, s, t: months / 12 };
  const g = solve(now);
  return (
    <Try title="Explore the Greeks">
      <Segmented
        label="Which greek"
        value={which}
        onChange={setWhich}
        options={(Object.keys(SHOWN) as Greek[]).map((value) => ({
          value,
          label: SHOWN[value].label,
        }))}
      />
      <Chart
        title={`${label} of a call with strike 100`}
        series={[
          {
            name: `${months} months left`,
            points: curve(60, 140, (x) => of(x, months / 12), 80),
            tone: 'main',
          },
          {
            name: 'One year left',
            points: curve(60, 140, (x) => of(x, 1), 80),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[60, 140]}
        y={[which === 'theta' ? -0.08 : 0, top]}
        xLabel="Share price"
        showY={(v) => fix(v, 2)}
        mark={{ x: s, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Share price"
          shown={String(s)}
          min={60}
          max={140}
          value={s}
          onChange={setS}
        />
        <Slider
          label="Months left"
          shown={String(months)}
          min={1}
          max={24}
          value={months}
          onChange={setMonths}
        />
      </Controls>
      <Facts
        rows={[
          ['Price', g.call.toFixed(2)],
          ['Delta, per 1 in the share', g.delta.toFixed(3)],
          ['Gamma', g.gamma.toFixed(4)],
          ['Vega, per point of volatility', (g.vega / 100).toFixed(3)],
          ['Theta, per trading day', fix(g.theta / 252, 3)],
          ['Rho, per point of interest', (rho(now) / 100).toFixed(3)],
        ]}
      />
    </Try>
  );
}

function Ratio() {
  const [corr, setCorr] = useState(90);
  const [h, setH] = useState(100);
  const c = corr / 100;
  const { ratio, left } = minVariance(c, 5, 6);
  const risk = afterHedge(h / 100, c, 5, 6);
  return (
    <Try title="Choose a futures hedge ratio">
      <Chart
        title="Risk that is left, in % of the risk without a hedge"
        series={[
          {
            name: 'Risk left',
            points: curve(0, 1.5, (x) => (afterHedge(x, c, 5, 6) / 5) * 100),
            tone: 'main',
            fill: true,
          },
        ]}
        x={[0, 1.5]}
        y={[0, 150]}
        xLabel="Futures sold per unit owned"
        showX={(v) => v.toFixed(2)}
        showY={(v) => `${v.toFixed(0)}%`}
        mark={{ x: h / 100, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Futures per unit"
          shown={(h / 100).toFixed(2)}
          min={0}
          max={150}
          value={h}
          onChange={setH}
        />
        <Slider
          label="Correlation"
          shown={c.toFixed(2)}
          min={0}
          max={100}
          value={corr}
          onChange={setCorr}
        />
      </Controls>
      <Facts
        rows={[
          ['Risk you keep', pc(risk / 5, 0)],
          ['Best ratio', ratio.toFixed(2)],
          ['Least risk you can keep', pc(left, 0)],
        ]}
      />
      <p className="text-sm text-muted">
        The asset moves with a standard deviation of 5, the future with 6.
      </p>
    </Try>
  );
}

const PACE = { 4: 'Quarterly', 12: 'Monthly', 52: 'Weekly', 252: 'Daily' } as const;
type Pace = '4' | '12' | '52' | '252';

function Pick({ value, onChange }: { value: Pace; onChange: (p: Pace) => void }) {
  return (
    <Segmented
      label="How often you hedge"
      value={value}
      onChange={onChange}
      options={(['4', '12', '52', '252'] as const).map((v) => ({ value: v, label: PACE[v] }))}
    />
  );
}

function Books() {
  const [pace, setPace] = useState<Pace>('12');
  const [real, setReal] = useState(20);
  const [seed, setSeed] = useState(3);
  const steps = Number(pace);
  const got = useMemo(
    () => books({ steps, charged: 0.2, real: real / 100, cost: 0 }, 300, seed),
    [steps, real, seed],
  );
  const { mean, sd } = meanSd(got);
  const bins = Array.from(
    { length: 21 },
    (_, i) => got.filter((v) => Math.min(20, Math.max(0, Math.round(v) + 12)) === i).length / 300,
  );
  return (
    <Try title="Simulate the delta hedging error">
      <Pick value={pace} onChange={setPace} />
      <Bars
        title="Profit after one year, on a call sold for 10.45"
        values={bins}
        from={-12}
        show={(v) => pc(v, 0)}
        lit={(k) => k >= 0}
      />
      <Slider
        label="Volatility that really comes"
        shown={`${real}%`}
        min={10}
        max={35}
        value={real}
        onChange={setReal}
      />
      <Facts
        rows={[
          ['Mean profit', fix(mean, 2)],
          ['Spread of the profits', sd.toFixed(2)],
          ['Rule of thumb for the spread, at 20%', roughError(EX, steps).toFixed(2)],
          ['Mean of the worst 5%', fix(shortfall(got), 2)],
        ]}
      />
      <Button
        variant="secondary"
        onClick={() => {
          setSeed(seed + 1);
        }}
      >
        Another 300
      </Button>
      <p className="text-sm text-muted">
        All sold at 20%. Hedging more often makes the hill narrow. The volatility moves it.
      </p>
    </Try>
  );
}

const PER_YEAR = [2, 4, 8, 12, 18, 26, 38, 52, 80, 120, 180, 252] as const;

function Costs() {
  const [bp, setBp] = useState(20);
  const [i, setI] = useState(7);
  const cost = bp / 10_000;
  const n = PER_YEAR[i] ?? 52;
  const extra = (m: number) => callAt({ ...EX, vol: lelandVol(EX.vol, cost, 1 / m) }) - callAt(EX);
  const all = PER_YEAR.map((m): Pt => [m, extra(m) + roughError(EX, m)]);
  const best = all.reduce((a, b) => (b[1] < a[1] ? b : a));
  return (
    <Try title="Hedging cost against hedging risk">
      <Chart
        title="What a year of hedging costs you, on a call worth 10.45"
        series={[
          { name: 'Both', points: all, tone: 'main' },
          {
            name: 'Costs',
            points: PER_YEAR.map((m): Pt => [m, extra(m)]),
            tone: 'loss',
            dash: true,
          },
          {
            name: 'Error',
            points: PER_YEAR.map((m): Pt => [m, roughError(EX, m)]),
            tone: 'other',
            dash: true,
          },
        ]}
        x={[2, 252]}
        y={[0, 6]}
        xLabel="Hedges per year"
        showY={(v) => v.toFixed(1)}
        logX
        mark={{ x: n, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Hedges per year"
          shown={String(n)}
          min={0}
          max={PER_YEAR.length - 1}
          value={i}
          onChange={setI}
        />
        <Slider
          label="Cost of a trade"
          shown={`${(bp / 100).toFixed(2)}%`}
          min={0}
          max={100}
          step={5}
          value={bp}
          onChange={setBp}
        />
      </Controls>
      <Facts
        rows={[
          ['Mean cost of the trades', extra(n).toFixed(2)],
          ['Typical error', roughError(EX, n).toFixed(2)],
          ['Volatility to sell at', pc(lelandVol(EX.vol, cost, 1 / n), 1)],
          ['Least of both, hedges per year', String(best[0])],
        ]}
      />
      <p className="text-sm text-muted">Here one unit of error counts as much as one of cost.</p>
    </Try>
  );
}

function Gap() {
  const [jump, setJump] = useState(-10);
  const [months, setMonths] = useState(1);
  const [wings, setWings] = useState<'no' | 'yes'>('no');
  const t = months / 12;
  const loss = (j: number) => {
    const bare = jumpLoss({ ...EX, t }, j);
    if (wings === 'no') return bare;
    const up = -jumpLoss({ ...EX, t, k: 110 }, j);
    const down = -jumpLoss({ ...EX, t, k: 90 }, j);
    return bare + up / 2 + down / 2;
  };
  const premium =
    callAt({ ...EX, t }) -
    (wings === 'yes' ? (callAt({ ...EX, t, k: 110 }) + callAt({ ...EX, t, k: 90 })) / 2 : 0);
  return (
    <Try title="Loss of a hedged seller after a jump">
      <Segmented
        label="What you hold"
        value={wings}
        onChange={setWings}
        options={[
          { value: 'no', label: 'Sold call, hedged' },
          { value: 'yes', label: 'Plus wings' },
        ]}
      />
      <Chart
        title="Your profit at the moment of the jump"
        series={[
          {
            name: 'Profit',
            points: curve(-25, 25, (j) => loss(j / 100), 50),
            tone: 'loss',
            fill: true,
          },
        ]}
        x={[-25, 25]}
        y={[-12, 1]}
        xLabel="Jump in %"
        showY={(v) => fix(v, 1)}
        mark={{ x: jump, label: 'jump' }}
      />
      <Controls>
        <Slider
          label="Jump"
          shown={`${fix(jump, 0)}%`}
          min={-25}
          max={25}
          value={jump}
          onChange={setJump}
        />
        <Slider
          label="Months left"
          shown={String(months)}
          min={1}
          max={12}
          value={months}
          onChange={setMonths}
        />
      </Controls>
      <Facts
        rows={[
          ['Profit at the jump', fix(loss(jump / 100), 2)],
          [
            wings === 'yes' ? 'Premium less cost of the wings' : 'Premium you received',
            fix(premium, 2),
          ],
        ]}
      />
      <p className="text-sm text-muted">
        The wings are half an option at 90 and half at 110, bought for each option sold, and hedged
        too. They limit the loss. The more months are left, the more they cost.
      </p>
    </Try>
  );
}

function Robust() {
  const [low, setLow] = useState(3);
  const [truth, setTruth] = useState(3);
  const naive = extraShares(10, 8, 20);
  const careful = extraShares(10, low, 20);
  const miss = (x: number, m: number) => meanSquaredMiss(x, 10, m, 20);
  return (
    <Try title="Robust hedging with an uncertain drift">
      <Chart
        title="Mean squared miss, for each true gain per share"
        series={[
          {
            name: 'Trusts the estimate of 8',
            points: curve(-4, 12, (m) => miss(naive, m), 40),
            tone: 'other',
          },
          {
            name: `Fears ${fix(low, 0)}`,
            points: curve(-4, 12, (m) => miss(careful, m), 40),
            tone: 'main',
          },
          {
            name: 'No extra shares',
            points: [
              [-4, 100],
              [12, 100],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[-4, 12]}
        y={[70, 130]}
        xLabel="True mean gain of a share"
        showX={(v) => fix(v, 1)}
        showY={(v) => v.toFixed(0)}
        mark={{ x: truth, label: 'truth' }}
      />
      <Controls>
        <Slider
          label="Lowest gain you fear"
          shown={fix(low, 0)}
          min={-2}
          max={8}
          value={low}
          onChange={setLow}
        />
        <Slider
          label="The truth"
          shown={fix(truth, 0)}
          min={-4}
          max={12}
          value={truth}
          onChange={setTruth}
        />
      </Controls>
      <Facts
        rows={[
          ['Extra shares: trusting', naive.toFixed(3)],
          ['Extra shares: careful', careful.toFixed(3)],
          ['Miss: trusting', miss(naive, truth).toFixed(1)],
          ['Miss: careful', miss(careful, truth).toFixed(1)],
        ]}
      />
      <p className="text-sm text-muted">You are short by 10, and a share moves by 20.</p>
    </Try>
  );
}

function Transport() {
  const [end, setEnd] = useState(30);
  const [where, setWhere] = useState(50);
  const a = end / 100;
  const [lo, hi] = freeRange(a);
  const z = lo + ((hi - lo) * where) / 100;
  const w = 2 * a - 0.5 - z;
  const chances = [
    [90, 0.5 + z, 0.5 - 2 * z, z],
    [110, w, 0.5 - 2 * w, 0.5 + w],
  ] as const;
  const [W, H] = [400, 230];
  const y = (s: number) => H / 2 - (s - 100) * 4.4;
  const dot = (x: number, s: number) => (
    <g key={`${x}-${s}`}>
      <circle cx={x} cy={y(s)} r="5" fill="var(--color-fg)" />
      <text
        x={x + (x > 300 ? 12 : 0)}
        y={y(s) + (x > 300 ? 4 : -12)}
        textAnchor={x > 300 ? 'start' : 'middle'}
        fontSize="13"
        fill="var(--color-muted)"
      >
        {s}
      </text>
    </g>
  );
  return (
    <Try title="Model-free price range of a lookback">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full"
        role="img"
        aria-label="Six ways from date 1 to date 2, each as wide as its chance"
      >
        {[90, 110].map((s) => (
          <line
            key={s}
            x1="30"
            y1={y(100)}
            x2="170"
            y2={y(s)}
            stroke="var(--color-line-strong)"
            strokeWidth="6"
          />
        ))}
        {chances.flatMap(([from, ...ps]) =>
          ps.map((p, j) => (
            <line
              key={`${from}-${j}`}
              x1="170"
              y1={y(from)}
              x2="345"
              y2={y(80 + 20 * j)}
              stroke={from === 90 && j === 2 ? 'var(--color-warn)' : 'var(--color-accent)'}
              strokeWidth={p < 1e-9 ? 0 : 1 + 14 * p}
              strokeOpacity="0.75"
            />
          )),
        )}
        {dot(30, 100)}
        {[90, 110].map((s) => dot(170, s))}
        {[80, 100, 120].map((s) => dot(345, s))}
      </svg>
      <Controls>
        <Slider
          label="Which model"
          shown={`${where}%`}
          min={0}
          max={100}
          value={where}
          onChange={setWhere}
        />
        <Slider
          label="Chance to end at 80, and at 120"
          shown={`${end}%`}
          min={25}
          max={50}
          value={end}
          onChange={setEnd}
        />
      </Controls>
      <Facts
        rows={[
          ['From 90 up to 120', pc(z, 1)],
          ['From 110 down to 80', pc(w, 1)],
          ['Value of the lookback', transport(a, z).toFixed(2)],
          ['Any model gives', `${transport(a, lo).toFixed(2)} to ${transport(a, hi).toFixed(2)}`],
        ]}
      />
      <p className="text-sm text-muted">
        Every setting gives the same prices for all plain options. Only the lookback can tell the
        models apart.
      </p>
    </Try>
  );
}

function Farmer() {
  const [aversion, setAversion] = useState(4);
  const [living, setLiving] = useState(130);
  const [future, setFuture] = useState(100);
  const at = (l: number) => sellAhead({ aversion, living: l, future });
  const n = at(living / 100);
  const { high, low } = incomes(n, future);
  return (
    <Try title="Optimal hedge ratio of a producer">
      <Chart
        title="Share of the crop to sell ahead, in %"
        series={[
          { name: 'Best hedge', points: curve(0.6, 1.8, (l) => 100 * at(l)), tone: 'main' },
          {
            name: 'All of it',
            points: [
              [0.6, 100],
              [1.8, 100],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0.6, 1.8]}
        y={[-100, 300]}
        xLabel="Cost of living, high against low"
        showX={(v) => v.toFixed(1)}
        showY={(v) => `${fix(v, 0)}%`}
        mark={{ x: living / 100, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Cost of living, high against low"
          shown={(living / 100).toFixed(2)}
          min={60}
          max={180}
          value={living}
          onChange={setLiving}
        />
        <Slider
          label="Fear of risk"
          shown={String(aversion)}
          min={1}
          max={20}
          value={aversion}
          onChange={setAversion}
        />
        <Slider
          label="Futures price, fair at 100"
          shown={String(future)}
          min={95}
          max={105}
          value={future}
          onChange={setFuture}
        />
      </Controls>
      <Facts
        rows={[
          ['Sell ahead', pc(n, 0)],
          ['Income, high and low', `${high.toFixed(0)} and ${low.toFixed(0)}`],
          [
            'What it buys, high and low',
            `${((high * 100) / living).toFixed(0)} and ${low.toFixed(0)}`,
          ],
        ]}
      />
      <p className="text-sm text-muted">
        The crop sells for 120 or 80. Below zero, the farmer should even buy futures.
      </p>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  greeks: Greeks,
  ratio: Ratio,
  books: Books,
  costs: Costs,
  gap: Gap,
  robust: Robust,
  transport: Transport,
  farmer: Farmer,
};
