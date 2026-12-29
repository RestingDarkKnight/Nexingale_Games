/** The things to try in part 8. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Chart, type Pt, type Series } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import {
  N,
  averages,
  brownian,
  cloud,
  every,
  heatSteps,
  ouMean,
  ouVar,
  phi,
  selfSum,
  solvePath,
  touch,
  weighted,
  type Kind,
} from './maths';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const TONES = ['main', 'other', 'loss'] as const;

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

/** A path on [0, T] as chart points. */
const drawn = (path: readonly number[], T = 1) =>
  path.map((v, i): Pt => [(T * i) / (path.length - 1), v]);

/** Shares of draws per unit of width, as steps for a chart. */
function bins(
  draws: readonly { readonly x: number; readonly z: number }[],
  lo: number,
  hi: number,
  n: number,
): readonly Pt[] {
  const w = (hi - lo) / n;
  const h = new Array<number>(n).fill(0);
  for (const { x, z } of draws) {
    const k = Math.floor((x - lo) / w);
    if (k >= 0 && k < n) h[k] = (h[k] ?? 0) + z / draws.length / w;
  }
  return h.flatMap((v, i): Pt[] => [
    [lo + i * w, v],
    [lo + (i + 1) * w, v],
  ]);
}

function Zoom() {
  const [step, setStep] = useState(0);
  const [seed, again] = useSeed('Another path');
  const path = useMemo(() => brownian(65_536, 1, seed), [seed]);
  const k = 4 ** step;
  const part = every(path.slice(0, 65_536 / k + 1), 256 / k);
  const top = 2.6 / 2 ** step;
  return (
    <Try title="Zoom in on a Brownian path">
      <Chart
        title={step === 0 ? 'The whole path' : `The first 1/${k} of the time`}
        series={[{ name: 'W', points: drawn(part, 1 / k), tone: 'main' }]}
        x={[0, 1 / k]}
        y={[-top, top]}
        xLabel="Time"
        showX={(v) => String(Number(v.toPrecision(2)))}
        showY={(v) => fix(v, step > 2 ? 2 : 1)}
      />
      <Slider
        label="Zoom: time, height"
        shown={`${k}×, ${2 ** step}×`}
        min={0}
        max={4}
        value={step}
        onChange={setStep}
      />
      <Facts
        rows={[
          ['Typical size at the right edge', (1 / 2 ** step).toFixed(3)],
          ['Typical slope, size over time', String(2 ** step)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        A smooth curve turns into a straight line when you zoom in. This one stays as rough as it
        was, and its slope only grows.
      </p>
    </Try>
  );
}

function Touch() {
  const [a, setA] = useState(1);
  const [mu, setMu] = useState(0);
  const [seed, again] = useSeed('Another path', 4);
  const path = useMemo(() => brownian(500, 1, seed).map((w, i) => w + (mu * i) / 500), [mu, seed]);
  const hit = path.findIndex((v) => v >= a);
  return (
    <Try title="Probability of touching a level">
      <Chart
        title="Drift plus Brownian motion, volatility 1"
        series={[
          { name: 'Path', points: drawn(path), tone: 'main' },
          {
            name: 'Level',
            points: [
              [0, a],
              [1, a],
            ],
            tone: 'loss',
            dash: true,
          },
        ]}
        x={[0, 1]}
        y={[-3, 3]}
        xLabel="Time"
        showY={(v) => fix(v, 0)}
        {...(hit > 0 ? { mark: { x: hit / 500, label: 'first touch' } } : {})}
      />
      <Controls>
        <Slider
          label="Level"
          shown={a.toFixed(1)}
          min={0.1}
          max={2.5}
          step={0.1}
          value={a}
          onChange={setA}
        />
        <Slider
          label="Drift"
          shown={fix(mu, 1)}
          min={-2}
          max={2}
          step={0.1}
          value={mu}
          onChange={setMu}
        />
      </Controls>
      <Facts
        rows={[
          ['Chance to end above the level', pc(1 - N(a - mu), 1)],
          ['Chance to touch it on the way', pc(touch(a, 1, mu), 1)],
          ['Chance to touch it ever', mu >= 0 ? '100%' : pc(Math.exp(2 * mu * a), 1)],
        ]}
      />
      {again}
    </Try>
  );
}

function Refine() {
  const [e, setE] = useState(3);
  const [seed, again] = useSeed('Another path');
  const path = useMemo(() => brownian(16_384, 1, seed), [seed]);
  const n = 2 ** e;
  const look = every(path, 16_384 / n);
  let [s, len] = [0, 0];
  const sums: Pt[] = [[0, 0]];
  for (let i = 1; i <= n; i++) {
    const d = (look[i] ?? 0) - (look[i - 1] ?? 0);
    s += d * d;
    len += Math.abs(d);
    sums.push([i / n, s]);
  }
  return (
    <Try title="Quadratic variation on finer grids">
      <Chart
        title="Sum of squared moves so far"
        series={[
          { name: `${n} looks`, points: sums, tone: 'main' },
          {
            name: 'Time',
            points: [
              [0, 0],
              [1, 1],
            ],
            tone: 'other',
            dash: true,
          },
        ]}
        x={[0, 1]}
        y={[0, 2]}
        xLabel="Time"
        showY={(v) => v.toFixed(1)}
      />
      <Slider label="Looks" shown={String(n)} min={1} max={14} value={e} onChange={setE} />
      <Facts
        rows={[
          ['Sum of squares at the end', s.toFixed(3)],
          ['Typical error, √(2/n)', Math.sqrt(2 / n).toFixed(3)],
          ['Length: sum of the sizes of all moves', len.toFixed(1)],
        ]}
      />
      {again}
    </Try>
  );
}

const PLACES = { 0: 'Left', 0.5: 'Middle', 1: 'Right' } as const;
type Place = '0' | '0.5' | '1';

function Sums() {
  const [place, setPlace] = useState<Place>('0');
  const [seed, again] = useSeed('Another path', 2);
  const path = useMemo(() => brownian(2000, 1, seed), [seed]);
  const at = Number(place) as 0 | 0.5 | 1;
  const total: Pt[] = [[0, 0]];
  let s = 0;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1] ?? 0, path[i] ?? 0];
    s += (a + at * (b - a)) * (b - a);
    total.push([i / 2000, s]);
  }
  const end = path[path.length - 1] ?? 0;
  const draws = useMemo(
    () => Array.from({ length: 800 }, (_, i) => selfSum(brownian(100, 1, 1000 + i), at)),
    [at],
  );
  return (
    <Try title="Compare Itô and other evaluation points">
      <Segmented
        label="Take W from this end of each step"
        value={place}
        onChange={setPlace}
        options={(['0', '0.5', '1'] as const).map((value) => ({
          value,
          label: PLACES[Number(value) as 0 | 0.5 | 1],
        }))}
      />
      <Chart
        title="Profit of holding W units"
        series={[
          { name: 'Profit', points: total, tone: 'other' },
          { name: 'W', points: drawn(path), tone: 'main' },
        ]}
        x={[0, 1]}
        y={[-3, 3]}
        xLabel="Time"
        showY={(v) => fix(v, 0)}
      />
      <Facts
        rows={[
          ['Profit at the end', fix(s, 3)],
          ['½W² at the end', (end ** 2 / 2).toFixed(3)],
          ['Average profit over 800 paths', fix(draws.reduce((a, b) => a + b, 0) / 800, 2)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        Only the left end is a strategy that you could trade, and only there is the average zero.
      </p>
    </Try>
  );
}

const SHAPES = {
  square: { label: 'W²', f: (x: number) => x * x, d: (x: number) => 2 * x, dd: () => 2 },
  exp: { label: 'e^W', f: Math.exp, d: Math.exp, dd: Math.exp },
  cube: {
    label: 'W³',
    f: (x: number) => x ** 3,
    d: (x: number) => 3 * x * x,
    dd: (x: number) => 6 * x,
  },
} as const;
type Shape = keyof typeof SHAPES;

function Curve() {
  const [kind, setKind] = useState<Shape>('square');
  const [seed, again] = useSeed('Another path', 3);
  const path = useMemo(() => brownian(4000, 1, seed), [seed]);
  const { f, d, dd } = SHAPES[kind];
  let [slope, bend] = [f(0), 0];
  const lines: [Pt[], Pt[], Pt[]] = [[], [], []];
  for (const [i, w] of path.entries()) {
    if (i % 20 === 0) {
      lines[0].push([i / 4000, f(w)]);
      lines[1].push([i / 4000, slope]);
      lines[2].push([i / 4000, slope + bend]);
    }
    slope += d(w) * ((path[i + 1] ?? w) - w);
    bend += dd(w) / 2 / 4000;
  }
  const all = lines.flat().map((p) => p[1]);
  const [lo, hi] = [Math.min(...all), Math.max(...all)];
  return (
    <Try title="Compare the ordinary chain rule with Itô’s">
      <Segmented
        label="Function"
        value={kind}
        onChange={setKind}
        options={(Object.keys(SHAPES) as Shape[]).map((value) => ({
          value,
          label: SHAPES[value].label,
        }))}
      />
      <Chart
        title="The function along a path, and two ways to add it up"
        series={[
          { name: 'True value', points: lines[0], tone: 'main' },
          { name: 'Slopes only', points: lines[1], tone: 'loss' },
          { name: 'Slopes and curve', points: lines[2], tone: 'other', dash: true },
        ]}
        x={[0, 1]}
        y={[lo - 0.1, hi + 0.1]}
        xLabel="Time"
        showY={(v) => fix(v, 1)}
      />
      <Facts
        rows={[
          [
            'Error with slopes only',
            fix((lines[0].at(-1)?.[1] ?? 0) - (lines[1].at(-1)?.[1] ?? 0), 3),
          ],
          [
            'Error with Itô’s extra term',
            fix((lines[0].at(-1)?.[1] ?? 0) - (lines[2].at(-1)?.[1] ?? 0), 3),
          ],
        ]}
      />
      {again}
    </Try>
  );
}

const KINDS = {
  gbm: { label: 'Share', k: 'Drift', s: 'Volatility' },
  ou: { label: 'Spring', k: 'Pull', s: 'Noise' },
  cir: { label: 'Positive spring', k: 'Pull', s: 'Noise' },
} as const;

function Three() {
  const [kind, setKind] = useState<Kind>('ou');
  const [k, setK] = useState(1);
  const [s, setS] = useState(0.4);
  const [seed, again] = useSeed('New paths');
  const T = 5;
  const drift = kind === 'gbm' ? k / 10 : k;
  const paths = useMemo(
    () =>
      TONES.map((tone, i): Series => ({
        name: `Path ${i + 1}`,
        tone,
        points: drawn(
          solvePath(
            kind,
            { x: kind === 'gbm' ? 1 : 2, k: drift, theta: 1, s, T },
            500,
            seed * 10 + i,
          ),
          T,
        ),
      })),
    [kind, drift, s, seed],
  );
  const m = (time: number) => (kind === 'gbm' ? Math.exp(drift * time) : ouMean(2, k, 1, time));
  const limit = (s * s) / (2 * k);
  return (
    <Try title="Simulate three stochastic differential equations">
      <Segmented
        label="Equation"
        value={kind}
        onChange={setKind}
        options={(Object.keys(KINDS) as Kind[]).map((value) => ({
          value,
          label: KINDS[value].label,
        }))}
      />
      <Chart
        title={kind === 'gbm' ? 'From 1, growing' : 'From 2, pulled towards 1'}
        series={[...paths, { name: 'Mean', points: curve(0, T, m), tone: 'quiet', dash: true }]}
        x={[0, T]}
        y={[-1, 4]}
        xLabel="Years"
        showY={(v) => fix(v, 0)}
      />
      <Controls>
        <Slider
          label={KINDS[kind].k}
          shown={kind === 'gbm' ? pc(drift, 0) : k.toFixed(1)}
          min={0.2}
          max={5}
          step={0.2}
          value={k}
          onChange={setK}
        />
        <Slider
          label={KINDS[kind].s}
          shown={s.toFixed(1)}
          min={0.1}
          max={2}
          step={0.1}
          value={s}
          onChange={setS}
        />
      </Controls>
      <Facts
        rows={
          kind === 'gbm'
            ? [
                ['Mean after 5 years', m(T).toFixed(2)],
                ['Median after 5 years', Math.exp((drift - (s * s) / 2) * T).toFixed(2)],
              ]
            : [
                ['Half-life', `${(Math.LN2 / k).toFixed(2)} years`],
                ['Long-run deviation', Math.sqrt(limit).toFixed(2)],
                kind === 'ou'
                  ? ['Below zero in the long run', pc(N(-1 / Math.sqrt(limit)), 1)]
                  : ['Can it reach zero?', 2 * k >= s * s ? 'No' : 'Yes, the noise is too strong'],
              ]
        }
      />
      {again}
    </Try>
  );
}

function Weights() {
  const [theta, setTheta] = useState(1);
  const draws = useMemo(() => weighted(theta, 20_000, 5), [theta]);
  const plain = draws.map(({ x }) => ({ x, z: 1 }));
  const m = (f: (d: { x: number; z: number }) => number) =>
    draws.reduce((a, d) => a + f(d), 0) / draws.length;
  return (
    <Try title="Remove a drift by reweighting">
      <Chart
        title="Where 20,000 drifting paths end"
        series={[
          { name: 'Each path counts once', points: bins(plain, -4, 5, 36), tone: 'main' },
          { name: 'Each path counts Z times', points: bins(draws, -4, 5, 36), tone: 'other' },
          { name: 'No drift', points: curve(-4, 5, phi, 71), tone: 'quiet', dash: true },
        ]}
        x={[-4, 5]}
        y={[0, 0.5]}
        xLabel="End of the path"
        showX={(v) => fix(v, 0)}
        showY={(v) => v.toFixed(1)}
      />
      <Slider
        label="Drift θ"
        shown={fix(theta, 1)}
        min={-2}
        max={2}
        step={0.1}
        value={theta}
        onChange={setTheta}
      />
      <Facts
        rows={[
          [
            'Mean, unweighted',
            fix(
              m((d) => d.x),
              2,
            ),
          ],
          [
            'Mean, weighted',
            fix(
              m((d) => d.x * d.z),
              2,
            ),
          ],
          ['Mean square, weighted', m((d) => d.x ** 2 * d.z).toFixed(2)],
          ['Average weight', m((d) => d.z).toFixed(2)],
          ['Largest weight', Math.max(...draws.map((d) => d.z)).toFixed(1)],
        ]}
      />
      <p className="text-sm text-muted">
        With a strong drift a few paths carry most of the weight, and the yellow line gets rough.
      </p>
    </Try>
  );
}

const ENDS = {
  call: {
    label: 'max(x, 0)',
    g: (x: number) => Math.max(x, 0),
    u: (x: number, s: number) => x * N(x / s) + s * phi(x / s),
  },
  digital: {
    label: '1 if x > 0',
    g: (x: number) => (x > 0 ? 1 : 0),
    u: (x: number, s: number) => N(x / s),
  },
} as const;
type End = keyof typeof ENDS;

function TwoWays() {
  const [kind, setKind] = useState<End>('call');
  const [x, setX] = useState(0);
  const [seed, again] = useSeed('New paths');
  const { g, u } = ENDS[kind];
  const run = useMemo(() => averages(ENDS[kind].g, x, 5000, seed), [kind, x, seed]);
  const truth = u(x, 1);
  return (
    <Try title="Compare the PDE with the expectation">
      <Segmented
        label="Value at the end"
        value={kind}
        onChange={setKind}
        options={(Object.keys(ENDS) as End[]).map((value) => ({ value, label: ENDS[value].label }))}
      />
      <Chart
        title="Solution of the equation, one unit of time before the end"
        series={[
          { name: 'u(0, x)', points: curve(-3, 3, (v) => u(v, 1), 120), tone: 'main' },
          { name: 'At the end', points: curve(-3, 3, g, 240), tone: 'quiet', dash: true },
        ]}
        x={[-3, 3]}
        y={[0, kind === 'call' ? 3 : 1.1]}
        xLabel="x"
        showX={(v) => fix(v, 0)}
        showY={(v) => v.toFixed(1)}
        mark={{ x, label: 'start here' }}
      />
      <Slider
        label="Start x"
        shown={fix(x, 1)}
        min={-2}
        max={2}
        step={0.1}
        value={x}
        onChange={setX}
      />
      <Chart
        title="Average over random paths from there"
        series={[
          { name: 'Average so far', points: run, tone: 'other' },
          { name: 'u(0, x)', points: run.map(([n]): Pt => [n, truth]), tone: 'main', dash: true },
        ]}
        x={[10, 5000]}
        y={[Math.max(truth - 0.4, 0), truth + 0.4]}
        logX
        xLabel="Paths"
        showX={(v) => v.toFixed(0)}
        showY={(v) => v.toFixed(1)}
      />
      <Facts
        rows={[
          ['From the equation', truth.toFixed(4)],
          ['From 5000 paths', (run[run.length - 1]?.[1] ?? 0).toFixed(4)],
        ]}
      />
      {again}
    </Try>
  );
}

function Grid() {
  const [l, setL] = useState(0.4);
  const [n, setN] = useState(20);
  const start = useMemo(() => Array.from({ length: 61 }, (_, i) => (i > 22 && i < 38 ? 1 : 0)), []);
  const u = heatSteps(start, l, n);
  const show = (v: readonly number[]) => v.map((y, i): Pt => [(i - 30) / 10, y]);
  const top = Math.max(...u.map(Math.abs));
  return (
    <Try title="Solve the heat equation on a grid">
      <Chart
        title="Temperature along a bar"
        series={[
          { name: 'Start', points: show(start), tone: 'quiet', dash: true },
          { name: `After ${n} steps`, points: show(u), tone: 'main' },
        ]}
        x={[-3, 3]}
        y={[-0.5, 1.5]}
        xLabel="Place"
        showX={(v) => fix(v, 0)}
        showY={(v) => fix(v, 1)}
      />
      <Controls>
        <Slider
          label="λ, the size of a step"
          shown={l.toFixed(2)}
          min={0.05}
          max={0.6}
          step={0.01}
          value={l}
          onChange={setL}
        />
        <Slider label="Steps" shown={String(n)} min={0} max={200} value={n} onChange={setN} />
      </Controls>
      <Facts
        rows={[
          ['Time so far', (n * 2 * l * 0.01).toFixed(2)],
          ['Shortest wave is multiplied by', `${fix(1 - 4 * l, 2)} a step`],
          ['Highest value', top > 1000 ? 'exploded' : top.toFixed(2)],
        ]}
      />
      <p className="text-sm text-muted">Move λ past 0.5 and add steps.</p>
    </Try>
  );
}

function Cloud() {
  const [time, setTime] = useState(0.3);
  const [k, setK] = useState(1);
  const draws = useMemo(() => cloud(2, k, 1, time, 10_000, 3).map((x) => ({ x, z: 1 })), [k, time]);
  const [m, s] = [ouMean(2, k, 0, time), Math.sqrt(ouVar(k, 1, time))];
  return (
    <Try title="Compare simulated paths with the forward equation">
      <Chart
        title={`Start at 2, time ${time.toFixed(1)}`}
        series={[
          { name: 'Paths', points: bins(draws, -4, 5, 45), tone: 'main', fill: true },
          {
            name: 'Forward equation',
            points: curve(-4, 5, (x) => phi((x - m) / s) / s, 89),
            tone: 'other',
          },
        ]}
        x={[-4, 5]}
        y={[0, 1.4]}
        xLabel="Place"
        showX={(v) => fix(v, 0)}
        showY={(v) => v.toFixed(1)}
      />
      <Slider
        label="Time"
        shown={time.toFixed(1)}
        min={0.1}
        max={5}
        step={0.1}
        value={time}
        onChange={setTime}
      />
      <Slider
        label="Pull towards zero"
        shown={k.toFixed(1)}
        min={0}
        max={3}
        step={0.1}
        value={k}
        onChange={setK}
      />
      <Facts
        rows={[
          ['Mean', m.toFixed(2)],
          ['Deviation', s.toFixed(2)],
          [
            'Deviation in the long run',
            k === 0 ? 'grows for ever' : Math.sqrt(1 / (2 * k)).toFixed(2),
          ],
        ]}
      />
    </Try>
  );
}

export const WIDGETS: Widgets = {
  zoom: Zoom,
  touch: Touch,
  refine: Refine,
  sums: Sums,
  curve: Curve,
  three: Three,
  weights: Weights,
  'two-ways': TwoWays,
  grid: Grid,
  cloud: Cloud,
};
