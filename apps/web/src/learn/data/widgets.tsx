/** The things to try in part 5. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Bars } from '../course/bars';
import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import { Plane, type XY } from '../several-variables/plane';
import {
  ar1,
  autocorrelation,
  bestOf,
  betaPdf,
  dickeyFuller,
  ewmaLikelihood,
  forecastError,
  halfLife,
  line,
  mean,
  normalDraws,
  normalQuantile,
  phi,
  power,
  squares,
  update,
  wandering,
} from './maths';

const fix = (x: number, d: number) => x.toFixed(d).replace('-', '−');

const Again = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <Button variant="secondary" onClick={onClick}>
    {label}
  </Button>
);

/** A seed and a button that moves it on. */
function useSeed(label: string, first = 1) {
  const [seed, setSeed] = useState(first);
  const again = (
    <Again
      label={label}
      onClick={() => {
        setSeed(seed + 1);
      }}
    />
  );
  return [seed, again] as const;
}

const path = (x: readonly number[]): readonly Pt[] => x.map((v, i) => [i, v]);
const reach = (...x: readonly (readonly number[])[]): Pt => {
  const all = x.flat();
  const [lo, hi] = [Math.min(...all), Math.max(...all)];
  const pad = (hi - lo) * 0.06;
  return [lo - pad, hi + pad];
};

function Shrink() {
  const [years, setYears] = useState(1);
  const [mu, se] = [0.04, 1.5 / Math.sqrt(252 * years)];
  const miss = (c: number) => Math.sqrt(c ** 2 * se ** 2 + (1 - c) ** 2 * mu ** 2);
  const best = mu ** 2 / (mu ** 2 + se ** 2);
  const top = Math.max(miss(1), miss(0)) * 1.15;
  return (
    <Try title="Shrinkage and mean squared error">
      <Chart
        title="Typical miss, in % a day"
        series={[
          { name: 'Miss', points: curve(0, 1, miss), tone: 'main' },
          { name: 'From bias', points: curve(0, 1, (c) => (1 - c) * mu), tone: 'loss', dash: true },
          { name: 'From noise', points: curve(0, 1, (c) => c * se), tone: 'other', dash: true },
        ]}
        x={[0, 1]}
        y={[0, top]}
        xLabel="Share of the measured average that you keep"
        showX={(v) => pc(v, 0)}
        showY={(v) => v.toFixed(2)}
        mark={{ x: best, label: 'best' }}
      />
      <Slider
        label="Years of daily data"
        shown={String(years)}
        min={1}
        max={50}
        value={years}
        onChange={setYears}
      />
      <Facts
        rows={[
          ['Best share to keep', pc(best, 0)],
          ['Miss if you keep all of it', miss(1).toFixed(3)],
          ['Miss at the best share', miss(best).toFixed(3)],
        ]}
      />
    </Try>
  );
}

