/** The things to try in the Black–Scholes sections. All numbers come from maths.ts. */
import { useMemo, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Row, Slider } from '@/journeys/controls';
import { seeded } from '@/journeys/maths';

import { Chart, useWidth, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { curve, pc, rs } from '../format';
import {
  EX,
  N,
  callAt,
  heatCoords,
  heatKernel,
  heatStart,
  hedgeOnce,
  impliedVol,
  jumpPrice,
  lelandVol,
  meanSd,
  running,
  simulate,
  solve,
  stepSums,
} from './maths';
import { BlankPage } from './blank-page';

const signed = (v: number, d = 2) =>
  `${v < 0 && Number(v.toFixed(d)) !== 0 ? '−' : ''}${Math.abs(v).toFixed(d)}`;

function Try({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section
      aria-label={title}
      data-slot="card"
      className="space-y-5 rounded-2xl border border-line bg-card p-5 text-base sm:p-7"
    >
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

const Facts = ({ rows }: { rows: readonly (readonly [string, string])[] }) => (
  <dl className="divide-y divide-line border-y border-line text-sm">
    {rows.map(([label, value]) => (
      <Row key={label} label={label} value={value} />
    ))}
  </dl>
);
const Controls = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">{children}</div>
);

/** 1: the band every call price must sit in, before any model. */
function Bounds() {
  const [vol, setVol] = useState(20);
  const d = { ...EX, vol: vol / 100 };
  const pv = EX.k * Math.exp(-EX.r * EX.t);
  return (
    <Try title="Try to push the price out of its band">
      <Chart
        title="Call price today (₹)"
        x={[50, 150]}
        y={[0, 100]}
        xLabel="share price today (₹)"
        band={{
          name: 'Allowed',
          points: curve(50, 150, (s) => s, 40).map(
            ([s, hi]) => [s, Math.max(s - pv, 0), hi] as const,
          ),
        }}
        series={[
          {
            name: 'Black–Scholes price',
            tone: 'main',
            points: curve(50, 150, (s) => callAt({ ...d, s })),
          },
        ]}
      />
      <Slider
        label="Volatility"
        shown={pc(vol / 100)}
        min={1}
        max={200}
        value={vol}
        onChange={setVol}
      />
      <p className="text-sm text-muted">
        At 1% the price lies on the lower edge. At 200% it climbs towards the upper edge. It never
        leaves the band.
      </p>
    </Try>
  );
}

/** 2: sums of squares settle, sums of sizes blow up. */
function Squares() {
  const [power, setPower] = useState(4);
  const [seed, setSeed] = useState(1);
  const [frame, width] = useWidth();
  const size = 13 * (640 / width);
  const n = 2 ** power;
  const paths = useMemo(
    () => Array.from({ length: 9 }, (_, i) => stepSums(n, seed * 100 + i)),
    [n, seed],
  );
  const first = paths[0] ?? { sizes: 0, squares: 0 };
  const w = 100 / paths.length;
  return (
    <Try title="Cut one year into smaller steps">
      <figure ref={frame}>
        <figcaption className="text-sm font-medium">
          Sum of squared steps on nine separate paths
        </figcaption>
        <svg
          viewBox="0 0 640 210"
          className="mt-3 block w-full"
          role="img"
          aria-label={`Nine sums of squares: ${paths.map((p) => p.squares.toFixed(2)).join(', ')}`}
        >
          <line
            x1="40"
            x2="640"
            y1="105"
            y2="105"
            stroke="var(--color-warn)"
            strokeDasharray="7 5"
          />
          <text
            x="34"
            y="109"
            textAnchor="end"
            fontSize={size}
            fill="var(--color-muted)"
            className="num"
          >
            1
          </text>
          <line x1="40" x2="640" y1="200" y2="200" stroke="var(--color-line-strong)" />
          <text
            x="34"
            y="204"
            textAnchor="end"
            fontSize={size}
            fill="var(--color-muted)"
            className="num"
          >
            0
          </text>
          {paths.map((p, i) => {
            const h = Math.min(p.squares * 95, 195);
            return (
              <rect
                key={i}
                x={40 + ((i * w + 1.5) / 100) * 600}
                width={((w - 3) / 100) * 600}
                y={200 - h}
                height={h}
                rx="4"
                fill="var(--color-accent)"
              />
            );
          })}
        </svg>
      </figure>
      <Slider
        label="Steps in the year"
        shown={n.toLocaleString('en-IN')}
        min={2}
        max={14}
        value={power}
        onChange={setPower}
      />
      <Facts
        rows={[
          ['Sum of squares, first path', first.squares.toFixed(3)],
          ['Sum of sizes, first path', first.sizes.toFixed(1)],
          ['How far the squares usually miss 1', `±${Math.sqrt(2 / n).toFixed(3)}`],
        ]}
      />
      <Button
        size="sm"
        onClick={() => {
          setSeed((s) => s + 1);
        }}
      >
        New paths
      </Button>
    </Try>
  );
}

/** 4: choose Δ and watch the portfolio stop caring which way the share goes. */
function PickDelta() {
  const right = solve(EX);
  const [held, setHeld] = useState(20);
  const h = held / 100;
  const pnl = (s: number) => callAt({ ...EX, s }) - right.call - h * (s - EX.s);
  const near = Math.abs(h - right.delta) < 0.0075;
  const slope = right.delta - h;
  return (
    <Try title="Find the hedge by hand">
      <Chart
        title="Change in the portfolio if the share jumps right now (₹)"
        x={[80, 120]}
        y={[-12, 16]}
        xLabel="new share price (₹)"
        showY={(v) => signed(v, v % 1 ? 2 : 0)}
        mark={{ x: 100, label: 'now' }}
        series={[
          { name: 'Call minus shares', tone: 'main', points: curve(80, 120, pnl) },
          {
            name: 'Call alone',
            tone: 'quiet',
            dash: true,
            points: curve(80, 120, (s) => callAt({ ...EX, s }) - right.call),
          },
        ]}
      />
      <Slider
        label="Shares sold against one call (Δ)"
        shown={h.toFixed(2)}
        min={0}
        max={100}
        value={held}
        onChange={setHeld}
      />
      <p className="text-sm" aria-live="polite">
        {near
          ? 'Level at ₹100. Small moves either way no longer matter. What is left is the bend, and the bend is always up.'
          : `A ₹1 rise still ${slope > 0 ? 'makes' : 'costs'} about ${rs(Math.abs(slope))}. Keep going until the line is level at ₹100.`}
      </p>
    </Try>
  );
}

/** 6: the payoff melting, and the bell that does it. */
function Heat() {
  const [time, setTime] = useState(30);
  const [spot, setSpot] = useState(0);
  const { c } = heatCoords(EX);
  // √ scale: the first moments change fastest.
  const t = (time / 100) ** 2 * 2;
  const tau = Math.max((EX.vol ** 2 * t) / 2, 1e-7);
  const x = spot / 100;
  const bend = (y: number) => {
    const s = EX.k * Math.exp(y);
    const { x: xx, tau: tt, alpha, beta } = heatCoords({ ...EX, s, t: Math.max(t, 1e-6) });
    return callAt({ ...EX, s, t: Math.max(t, 1e-6) }) / (EX.k * Math.exp(alpha * xx + beta * tt));
  };
  const top = heatKernel(0, 0, Math.max(tau, 0.0004));
  return (
    <Try title="Let the payoff melt">
      <Chart
        title="Temperature along the rod"
        x={[-0.6, 0.6]}
        y={[0, 1.2]}
        xLabel="x = ln(S/K)"
        showX={(v) => signed(v, 1)}
        showY={(v) => v.toFixed(2)}
        mark={{ x, label: `u = ${bend(x).toFixed(3)}` }}
        series={[
          { name: 'Now', tone: 'main', points: curve(-0.6, 0.6, bend, 120) },
          {
            name: 'At the start',
            tone: 'quiet',
            dash: true,
            points: curve(-0.6, 0.6, (y) => heatStart(y, c), 120),
          },
          {
            name: 'Weights for the marked point (not to scale)',
            tone: 'other',
            points: curve(
              -0.6,
              0.6,
              (y) => (0.45 * heatKernel(x, y, Math.max(tau, 0.0004))) / top,
              120,
            ),
          },
        ]}
      />
      <Controls>
        <Slider
          label="Time left on the option"
          shown={`${t.toFixed(2)} years`}
          min={0}
          max={100}
          value={time}
          onChange={setTime}
        />
        <Slider
          label="Marked point x"
          shown={signed(x)}
          min={-50}
          max={50}
          value={spot}
          onChange={setSpot}
        />
      </Controls>
      <p className="text-sm text-muted">
        The new height at the marked point is the starting curve averaged with the yellow weights.
        The corner at zero goes first.
      </p>
    </Try>
  );
}

/** 7 and 8: the finished formula, and the equation it must satisfy. */
function Formula() {
  const [s, setS] = useState(100);
  const [vol, setVol] = useState(20);
  const [r, setR] = useState(50);
  const [t, setT] = useState(12);
  const d = { s, k: EX.k, r: r / 1000, vol: vol / 100, t: t / 12 };
  const p = solve(d);
  const bend = 0.5 * d.vol ** 2 * s * s * p.gamma;
  const carry = d.r * s * p.delta;
  const bank = d.r * p.call;
  return (
    <Try title="Your formula, live">
      <Chart
        title="Call price (₹)"
        x={[50, 150]}
        y={[0, 60]}
        xLabel="share price (₹)"
        mark={{ x: s, label: rs(p.call) }}
        series={[
          {
            name: 'Price now',
            tone: 'main',
            points: curve(50, 150, (x) => callAt({ ...d, s: x }), 100),
          },
          {
            name: 'Payoff at expiry',
            tone: 'quiet',
            dash: true,
            points: curve(50, 150, (x) => Math.max(x - EX.k, 0), 100),
          },
        ]}
      />
      <Controls>
        <Slider label="Share price" shown={rs(s, 0)} min={50} max={150} value={s} onChange={setS} />
        <Slider
          label="Volatility"
          shown={pc(d.vol)}
          min={5}
          max={80}
          value={vol}
          onChange={setVol}
        />
        <Slider
          label="Interest rate"
          shown={pc(d.r, 1)}
          min={0}
          max={100}
          value={r}
          onChange={setR}
        />
        <Slider
          label="Time left"
          shown={`${t} months`}
          min={1}
          max={24}
          value={t}
          onChange={setT}
        />
      </Controls>
      <Facts
        rows={[
          ['d₁ and N(d₁)', `${signed(p.d1, 3)} → ${N(p.d1).toFixed(4)}`],
          ['d₂ and N(d₂)', `${signed(p.d2, 3)} → ${N(p.d2).toFixed(4)}`],
          ['Time decay per year', rs(p.theta)],
          ['+ gain from the bend', rs(bend)],
          ['+ growth of the shares', rs(carry)],
          ['− interest on the price', rs(bank)],
          ['Black–Scholes equation adds up to', rs(p.theta + bend + carry - bank, 4)],
        ]}
      />
    </Try>
  );
}

/** 10: the simulated average closing in on the formula. */
const COUNTS = Array.from({ length: 41 }, (_, i) => Math.round(10 ** (1 + i / 10)));
function Converge() {
  const [seed, setSeed] = useState(4);
  const est = useMemo(() => running(simulate(EX, 100_000, seed), COUNTS), [seed]);
  const exact = callAt(EX);
  const last = est[est.length - 1] ?? { n: 0, mean: 0, error: 0 };
  return (
    <Try title="Watch the simulation close in">
      <Chart
        title="Average discounted payoff so far (₹)"
        x={[10, 100_000]}
        y={[0, 20]}
        logX
        xLabel="simulated futures"
        showX={(v) => (v >= 1000 ? `${Number((v / 1000).toPrecision(3))}k` : String(v))}
        showY={(v) => v.toFixed(v % 1 ? 2 : 0)}
        band={{
          name: 'Two standard errors',
          points: est.map((e) => [e.n, e.mean - 2 * e.error, e.mean + 2 * e.error] as const),
        }}
        series={[
          { name: 'Simulation', tone: 'main', points: est.map((e): Pt => [e.n, e.mean]) },
          { name: 'Formula', tone: 'other', dash: true, points: COUNTS.map((n): Pt => [n, exact]) },
        ]}
      />
      <Facts
        rows={[
          ['After 1,00,000 futures', `${rs(last.mean, 3)} ± ${(2 * last.error).toFixed(3)}`],
          ['Formula', rs(exact, 3)],
          ['Miss, in standard errors', signed((last.mean - exact) / last.error, 1)],
        ]}
      />
      <Button
        size="sm"
        onClick={() => {
          setSeed((s) => s + 1);
        }}
      >
        New futures
      </Button>
    </Try>
  );
}

/** 11: the smile that jumps leave behind. */
function JumpSmile() {
  const [rate, setRate] = useState(5);
  const [size, setSize] = useState(-15);
  const j = { rate: rate / 10, size: size / 100, spread: 0.1 };
  const at = (k: number) => impliedVol(jumpPrice({ ...EX, k }, j), { ...EX, k });
  const price = jumpPrice(EX, j);
  return (
    <Try title="Add jumps, then ask the formula what it sees">
      <Chart
        title="Volatility the formula needs to match each price"
        x={[70, 130]}
        y={[0.1, 0.5]}
        xLabel="strike (₹)"
        showY={(v) => pc(v, v * 100 - Math.round(v * 100) ? 1 : 0)}
        series={[
          { name: 'With jumps', tone: 'main', points: curve(70, 130, at, 40) },
          {
            name: 'Black–Scholes says',
            tone: 'other',
            dash: true,
            points: curve(70, 130, () => EX.vol, 40),
          },
        ]}
      />
      <Controls>
        <Slider
          label="Jumps a year, on average"
          shown={(rate / 10).toFixed(1)}
          min={0}
          max={20}
          value={rate}
          onChange={setRate}
        />
        <Slider
          label="Average jump"
          shown={pc(size / 100)}
          min={-30}
          max={20}
          value={size}
          onChange={setSize}
        />
      </Controls>
      <Facts
        rows={[
          ['True price, strike ₹100', rs(price)],
          ['Black–Scholes with the 20% you see between jumps', rs(callAt(EX))],
        ]}
      />
    </Try>
  );
}

/** One result for each of 300 simulated futures, the same futures every time. */
const runs300 = (make: (u: () => number) => ReturnType<typeof hedgeOnce>) => {
  const u = seeded(17);
  return Array.from({ length: 300 }, () => make(u));
};

/** 12: sell at one volatility, live through another. */
function WrongVol() {
  const [charged, setCharged] = useState(20);
  const [real, setReal] = useState(30);
  const runs = useMemo(
    () => runs300((u) => hedgeOnce(EX, charged / 100, real / 100, 126, u)),
    [charged, real],
  );
  const pnl = meanSd(runs.map((r) => r.pnl));
  const said = meanSd(runs.map((r) => r.predicted));
  const lim = 14;
  const [frame, width] = useWidth();
  const size = 13 * (640 / width);
  return (
    <Try title="Sell one volatility, live another">
      <figure ref={frame}>
        <figcaption className="text-sm font-medium">
          300 hedged futures: what the formula predicted, and what the desk made (₹)
        </figcaption>
        <svg
          viewBox="0 0 640 396"
          className="mt-2 block w-full"
          role="img"
          aria-label={`Predicted average ${rs(said.mean)}, actual average ${rs(pnl.mean)}`}
        >
          {[-10, 0, 10].map((v) => {
            const X = 330 + (v / lim) * 280;
            const Y = 180 - (v / lim) * 165;
            return (
              <g key={v}>
                <line
                  x1="50"
                  x2="610"
                  y1={Y}
                  y2={Y}
                  stroke={v ? 'var(--color-line)' : 'var(--color-line-strong)'}
                />
                <line
                  x1={X}
                  x2={X}
                  y1="15"
                  y2="345"
                  stroke={v ? 'var(--color-line)' : 'var(--color-line-strong)'}
                />
                <text
                  x="42"
                  y={Y + 4}
                  textAnchor="end"
                  fontSize={size}
                  fill="var(--color-muted)"
                  className="num"
                >
                  {signed(v, 0)}
                </text>
                <text
                  x={X}
                  y="362"
                  textAnchor="middle"
                  fontSize={size}
                  fill="var(--color-muted)"
                  className="num"
                >
                  {signed(v, 0)}
                </text>
              </g>
            );
          })}
          <line
            x1="50"
            y1="345"
            x2="610"
            y2="15"
            stroke="var(--color-warn)"
            strokeDasharray="7 5"
          />
          {runs.map((r, i) => (
            <circle
              key={i}
              cx={330 + (Math.max(-lim, Math.min(lim, r.predicted)) / lim) * 280}
              cy={180 - (Math.max(-lim, Math.min(lim, r.pnl)) / lim) * 165}
              r="4"
              fill="var(--color-accent)"
              opacity="0.6"
            />
          ))}
          <text x="58" y="34" fontSize={size} fill="var(--color-muted)">
            made
          </text>
          <text x="610" y="392" textAnchor="end" fontSize={size} fill="var(--color-muted)">
            predicted
          </text>
        </svg>
      </figure>
      <Controls>
        <Slider
          label="Volatility you sold and hedged at"
          shown={pc(charged / 100)}
          min={10}
          max={40}
          value={charged}
          onChange={setCharged}
        />
        <Slider
          label="Volatility that happened"
          shown={pc(real / 100)}
          min={10}
          max={40}
          value={real}
          onChange={setReal}
        />
      </Controls>
      <Facts
        rows={[
          ['Average predicted', rs(said.mean)],
          ['Average made', rs(pnl.mean)],
          [
            'Hedging noise around the prediction',
            `±${rs(meanSd(runs.map((r) => r.pnl - r.predicted)).sd)}`,
          ],
        ]}
      />
      <p className="text-sm text-muted">Each future is hedged every second trading day.</p>
    </Try>
  );
}

/** 13: trading more often buys accuracy and costs money. */
const OFTEN = [
  { value: 4, label: 'Quarterly' },
  { value: 12, label: 'Monthly' },
  { value: 52, label: 'Weekly' },
  { value: 252, label: 'Daily' },
  { value: 756, label: '3 a day' },
] as const;
function Costs() {
  const [n, setN] = useState<number>(52);
  const [bp, setBp] = useState(10);
  const cost = bp / 10_000;
  const runs = useMemo(
    () => runs300((u) => hedgeOnce(EX, EX.vol, EX.vol, n, u, { cost })),
    [n, cost],
  );
  const { mean, sd } = meanSd(runs.map((r) => r.pnl));
  const vol = lelandVol(EX.vol, cost, 1 / n);
  const price = callAt({ ...EX, vol });
  return (
    <Try title="Choose how often to trade">
      <Segmented label="How often you hedge" options={OFTEN} value={n} onChange={setN} />
      <Slider
        label="Cost per ₹100 traded"
        shown={`${bp} paise`}
        min={0}
        max={50}
        value={bp}
        onChange={setBp}
      />
      <Chart
        title="Leland’s price against trades a year (₹)"
        x={[4, 1000]}
        y={[10, Math.max(12, Math.ceil(callAt({ ...EX, vol: lelandVol(EX.vol, cost, 1 / 1000) })))]}
        logX
        xLabel="trades a year"
        showX={(v) => String(Math.round(v))}
        showY={(v) => v.toFixed(v % 1 ? 2 : 0)}
        mark={{ x: n, label: rs(price) }}
        series={[
          {
            name: 'With costs',
            tone: 'main',
            points: Array.from({ length: 61 }, (_, i): Pt => {
              const m = 4 * 250 ** (i / 60);
              return [m, callAt({ ...EX, vol: lelandVol(EX.vol, cost, 1 / m) })];
            }),
          },
          {
            name: 'Black–Scholes',
            tone: 'other',
            dash: true,
            points: Array.from({ length: 61 }, (_, i): Pt => [4 * 250 ** (i / 60), callAt(EX)]),
          },
        ]}
      />
      <Facts
        rows={[
          ['Average result if you charge Black–Scholes', rs(mean)],
          ['Spread of results', `±${rs(sd)}`],
          ['Volatility to charge instead', pc(vol, 1)],
          ['Price to charge instead', rs(price)],
        ]}
      />
      <p className="text-sm text-muted">Average and spread come from 300 simulated futures.</p>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  bounds: Bounds,
  squares: Squares,
  delta: PickDelta,
  heat: Heat,
  formula: Formula,
  converge: Converge,
  jumps: JumpSmile,
  'wrong-vol': WrongVol,
  costs: Costs,
  blank: BlankPage,
};
