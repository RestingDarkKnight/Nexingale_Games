/** The things to try in part 12. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import {
  MOODS,
  PLAIN,
  SMILE,
  callAt,
  density,
  digital,
  fading,
  fbm,
  garchPath,
  health,
  impliedFrom,
  impliedOf,
  localLine,
  longRun,
  moodPath,
  newton,
  safeStart,
  scaling,
  share,
  stripVariance,
  variance,
  volOf,
  windowed,
  yearly,
} from './maths';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const percent = (v: number) => `${fix(v, 0)}%`;

function useSeed(label: string, first: number) {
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

const META = {
  window: { label: 'Window' },
  fading: { label: 'Fading' },
  garch: { label: 'GARCH' },
} as const;
type Way = keyof typeof META;

function Garch() {
  const [way, setWay] = useState<Way>('window');
  const [days, setDays] = useState(21);
  const [seed, again] = useSeed('Another year', 6);
  const { r, v } = useMemo(() => garchPath(PLAIN, 380, seed), [seed]);
  const from = 128;
  const keep = 0.5 ** (1 / days);
  const guess = useMemo(() => {
    if (way === 'window') return windowed(r, days);
    if (way === 'fading') return fading(r, keep, longRun(PLAIN));
    let now = longRun(PLAIN);
    return r.map((x) => {
      const was = now;
      now = PLAIN.omega + PLAIN.alpha * x * x + PLAIN.beta * now;
      return was;
    });
  }, [r, way, days, keep]);
  const show = (xs: readonly number[]) =>
    xs.slice(from).map((x, i): Pt => [i + 1, 100 * yearly(x)]);
  const miss =
    guess.slice(from).reduce((a, g, i) => a + Math.abs(yearly(g) - yearly(v[i + from] ?? g)), 0) /
    (r.length - from);
  return (
    <Try title="Compare volatility estimators">
      <Segmented
        label="How you estimate"
        value={way}
        onChange={setWay}
        options={(Object.keys(META) as Way[]).map((value) => ({ value, label: META[value].label }))}
      />
      <Chart
        title="Yearly volatility over one simulated year"
        series={[
          { name: 'Truth', points: show(v), tone: 'quiet' },
          { name: 'Your estimate', points: show(guess), tone: 'main' },
        ]}
        x={[1, 252]}
        y={[5, 45]}
        xLabel="Day"
        showY={percent}
      />
      {way !== 'garch' && (
        <Slider
          label={way === 'window' ? 'Days in the window' : 'Days until half is forgotten'}
          shown={String(days)}
          min={2}
          max={120}
          value={days}
          onChange={setDays}
        />
      )}
      <Facts
        rows={[
          ['Mean miss', `${(100 * miss).toFixed(1)} points`],
          ['Long-run level', pc(yearly(longRun(PLAIN)), 1)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        The prices come from a GARCH market. GARCH with the right numbers hits the truth exactly. In
        life nobody tells you the numbers.
      </p>
    </Try>
  );
}

function Newton() {
  const [k, setK] = useState(110);
  const [cents, setCents] = useState(200);
  const [start, setStart] = useState(87);
  const q = { s: 100, k, r: 0, t: 0.25 };
  const floor = Math.max(100 - k, 0);
  const price = floor + cents / 100;
  const steps = newton(price, q, start / 100);
  const truth = impliedOf(price, q);
  const lost = steps.some((v) => !Number.isFinite(v) || v <= 0 || v > 20);
  const say = (v: number | undefined) =>
    v === undefined || !Number.isFinite(v)
      ? 'gone'
      : Math.abs(v) > 20
        ? 'far away'
        : `${fix(100 * v, 6)}%`;
  return (
    <Try title="Newton’s method for implied volatility">
      <Chart
        title={`Price of a three-month call with strike ${k}`}
        series={[
          {
            name: 'Formula',
            points: curve(0.01, 1.5, (v) => callAt({ ...q, vol: v }), 60).map(([a, b]): Pt => [
              100 * a,
              b,
            ]),
            tone: 'main',
          },
          {
            name: 'Market price',
            points: [
              [1, price],
              [150, price],
            ],
            tone: 'other',
            dash: true,
          },
        ]}
        x={[1, 150]}
        y={[0, 35]}
        xLabel="Volatility in %"
        showY={(v) => v.toFixed(0)}
        mark={{ x: start, label: 'start' }}
      />
      <Controls>
        <Slider
          label="Start"
          shown={`${start}%`}
          min={2}
          max={150}
          value={start}
          onChange={setStart}
        />
        <Slider label="Strike" shown={String(k)} min={90} max={130} value={k} onChange={setK} />
        <Slider
          label="Price"
          shown={price.toFixed(2)}
          min={20}
          max={1200}
          step={10}
          value={cents}
          onChange={setCents}
        />
      </Controls>
      <Facts
        rows={[
          ...[1, 2, 3, 4].map(
            (i) =>
              [`Step ${i}`, steps[i] === undefined && !lost ? say(truth) : say(steps[i])] as const,
          ),
          ['Answer', `${(100 * truth).toFixed(6)}%`],
          ['Safe start', pc(safeStart(q), 0)],
        ]}
      />
      <p className="text-sm text-muted">
        Start at 5% to see Newton fly off. From the safe start it never does.
      </p>
    </Try>
  );
}

function SmileView() {
  const [tilt, setTilt] = useState(-60);
  const [b, setB] = useState(45);
  const [round, setRound] = useState(12);
  const m = { ...SMILE, tilt: tilt / 100, b: b / 1000, round: round / 100 };
  // Keep the variance at the money where it was, so only the shape changes.
  const smile = { ...m, a: SMILE.a + variance(SMILE, 0) - variance(m, 0) };
  const at = (s: number) => Math.log(s / 100);
  const xs = curve(60, 140, (s) => s, 80).map(([s]) => s);
  const broken = xs.some((s) => variance(smile, at(s)) <= 0 || health(smile, at(s)) < 0);
  const flat = { a: variance(smile, 0), b: 0, tilt: 0, shift: 0, round: 1 };
  const safe = (v: number) => (Number.isFinite(v) ? v : 0);
  const d = digital(smile, at(95));
  return (
    <Try title="From a smile to a density">
      <Chart
        title="Implied volatility, three months"
        series={[
          {
            name: 'Smile',
            points: xs.map((s): Pt => [s, safe(100 * volOf(smile, at(s), 0.25))]),
            tone: 'main',
          },
        ]}
        x={[60, 140]}
        y={[0, 60]}
        xLabel="Strike"
        showY={percent}
      />
      <Chart
        title="Chance per rupee of the final price, in %"
        series={[
          {
            name: 'With the smile',
            points: xs.map((s): Pt => [s, safe((100 * density(smile, at(s))) / s)]),
            tone: 'main',
            fill: true,
          },
          {
            name: 'Flat volatility',
            points: xs.map((s): Pt => [s, (100 * density(flat, at(s))) / s]),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[60, 140]}
        y={[-1, 7]}
        xLabel="Final price"
        showY={(v) => fix(v, 0)}
      />
      <Controls>
        <Slider
          label="Lean"
          shown={fix(tilt / 100, 2)}
          min={-95}
          max={95}
          value={tilt}
          onChange={setTilt}
        />
        <Slider
          label="Steepness of the sides"
          shown={(b / 1000).toFixed(3)}
          min={0}
          max={100}
          value={b}
          onChange={setB}
        />
        <Slider
          label="Roundness"
          shown={(round / 100).toFixed(2)}
          min={1}
          max={30}
          value={round}
          onChange={setRound}
        />
      </Controls>
      <Facts
        rows={[
          ['Free money?', broken ? 'Yes, a butterfly pays you' : 'No'],
          ['Digital at 95, with the slope', Number.isFinite(d.smile) ? d.smile.toFixed(3) : 'none'],
          ['Digital at 95, without it', Number.isFinite(d.plain) ? d.plain.toFixed(3) : 'none'],
        ]}
      />
      <p className="text-sm text-muted">
        Make the sides steep and the bend sharp, and the density falls below zero.
      </p>
    </Try>
  );
}

const STRIKES = Array.from({ length: 13 }, (_, i) => 70 + 5 * i);

function Local() {
  const [atm, setAtm] = useState(20);
  const [lean, setLean] = useState(-40);
  const [months, setMonths] = useState(3);
  const local = useMemo(() => localLine(atm / 100, lean / 100), [atm, lean]);
  const smile = useMemo(() => impliedFrom(local, months / 12, STRIKES), [local, months]);
  // Far from the money a short option is worth less than the grid can see.
  const kept = STRIKES.map((k, i): Pt => [k, 100 * (smile[i] ?? 0)]).filter(
    ([k]) => Math.abs(Math.log(k / 100)) < 3 * (atm / 100) * Math.sqrt(months / 12),
  );
  const near = (k: number) => 100 * (smile[STRIKES.indexOf(k)] ?? 0);
  return (
    <Try title="Local and implied volatility">
      <Chart
        title="Two volatilities, against price or strike"
        series={[
          {
            name: 'Local',
            points: curve(70, 130, (s) => 100 * local(s)),
            tone: 'other',
            dash: true,
          },
          { name: 'Implied', points: kept, tone: 'main' },
        ]}
        x={[70, 130]}
        y={[0, 50]}
        xLabel="Price or strike"
        showY={percent}
      />
      <Controls>
        <Slider
          label="Local volatility at 100"
          shown={`${atm}%`}
          min={12}
          max={30}
          value={atm}
          onChange={setAtm}
        />
        <Slider
          label="Change per 10 rupees up"
          shown={`${fix(lean / 10, 1)} points`}
          min={-60}
          max={60}
          step={5}
          value={lean}
          onChange={setLean}
        />
        <Slider
          label="Months"
          shown={String(months)}
          min={1}
          max={12}
          value={months}
          onChange={setMonths}
        />
      </Controls>
      <Facts
        rows={[
          ['Implied at 95', `${near(95).toFixed(1)}%`],
          ['Local halfway, at 97.5', pc(local(97.5), 1)],
          ['Implied at 105', `${near(105).toFixed(1)}%`],
          ['Local halfway, at 102.5', pc(local(102.5), 1)],
        ]}
      />
      <p className="text-sm text-muted">
        Each move solves Dupire’s equation on a grid. The implied line has half the slope.
      </p>
    </Try>
  );
}

function Strip() {
  const [gap, setGap] = useState(10);
  const [wide, setWide] = useState(20);
  const [lean, setLean] = useState(-60);
  const m = { ...SMILE, tilt: lean / 100 };
  const smile = { ...m, a: SMILE.a + variance(SMILE, 0) - variance(m, 0) };
  const reach = Math.floor(wide / gap) * gap;
  const count = (2 * reach) / gap + 1;
  const yours = Math.sqrt(stripVariance(smile, 0.25, 100 - reach, 100 + reach, gap));
  const truth = Math.sqrt(stripVariance(smile, 0.25, 20, 300, 0.5));
  return (
    <Try title="Replicate a variance swap">
      <Chart
        title="Implied volatility, three months"
        series={[
          {
            name: 'Smile',
            points: curve(60, 140, (s) => 100 * volOf(smile, Math.log(s / 100), 0.25)),
            tone: 'main',
          },
          {
            name: 'Variance strike',
            points: [
              [60, 100 * truth],
              [140, 100 * truth],
            ],
            tone: 'other',
            dash: true,
          },
        ]}
        x={[60, 140]}
        y={[10, 50]}
        xLabel="Strike"
        showY={percent}
      />
      <Controls>
        <Slider
          label="Gap between strikes"
          shown={String(gap)}
          min={1}
          max={20}
          value={gap}
          onChange={setGap}
        />
        <Slider
          label="How far out"
          shown={`${100 - reach} to ${100 + reach}`}
          min={20}
          max={60}
          value={wide}
          onChange={setWide}
        />
        <Slider
          label="Lean of the smile"
          shown={fix(lean / 100, 2)}
          min={-90}
          max={90}
          value={lean}
          onChange={setLean}
        />
      </Controls>
      <Facts
        rows={[
          ['Options in your strip', String(count)],
          ['Your strike', pc(yours, 2)],
          ['With every strike', pc(truth, 2)],
          ['Volatility at the money', pc(volOf(smile, 0, 0.25), 2)],
        ]}
      />
      <p className="text-sm text-muted">
        Wide gaps count too much. Missing wings count too little. The two can hide each other.
      </p>
    </Try>
  );
}

function Filter() {
  const [stay, setStay] = useState(90);
  const [size, setSize] = useState(30);
  const [seed, again] = useSeed('Another year', 2);
  const m = useMemo(() => ({ ...MOODS, stayStorm: stay / 100, storm: size / 10 }), [stay, size]);
  const path = useMemo(() => moodPath(m, 252, seed), [m, seed]);
  const right = path.filter((d) => d.storm === d.belief > 0.5).length / path.length;
  const stormy = path.filter((d) => d.storm).length;
  return (
    <Try title="Filter a hidden volatility regime">
      <Chart
        title="Your belief in a storm, and the truth"
        series={[
          {
            name: 'Truth',
            points: path.map((d, i): Pt => [i + 1, d.storm ? 100 : 0]),
            tone: 'quiet',
            fill: true,
          },
          { name: 'Belief', points: path.map((d, i): Pt => [i + 1, 100 * d.belief]), tone: 'main' },
        ]}
        x={[1, 252]}
        y={[0, 100]}
        xLabel="Day"
        showY={percent}
      />
      <Chart
        title="All you see: the daily return in %"
        series={[{ name: 'Return', points: path.map((d, i): Pt => [i + 1, d.r]), tone: 'other' }]}
        x={[1, 252]}
        y={[-10, 10]}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <Controls>
        <Slider
          label="Move on a stormy day"
          shown={`${(size / 10).toFixed(1)}%`}
          min={11}
          max={50}
          value={size}
          onChange={setSize}
        />
        <Slider
          label="Chance that a storm goes on"
          shown={`${stay}%`}
          min={50}
          max={99}
          value={stay}
          onChange={setStay}
        />
      </Controls>
      <Facts
        rows={[
          ['Days you judged right', pc(right, 0)],
          ['Always saying calm', pc(1 - stormy / 252, 0)],
          ['Long-run share of storms', pc(share(m), 0)],
        ]}
      />
      {again}
    </Try>
  );
}

function Rough() {
  const [h, setH] = useState(10);
  const [seed, again] = useSeed('Another path', 3);
  const path = useMemo(() => fbm(2048, h / 100, seed), [h, seed]);
  const { lines, h: found } = useMemo(() => scaling(path), [path]);
  const part = Array.from(path.slice(0, 401));
  const [lo, hi] = [Math.min(...part), Math.max(...part)];
  const line = (q: number) => lines.find((l) => l.q === q)?.points ?? [];
  const zero = (pts: readonly Pt[]) => pts.map(([x, y]): Pt => [x, y - (pts[0]?.[1] ?? 0)]);
  return (
    <Try title="Estimate the Hurst exponent">
      <Chart
        title="Log volatility over 400 days"
        series={[{ name: 'Path', points: part.map((v, i): Pt => [i, v]), tone: 'main' }]}
        x={[0, 400]}
        y={[lo - 0.1, hi + 0.1]}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <Chart
        title="Mean size of moves, both axes in logarithms"
        series={[
          { name: 'q = 1', points: zero(line(1)), tone: 'main' },
          { name: 'q = 2', points: zero(line(2)), tone: 'other' },
          { name: 'q = 3', points: zero(line(3)), tone: 'loss' },
        ]}
        x={[0, 3.4]}
        y={[0, Math.max(1.5, 11 * found)]}
        xLabel="Logarithm of the lag in days"
        showX={(v) => v.toFixed(1)}
        showY={(v) => v.toFixed(1)}
      />
      <Slider label="H" shown={(h / 100).toFixed(2)} min={5} max={90} value={h} onChange={setH} />
      <Facts
        rows={[
          ['H read off the lines', found.toFixed(3)],
          ['Link between two steps', fix(2 ** ((2 * h) / 100 - 1) - 1, 2)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        The same random numbers for every H. Try 0.10, 0.50 and 0.80.
      </p>
    </Try>
  );
}

const MOVES = {
  Right: [1, 0],
  Up: [0, 1],
  Left: [-1, 0],
  Down: [0, -1],
} as const;
type Move = keyof typeof MOVES;

function Signature() {
  const [moves, setMoves] = useState<readonly Move[]>(['Right', 'Up']);
  let [x, y, s12, s21] = [0, 0, 0, 0];
  const pts = [[0, 0]];
  for (const m of moves) {
    const [dx, dy] = MOVES[m];
    s12 += (x + dx / 2) * dy;
    s21 += (y + dy / 2) * dx;
    x += dx;
    y += dy;
    pts.push([x, y]);
  }
  const span = Math.max(3, ...pts.map(([a = 0, b = 0]) => Math.max(Math.abs(a), Math.abs(b)) + 1));
  const at = (v: number) => 100 + (v / span) * 95;
  return (
    <Try title="Compute the signature of a path">
      <svg
        viewBox="0 0 200 200"
        className="mx-auto block w-full max-w-64"
        role="img"
        aria-label={`A path of ${moves.length} steps that ends at ${x}, ${y}`}
      >
        <path d="M100 5V195M5 100H195" stroke="var(--color-line-strong)" />
        <polygon
          points={pts.map(([a = 0, b = 0]) => `${at(a)},${at(-b)}`).join(' ')}
          fill="var(--color-accent)"
          fillOpacity="0.25"
        />
        <polyline
          points={pts.map(([a = 0, b = 0]) => `${at(a)},${at(-b)}`).join(' ')}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="3"
        />
        <circle cx={at(x)} cy={at(-y)} r="4" fill="var(--color-warn)" />
      </svg>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(MOVES) as Move[]).map((m) => (
          <Button
            key={m}
            variant="secondary"
            onClick={() => {
              if (moves.length < 24) setMoves([...moves, m]);
            }}
          >
            {m}
          </Button>
        ))}
        <Button
          variant="ghost"
          onClick={() => {
            setMoves([]);
          }}
        >
          Clear
        </Button>
      </div>
      <Facts
        rows={[
          ['First level: right, up', `${fix(x, 0)}, ${fix(y, 0)}`],
          ['Right, then up', fix(s12, 1)],
          ['Up, then right', fix(s21, 1)],
          [
            'Their sum, and the product of the first level',
            `${fix(s12 + s21, 1)}, ${fix(x * y, 1)}`,
          ],
          ['Area to the left of the way', fix((s12 - s21) / 2, 1)],
        ]}
      />
    </Try>
  );
}

export const WIDGETS: Widgets = {
  garch: Garch,
  newton: Newton,
  smile: SmileView,
  local: Local,
  strip: Strip,
  filter: Filter,
  rough: Rough,
  signature: Signature,
};
