/** The things to try in part 4. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';
import { seeded } from '@/journeys/maths';

import { Bars } from '../course/bars';
import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import {
  N,
  ahead,
  binomial,
  hill,
  insurerBeyond,
  normalBeyond,
  normalDraws,
  phi,
  studentBeyond,
  studentDraws,
  worth,
} from './maths';

const Again = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <Button variant="secondary" onClick={onClick}>
    {label}
  </Button>
);

/** A small chance in words that stay readable. */
const rare = (p: number) =>
  p >= 0.0005 ? pc(p, 2) : `1 in ${Math.round(1 / p).toLocaleString('en-IN')}`;

function Promises() {
  const [k, setK] = useState(3);
  return (
    <Try title="Compare Chebyshev’s bound with exact probabilities">
      <Chart
        title="Chance of a move beyond k deviations, in %"
        series={[
          { name: 'Chebyshev, at most', points: curve(1, 6, (x) => 100 / x ** 2), tone: 'other' },
          { name: 'Fat tails', points: curve(1, 6, (x) => 100 * studentBeyond(x)), tone: 'loss' },
          { name: 'Normal', points: curve(1, 6, (x) => 100 * normalBeyond(x)), tone: 'main' },
        ]}
        x={[1, 6]}
        y={[0, 40]}
        xLabel="k"
        showX={(v) => v.toFixed(1)}
        showY={(v) => `${Math.round(v)}%`}
        mark={{ x: k, label: 'k' }}
      />
      <Slider label="k" shown={k.toFixed(1)} min={1} max={6} step={0.1} value={k} onChange={setK} />
      <Facts
        rows={[
          ['If you know only the deviation', `at most ${pc(1 / k ** 2, 1)}`],
          ['If it has fat tails (Student, 3)', rare(studentBeyond(k))],
          ['If it is normal', rare(normalBeyond(k))],
        ]}
      />
    </Try>
  );
}

const SHAPES = {
  call: { label: 'Call', g: (x: number) => Math.max(x, 0), y: [-1, 2.2] },
  square: { label: 'Square', g: (x: number) => x * x, y: [-1, 4] },
  log: { label: 'Log growth', g: (x: number) => Math.log(1 + x / 2.2), y: [-2.5, 1] },
} as const;
type Curve = keyof typeof SHAPES;

function Bend() {
  const [kind, setKind] = useState<Curve>('call');
  const [d, setD] = useState(1);
  const { g, y } = SHAPES[kind];
  const mean = (g(d) + g(-d)) / 2;
  return (
    <Try title="Explore Jensen’s inequality">
      <Segmented
        label="Curve"
        value={kind}
        onChange={setKind}
        options={(Object.keys(SHAPES) as Curve[]).map((value) => ({
          value,
          label: SHAPES[value].label,
        }))}
      />
      <Chart
        title="The curve, and the line between the two outcomes"
        series={[
          { name: 'g', points: curve(-2, 2, g, 80), tone: 'main' },
          {
            name: 'Between the outcomes',
            points: curve(-d, d, (x) => mean + ((g(d) - g(-d)) / (2 * d)) * x, 20),
            tone: 'other',
            dash: true,
          },
        ]}
        x={[-2, 2]}
        y={y}
        xLabel="Outcome (the average is 0)"
        showY={(v) => v.toFixed(1).replace('-', '−')}
        mark={{ x: 0, label: 'average' }}
      />
      <Slider
        label="Outcomes, up or down by"
        shown={d.toFixed(1)}
        min={0.1}
        max={2}
        step={0.1}
        value={d}
        onChange={setD}
      />
      <Facts
        rows={[
          ['g at the average outcome', g(0).toFixed(2)],
          ['Average of g', mean.toFixed(2).replace('-', '−')],
          ['What movement is worth', (mean - g(0)).toFixed(2).replace('-', '−')],
        ]}
      />
    </Try>
  );
}

const FADE = {
  half: { label: '1/√n', a: 0.5 },
  one: { label: '1/n', a: 1 },
  two: { label: '1/n²', a: 2 },
} as const;
type Fade = keyof typeof FADE;

