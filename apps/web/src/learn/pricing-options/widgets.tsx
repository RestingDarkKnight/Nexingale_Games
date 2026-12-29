/** The things to try in part 10. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import { Plane, type XY } from '../several-variables/plane';
import {
  EX,
  asianDraws,
  call,
  callAt,
  fairOdds,
  geometricAsian,
  grid,
  perpetual,
  put,
  putBorder,
  regressPut,
  rollBack,
  treePrice,
  worstCase,
  type Scheme,
} from './maths';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};

function useSeed(label: string, first = 1) {
  const [seed, setSeed] = useState(first);
  const again = (
    <Button
      variant="secondary"
      onClick={() => {
        setSeed(seed + 1);
      }}
    >
      {label}
    </Button>
  );
  return [seed, again] as const;
}

function Step() {
  const [up, setUp] = useState(120);
  const [down, setDown] = useState(90);
  const [k, setK] = useState(105);
  const [p, setP] = useState(60);
  const R = 1.05;
  const [vu, vd] = [Math.max(up - k, 0), Math.max(down - k, 0)];
  const q = (100 * R - down) / (up - down);
  const delta = (vu - vd) / (up - down);
  const price = (q * vu + (1 - q) * vd) / R;
  const real = (p * vu + (100 - p) * vd) / 100 / R;
  return (
    <Try title="Replicate a call">
      <Controls>
        <Slider
          label="Share after a rise"
          shown={String(up)}
          min={106}
          max={160}
          value={up}
          onChange={setUp}
        />
        <Slider
          label="Share after a fall"
          shown={String(down)}
          min={50}
          max={104}
          value={down}
          onChange={setDown}
        />
        <Slider label="Strike" shown={String(k)} min={60} max={150} value={k} onChange={setK} />
        <Slider
          label="Real chance of a rise"
          shown={`${p}%`}
          min={1}
          max={99}
          value={p}
          onChange={setP}
        />
      </Controls>
      <Facts
        rows={[
          ['Shares in the copy', delta.toFixed(3)],
          ['Loan', fix(100 * delta - price, 2)],
          [
            'Copy after a rise, and what the call pays',
            `${fix(delta * up - (100 * delta - price) * R, 2)}, ${vu}`,
          ],
          [
            'Copy after a fall, and what the call pays',
            `${fix(delta * down - (100 * delta - price) * R, 2)}, ${vd}`,
          ],
          ['Price of the call', price.toFixed(2)],
          ['Fair chance of a rise', pc(q, 1)],
          ['Discounted real mean of the call', real.toFixed(2)],
        ]}
      />
      <p className="text-sm text-muted">
        Share at 100 today, cash grows by 5%. Move the real chance: only the last line changes.
      </p>
    </Try>
  );
}

const CLAIMS = {
  call: { label: 'Call', pay: call(105), american: false },
  put: { label: 'Put', pay: put(105), american: false },
  american: { label: 'American put', pay: put(105), american: true },
} as const;
type Claim = keyof typeof CLAIMS;

function TreeView() {
  const [kind, setKind] = useState<Claim>('american');
  const [n, setN] = useState(3);
  const { pay, american } = CLAIMS[kind];
  const tree = { s: 100, u: 1.2, d: 0.9, R: 1.05, n };
  const rows = rollBack(tree, pay, american);
  const [W, H] = [400, 60 + 52 * n];
  const x = (m: number) => 34 + (m * (W - 68)) / n;
  const y = (m: number, i: number) => H / 2 + (m / 2 - i) * 50;
  const price = (m: number, i: number) => 100 * 1.2 ** i * 0.9 ** (m - i);
  return (
    <Try title="Price an option on a binomial tree">
      <Segmented
        label="Contract, strike 105"
        value={kind}
        onChange={setKind}
        options={(Object.keys(CLAIMS) as Claim[]).map((value) => ({
          value,
          label: CLAIMS[value].label,
        }))}
      />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full"
        role="img"
        aria-label={`A tree with ${n} steps. The value today is ${rows[0]?.[0]?.toFixed(2) ?? ''}`}
      >
        {rows
          .slice(0, -1)
          .map((row, m) =>
            row.map((_, i) =>
              [0, 1].map((up) => (
                <line
                  key={`${m}-${i}-${up}`}
                  x1={x(m)}
                  y1={y(m, i)}
                  x2={x(m + 1)}
                  y2={y(m + 1, i + up)}
                  stroke="var(--color-line-strong)"
                />
              )),
            ),
          )}
        {rows.map((row, m) =>
          row.map((v, i) => {
            const stop = american && m < n && v > 0 && Math.abs(v - pay(price(m, i))) < 1e-9;
            return (
              <g key={`${m}-${i}`}>
                <rect
                  x={x(m) - 25}
                  y={y(m, i) - 17}
                  width="50"
                  height="34"
                  rx="6"
                  fill="var(--color-card)"
                  stroke={stop ? 'var(--color-warn)' : 'var(--color-line-strong)'}
                  strokeWidth={stop ? 2 : 1}
                />
                <text
                  x={x(m)}
                  y={y(m, i) - 3}
                  textAnchor="middle"
                  fontSize="11"
                  fill="var(--color-muted)"
                >
                  {price(m, i).toFixed(0)}
                </text>
                <text
                  x={x(m)}
                  y={y(m, i) + 11}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill={stop ? 'var(--color-warn)' : 'var(--color-fg)'}
                >
                  {v.toFixed(2)}
                </text>
              </g>
            );
          }),
        )}
      </svg>
      <Slider label="Steps" shown={String(n)} min={1} max={5} value={n} onChange={setN} />
      <Facts
        rows={[
          ['Value today', rows[0]?.[0]?.toFixed(2) ?? ''],
          ['Shares in the hedge today', fix(((rows[1]?.[1] ?? 0) - (rows[1]?.[0] ?? 0)) / 30, 2)],
          ['Fair chance of a rise', pc(fairOdds(tree), 0)],
        ]}
      />
      <p className="text-sm text-muted">
        In each box: the share price, and below it the value of the contract. In a yellow box you
        should use the option at once.
      </p>
    </Try>
  );
}

function Converge() {
  const [k, setK] = useState<number>(100);
  const [n, setN] = useState(10);
  const deal = { ...EX, k };
  const truth = callAt(deal);
  const pts = useMemo(
    () => Array.from({ length: 60 }, (_, i): Pt => [i + 1, treePrice(EX, i + 1, call(k))]),
    [k],
  );
  const [a, b] = [treePrice(EX, n, call(k)), treePrice(EX, n + 1, call(k))];
  return (
    <Try title="Convergence of tree prices">
      <Chart
        title="Price of a one-year call"
        series={[
          { name: 'Tree', points: pts, tone: 'main' },
          {
            name: 'Black–Scholes',
            points: [
              [1, truth],
              [60, truth],
            ],
            tone: 'other',
            dash: true,
          },
        ]}
        x={[1, 60]}
        y={[Math.max(truth - 1.5, 0), truth + 1.5]}
        xLabel="Steps"
        showX={(v) => v.toFixed(0)}
        showY={(v) => v.toFixed(1)}
        mark={{ x: n, label: 'you' }}
      />
      <Controls>
        <Slider label="Steps" shown={String(n)} min={1} max={60} value={n} onChange={setN} />
        <Slider label="Strike" shown={String(k)} min={80} max={130} value={k} onChange={setK} />
      </Controls>
      <Facts
        rows={[
          ['Tree', a.toFixed(3)],
          ['Mean of this tree and the next', ((a + b) / 2).toFixed(3)],
          ['Black–Scholes', truth.toFixed(3)],
        ]}
      />
    </Try>
  );
}

function Measures() {
  const [a, setA] = useState(30);
  const [k, setK] = useState(100);
  const x = a / 100;
  const pay = (s: number) => Math.max(s - k, 0);
  const value = (w: number) => w * pay(120) + (1 - 2 * w) * pay(100) + w * pay(80);
  const ends = [value(0), value(0.5)].sort((p, q) => p - q);
  return (
    <Try title="Risk-neutral measures in an incomplete market">
      <Chart
        title={`Price of the call with strike ${k}, for each set of fair odds`}
        series={[
          {
            name: 'Price',
            points: curve(0, 50, (w) => value(w / 100), 50),
            tone: 'main',
            fill: true,
          },
        ]}
        x={[0, 50]}
        y={[0, 25]}
        xLabel="Chance of 120, and of 80, in %"
        showY={(v) => v.toFixed(0)}
        mark={{ x: a, label: 'you' }}
      />
      <Slider
        label="Chance of 120, and of 80"
        shown={`${a}%`}
        min={1}
        max={49}
        value={a}
        onChange={setA}
      />
      <Slider label="Strike" shown={String(k)} min={80} max={120} value={k} onChange={setK} />
      <Facts
        rows={[
          ['Mean of the share', '100.00, always'],
          ['Price of the call with these odds', value(x).toFixed(2)],
          [
            'Prices without free money',
            `${(ends[0] ?? 0).toFixed(2)} to ${(ends[1] ?? 0).toFixed(2)}`,
          ],
          ['Price of 1 if the share ends at 100', (1 - 2 * x).toFixed(2)],
        ]}
      />
      <p className="text-sm text-muted">
        At a strike of 80 the call is a forward, and the range shrinks to one price.
      </p>
    </Try>
  );
}

function Border() {
  const [r, setR] = useState(5);
  const [vol, setVol] = useState(20);
  const deal = useMemo(() => ({ ...EX, r: r / 100, vol: vol / 100 }), [r, vol]);
  const line = useMemo(() => putBorder(deal, 300).filter(([time]) => time > 0.02), [deal]);
  const am = treePrice(deal, 300, put(100), true);
  const eu = treePrice(deal, 300, put(100));
  const forever = perpetual(100, 100, deal.r, deal.vol);
  return (
    <Try title="The early exercise boundary">
      <Chart
        title="Use the put when the share falls below the line, strike 100"
        series={[
          { name: 'Border', points: line, tone: 'other', fill: true },
          {
            name: 'Border if it never expired',
            points: [
              [0, forever.border],
              [1, forever.border],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 1]}
        y={[20, 105]}
        xLabel="Years since the start, expiry at 1"
        showY={(v) => v.toFixed(0)}
      />
      <Controls>
        <Slider label="Interest rate" shown={`${r}%`} min={1} max={12} value={r} onChange={setR} />
        <Slider
          label="Volatility"
          shown={`${vol}%`}
          min={10}
          max={60}
          value={vol}
          onChange={setVol}
        />
      </Controls>
      <Facts
        rows={[
          ['American put, share at 100', am.toFixed(2)],
          ['European put', eu.toFixed(2)],
          ['Worth of the right to stop early', (am - eu).toFixed(2)],
          ['Put that never expires', forever.value.toFixed(2)],
        ]}
      />
    </Try>
  );
}

function Saddle() {
  const [d, setD] = useState(30);
  const [p, setP] = useState(80);
  // The tree of topic 10.1: 120 or 90, cash grows by 5%, a call with strike 105 sold at 7.14.
  const gain = (delta: number, x: number) => 7.5 + delta * (120 * x + 90 * (1 - x) - 105) - 15 * x;
  const now = gain(d / 100, p / 100);
  return (
    <Try title="Hedge against the worst case">
      <Chart
        title="Your mean gain, for each choice of Nature"
        series={[
          {
            name: 'Your position',
            points: curve(0, 100, (x) => gain(d / 100, x / 100), 20),
            tone: 'main',
          },
          {
            name: 'The hedge, 0.50 shares',
            points: curve(0, 100, () => 0, 20),
            tone: 'other',
            dash: true,
          },
        ]}
        x={[0, 100]}
        y={[-10, 10]}
        xLabel="Chance of a rise that Nature picks, in %"
        showY={(v) => fix(v, 0)}
        mark={{ x: p, label: 'Nature' }}
      />
      <Slider
        label="You: shares held"
        shown={(d / 100).toFixed(2)}
        min={0}
        max={100}
        value={d}
        onChange={setD}
      />
      <Slider
        label="Nature: chance of a rise"
        shown={`${p}%`}
        min={0}
        max={100}
        value={p}
        onChange={setP}
      />
      <Facts
        rows={[
          ['Your mean gain', fix(now, 2)],
          [
            'Nature’s best answer',
            d < 50 ? 'Always up' : d > 50 ? 'Always down' : 'Nothing helps her',
          ],
          [
            'Your gain against her best answer',
            fix(Math.min(gain(d / 100, 0), gain(d / 100, 1)), 2),
          ],
        ]}
      />
      <p className="text-sm text-muted">
        You sold the call of the one-step tree for 7.14. Find the position she cannot hurt. Then
        find the chance at which no position of yours can gain.
      </p>
    </Try>
  );
}

const fly = (s: number) => call(90)(s) - 2 * call(100)(s) + call(110)(s);
const SHAPES = {
  fly: { label: 'Butterfly', pay: fly, top: 8 },
  call: { label: 'Call 100', pay: call(100), top: 20 },
  spread: { label: 'Bull spread', pay: (s: number) => call(95)(s) - call(105)(s), top: 12 },
} as const;
type Shape = keyof typeof SHAPES;

function Worst() {
  const [kind, setKind] = useState<Shape>('fly');
  const [w, setW] = useState(5);
  const { pay, top } = SHAPES[kind];
  const set = { k: 100, r: 0.05, t: 0.25 };
  const range = [(20 - w) / 100, (20 + w) / 100] as const;
  const hi = worstCase(set, pay, range, 1);
  const lo = worstCase(set, pay, range, -1);
  const mid = worstCase(set, pay, [0.2, 0.2], 1);
  const at = (rows: readonly Pt[]) => (rows.find(([s]) => s === 100)?.[1] ?? 0).toFixed(2);
  const cut = (rows: readonly Pt[]) => rows.filter(([s]) => s >= 70 && s <= 130);
  return (
    <Try title="Price bounds with uncertain volatility">
      <Segmented
        label="Contract"
        value={kind}
        onChange={setKind}
        options={(Object.keys(SHAPES) as Shape[]).map((value) => ({
          value,
          label: SHAPES[value].label,
        }))}
      />
      <Chart
        title="Safe prices, three months to go"
        series={[
          { name: 'Safe to sell', points: cut(hi), tone: 'loss' },
          { name: 'Volatility 20%', points: cut(mid), tone: 'quiet', dash: true },
          { name: 'Safe to buy', points: cut(lo), tone: 'main' },
        ]}
        x={[70, 130]}
        y={[0, top]}
        xLabel="Share price"
        showY={(v) => v.toFixed(0)}
      />
      <Slider
        label="Volatility stays between"
        shown={`${20 - w}% and ${20 + w}%`}
        min={0}
        max={15}
        value={w}
        onChange={setW}
      />
      <Facts
        rows={[
          ['Safe to sell, share at 100', at(hi)],
          ['Price at 20%', at(mid)],
          ['Safe to buy', at(lo)],
        ]}
      />
    </Try>
  );
}

const SCHEMES = { explicit: 'Explicit', implicit: 'Implicit', crank: 'Crank–Nicolson' } as const;

function Grid() {
  const [scheme, setScheme] = useState<Scheme>('explicit');
  const [steps, setSteps] = useState(150);
  const rows = grid(EX, call(100), { scheme, steps, cells: 60 });
  const at = rows.find(([s]) => s === 100)?.[1] ?? 0;
  const worst = Math.max(...rows.filter(([s]) => s <= 200).map((v) => Math.abs(v[1])));
  const shown = rows.filter(([s]) => s <= 200);
  return (
    <Try title="Stability of the explicit scheme">
      <Segmented
        label="Scheme"
        value={scheme}
        onChange={setScheme}
        options={(Object.keys(SCHEMES) as Scheme[]).map((value) => ({
          value,
          label: SCHEMES[value],
        }))}
      />
      <Chart
        title="A one-year call on a grid with 60 cells"
        series={[
          { name: 'Grid', points: shown, tone: 'main' },
          {
            name: 'Formula',
            points: shown.map(([s]): Pt => [s, s > 0 ? callAt({ ...EX, s }) : 0]),
            tone: 'other',
            dash: true,
          },
        ]}
        x={[0, 200]}
        y={[-20, 120]}
        xLabel="Share price"
        showY={(v) => fix(v, 0)}
      />
      <Slider
        label="Time steps"
        shown={String(steps)}
        min={2}
        max={200}
        value={steps}
        onChange={setSteps}
      />
      <Facts
        rows={[
          ['Grid, share at 100', Math.abs(at) > 1e4 ? 'exploded' : fix(at, 3)],
          ['Formula', callAt(EX).toFixed(3)],
          ['Largest value on the picture', worst > 1e4 ? 'exploded' : worst.toFixed(1)],
        ]}
      />
      <p className="text-sm text-muted">
        The explicit scheme needs at least 144 steps here. Take some away and see what happens.
      </p>
    </Try>
  );
}

function Asian() {
  const [n, setN] = useState(12);
  const [k, setK] = useState<number>(100);
  const [seed, again] = useSeed('New paths');
  const runs = 4000;
  const deal = useMemo(() => ({ ...EX, k }), [k]);
  const got = useMemo(() => {
    const d = asianDraws(deal, n, runs, seed);
    const mean = (f: (x: (typeof d)[number]) => number) => d.reduce((a, x) => a + f(x), 0) / runs;
    const [p, g] = [mean((x) => x.plain), mean((x) => x.geo)];
    const [vp, vg] = [mean((x) => (x.plain - p) ** 2), mean((x) => (x.geo - g) ** 2)];
    const cov = mean((x) => (x.plain - p) * (x.geo - g));
    const b = vg > 0 ? cov / vg : 0;
    return {
      p,
      g,
      fixed: p - b * (g - geometricAsian(deal, n)),
      vp,
      rest: Math.max(vp - b * cov, 0),
    };
  }, [deal, n, seed]);
  const err = (v: number) => (1.96 * Math.sqrt(v / runs)).toFixed(3);
  return (
    <Try title="Asian option with a control variate">
      <Controls>
        <Slider
          label="Prices in the average"
          shown={String(n)}
          min={1}
          max={52}
          value={n}
          onChange={setN}
        />
        <Slider label="Strike" shown={String(k)} min={80} max={120} value={k} onChange={setK} />
      </Controls>
      <Facts
        rows={[
          ['Plain simulation', `${got.p.toFixed(3)} ± ${err(got.vp)}`],
          ['Geometric average: simulated', got.g.toFixed(3)],
          ['Geometric average: formula', geometricAsian(deal, n).toFixed(3)],
          ['Corrected simulation', `${got.fixed.toFixed(3)} ± ${err(got.rest)}`],
          [
            'One corrected path is worth',
            `${Math.round(got.vp / Math.max(got.rest, 1e-9)).toLocaleString('en-IN')} plain ones`,
          ],
          ['Option on the last price only', callAt(deal).toFixed(3)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        {runs.toLocaleString('en-IN')} paths. Press the button: the first line jumps, the corrected
        one hardly moves.
      </p>
    </Try>
  );
}

function Regress() {
  const [vol, setVol] = useState(20);
  const [seed, again] = useSeed('New paths', 4);
  const deal = useMemo(() => ({ ...EX, vol: vol / 100 }), [vol]);
  const out = useMemo(() => regressPut(deal, 20, 2000, seed), [deal, seed]);
  const pts = (out.kept?.points ?? []).slice(0, 500);
  const fit = out.kept?.fit ?? (() => 0);
  const at = (s: number, v: number): XY => [(s - 60) / 40, v / 40];
  const chain = (f: (s: number) => number) => {
    const c = curve(60, 100, f, 24);
    return c.slice(1).flatMap(([s, v], i) => {
      const [s0, v0] = c[i] ?? [s, v];
      return v < 0 || v0 < 0 || v > 40 || v0 > 40 ? [] : [{ from: at(s0, v0), to: at(s, v) }];
    });
  };
  const cross = curve(60, 100, (s) => 100 - s - fit(s), 400)
    .filter(([, v]) => v > 0)
    .at(-1)?.[0];
  return (
    <Try title="Exercise decision by regression">
      <Plane
        title="Half a year in: share price against what each path earned later"
        points={pts.filter(([s, v]) => s > 60 && v < 40).map(([s, v]) => at(s, v))}
        range={[0, 1]}
        xName="Share, 60 to 100"
        yName="Later cash, 0 to 40"
        lit={([x]) => cross !== undefined && 60 + 40 * x < cross}
        lines={[...chain(fit), ...chain((s) => 100 - s).map((l) => ({ ...l, dash: true }))]}
      />
      <p className="text-sm text-muted">
        Solid: the fitted value of waiting. Dashed: what you get now. On the yellow paths you stop.
      </p>
      <Slider
        label="Volatility"
        shown={`${vol}%`}
        min={10}
        max={50}
        value={vol}
        onChange={setVol}
      />
      <Facts
        rows={[
          ['Stop below, at this date', cross === undefined ? 'never' : cross.toFixed(1)],
          ['American put by regression', out.price.toFixed(2)],
          ['American put by a tree', treePrice(deal, 300, put(100), true).toFixed(2)],
          ['European put on the same paths', out.european.toFixed(2)],
        ]}
      />
      {again}
    </Try>
  );
}

export const WIDGETS: Widgets = {
  step: Step,
  tree: TreeView,
  converge: Converge,
  measures: Measures,
  border: Border,
  saddle: Saddle,
  worst: Worst,
  grid: Grid,
  asian: Asian,
  regress: Regress,
};
