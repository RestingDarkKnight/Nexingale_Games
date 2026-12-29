/** The things to try in part 7. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Bars } from '../course/bars';
import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import {
  N,
  PAYS,
  TOSSES,
  alarms,
  byLayers,
  cantor,
  edge,
  forecastAt,
  normalQuantile,
  phi,
  tValues,
} from './maths';

const fix = (x: number, d: number) => x.toFixed(d).replace('-', '−');

function Cantor() {
  const [n, setN] = useState(2);
  return (
    <Try title="Build the Cantor set">
      <svg
        viewBox="0 0 400 130"
        className="block w-full"
        role="img"
        aria-label={`${2 ** n} intervals are left after ${n} cuts`}
      >
        {Array.from({ length: n + 1 }, (_, i) =>
          cantor(i).map(([a, b]) => (
            <rect
              key={`${i}-${a}`}
              x={a * 400}
              width={Math.max((b - a) * 400, 0.4)}
              y={4 + i * 18}
              height="10"
              fill={i === n ? 'var(--color-warn)' : 'var(--color-accent)'}
            />
          )),
        )}
      </svg>
      <Slider label="Cuts" shown={String(n)} min={0} max={6} value={n} onChange={setN} />
      <Facts
        rows={[
          ['Intervals left', String(2 ** n)],
          ['Chance that an even draw is still in', pc((2 / 3) ** n, 1)],
          ['After 50 cuts', '0.00000016%'],
        ]}
      />
      <p className="text-sm text-muted">
        In the limit the chance is zero. Yet what remains, Cantor’s set, has as many points as the
        whole line: every number that can be written in base 3 without the digit 1.
      </p>
    </Try>
  );
}

const SHAPES = {
  square: { label: 'x²', f: (x: number) => x * x, top: 1, area: 1 / 3 },
  spike: { label: '1/√x', f: (x: number) => 1 / Math.sqrt(x), top: 8, area: 2 },
  call: {
    label: 'Call payoff',
    f: (x: number) => Math.max(20 * normalQuantile(Math.min(Math.max(x, 1e-5), 1 - 1e-5)), 0),
    top: 60,
    area: 20 * phi(0),
  },
} as const;
type Shape = keyof typeof SHAPES;

function Layers() {
  const [kind, setKind] = useState<Shape>('square');
  const [n, setN] = useState(5);
  const { f, top, area } = SHAPES[kind];
  const h = top / n;
  const low = (x: number) => Math.floor(f(x) / h + 1e-9) * h;
  const got = useMemo(() => byLayers(SHAPES[kind].f, SHAPES[kind].top / n), [kind, n]);
  return (
    <Try title="Approximate a Lebesgue integral">
      <Segmented
        label="Variable"
        value={kind}
        onChange={setKind}
        options={(Object.keys(SHAPES) as Shape[]).map((value) => ({
          value,
          label: SHAPES[value].label,
        }))}
      />
      <Chart
        title="A variable of an even draw, and a simple one below it"
        series={[
          {
            name: 'Rounded down to a layer',
            points: curve(0.001, 1, low, 500),
            tone: 'other',
            fill: true,
          },
          { name: 'The variable', points: curve(0.001, 1, f, 500), tone: 'main' },
        ]}
        x={[0, 1]}
        y={[0, top]}
        xLabel="Draw, from 0 to 1"
        showY={(v) => String(v)}
      />
      <Slider label="Layers in view" shown={String(n)} min={1} max={60} value={n} onChange={setN} />
      <Facts
        rows={[
          ['Mean of the simple one', got.toFixed(3)],
          ['Mean of the variable', area.toFixed(3)],
        ]}
      />
      <p className="text-sm text-muted">
        {kind === 'spike'
          ? 'This one has no upper limit, and still a finite mean. The layers go on above the picture.'
          : kind === 'call'
            ? 'A share that is normal around 100 with deviation 20, and a strike of 100. Strips of ground or layers of height: the mean is the same.'
            : 'However many layers you take, you stay below, and get as close as you like.'}
      </p>
    </Try>
  );
}

function Blocks() {
  const [n, setN] = useState(1);
  const y = forecastAt(n);
  return (
    <Try title="Conditional expectation on a partition">
      <Bars
        title={`Best forecast after ${n} ${n === 1 ? 'toss' : 'tosses'}, for each of the eight outcomes`}
        values={y}
        show={(v) => String(v)}
        top={27}
      />
      <Slider
        label="Tosses you have seen"
        shown={String(n)}
        min={0}
        max={3}
        value={n}
        onChange={setN}
      />
      <Facts
        rows={TOSSES.map(
          (w, i) =>
            [
              `${i}: ${w.slice(0, n)}${'?'.repeat(3 - n)}${n < 3 ? ` (in truth ${w})` : ''}`,
              `forecast ${y[i] ?? 0}, pays ${PAYS[i] ?? 0}`,
            ] as const,
        )}
      />
      <p className="text-sm text-muted">
        The payoff triples with each head. Outcomes that look the same so far share one forecast,
        and the average of all eight bars is 8 at every stage.
      </p>
    </Try>
  );
}

function Tilt() {
  const [m, setM] = useState(1);
  const z = (x: number) => Math.exp(-m * x - (m * m) / 2);
  return (
    <Try title="Change the drift with a density">
      <Chart
        title="Densities before and after"
        series={[
          { name: 'Old odds', points: curve(-4, 4, phi, 120), tone: 'main' },
          {
            name: 'Weight × old odds',
            points: curve(-4, 4, (x) => z(x) * phi(x), 120),
            tone: 'other',
          },
          {
            name: 'Weight ÷ 10',
            points: curve(-4, 4, (x) => z(x) / 10, 120),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[-4, 4]}
        y={[0, 0.5]}
        xLabel="x"
        showX={(v) => fix(v, 0)}
        showY={(v) => v.toFixed(1)}
      />
      <Slider
        label="Reward for risk, θ"
        shown={fix(m, 1)}
        min={-2}
        max={2}
        step={0.1}
        value={m}
        onChange={setM}
      />
      <Facts
        rows={[
          ['Mean under the new odds', fix(-m, 1)],
          ['Deviation under the new odds', '1.0'],
          ['Weight of a good outcome, x = 1', z(1).toFixed(2)],
          ['Weight of a bad outcome, x = −1', z(-1).toFixed(2)],
          ['Chance that x is below −2: old, new', `${pc(N(-2), 1)}, ${pc(N(-2 + m), 1)}`],
        ]}
      />
    </Try>
  );
}

function Lil() {
  const [seed, setSeed] = useState(1);
  const pts = useMemo(() => tValues(1_000_000, seed), [seed]);
  const border = (k: number) => pts.map(([n]): Pt => [n, (k * edge(n)) / Math.sqrt(n)]);
  const over = pts.filter(([, v]) => Math.abs(v) > 1.96).length / pts.length;
  return (
    <Try title="A long walk and its iterated-logarithm bound">
      <Chart
        title="Distance from zero, in standard deviations"
        series={[
          { name: 'Walk', points: pts, tone: 'main' },
          { name: 'Edge √(2 ln ln n)', points: border(1), tone: 'other' },
          { name: 'Lower edge', points: border(-1), tone: 'other' },
          { name: '±1.96', points: pts.map(([n]): Pt => [n, 1.96]), tone: 'quiet', dash: true },
          {
            name: 'Lower limit',
            points: pts.map(([n]): Pt => [n, -1.96]),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[10, 1_000_000]}
        y={[-4, 4]}
        logX
        xLabel="Steps, on a log scale"
        showX={(v) =>
          v >= 1e6 ? '1m' : v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v))
        }
        showY={(v) => fix(v, 0)}
      />
      <Facts
        rows={[
          [
            'Largest distance',
            `${Math.max(...pts.map((p) => Math.abs(p[1]))).toFixed(2)} deviations`,
          ],
          ['Share of the picture beyond 1.96', pc(over, 0)],
        ]}
      />
      <Button
        variant="secondary"
        onClick={() => {
          setSeed(seed + 1);
        }}
      >
        Another walk
      </Button>
      <p className="text-sm text-muted">
        The edge is a law for the very long run. Early on, walks can step over it.
      </p>
    </Try>
  );
}

function Peek() {
  const [c, setC] = useState(1.96);
  const out = useMemo(() => alarms(c, 1000, 7), [c]);
  const at = (n: number) => out.filter((i) => i <= n).length / 1500;
  const once = 2 * N(-c);
  return (
    <Try title="Repeated testing of a fair coin">
      <Chart
        title="Share of 1500 fair coins called biased so far, in %"
        series={[
          {
            name: 'Look after every toss',
            points: curve(20, 1000, (n) => 100 * at(n), 98),
            tone: 'loss',
          },
          {
            name: 'Look once, at the end',
            points: curve(20, 1000, () => 100 * once, 98),
            tone: 'main',
            dash: true,
          },
        ]}
        x={[20, 1000]}
        y={[0, 60]}
        xLabel="Tosses"
        showX={(v) => v.toFixed(0)}
        showY={(v) => `${v.toFixed(0)}%`}
      />
      <Slider
        label="Limit for the t-value"
        shown={c.toFixed(2)}
        min={1.96}
        max={4}
        step={0.04}
        value={c}
        onChange={setC}
      />
      <Facts
        rows={[
          ['False alarms, looking once', pc(once, 1)],
          ['False alarms, looking after each toss', pc(at(1000), 1)],
        ]}
      />
      <p className="text-sm text-muted">
        Raise the limit until the pink line ends at 5%. That is the price of looking all the time.
      </p>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  cantor: Cantor,
  layers: Layers,
  blocks: Blocks,
  tilt: Tilt,
  lil: Lil,
  peek: Peek,
};