function EverStop() {
  const [fade, setFade] = useState<Fade>('one');
  const [seed, setSeed] = useState(1);
  const { a } = FADE[fade];
  const spans = useMemo(() => {
    const u = seeded(seed);
    const hits = new Array<number>(6).fill(0);
    let last = 1;
    for (let n = 1; n < 1_000_000; n++) {
      if (u() < n ** -a) {
        const i = Math.floor(Math.log10(n));
        hits[i] = (hits[i] ?? 0) + 1;
        last = n;
      }
    }
    return { hits, last };
  }, [a, seed]);
  return (
    <Try title="Convergence in probability and almost surely">
      <Segmented
        label="Chance of a loss on day n"
        value={fade}
        onChange={setFade}
        options={(Object.keys(FADE) as Fade[]).map((value) => ({
          value,
          label: FADE[value].label,
        }))}
      />
      <Facts
        rows={[
          ...spans.hits.map(
            (h, i) =>
              [
                `Day ${(10 ** i).toLocaleString('en-IN')} to ${(10 ** (i + 1) - 1).toLocaleString('en-IN')}`,
                `${h.toLocaleString('en-IN')} ${h === 1 ? 'loss' : 'losses'}`,
              ] as const,
          ),
          ['Last loss in a million days', `day ${spans.last.toLocaleString('en-IN')}`],
        ]}
      />
      <Again
        label="Live another million days"
        onClick={() => {
          setSeed(seed + 1);
        }}
      />
      <p className="text-sm text-muted">
        With 1/n each row brings about 2.3 more, for ever. With 1/n² they end early.
      </p>
    </Try>
  );
}

function VolError() {
  const [days, setDays] = useState(21);
  const [seed, setSeed] = useState(1);
  const found = useMemo(
    () =>
      Array.from({ length: 300 }, (_, i) => {
        const z = normalDraws(days, seed * 1000 + i);
        return 20 * Math.sqrt(z.reduce((s, x) => s + x * x, 0) / days);
      }),
    [days, seed],
  );
  const bins = Array.from(
    { length: 21 },
    (_, i) => found.filter((v) => Math.round(v) === i + 10).length / 300,
  );
  const se = 20 / Math.sqrt(2 * days);
  return (
    <Try title="The sampling error of a volatility">
      <Bars
        title={`300 people each measure ${days} days`}
        values={bins}
        from={10}
        show={(v) => pc(v, 0)}
        lit={(k) => Math.abs(k - 20) <= se}
      />
      <Slider
        label="Days measured"
        shown={String(days)}
        min={5}
        max={252}
        value={days}
        onChange={setDays}
      />
      <Facts
        rows={[
          ['Error by the delta method', `${se.toFixed(1)} points`],
          [
            'Error among the 300',
            `${Math.sqrt(found.reduce((s, v) => s + (v - 20) ** 2, 0) / 300).toFixed(1)} points`,
          ],
        ]}
      />
      <Again
        label="Measure again"
        onClick={() => {
          setSeed(seed + 1);
        }}
      />
    </Try>
  );
}

function Diluted() {
  const [seed, setSeed] = useState(3);
  const { share, extra } = useMemo(() => {
    const u = seeded(seed);
    const share: Pt[] = [];
    const extra: Pt[] = [];
    let heads = 0;
    for (let n = 1; n <= 10_000; n++) {
      if (u() < 0.5) heads++;
      if (n % 100 === 0) {
        share.push([n, (100 * heads) / n]);
        extra.push([n, heads - n / 2]);
      }
    }
    return { share, extra };
  }, [seed]);
  const wide = Math.max(60, ...extra.map(([, y]) => Math.abs(y) * 1.1));
  return (
    <Try title="Share and count of heads">
      <Chart
        title="Share of heads"
        series={[{ name: 'Share', points: share, tone: 'main' }]}
        x={[0, 10_000]}
        y={[40, 60]}
        xLabel="Tosses"
        showY={(v) => `${v.toFixed(0)}%`}
      />
      <Chart
        title="Heads beyond one half"
        series={[{ name: 'Extra heads', points: extra, tone: 'other' }]}
        x={[0, 10_000]}
        y={[-wide, wide]}
        xLabel="Tosses"
        showY={(v) => v.toFixed(0).replace('-', '−')}
      />
      <Again
        label="Toss another 10,000"
        onClick={() => {
          setSeed(seed + 1);
        }}
      />
    </Try>
  );
}

