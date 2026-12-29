/** The things to try in part 3. */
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
  correlation,
  givenFactor,
  normalQuantile,
  pairs,
  phi,
  poolAbove,
  safestWeight,
  sliceLoss,
  twoAssetVol,
} from './maths';
import { Plane, type XY } from './plane';

const fix = (x: number, d: number) => x.toFixed(d).replace('-', '−');

function Table() {
  const [both, setBoth] = useState(0.01);
  const cells = [
    ['Both default', both],
    ['Only the first', 0.1 - both],
    ['Only the second', 0.1 - both],
    ['Neither', 0.8 + both],
  ] as const;
  return (
    <Try title="Compare joint tables with the same marginals">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
        {cells.map(([name, p]) => (
          <div key={name} className="bg-card p-4">
            <p className="text-sm text-muted">{name}</p>
            <p className="num text-2xl font-semibold">{pc(Math.max(p, 0), 1)}</p>
          </div>
        ))}
      </div>
      <Slider
        label="Chance that both default"
        shown={pc(both, 1)}
        min={0}
        max={0.1}
        step={0.005}
        value={both}
        onChange={setBoth}
      />
      <Facts
        rows={[
          ['Each loan defaults', '10%, always'],
          ['The second defaults, if the first did', pc(both / 0.1, 0)],
          ['Correlation of the two defaults', fix((both - 0.01) / 0.09, 2)],
        ]}
      />
      <p className="text-sm text-muted">
        At 1% they are independent. At 10% the two loans are really one.
      </p>
    </Try>
  );
}

function Slice() {
  const [t, setT] = useState(2);
  const belief = (l: number) => (1 + t) ** 2 * l * Math.exp(-(1 + t) * l);
  return (
    <Try title="Update the rate from a waiting time">
      <Chart
        title="Belief about the rate"
        series={[
          { name: 'Before', points: curve(0, 4, (l) => Math.exp(-l)), tone: 'quiet', dash: true },
          { name: 'After the wait', points: curve(0, 4, belief), tone: 'main', fill: true },
        ]}
        x={[0, 4]}
        y={[0, 2]}
        xLabel="Trades per minute"
        showY={(v) => v.toFixed(1)}
      />
      <Slider
        label="Minutes until the trade came"
        shown={t.toFixed(1)}
        min={0.2}
        max={4}
        step={0.1}
        value={t}
        onChange={setT}
      />
      <Facts
        rows={[
          ['Best guess of the rate now', (2 / (1 + t)).toFixed(2)],
          ['Chance of a wait this long or longer', pc(1 / (1 + t), 0)],
        ]}
      />
    </Try>
  );
}

const CLUES = {
  none: { label: 'Nothing', group: () => 0 },
  even: { label: 'Odd or even', group: (x: number) => x % 2 },
  high: { label: 'Above 3?', group: (x: number) => (x > 3 ? 1 : 0) },
  pair: { label: 'Which pair', group: (x: number) => Math.ceil(x / 2) },
  all: { label: 'The number', group: (x: number) => x },
} as const;
type Clue = keyof typeof CLUES;
const SIDES = [1, 2, 3, 4, 5, 6];

function Forecast() {
  const [clue, setClue] = useState<Clue>('high');
  const { group } = CLUES[clue];
  const guess = (x: number) => {
    const same = SIDES.filter((y) => group(y) === group(x));
    return same.reduce((a, b) => a + b, 0) / same.length;
  };
  const explained = SIDES.reduce((s, x) => s + (guess(x) - 3.5) ** 2, 0) / 6;
  return (
    <Try title="Compare forecasts with more information">
      <Segmented
        label="What you are told"
        value={clue}
        onChange={setClue}
        options={(Object.keys(CLUES) as Clue[]).map((value) => ({
          value,
          label: CLUES[value].label,
        }))}
      />
      <Bars
        title="Your forecast, for each true roll"
        values={SIDES.map(guess)}
        from={1}
        top={7}
        show={(v) => v.toFixed(1)}
      />
      <Facts
        rows={[
          ['Average of the forecasts', '3.5, always'],
          ['Variance the clue explains', explained.toFixed(2)],
          ['Variance left as noise', (35 / 12 - explained).toFixed(2)],
        ]}
      />
    </Try>
  );
}