function DivideBy() {
  const [n, setN] = useState(5);
  const [seed, again] = useSeed('Draw again');
  const [a, b] = useMemo(() => {
    let s = 0;
    for (let i = 0; i < 4000; i++) s += squares(normalDraws(n, seed * 10_000 + i));
    return [s / 4000 / n, s / 4000 / (n - 1)];
  }, [n, seed]);
  return (
    <Try title="Compare the two variance estimators">
      <Slider
        label="Size of each sample"
        shown={String(n)}
        min={2}
        max={40}
        value={n}
        onChange={setN}
      />
      <Facts
        rows={[
          ['True variance', '1.000'],
          ['Average result, dividing by n', a.toFixed(3)],
          ['Average result, dividing by n − 1', b.toFixed(3)],
          ['(n − 1) / n', ((n - 1) / n).toFixed(3)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">Averages over 4000 samples.</p>
    </Try>
  );
}

function Peak() {
  const [n, setN] = useState(10);
  const [guess, setGuess] = useState(3);
  const total = 4 * n;
  const score = (l: number) => total * Math.log(l / 4) - n * (l - 4);
  return (
    <Try title="Maximise a likelihood">
      <Chart
        title={`${n} minutes with ${total} orders: score of each rate`}
        series={[{ name: 'Log-likelihood', points: curve(1.5, 8, score, 100), tone: 'main' }]}
        x={[1.5, 8]}
        y={[-10, 1]}
        xLabel="Orders per minute, λ"
        showY={(v) => fix(v, 0)}
        mark={{ x: guess, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Your guess of λ"
          shown={guess.toFixed(1)}
          min={1.5}
          max={8}
          step={0.1}
          value={guess}
          onChange={setGuess}
        />
        <Slider
          label="Minutes watched"
          shown={String(n)}
          min={1}
          max={100}
          value={n}
          onChange={setN}
        />
      </Controls>
      <Facts
        rows={[
          ['The data are less likely than at the peak by', times(Math.exp(-score(guess)))],
          ['Error of the estimate', `4 ± ${Math.sqrt(4 / n).toFixed(2)}`],
        ]}
      />
      <p className="text-sm text-muted">
        More data make the hill steeper. A steep hill is a sure estimate.
      </p>
    </Try>
  );
}
const times = (x: number) =>
  x < 100
    ? `a factor of ${x.toFixed(1)}`
    : x < 1e6
      ? `a factor of ${Math.round(x).toLocaleString('en-IN')}`
      : 'more than a million';

function FitLambda() {
  const [seed, again] = useSeed('Another two years', 5);
  const [l, setL] = useState(0.8);
  const r = useMemo(() => wandering(520, seed), [seed]);
  const points = useMemo(() => curve(0.7, 0.995, (x) => ewmaLikelihood(r, x), 59), [r]);
  const best = points.reduce((a, b) => (b[1] > a[1] ? b : a));
  const [vols, sizes] = useMemo(() => {
    const vols: Pt[] = [];
    const sizes: Pt[] = [];
    let v = mean(r.slice(0, 20).map((x) => x * x));
    for (const [i, x] of r.entries()) {
      if (i >= 20) {
        vols.push([i, Math.sqrt(v)]);
        sizes.push([i, Math.abs(x)]);
      }
      v = l * v + (1 - l) * x * x;
    }
    return [vols, sizes];
  }, [r, l]);
  return (
    <Try title="Fit the decay of an EWMA model">
      <Chart
        title="Your volatility forecast against the moves that came"
        series={[
          { name: 'Size of the move', points: sizes, tone: 'quiet' },
          { name: 'Forecast', points: vols, tone: 'other' },
        ]}
        x={[20, 520]}
        y={[0, Math.max(...sizes.map((p) => p[1])) * 1.05]}
        xLabel="Day"
        showY={(v) => `${v.toFixed(1)}%`}
      />
      <Slider
        label="λ"
        shown={l.toFixed(3)}
        min={0.7}
        max={0.995}
        step={0.005}
        value={l}
        onChange={setL}
      />
      <Facts
        rows={[
          ['Score of your λ, below the best', (best[1] - ewmaLikelihood(r, l)).toFixed(1)],
          ['Best λ for these data', best[0].toFixed(3)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        A small λ jumps at every move. A large one sleeps through a change.
      </p>
    </Try>
  );
}

function Coverage() {
  const [level, setLevel] = useState<'80' | '95' | '99'>('95');
  const [seed, again] = useSeed('Fifty new samples');
  const z = normalQuantile(0.5 + Number(level) / 200);
  const [n, half] = [25, z / 5];
  const mids = useMemo(
    () => Array.from({ length: 50 }, (_, i) => mean(normalDraws(n, seed * 100 + i))),
    [n, seed],
  );
  const missed = mids.filter((m) => Math.abs(m) > half).length;
  return (
    <Try title="Coverage of confidence intervals">
      <Segmented
        label="Confidence"
        value={level}
        onChange={setLevel}
        options={(['80', '95', '99'] as const).map((value) => ({ value, label: `${value}%` }))}
      />
      <svg
        viewBox="-1.1 0 2.2 1.55"
        className="block w-full"
        role="img"
        aria-label={`${missed} of 50 intervals miss the truth`}
      >
        <line
          x1="0"
          x2="0"
          y1="0"
          y2="1.55"
          stroke="var(--color-line-strong)"
          strokeWidth="0.008"
        />
        {mids.map((m, i) => {
          const miss = Math.abs(m) > half;
          return (
            <line
              key={i}
              x1={m - half}
              x2={m + half}
              y1={0.03 + i * 0.03}
              y2={0.03 + i * 0.03}
              stroke={miss ? 'var(--color-ask)' : 'var(--color-accent)'}
              strokeWidth={miss ? 0.018 : 0.01}
            />
          );
        })}
      </svg>
      <Facts
        rows={[
          ['Intervals that miss the truth (pink)', `${missed} of 50`],
          ['Expected', (50 * (1 - Number(level) / 100)).toFixed(1)],
        ]}
      />
      {again}
    </Try>
  );
}

function TwoErrors() {
  const [years, setYears] = useState(3);
  const [sharpe, setSharpe] = useState(1);
  const d = sharpe * Math.sqrt(years);
  const cut = normalQuantile(0.95);
  return (
    <Try title="Explore the power of a test">
      <Chart
        title="What the test statistic looks like"
        series={[
          { name: 'If it is worthless', points: curve(-3, 8, phi, 110), tone: 'quiet', dash: true },
          {
            name: 'If it is real',
            points: curve(-3, 8, (x) => phi(x - d), 110),
            tone: 'main',
            fill: true,
          },
        ]}
        x={[-3, 8]}
        y={[0, 0.45]}
        xLabel="z"
        showX={(v) => fix(v, 1)}
        showY={(v) => v.toFixed(1)}
        mark={{ x: cut, label: 'accept beyond' }}
      />
      <Controls>
        <Slider
          label="True Sharpe ratio"
          shown={sharpe.toFixed(1)}
          min={0}
          max={3}
          step={0.1}
          value={sharpe}
          onChange={setSharpe}
        />
        <Slider
          label="Years of data"
          shown={String(years)}
          min={1}
          max={20}
          value={years}
          onChange={setYears}
        />
      </Controls>
      <Facts
        rows={[
          ['A worthless one passes', '5%'],
          ['This one passes', pc(power(d), 0)],
          ['This one is missed', pc(1 - power(d), 0)],
        ]}
      />
    </Try>
  );
}

function ManyIdeas() {
  const [n, setN] = useState(50);
  const [seed, again] = useSeed('Try new ideas');
  const runs = useMemo(
    () => Array.from({ length: n }, (_, i) => normalDraws(24, seed * 1000 + i)),
    [n, seed],
  );
  const total = (r: readonly number[], from: number, to: number) =>
    r.slice(from, to).reduce((a, b) => a + b, 0);
  const best = runs.reduce((a, b) => (total(b, 0, 12) > total(a, 0, 12) ? b : a));
  const worst = runs.reduce((a, b) => (total(b, 0, 12) < total(a, 0, 12) ? b : a));
  const walk = (r: readonly number[]) =>
    Array.from({ length: 25 }, (_, i): Pt => [i, total(r, 0, i)]);
  const z = total(best, 0, 12) / Math.sqrt(12);
  return (
    <Try title="Select the best of many random strategies">
      <Chart
        title="Profit of the best idea, chosen after month 12"
        series={[
          { name: 'The chosen one', points: walk(best), tone: 'main' },
          { name: 'The worst one', points: walk(worst), tone: 'loss' },
          {
            name: 'The average idea',
            points: walk(best.map((_, i) => mean(runs.map((r) => r[i] ?? 0)))),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 24]}
        y={[-18, 18]}
        xLabel="Month"
        showY={(v) => fix(v, 0)}
        mark={{ x: 12, label: 'you choose' }}
      />
      <Slider label="Ideas tried" shown={String(n)} min={1} max={300} value={n} onChange={setN} />
      <Facts
        rows={[
          ['Its Sharpe ratio in the first year', fix(z, 1)],
          ['Average for the best of this many', bestOf(n).toFixed(1)],
          ['Its Sharpe ratio in the second year', fix(total(best, 12, 24) / Math.sqrt(12), 1)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">None of them has any edge.</p>
    </Try>
  );
}

function FitLine() {
  const [seed, again] = useSeed('New data', 2);
  const [slope, setSlope] = useState(0.4);
  const [x, y] = useMemo(() => {
    const [a, e] = [normalDraws(40, seed), normalDraws(40, seed + 500)];
    return [a, a.map((v, i) => 1.1 * v + 0.6 * (e[i] ?? 0))];
  }, [seed]);
  const fit = line(x, y);
  const base = mean(y) - slope * mean(x);
  const left = x.reduce((s, v, i) => s + ((y[i] ?? 0) - base - slope * v) ** 2, 0);
  return (
    <Try title="Fit a line by least squares">
      <Plane
        title="Index and share, 40 weeks"
        points={x.map((v, i): XY => [v, y[i] ?? 0])}
        range={[-4, 4]}
        xName="Index, %"
        yName="Share, %"
        lines={[
          ...x.map((v, i) => ({
            from: [v, y[i] ?? 0] as const,
            to: [v, base + slope * v] as const,
            thin: true,
          })),
          { from: [-3, base - 3 * slope], to: [3, base + 3 * slope] },
        ]}
      />
      <Slider
        label="Your slope (beta)"
        shown={fix(slope, 2)}
        min={-1}
        max={3}
        step={0.01}
        value={slope}
        onChange={setSlope}
      />
      <Facts
        rows={[
          ['Your sum of squared misses', left.toFixed(1)],
          ['The smallest possible', fit.left.toFixed(1)],
          ['Least squares slope', `${fit.slope.toFixed(2)} ± ${fit.se.toFixed(2)}`],
          ['Variance explained', pc(fit.r2, 0)],
        ]}
      />
      {again}
    </Try>
  );
}

function Twins() {
  const [rho, setRho] = useState(0.9);
  const points = useMemo(
    () =>
      Array.from({ length: 200 }, (_, k): XY => {
        const [a, b, e] = [
          normalDraws(60, k + 1),
          normalDraws(60, k + 301),
          normalDraws(60, k + 601),
        ];
        const c = b.map((v, i) => rho * (a[i] ?? 0) + Math.sqrt(1 - rho * rho) * v);
        let [aa, cc, ac, ay, cy] = [0, 0, 0, 0, 0];
        a.forEach((u, i) => {
          const [w, y] = [c[i] ?? 0, u + (c[i] ?? 0) + (e[i] ?? 0)];
          aa += u * u;
          cc += w * w;
          ac += u * w;
          ay += u * y;
          cy += w * y;
        });
        const det = aa * cc - ac * ac;
        return [(cc * ay - ac * cy) / det, (aa * cy - ac * ay) / det];
      }),
    [rho],
  );
  return (
    <Try title="Explore collinear regressors">
      <Plane
        title="Fitted slopes in 200 samples (truth: 1 and 1)"
        points={points}
        range={[-1, 3]}
        xName="Slope of the first"
        yName="Slope of the second"
        lines={[{ from: [-1, 3], to: [3, -1], dash: true }]}
      />
      <Slider
        label="Correlation of the two explanations"
        shown={rho.toFixed(2)}
        min={0}
        max={0.99}
        step={0.01}
        value={rho}
        onChange={setRho}
      />
      <Facts
        rows={[
          ['Variance inflation', (1 / (1 - rho ** 2)).toFixed(1)],
          ['Error of each slope', Math.sqrt(1 / (60 * (1 - rho ** 2))).toFixed(2)],
        ]}
      />
      <p className="text-sm text-muted">
        On the dashed line the two slopes add to two. The sum stays well known. The split does not.
      </p>
    </Try>
  );
}

const TRUST = { flat: 1, some: 10, firm: 50 } as const;
type Trust = keyof typeof TRUST;

function Belief() {
  const [trust, setTrust] = useState<Trust>('some');
  const [n, setN] = useState(20);
  const [rate, setRate] = useState(70);
  const a = TRUST[trust];
  const k = Math.round((n * rate) / 100);
  const after = curve(0, 1, (p) => betaPdf(p, a + k, a + n - k), 120);
  const top = Math.max(...after.map((p) => p[1]), 3) * 1.1;
  return (
    <Try title="Update a win rate">
      <Segmented
        label="Belief before: about one half"
        value={trust}
        onChange={setTrust}
        options={[
          { value: 'flat', label: 'No idea' },
          { value: 'some', label: 'Fairly sure' },
          { value: 'firm', label: 'Very sure' },
        ]}
      />
      <Chart
        title={`${k} wins in ${n}`}
        series={[
          {
            name: 'Before',
            points: curve(0, 1, (p) => betaPdf(p, a, a), 120),
            tone: 'quiet',
            dash: true,
          },
          { name: 'After', points: after, tone: 'main', fill: true },
        ]}
        x={[0, 1]}
        y={[0, top]}
        xLabel="True win rate"
        showX={(v) => pc(v, 0)}
        showY={(v) => v.toFixed(0)}
        mark={{ x: rate / 100, label: 'data' }}
      />
      <Controls>
        <Slider label="Trades seen" shown={String(n)} min={0} max={300} value={n} onChange={setN} />
        <Slider
          label="Share won"
          shown={`${rate}%`}
          min={0}
          max={100}
          value={rate}
          onChange={setRate}
        />
      </Controls>
      <Facts rows={[['Best guess of the win rate', pc((a + k) / (2 * a + n), 1)]]} />
    </Try>
  );
}

function Group() {
  const [skill, setSkill] = useState(3);
  const [seed, again] = useSeed('Another hundred funds');
  const funds = useMemo(() => {
    const [a, e] = [normalDraws(100, seed), normalDraws(100, seed + 777)];
    return a.map((v, i): XY => [skill * v + 4 * (e[i] ?? 0), skill * v]);
  }, [skill, seed]);
  const best = funds.reduce((a, b) => (b[0] > a[0] ? b : a));
  const [guess] = update(0, skill, best[0], 4);
  const w = skill ** 2 / (skill ** 2 + 16);
  return (
    <Try title="Shrink fund alphas towards the mean">
      <Plane
        title="100 funds: measured alpha and true alpha, in %"
        points={funds}
        range={[-16, 16]}
        xName="Measured"
        yName="True"
        lit={(p) => p === best}
        lines={[{ from: [-15, -15 * w], to: [15, 15 * w], dash: true }]}
      />
      <Slider
        label="Spread of true skill"
        shown={`${skill}%`}
        min={0}
        max={8}
        step={0.5}
        value={skill}
        onChange={setSkill}
      />
      <Facts
        rows={[
          ['Best measured (yellow)', `${best[0].toFixed(1)}%`],
          ['What to expect of it', `${guess.toFixed(1)}%`],
          ['Its true alpha', `${fix(best[1], 1)}%`],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        Each measurement has an error of 4%. The dashed line is the best guess.
      </p>
    </Try>
  );
}

function ArPath() {
  const [f, setF] = useState(0.9);
  const [seed, again] = useSeed('Another path');
  const x = useMemo(() => ar1(f, 400, seed), [f, seed]);
  const limit = 1.96 / 20;
  return (
    <Try title="Explore an AR(1) process">
      <Chart
        title="400 days"
        series={[{ name: 'X', points: path(x), tone: 'main' }]}
        x={[0, 400]}
        y={reach(x)}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <Bars
        title="Measured autocorrelation at lags 0 to 20 (size)"
        values={Array.from({ length: 21 }, (_, k) => Math.abs(autocorrelation(x, k)))}
        top={1}
        show={(v) => v.toFixed(2)}
        lit={(k) => Math.abs(autocorrelation(x, k)) > limit}
      />
      <Slider
        label="φ"
        shown={fix(f, 2)}
        min={-0.95}
        max={0.99}
        step={0.01}
        value={f}
        onChange={setF}
      />
      <Facts
        rows={[
          [
            'Half-life of a shock',
            f > 0 ? `${halfLife(f).toFixed(1)} days` : 'it flips sign each day',
          ],
          ['Lit bars are beyond', `±${limit.toFixed(3)}`],
        ]}
      />
      {again}
    </Try>
  );
}

function WalkOrNot() {
  const [seed, again] = useSeed('Next series', 4);
  const [said, setSaid] = useState<{ seed: number; walk: boolean } | null>(null);
  const isWalk = seed % 3 !== 0 && seed % 5 !== 1;
  const x = useMemo(() => ar1(isWalk ? 1 : 0.95, 500, seed * 31), [isWalk, seed]);
  const answer = said?.seed === seed ? said : null;
  const tau = dickeyFuller(x);
  return (
    <Try title="Compare a random walk with an AR(1)">
      <Chart
        title="500 days"
        series={[{ name: 'X', points: path(x), tone: 'main' }]}
        x={[0, 500]}
        y={reach(x)}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <div className="flex flex-wrap gap-3">
        {[true, false].map((walk) => (
          <Again
            key={String(walk)}
            label={walk ? 'Random walk' : 'It comes back'}
            onClick={() => {
              setSaid({ seed, walk });
            }}
          />
        ))}
      </div>
      <div aria-live="polite">
        {answer && (
          <>
            <p className="mb-3 font-semibold">
              {answer.walk === isWalk ? 'Right. ' : 'No. '}
              {isWalk ? 'It is a random walk.' : 'It is pulled back, with φ = 0.95.'}
            </p>
            <Facts
              rows={[
                ['Dickey–Fuller τ', fix(tau, 2)],
                ['The test says', tau < -2.86 ? 'it comes back' : 'cannot rule out a walk'],
              ]}
            />
          </>
        )}
      </div>
      {again}
    </Try>
  );
}

function Spurious() {
  const [n, setN] = useState(250);
  const [seed, again] = useSeed('Two new walks');
  const [x, y] = useMemo(() => [ar1(1, n, seed * 7), ar1(1, n, seed * 7 + 3)], [n, seed]);
  const fit = line(x, y);
  const often = useMemo(() => {
    let k = 0;
    for (let i = 0; i < 200; i++) {
      const f = line(ar1(1, n, i * 2 + 9001), ar1(1, n, i * 2 + 9002));
      if (Math.abs(f.slope / f.se) > 1.96) k++;
    }
    return k / 200;
  }, [n]);
  return (
    <Try title="Explore spurious regression">
      <Chart
        title="Two independent random walks"
        series={[
          { name: 'A', points: path(x), tone: 'main' },
          { name: 'B', points: path(y), tone: 'other' },
        ]}
        x={[0, n]}
        y={reach(x, y)}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <Slider
        label="Days"
        shown={String(n)}
        min={50}
        max={1000}
        step={50}
        value={n}
        onChange={setN}
      />
      <Facts
        rows={[
          ['R² of B on A', pc(fit.r2, 0)],
          ['Printed t-value of the slope', fix(fit.slope / fit.se, 1)],
          ['“Significant” in 200 such pairs', pc(often, 0)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">An honest test would be fooled 5% of the time.</p>
    </Try>
  );
}

const MODELS = {
  ar: { label: 'AR(1)', p: [0.7], q: [] },
  ar2: { label: 'AR(2)', p: [1.2, -0.8], q: [] },
  ma: { label: 'MA(1)', p: [], q: [0.8] },
  both: { label: 'ARMA(1,1)', p: [0.8], q: [0.5] },
} as const;
type Model = keyof typeof MODELS;

/** The autocorrelations a model has in theory, and the partial ones by Durbin and Levinson. */
function patterns({ p, q }: { p: readonly number[]; q: readonly number[] }) {
  const w: number[] = [];
  for (let k = 0; k < 400; k++) {
    const ar = p.reduce((s, f, i) => s + f * (w[k - 1 - i] ?? 0), 0);
    w.push(ar + (k === 0 ? 1 : (q[k - 1] ?? 0)));
  }
  const cov = (k: number) => w.slice(k).reduce((s, v, i) => s + v * (w[i] ?? 0), 0);
  const rho = Array.from({ length: 13 }, (_, k) => cov(k) / cov(0));
  const partial: number[] = [];
  let f: number[] = [];
  for (let k = 1; k <= 12; k++) {
    const top = (rho[k] ?? 0) - f.reduce((s, v, i) => s + v * (rho[k - 1 - i] ?? 0), 0);
    const last = top / (1 - f.reduce((s, v, i) => s + v * (rho[i + 1] ?? 0), 0));
    f = [...f.map((v, i) => v - last * (f[k - 2 - i] ?? 0)), last];
    partial.push(last);
  }
  return [rho.slice(1), partial] as const;
}

function WhichModel() {
  const [model, setModel] = useState<Model>('ar');
  const [rho, partial] = patterns(MODELS[model]);
  const sticks = (v: readonly number[]): readonly Pt[] =>
    v.flatMap((y, i): Pt[] => [
      [i + 0.999, 0],
      [i + 1, y],
      [i + 1.001, 0],
    ]);
  return (
    <Try title="Identify a model from its ACF and PACF">
      <Segmented
        label="Model"
        value={model}
        onChange={setModel}
        options={(Object.keys(MODELS) as Model[]).map((value) => ({
          value,
          label: MODELS[value].label,
        }))}
      />
      {(
        [
          ['Autocorrelation', rho],
          ['Partial autocorrelation', partial],
        ] as const
      ).map(([title, v]) => (
        <Chart
          key={title}
          title={title}
          series={[{ name: 'By lag', points: sticks(v), tone: 'main' }]}
          x={[0, 12.5]}
          y={[-1, 1]}
          xLabel="Lag"
          showX={(x) => x.toFixed(0)}
          showY={(y) => fix(y, 1)}
        />
      ))}
    </Try>
  );
}

function Fan() {
  const [f, setF] = useState(0.9);
  const [seed, again] = useSeed('Another history', 3);
  const past = useMemo(() => ar1(f, 60, seed), [f, seed]);
  const now = past[59] ?? 0;
  const ahead = Array.from({ length: 41 }, (_, h): Pt => [59 + h, f ** h * now]);
  const band = ahead.map(([x, m], h) => {
    const w = 1.96 * (h === 0 ? 0 : forecastError(f, h));
    return [x, m - w, m + w] as const;
  });
  return (
    <Try title="Forecast bands of an ARIMA model">
      <Chart
        title="Sixty days of history, forty of forecast"
        series={[
          { name: 'Past', points: path(past), tone: 'main' },
          { name: 'Forecast', points: ahead, tone: 'other', dash: true },
        ]}
        band={{ name: '95% range', points: band }}
        x={[0, 99]}
        y={reach(
          past,
          band.map((b) => b[1]),
          band.map((b) => b[2]),
        )}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <Slider
        label="φ"
        shown={f.toFixed(2)}
        min={0}
        max={1}
        step={0.01}
        value={f}
        onChange={setF}
      />
      <Facts
        rows={[1, 5, 40].map(
          (h) =>
            [
              `Error ${h} ${h === 1 ? 'day' : 'days'} ahead`,
              forecastError(f, h).toFixed(1),
            ] as const,
        )}
      />
      {again}
    </Try>
  );
}

function Pair() {
  const [f, setF] = useState(0.9);
  const [seed, again] = useSeed('Another pair', 2);
  const [x, y] = useMemo(() => {
    const [w, z] = [ar1(1, 500, seed * 13), ar1(f, 500, seed * 13 + 5)];
    return [w.map((v) => 100 + v), w.map((v, i) => 60 + 0.8 * v + 0.9 * (z[i] ?? 0))];
  }, [f, seed]);
  const fit = line(x, y);
  const gap = y.map((v, i) => v - fit.base - fit.slope * (x[i] ?? 0));
  const tau = dickeyFuller(gap);
  const sd = Math.sqrt(squares(gap) / 500);
  return (
    <Try title="Explore a cointegrated pair">
      <Chart
        title="Two prices"
        series={[
          { name: 'X', points: path(x), tone: 'main' },
          { name: 'Y', points: path(y), tone: 'other' },
        ]}
        x={[0, 500]}
        y={reach(x, y)}
        xLabel="Day"
        showY={(v) => v.toFixed(0)}
      />
      <Chart
        title="The spread, in deviations"
        series={[{ name: 'Y − βX', points: path(gap.map((g) => g / sd)), tone: 'loss' }]}
        x={[0, 500]}
        y={[-4, 4]}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <Slider
        label="φ of the gap (1 is no leash)"
        shown={f.toFixed(2)}
        min={0.5}
        max={1}
        step={0.01}
        value={f}
        onChange={setF}
      />
      <Facts
        rows={[
          ['Hedge ratio β', fit.slope.toFixed(2)],
          ['τ of the spread (limit −3.34)', fix(tau, 2)],
          ['The test says', tau < -3.34 ? 'a leash' : 'no evidence of one'],
        ]}
      />
      {again}
    </Try>
  );
}

export const WIDGETS: Widgets = {
  shrink: Shrink,
  'divide-by': DivideBy,
  peak: Peak,
  'fit-lambda': FitLambda,
  coverage: Coverage,
  'two-errors': TwoErrors,
  'many-ideas': ManyIdeas,
  'fit-line': FitLine,
  twins: Twins,
  belief: Belief,
  group: Group,
  'ar-path': ArPath,
  'walk-or-not': WalkOrNot,
  spurious: Spurious,
  'which-model': WhichModel,
  fan: Fan,
  pair: Pair,
};