function House() {
  const [edge, setEdge] = useState(5);
  const [rho, setRho] = useState(0);
  const chance = (n: number) => 100 * ahead(edge / 100, 1, worth(n, rho / 1000));
  const points = Array.from({ length: 81 }, (_, i): Pt => {
    const n = 10 ** (i / 20);
    return [n, chance(n)];
  });
  const need = points.find(([, y]) => y >= 95)?.[0];
  return (
    <Try title="Probability of a profit after n bets">
      <Chart
        title="Chance to be ahead"
        series={[{ name: 'Ahead', points, tone: 'main', fill: true }]}
        x={[1, 10_000]}
        y={[50, 100]}
        logX
        xLabel="Number of bets"
        showX={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)))}
        showY={(v) => `${Math.round(v)}%`}
      />
      <Controls>
        <Slider
          label="Edge, as % of the risk of one bet"
          shown={`${edge}%`}
          min={1}
          max={30}
          value={edge}
          onChange={setEdge}
        />
        <Slider
          label="Correlation between bets"
          shown={(rho / 1000).toFixed(3)}
          min={0}
          max={50}
          value={rho}
          onChange={setRho}
        />
      </Controls>
      <Facts
        rows={[
          [
            'Bets needed to be 95% sure',
            need
              ? `about ${Number(need.toPrecision(2)).toLocaleString('en-IN')}`
              : 'not within 10,000',
          ],
          [
            '10,000 of these bets are worth',
            `${Math.round(worth(10_000, rho / 1000)).toLocaleString('en-IN')} separate ones`,
          ],
        ]}
      />
    </Try>
  );
}

const PARTS = {
  coin: { label: 'Coin', p: [0.5, 0.5] },
  rare: { label: 'Rare win', p: [0.9, 0.1] },
  ends: { label: 'Two ends', p: [0.45, 0.05, 0, 0.05, 0.45] },
  slope: { label: 'Lopsided', p: [0.5, 0.25, 0.12, 0.07, 0.04, 0.02] },
} as const;
type Part = keyof typeof PARTS;

function ToBell() {
  const [part, setPart] = useState<Part>('slope');
  const [n, setN] = useState(4);
  const one = PARTS[part].p;
  const { sum, bell } = useMemo(() => {
    let all: number[] = [...one];
    for (let i = 1; i < n; i++) {
      const next = new Array<number>(all.length + one.length - 1).fill(0);
      all.forEach((a, x) => {
        one.forEach((b, y) => {
          next[x + y] = (next[x + y] ?? 0) + a * b;
        });
      });
      all = next;
    }
    const m = one.reduce<number>((s, p, k) => s + p * k, 0);
    const v = one.reduce<number>((s, p, k) => s + p * (k - m) ** 2, 0);
    const [mean, sd] = [n * m, Math.sqrt(n * v)];
    const sum = all.map((p, k): Pt => [(k - mean) / sd, p * sd]).filter(([x]) => Math.abs(x) <= 4);
    return { sum, bell: curve(-4, 4, phi) };
  }, [one, n]);
  return (
    <Try title="Explore the central limit theorem">
      <Segmented
        label="One part"
        value={part}
        onChange={setPart}
        options={(Object.keys(PARTS) as Part[]).map((value) => ({
          value,
          label: PARTS[value].label,
        }))}
      />
      <Chart
        title={n === 1 ? 'One part' : `Sum of ${n} parts, on its own scale`}
        series={[
          { name: 'The bell', points: bell, tone: 'other', dash: true },
          { name: 'The sum', points: sum, tone: 'main', fill: true },
        ]}
        x={[-4, 4]}
        y={[0, 0.8]}
        xLabel="Deviations from the mean"
        showX={(v) => v.toFixed(1).replace('-', '−')}
        showY={(v) => v.toFixed(1)}
      />
      <Slider label="Parts added" shown={String(n)} min={1} max={60} value={n} onChange={setN} />
    </Try>
  );
}