function Explained() {
  const [rho, setRho] = useState(0.3);
  const points = useMemo(() => pairs(rho, 500, 7), [rho]);
  return (
    <Try title="Explained and unexplained variance">
      <Plane
        title="Signal against the next return"
        points={points}
        range={[-3.2, 3.2]}
        xName="Signal"
        yName="Return"
        lines={[{ from: [-3, -3 * rho], to: [3, 3 * rho] }]}
      />
      <Slider
        label="Correlation of signal and return"
        shown={fix(rho, 2)}
        min={0}
        max={0.99}
        step={0.01}
        value={rho}
        onChange={setRho}
      />
      <Facts
        rows={[
          ['Variance explained', pc(rho ** 2, 1)],
          ['Noise left, as a share of the volatility', pc(Math.sqrt(1 - rho ** 2), 0)],
          ['How often it gets the direction right', pc(0.5 + Math.asin(rho) / Math.PI, 0)],
        ]}
      />
      <p className="text-sm text-muted">
        The yellow line is the best forecast. Real daily signals live below 0.1. Try to see one
        there.
      </p>
    </Try>
  );
}

function TwoShares() {
  const [rho, setRho] = useState(0.3);
  const [w, setW] = useState(0.5);
  const [a, b] = [0.2, 0.3];
  const vol = (x: number) => 100 * Math.max(twoAssetVol(x, a, b, rho), 0);
  const best = Math.min(1, Math.max(0, safestWeight(a, b, rho)));
  return (
    <Try title="Volatility of a two-asset portfolio">
      <Chart
        title="Volatility of the mix"
        series={[
          { name: 'The mix', points: curve(0, 100, (x) => vol(x / 100)), tone: 'main' },
          {
            name: 'Plain average',
            points: curve(0, 100, (x) => 30 - x / 10),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 100]}
        y={[0, 32]}
        xLabel="Share 1, % of the money"
        showX={(v) => `${Math.round(v)}%`}
        showY={(v) => `${Math.round(v)}%`}
        mark={{ x: 100 * w, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Correlation"
          shown={fix(rho, 2)}
          min={-1}
          max={1}
          step={0.05}
          value={rho}
          onChange={setRho}
        />
        <Slider
          label="Money in share 1"
          shown={pc(w, 0)}
          min={0}
          max={1}
          step={0.01}
          value={w}
          onChange={setW}
        />
      </Controls>
      <Facts
        rows={[
          ['Your volatility', `${vol(w).toFixed(1)}%`],
          ['Calmest mix', `${pc(best, 0)} in share 1, ${vol(best).toFixed(1)}%`],
        ]}
      />
    </Try>
  );
}

function CloudSlice() {
  const [rho, setRho] = useState(0.7);
  const [x, setX] = useState(1.5);
  const points = useMemo(() => pairs(rho, 900, 3), [rho]);
  const spread = Math.sqrt(1 - rho ** 2);
  return (
    <Try title="Slice a bivariate normal distribution">
      <Plane
        title="900 pairs. Yellow ones are in the slice."
        points={points}
        range={[-3.4, 3.4]}
        xName="X"
        yName="Y"
        strip={[x - 0.15, x + 0.15]}
        lit={(p) => Math.abs(p[0] - x) < 0.15}
        lines={[{ from: [-3.2, -3.2 * rho], to: [3.2, 3.2 * rho], dash: true }]}
      />
      <Controls>
        <Slider
          label="Correlation"
          shown={fix(rho, 2)}
          min={-0.95}
          max={0.95}
          step={0.05}
          value={rho}
          onChange={setRho}
        />
        <Slider
          label="X turns out to be"
          shown={fix(x, 1)}
          min={-2.5}
          max={2.5}
          step={0.1}
          value={x}
          onChange={setX}
        />
      </Controls>
      <Facts
        rows={[
          ['Best guess of Y', fix(rho * x, 2)],
          ['Spread around it', spread.toFixed(2)],
          ['Chance that Y is above zero', pc(N((rho * x) / spread), 0)],
        ]}
      />
    </Try>
  );
}

function Possible() {
  const [ab, setAb] = useState(0.9);
  const [ac, setAc] = useState(0.9);
  const [bc, setBc] = useState(0.1);
  const det = 1 + 2 * ab * ac * bc - ab ** 2 - ac ** 2 - bc ** 2;
  const room = Math.sqrt((1 - ab ** 2) * (1 - ac ** 2));
  const ok = det >= -1e-9;
  return (
    <Try title="Test a correlation matrix">
      <Controls>
        <Slider
          label="A with B"
          shown={fix(ab, 2)}
          min={-0.95}
          max={0.95}
          step={0.05}
          value={ab}
          onChange={setAb}
        />
        <Slider
          label="A with C"
          shown={fix(ac, 2)}
          min={-0.95}
          max={0.95}
          step={0.05}
          value={ac}
          onChange={setAc}
        />
        <Slider
          label="B with C"
          shown={fix(bc, 2)}
          min={-0.95}
          max={0.95}
          step={0.05}
          value={bc}
          onChange={setBc}
        />
      </Controls>
      <p aria-live="polite" className="text-lg font-semibold">
        {ok ? 'Possible.' : 'Impossible. Some portfolio would have a negative variance.'}
      </p>
      <Facts
        rows={[
          ['B with C must lie between', `${fix(ab * ac - room, 2)} and ${fix(ab * ac + room, 2)}`],
          ['Determinant', fix(det, 3)],
        ]}
      />
    </Try>
  );
}

function Axes() {
  const [rho, setRho] = useState(0.7);
  const points = useMemo(() => pairs(rho, 700, 5), [rho]);
  const one = 1.4 * Math.sqrt(1 + rho);
  const two = 1.4 * Math.sqrt(1 - rho);
  return (
    <Try title="Find the principal components">
      <Plane
        title="Returns of two shares, and the axes of the cloud"
        points={points}
        range={[-3.4, 3.4]}
        xName="Share 1"
        yName="Share 2"
        lines={[
          { from: [-one, -one], to: [one, one] },
          { from: [-two, two], to: [two, -two], dash: true },
        ]}
      />
      <Slider
        label="Correlation"
        shown={fix(rho, 2)}
        min={0}
        max={0.95}
        step={0.05}
        value={rho}
        onChange={setRho}
      />
      <Facts
        rows={[
          ['Both together', pc((1 + rho) / 2, 0)],
          ['One against the other', pc((1 - rho) / 2, 0)],
        ]}
      />
    </Try>
  );
}

function Cumulants() {
  const [n, setN] = useState(5);
  const [mean, sd] = [n, Math.sqrt(n)];
  /** The sum of n exponentials with mean one, on the scale of its own deviations. */
  const logFact = Array.from({ length: n - 1 }, (_, i) => Math.log(i + 1)).reduce(
    (a, b) => a + b,
    0,
  );
  const sum = (z: number) => {
    const x = mean + sd * z;
    if (x < 0 || (x === 0 && n > 1)) return 0;
    return sd * Math.exp((n > 1 ? (n - 1) * Math.log(x) : 0) - x - logFact);
  };
  return (
    <Try title="Add independent exponential variables">
      <Chart
        title={n === 1 ? 'One wait' : `Sum of ${n} waits`}
        series={[
          { name: 'The sum', points: curve(-3, 4, sum), tone: 'main', fill: true },
          { name: 'Normal', points: curve(-3, 4, phi), tone: 'other', dash: true },
        ]}
        x={[-3, 4]}
        y={[0, 1]}
        xLabel="Standard deviations from the mean"
        showY={(v) => v.toFixed(1)}
      />
      <Slider label="Waits added" shown={String(n)} min={1} max={100} value={n} onChange={setN} />
      <Facts
        rows={[
          ['Skewness, 2/√n', (2 / Math.sqrt(n)).toFixed(2)],
          ['Excess kurtosis, 6/n', (6 / n).toFixed(2)],
        ]}
      />
    </Try>
  );
}

const SHAPES = {
  normal: { label: 'Normal', draw: normalQuantile, exact: (u: number) => Math.exp(-(u ** 2) / 2) },
  uniform: {
    label: 'Even, −2 to 2',
    draw: (p: number) => 4 * p - 2,
    exact: (u: number) => (u === 0 ? 1 : Math.sin(2 * u) / (2 * u)),
  },
  coin: { label: 'Coin, ±1', draw: (p: number) => (p < 0.5 ? -1 : 1), exact: Math.cos },
  cauchy: {
    label: 'Cauchy',
    draw: (p: number) => Math.tan(Math.PI * (p - 0.5)),
    exact: (u: number) => Math.exp(-u),
  },
} as const;
type Shape = keyof typeof SHAPES;

function Wrap() {
  const [shape, setShape] = useState<Shape>('normal');
  const [u, setU] = useState(1);
  const { draw, exact } = SHAPES[shape];
  const points = Array.from({ length: 160 }, (_, i): XY => {
    const a = u * draw((i + 0.5) / 160);
    return [Math.cos(a), Math.sin(a)];
  });
  const value = exact(u);
  return (
    <Try title="Compute a characteristic function">
      <Segmented
        label="Distribution"
        value={shape}
        onChange={setShape}
        options={(Object.keys(SHAPES) as Shape[]).map((value) => ({
          value,
          label: SHAPES[value].label,
        }))}
      />
      <Plane
        title="The line from the centre ends at the balance point"
        points={points}
        range={[-1.2, 1.2]}
        xName="cos"
        yName="sin"
        lines={[{ from: [0, 0], to: [value, 0] }]}
      />
      <Slider
        label="u, how fast it wraps"
        shown={u.toFixed(1)}
        min={0}
        max={6}
        step={0.1}
        value={u}
        onChange={setU}
      />
      <Chart
        title="The characteristic function"
        series={[{ name: 'φ(u)', points: curve(0, 6, exact), tone: 'main' }]}
        x={[0, 6]}
        y={[-1, 1]}
        xLabel="u"
        showY={(v) => v.toFixed(1)}
        mark={{ x: u, label: fix(value, 2) }}
      />
    </Try>
  );
}

const GLUE = {
  none: 'None',
  gauss: 'Gaussian',
  student: 'Student t',
  clayton: 'Clayton',
} as const;
type Glue = keyof typeof GLUE;

/** Pairs of ranks. Each copula is set so that the bulk looks alike and only the corners differ. */
function ranks(glue: Glue, n: number, seed: number): readonly XY[] {
  if (glue === 'clayton') {
    const u = seeded(seed);
    const theta = 2;
    return Array.from({ length: n }, () => {
      const [a, q] = [1 - u(), 1 - u()];
      return [a, (a ** -theta * (q ** (-theta / (1 + theta)) - 1) + 1) ** (-1 / theta)] as const;
    });
  }
  const z = pairs(glue === 'none' ? 0 : 0.7, n, seed);
  if (glue !== 'student') return z.map(([x, y]) => [N(x), N(y)] as const);
  const u = seeded(seed + 1);
  /** Two degrees of freedom, whose distribution function has a closed form. */
  const cdf = (v: number) => 0.5 + v / (2 * Math.sqrt(2 + v * v));
  return z.map(([x, y]) => {
    const s = Math.sqrt(-Math.log(1 - u()));
    return [cdf(x / s), cdf(y / s)] as const;
  });
}

function CopulaCloud() {
  const [glue, setGlue] = useState<Glue>('gauss');
  const [seed, setSeed] = useState(1);
  const many = useMemo(() => ranks(glue, 40_000, seed), [glue, seed]);
  const share = (q: number) => {
    const bad = many.filter((p) => p[0] < q);
    return bad.filter((p) => p[1] < q).length / Math.max(bad.length, 1);
  };
  return (
    <Try title="Compare four copulas">
      <Segmented
        label="Copula"
        value={glue}
        onChange={(g) => {
          setGlue(g);
        }}
        options={(Object.keys(GLUE) as Glue[]).map((value) => ({ value, label: GLUE[value] }))}
      />
      <Plane
        title="Ranks of X and Y. Yellow: both in their worst 5%."
        points={many.slice(0, 1200)}
        range={[0, 1]}
        xName="Rank of X"
        yName="Rank of Y"
        lit={(p) => p[0] < 0.05 && p[1] < 0.05}
      />
      <Facts
        rows={[
          ['Y in its worst 20%, if X is', pc(share(0.2), 0)],
          ['Y in its worst 5%, if X is', pc(share(0.05), 0)],
          ['Y in its worst 1%, if X is', pc(share(0.01), 0)],
        ]}
      />
      <Button
        variant="secondary"
        onClick={() => {
          setSeed(seed + 1);
        }}
      >
        Draw again
      </Button>
      <p className="text-sm text-muted">
        Counted from 40,000 pairs. Going down the list, the Gaussian lets go. The other two hold on.
      </p>
    </Try>
  );
}

function Pool() {
  const [p, setP] = useState(0.05);
  const [rho, setRho] = useState(0.2);
  const losses = useMemo(() => {
    const cut = (x: number) => (x <= 0 ? 1 : x >= 1 ? 0 : poolAbove(p, rho, x));
    return Array.from({ length: 25 }, (_, i) => cut(i / 50) - cut((i + 1) / 50));
  }, [p, rho]);
  const pts: readonly Pt[] = useMemo(
    () => curve(0, 60, (r) => 100 * sliceLoss(p, Math.max(r / 100, 0.001), 0.15, 0.3), 30),
    [p],
  );
  const first: readonly Pt[] = useMemo(
    () => curve(0, 60, (r) => 100 * sliceLoss(p, Math.max(r / 100, 0.001), 0, 0.03), 30),
    [p],
  );
  return (
    <Try title="Loan losses and correlation">
      <Bars
        title="Share of the pool that defaults, in steps of 2% (bar 5 is 10% to 12%)"
        values={losses}
        show={(v) => pc(v, 0)}
        lit={(k) => k < 7}
      />
      <Controls>
        <Slider
          label="Correlation"
          shown={pc(rho, 0)}
          min={0.02}
          max={0.6}
          step={0.01}
          value={rho}
          onChange={setRho}
        />
        <Slider
          label="Chance that one loan defaults"
          shown={pc(p, 0)}
          min={0.01}
          max={0.1}
          step={0.01}
          value={p}
          onChange={setP}
        />
      </Controls>
      <Chart
        title="Expected loss of two slices"
        series={[
          { name: 'First 3%', points: first, tone: 'loss' },
          { name: '15% to 30%', points: pts, tone: 'main' },
        ]}
        x={[0, 60]}
        y={[0, 100]}
        xLabel="Correlation, %"
        showX={(v) => `${Math.round(v)}%`}
        showY={(v) => `${Math.round(v)}%`}
        mark={{ x: 100 * rho, label: 'you' }}
      />
      <Facts
        rows={[
          ['Average loss of the pool', pc(p, 0)],
          ['Loss when the economy is terrible (m = −3)', pc(givenFactor(p, rho, -3), 0)],
          ['Chance to lose more than 15%', pc(poolAbove(p, rho, 0.15), 1)],
        ]}
      />
    </Try>
  );
}

function Sample() {
  const [n, setN] = useState(30);
  const [seed, setSeed] = useState(1);
  const found = useMemo(
    () => Array.from({ length: 400 }, (_, i) => correlation(pairs(0, n, seed * 1000 + i))),
    [n, seed],
  );
  const bins = Array.from(
    { length: 20 },
    (_, i) => found.filter((r) => Math.min(Math.floor((r + 1) * 10), 19) === i).length / 400,
  );
  const wild = found.filter((r) => Math.abs(r) > 0.3).length / 400;
  return (
    <Try title="Correlation measured in unrelated series">
      <Bars
        title="Measured correlation of two unrelated series, 400 times, in tenths"
        values={bins}
        show={(v) => pc(v, 0)}
        from={-10}
        lit={(k) => k < -3 || k > 2}
      />
      <Slider label="Days measured" shown={String(n)} min={5} max={250} value={n} onChange={setN} />
      <Facts rows={[['Measured beyond ±0.3', pc(wild, 0)]]} />
      <Button
        variant="secondary"
        onClick={() => {
          setSeed(seed + 1);
        }}
      >
        Measure again
      </Button>
      <p className="text-sm text-muted">The true correlation is zero every time.</p>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  table: Table,
  slice: Slice,
  forecast: Forecast,
  explained: Explained,
  'two-shares': TwoShares,
  nothing: Sample,
  cloud: CloudSlice,
  possible: Possible,
  axes: Axes,
  cumulants: Cumulants,
  wrap: Wrap,
  'copula-cloud': CopulaCloud,
  pool: Pool,
};