function Steps() {
  const [n, setN] = useState(20);
  const from = Math.ceil(n / 2 + Math.sqrt(n));
  const pmf = Array.from({ length: n + 1 }, (_, k) => binomial(n, 0.5, k));
  const exact = pmf.slice(from).reduce((a, b) => a + b, 0);
  const z = (x: number) => (x - n / 2) / (Math.sqrt(n) / 2);
  return (
    <Try title="Apply the continuity correction">
      <Bars
        title={`Heads in ${n} tosses. Lit: ${from} or more`}
        values={pmf}
        show={(v) => pc(v, 1)}
        lit={(k) => k >= from}
      />
      <Slider label="Tosses" shown={String(n)} min={6} max={100} value={n} onChange={setN} />
      <Facts
        rows={[
          ['Exact', pc(exact, 2)],
          [`Bell, from ${from}`, pc(N(-z(from)), 2)],
          [`Bell, from ${from - 0.5}`, pc(N(-z(from - 0.5)), 2)],
        ]}
      />
    </Try>
  );
}

function Insurer() {
  const [k, setK] = useState(3);
  const points = useMemo(
    () =>
      Array.from({ length: 41 }, (_, i): Pt => {
        const n = Math.round(10 ** (1 + i / 20));
        return [n, 100 * insurerBeyond(n, k)];
      }),
    [k],
  );
  const now = [50, 200, 1000].map((n) => [n, insurerBeyond(n, k) / N(-k)] as const);
  return (
    <Try title="The normal approximation with skewed bets">
      <Chart
        title={`Chance of a loss beyond ${k} deviations`}
        series={[
          { name: 'True', points, tone: 'loss' },
          {
            name: 'The bell says',
            points: points.map(([n]) => [n, 100 * N(-k)]),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[10, 1000]}
        y={[0, k === 2 ? 14 : 5]}
        logX
        xLabel="Number of bets"
        showX={(v) => String(Math.round(v))}
        showY={(v) => `${v.toFixed(1)}%`}
      />
      <Segmented
        label="How far out"
        value={String(k)}
        onChange={(v) => {
          setK(Number(v));
        }}
        options={['2', '3', '4'].map((value) => ({ value, label: `${value} deviations` }))}
      />
      <Facts
        rows={now.map(
          ([n, r]) => [`After ${n} bets, the bell is wrong by a factor of`, r.toFixed(1)] as const,
        )}
      />
      <p className="text-sm text-muted">
        The jumps come from whole disasters: the count of them steps from one to the next.
      </p>
    </Try>
  );
}

function LogLog() {
  const [alpha, setAlpha] = useState(3);
  const log = (p: number) => Math.max(Math.log10(p), -12);
  return (
    <Try title="Compare power-law and normal tails">
      <Chart
        title="Chance to exceed x, as a power of ten (−5 is 1 in 1,00,000)"
        series={[
          {
            name: 'Power law',
            points: curve(0, 2, (l) => Math.max(-alpha * l, -12)),
            tone: 'loss',
          },
          {
            name: 'Exponential',
            points: curve(0, 2, (l) => log(Math.exp(1 - 10 ** l))),
            tone: 'other',
          },
          {
            name: 'Normal',
            points: curve(0, 2, (l) => log(normalBeyond(10 ** l) / normalBeyond(1))),
            tone: 'main',
          },
        ]}
        x={[0, 2]}
        y={[-12, 0]}
        xLabel="x, on a scale of powers of ten"
        showX={(v) => (10 ** v).toFixed(0)}
        showY={(v) => v.toFixed(0).replace('-', '−')}
      />
      <Slider
        label="Tail index"
        shown={alpha.toFixed(1)}
        min={1}
        max={6}
        step={0.1}
        value={alpha}
        onChange={setAlpha}
      />
      <Facts
        rows={[
          ['Twice as large is rarer by a factor of', (2 ** alpha).toFixed(1)],
          ['Ten times as large', Math.round(10 ** alpha).toLocaleString('en-IN')],
          [
            'Highest whole moment that exists',
            alpha <= 1 ? 'none' : String(Math.ceil(alpha - 1e-9) - 1),
          ],
        ]}
      />
      <p className="text-sm text-muted">
        On these axes a power law is a straight line. The other two fall off a cliff.
      </p>
    </Try>
  );
}

function OneDay() {
  const [seed, setSeed] = useState(2);
  const [kind, setKind] = useState<'fat' | 'bell'>('fat');
  const days = useMemo(
    () => (kind === 'fat' ? studentDraws(2500, seed) : normalDraws(2500, seed)),
    [kind, seed],
  );
  const path = useMemo(() => {
    const pts: Pt[] = [];
    let run = 0;
    for (const [i, x] of days.entries()) {
      run += x * x;
      if (i % 25 === 24) pts.push([i + 1, Math.sqrt(run / (i + 1))]);
    }
    return pts;
  }, [days]);
  const squares = days.map((x) => x * x).sort((a, b) => b - a);
  const total = squares.reduce((a, b) => a + b, 0);
  return (
    <Try title="Running estimates with heavy tails">
      <Segmented
        label="Returns"
        value={kind}
        onChange={setKind}
        options={[
          { value: 'fat', label: 'Fat tails, index 3' },
          { value: 'bell', label: 'Normal' },
        ]}
      />
      <Chart
        title="Volatility measured so far (truth: 1)"
        series={[{ name: 'Measured', points: path, tone: 'main' }]}
        x={[0, 2500]}
        y={[0, 2]}
        xLabel="Days"
        showY={(v) => v.toFixed(1)}
      />
      <Facts
        rows={[
          ['Largest day, in deviations', Math.sqrt(squares[0] ?? 0).toFixed(1)],
          ['Its share of all the variance', pc((squares[0] ?? 0) / total, 1)],
          [
            'Share of the top ten days',
            pc(squares.slice(0, 10).reduce((a, b) => a + b, 0) / total, 1),
          ],
        ]}
      />
      <Again
        label="Another ten years"
        onClick={() => {
          setSeed(seed + 1);
        }}
      />
    </Try>
  );
}

function Hill() {
  const [seed, setSeed] = useState(1);
  const [k, setK] = useState(80);
  const sorted = useMemo(
    () =>
      studentDraws(5000, seed)
        .map(Math.abs)
        .sort((a, b) => b - a),
    [seed],
  );
  const points = Array.from({ length: 100 }, (_, i): Pt => [
    10 * (i + 1),
    hill(sorted, 10 * (i + 1)),
  ]);
  const now = hill(sorted, k);
  return (
    <Try title="Choose k in Hill’s estimator">
      <Chart
        title="Estimated index (truth: 3)"
        series={[{ name: 'Hill', points, tone: 'main' }]}
        band={{
          name: 'One error either way',
          points: points.map(([x, y]) => [x, y - y / Math.sqrt(x), y + y / Math.sqrt(x)] as const),
        }}
        x={[10, 1000]}
        y={[0, 6]}
        xLabel="Largest values kept, of 5000"
        showY={(v) => v.toFixed(1)}
        mark={{ x: k, label: now.toFixed(1) }}
      />
      <Slider
        label="Values kept"
        shown={String(k)}
        min={10}
        max={1000}
        step={10}
        value={k}
        onChange={setK}
      />
      <Facts rows={[['Estimate', `${now.toFixed(2)} ± ${(now / Math.sqrt(k)).toFixed(2)}`]]} />
      <Again
        label="New data"
        onClick={() => {
          setSeed(seed + 1);
        }}
      />
      <p className="text-sm text-muted">Keep too many and you measure the middle, not the tail.</p>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  promises: Promises,
  bend: Bend,
  'ever-stop': EverStop,
  'vol-error': VolError,
  diluted: Diluted,
  house: House,
  'to-bell': ToBell,
  steps: Steps,
  insurer: Insurer,
  'log-log': LogLog,
  'one-day': OneDay,
  hill: Hill,
};
