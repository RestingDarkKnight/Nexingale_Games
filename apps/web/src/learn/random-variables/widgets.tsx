/** The things to try in part 2. */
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
  add,
  averageCall,
  binomial,
  endsAbove,
  gammaPdf,
  lognormalPdf,
  meanPrice,
  medianPrice,
  phi,
  poisson,
} from './maths';

function BestQuote() {
  const [n, setN] = useState(3);
  const pmf = Array.from({ length: 10 }, (_, i) => ((i + 1) / 10) ** n - (i / 10) ** n);
  const mean = pmf.reduce((s, p, i) => s + (i + 1) * p, 0);
  return (
    <Try title="Ask more dealers">
      <Bars
        title={`Best of ${n} ${n === 1 ? 'quote' : 'quotes'}, each 1 to 10`}
        values={pmf}
        from={1}
        show={(v) => pc(v, 1)}
      />
      <Slider
        label="Dealers you ask"
        shown={String(n)}
        min={1}
        max={30}
        value={n}
        onChange={setN}
      />
      <Facts
        rows={[
          ['Average best quote', mean.toFixed(2)],
          ['Gained by asking one more', gain(n).toFixed(2)],
        ]}
      />
      <p className="text-sm text-muted">The second quote helps a lot. The tenth hardly at all.</p>
    </Try>
  );
}
const best = (n: number) => 10 - add(9, (k) => (k / 10) ** n, 1);
const gain = (n: number) => best(n + 1) - best(n);

const DICE = {
  fair: { label: 'Fair die', p: [1, 1, 1, 1, 1, 1] },
  loaded: { label: 'Uneven die', p: [6, 1, 1, 1, 1, 4] },
  coin: { label: 'Only 1 or 6', p: [1, 0, 0, 0, 0, 1] },
} as const;
type Die = keyof typeof DICE;

function AddDice() {
  const [die, setDie] = useState<Die>('fair');
  const [n, setN] = useState(2);
  const pmf = useMemo(() => {
    const raw = DICE[die].p;
    const sum = raw.reduce<number>((a, b) => a + b, 0);
    const one = raw.map((p) => p / sum);
    let all = one;
    for (let i = 1; i < n; i++) {
      const next = new Array<number>(all.length + 5).fill(0);
      all.forEach((a, x) => {
        one.forEach((b, y) => {
          next[x + y] = (next[x + y] ?? 0) + a * b;
        });
      });
      all = next;
    }
    return all;
  }, [die, n]);
  return (
    <Try title="Add dice and watch the shape">
      <Segmented
        label="Die"
        value={die}
        onChange={setDie}
        options={(Object.keys(DICE) as Die[]).map((value) => ({ value, label: DICE[value].label }))}
      />
      <Bars title={`Total of ${n}`} values={pmf} from={n} show={(v) => pc(v, 1)} />
      <Slider label="Dice added" shown={String(n)} min={1} max={16} value={n} onChange={setN} />
    </Try>
  );
}

const GAMES = {
  die: { label: 'A die', mean: 3.5, draw: (u: number) => Math.floor(u * 6) + 1, y: [1, 6] },
  bet: {
    label: 'Win 10 on a six',
    mean: 10 / 6 - 2,
    draw: (u: number) => (u < 1 / 6 ? 8 : -2),
    y: [-2, 4],
  },
  rare: {
    label: '1 in 200 pays 200',
    mean: 1,
    draw: (u: number) => (u < 1 / 200 ? 200 : 0),
    y: [0, 4],
  },
} as const;
type Game = keyof typeof GAMES;

function LongRun() {
  const [game, setGame] = useState<Game>('die');
  const [seed, setSeed] = useState(1);
  const g = GAMES[game];
  const lines = useMemo(
    () =>
      [0, 1, 2].map((j) => {
        const u = seeded(seed * 10 + j);
        let sum = 0;
        const pts: Pt[] = [];
        for (let i = 1; i <= 2000; i++) {
          sum += g.draw(u());
          if (i % 20 === 0) pts.push([i, sum / i]);
        }
        return pts;
      }),
    [g, seed],
  );
  return (
    <Try title="Three players, two thousand tries each">
      <Segmented
        label="Game"
        value={game}
        onChange={setGame}
        options={(Object.keys(GAMES) as Game[]).map((value) => ({
          value,
          label: GAMES[value].label,
        }))}
      />
      <Chart
        title="Average so far"
        x={[20, 2000]}
        y={g.y}
        xLabel="tries"
        showY={(v) => String(Number(v.toFixed(2))).replace('-', '−')}
        series={[
          ...lines.map((points, i) => ({
            name: `Player ${i + 1}`,
            tone: (['main', 'other', 'loss'] as const)[i] ?? 'main',
            points,
          })),
          {
            name: 'Expected value',
            tone: 'quiet' as const,
            dash: true,
            points: [
              [20, g.mean],
              [2000, g.mean],
            ] as const,
          },
        ]}
      />
      <Button
        size="sm"
        onClick={() => {
          setSeed((s) => s + 1);
        }}
      >
        New players
      </Button>
      <p className="text-sm text-muted">
        The rarer the prize, the longer it takes for the average to mean anything.
      </p>
    </Try>
  );
}

function SplitBet() {
  const [n, setN] = useState(100);
  const [shared, setShared] = useState(0);
  const r = shared / 100;
  const one = Math.sqrt(0.99);
  const sd = 100 * one * Math.sqrt((1 + (n - 1) * r) / n);
  return (
    <Try title="Split a stake of 100">
      <Controls>
        <Slider
          label="Number of bets"
          shown={String(n)}
          min={1}
          max={500}
          value={n}
          onChange={setN}
        />
        <Slider
          label="How alike the bets are"
          shown={`${shared}%`}
          min={0}
          max={100}
          value={shared}
          onChange={setShared}
        />
      </Controls>
      <Facts
        rows={[
          ['Average profit', '10.0'],
          ['Standard deviation', sd.toFixed(1)],
          ['Average for each unit of risk', (10 / sd).toFixed(2)],
          ['Risk you cannot remove, however many bets', (100 * one * Math.sqrt(r)).toFixed(1)],
        ]}
      />
      <p className="text-sm text-muted">
        “How alike” is the correlation between two bets, covered under covariance and correlation.
        Even 5% puts a floor under the risk.
      </p>
    </Try>
  );
}

function TwoAverages() {
  const [stake, setStake] = useState(100);
  const [seed, setSeed] = useState(3);
  const f = stake / 100;
  const [up, down] = [1 + 0.5 * f, 1 - 0.4 * f];
  const rounds = 60;
  const mid = (Math.log10(up) + Math.log10(down)) / 2;
  const paths = useMemo(
    () =>
      Array.from({ length: 2 }, (_, j) => {
        const u = seeded(seed * 100 + j);
        const pts: Pt[] = [[0, 0]];
        let w = 0;
        for (let i = 1; i <= rounds; i++) {
          w += Math.log10(u() < 0.5 ? up : down);
          pts.push([i, w]);
        }
        return pts;
      }),
    [seed, up, down],
  );
  const size = (v: number) => (v >= 1000 ? `${v / 1000}k` : String(v));
  const show = (v: number) => (v >= 0 ? `×${size(10 ** v)}` : `÷${size(10 ** -v)}`);
  return (
    <Try title="The average player and the typical one">
      <Chart
        title="Wealth, in multiples of the start"
        x={[0, rounds]}
        y={[-4, 4]}
        xLabel="rounds"
        showY={(v) => (Number.isInteger(v) ? show(v) : `×${(10 ** v).toPrecision(2)}`)}
        series={[
          {
            name: 'Average over all players',
            tone: 'other',
            points: [
              [0, 0],
              [rounds, rounds * Math.log10(1 + 0.05 * f)],
            ],
          },
          {
            name: 'Typical player',
            tone: 'loss',
            points: [
              [0, 0],
              [rounds, rounds * mid],
            ],
          },
          ...paths.map((points, i) => ({
            name: `Player ${i + 1}`,
            tone: 'quiet' as const,
            points,
          })),
        ]}
      />
      <Slider
        label="Share of wealth you bet each round"
        shown={`${stake}%`}
        min={0}
        max={100}
        value={stake}
        onChange={setStake}
      />
      <Facts
        rows={[
          ['Average growth per round', `+${pc(0.05 * f, 2)}`],
          ['Typical growth per round', pc(10 ** mid - 1, 2)],
        ]}
      />
      <Button
        size="sm"
        onClick={() => {
          setSeed((s) => s + 1);
        }}
      >
        New players
      </Button>
    </Try>
  );
}

function SkillOrLuck() {
  const [n, setN] = useState(100);
  const [over, setOver] = useState(60);
  const [many, setMany] = useState(1);
  const wins = Math.ceil((over / 100) * n);
  const pmf = Array.from({ length: n + 1 }, (_, k) => binomial(n, 0.5, k));
  const tail = pmf.slice(wins).reduce((a, b) => a + b, 0);
  return (
    <Try title="Could it be luck?">
      <Bars
        title={`Wins in ${n} fair trades`}
        values={pmf}
        show={(v) => pc(v, 1)}
        lit={(k) => k >= wins}
      />
      <Controls>
        <Slider label="Trades" shown={String(n)} min={10} max={200} value={n} onChange={setN} />
        <Slider
          label="Won"
          shown={`${wins} (${over}%)`}
          min={50}
          max={80}
          value={over}
          onChange={setOver}
        />
      </Controls>
      <Slider
        label="Traders you looked at"
        shown={String(many)}
        min={1}
        max={100}
        value={many}
        onChange={setMany}
      />
      <Facts
        rows={[
          ['One lucky trader does this well', pc(tail, 2)],
          [`The best of ${many} does`, pc(1 - (1 - tail) ** many, 1)],
        ]}
      />
    </Try>
  );
}

function Waiting() {
  const [p, setP] = useState(5);
  const [past, setPast] = useState(0);
  const q = 1 - p / 100;
  return (
    <Try title="Does waiting help?">
      <Bars
        title={`The try that works, after ${past} failures`}
        values={Array.from({ length: 40 }, (_, i) => q ** i * (p / 100))}
        from={past + 1}
        show={(v) => pc(v, 1)}
      />
      <Controls>
        <Slider
          label="Chance on each try"
          shown={`${p}%`}
          min={1}
          max={50}
          value={p}
          onChange={setP}
        />
        <Slider
          label="Failures so far"
          shown={String(past)}
          min={0}
          max={50}
          value={past}
          onChange={setPast}
        />
      </Controls>
      <Facts
        rows={[
          ['Average number of tries to come', (100 / p).toFixed(1)],
          ['Even chance of success within', `${Math.ceil(Math.log(0.5) / Math.log(q))} tries`],
        ]}
      />
      <p className="text-sm text-muted">
        Move the failures slider. The numbers under the bars change. The bars do not.
      </p>
    </Try>
  );
}

function Rare() {
  const [n, setN] = useState(20);
  const [rate, setRate] = useState(3);
  const top = 13;
  const p = Math.min(rate / n, 1);
  const series = [
    {
      name: `Binomial, ${n} tries`,
      tone: 'other' as const,
      points: Array.from({ length: top }, (_, k) => [k, k > n ? 0 : binomial(n, p, k)] as const),
    },
    {
      name: 'Poisson',
      tone: 'main' as const,
      points: Array.from({ length: top }, (_, k) => [k, poisson(rate, k)] as const),
    },
  ];
  const gap = add(60, (k) => Math.abs((k > n ? 0 : binomial(n, p, k)) - poisson(rate, k))) / 2;
  return (
    <Try title="More tries, each less likely">
      <Chart
        title="Chance of each count"
        x={[0, top - 1]}
        y={[0, 0.5]}
        xLabel="events"
        showY={(v) => pc(v)}
        series={series}
      />
      <Controls>
        <Slider
          label="Average number of events"
          shown={String(rate)}
          min={1}
          max={8}
          value={rate}
          onChange={setRate}
        />
        <Slider label="Tries" shown={String(n)} min={8} max={400} value={n} onChange={setN} />
      </Controls>
      <Facts
        rows={[
          ['Chance on each try', pc(p, 1)],
          ['Most the two can disagree on any event', pc(gap, 1)],
        ]}
      />
    </Try>
  );
}

/** A curve with the part between two values filled in. */
function Area({
  title,
  f,
  x,
  top,
  from,
  to,
  xLabel,
  showX,
}: {
  title: string;
  f: (x: number) => number;
  x: Pt;
  top: number;
  from: number;
  to: number;
  xLabel: string;
  showX?: (x: number) => string;
}) {
  const [a, b] = [Math.max(from, x[0]), Math.min(to, x[1])];
  return (
    <Chart
      title={title}
      x={x}
      y={[0, top]}
      xLabel={xLabel}
      {...(showX ? { showX } : {})}
      showY={(v) => String(Number(v.toPrecision(3)))}
      series={[
        ...(b > a
          ? [
              {
                name: 'The part you asked for',
                tone: 'main' as const,
                fill: true,
                points: curve(a, b, f, 80),
              },
            ]
          : []),
        { name: 'Density', tone: 'quiet', points: curve(x[0], x[1], f, 160) },
      ]}
    />
  );
}

const SHAPES = {
  flat: { label: 'Flat', f: () => 0.5, F: (x: number) => x / 2, top: 1.1 },
  falling: {
    label: 'Falling',
    f: (x: number) => (2 - x) / 2,
    F: (x: number) => x - (x * x) / 4,
    top: 1.1,
  },
  peak: {
    label: 'Peak',
    f: (x: number) => (x < 1 ? x : 2 - x),
    F: (x: number) => (x < 1 ? (x * x) / 2 : 1 - (2 - x) ** 2 / 2),
    top: 1.1,
  },
} as const;
type Shape = keyof typeof SHAPES;

function AreaTry() {
  const [shape, setShape] = useState<Shape>('falling');
  const [mid, setMid] = useState(100);
  const [width, setWidth] = useState(60);
  const s = SHAPES[shape];
  const a = Math.max(0, (mid - width / 2) / 100);
  const b = Math.min(2, (mid + width / 2) / 100);
  return (
    <Try title="Chance is area">
      <Segmented
        label="Shape"
        value={shape}
        onChange={setShape}
        options={(Object.keys(SHAPES) as Shape[]).map((value) => ({
          value,
          label: SHAPES[value].label,
        }))}
      />
      <Area
        title="Density on 0 to 2"
        f={s.f}
        x={[0, 2]}
        top={s.top}
        from={a}
        to={b}
        xLabel="value"
      />
      <Controls>
        <Slider
          label="Centre"
          shown={(mid / 100).toFixed(2)}
          min={0}
          max={200}
          value={mid}
          onChange={setMid}
        />
        <Slider
          label="Width"
          shown={(width / 100).toFixed(2)}
          min={0}
          max={200}
          value={width}
          onChange={setWidth}
        />
      </Controls>
      <Facts
        rows={[
          [`Chance of landing in ${a.toFixed(2)} to ${b.toFixed(2)}`, pc(s.F(b) - s.F(a), 1)],
          ['Height at the centre', s.f(mid / 100).toFixed(2)],
          ['Height × width', pc((s.f(mid / 100) * width) / 100, 1)],
        ]}
      />
      <p className="text-sm text-muted">
        Make the width small: height × width gets as close to the area as you like, and both go to
        zero.
      </p>
    </Try>
  );
}

const MAPS = {
  wait: { label: 'A wait', inv: (u: number) => -Math.log(1 - u), max: 5 },
  tent: {
    label: 'A peak',
    inv: (u: number) => (u < 0.5 ? Math.sqrt(2 * u) : 2 - Math.sqrt(2 - 2 * u)),
    max: 2,
  },
  tail: { label: 'A power law', inv: (u: number) => (1 - u) ** -0.5, max: 8 },
} as const;
type Mapping = keyof typeof MAPS;

function Inverse() {
  const [map, setMap] = useState<Mapping>('wait');
  const [pushed, setPushed] = useState(35);
  const { inv, max } = MAPS[map];
  const bins = 24;
  const counts = useMemo(() => {
    const u = seeded(5);
    const c = new Array<number>(bins).fill(0);
    for (let i = 0; i < 20_000; i++) {
      const b = Math.floor((inv(u()) / max) * bins);
      if (b < bins) c[b] = (c[b] ?? 0) + 1 / 20_000;
    }
    return c;
  }, [inv, max]);
  const value = inv(pushed / 100);
  return (
    <Try title="Inverse transform sampling">
      <Segmented
        label="Shape you want"
        value={map}
        onChange={setMap}
        options={(Object.keys(MAPS) as Mapping[]).map((v) => ({ value: v, label: MAPS[v].label }))}
      />
      <Chart
        title="The CDF. Go in at the side, come out below"
        x={[0, max]}
        y={[0, 1]}
        xLabel="result"
        mark={{ x: Math.min(value, max), label: value.toFixed(2) }}
        series={[
          {
            name: 'CDF',
            tone: 'main',
            points: Array.from({ length: 100 }, (_, i) => [inv(i / 100), i / 100] as const).filter(
              ([x]) => x <= max,
            ),
          },
          {
            name: 'Your uniform',
            tone: 'other',
            dash: true,
            points: [
              [0, pushed / 100],
              [Math.min(value, max), pushed / 100],
            ],
          },
        ]}
      />
      <Slider
        label="Uniform number"
        shown={(pushed / 100).toFixed(2)}
        min={0}
        max={99}
        value={pushed}
        onChange={setPushed}
      />
      <Histogram title="Twenty thousand of them" counts={counts} max={max} />
    </Try>
  );
}

function Histogram({
  title,
  counts,
  max,
}: {
  title: string;
  counts: readonly number[];
  max: number;
}) {
  const top = Math.max(...counts);
  return (
    <figure>
      <figcaption className="text-sm font-medium">{title}</figcaption>
      <svg viewBox="0 0 240 70" className="mt-3 block w-full" role="img" aria-label={title}>
        {counts.map((c, i) => (
          <rect
            key={i}
            x={(i * 240) / counts.length + 0.5}
            width={240 / counts.length - 1}
            y={68 - (c / top) * 66}
            height={(c / top) * 66}
            rx="1"
            fill="var(--color-accent)"
          />
        ))}
        <line x1="0" x2="240" y1="68.5" y2="68.5" stroke="var(--color-line-strong)" />
      </svg>
      <p className="num flex justify-between text-xs text-muted">
        <span>0</span>
        <span>{max}</span>
      </p>
    </figure>
  );
}

function PayoffLump() {
  const [k, setK] = useState(105);
  const lump = (k - 80) / 40;
  const w = 120 - k;
  const mean = w ** 2 / 80;
  const second = w ** 3 / 120;
  return (
    <Try title="Move the strike">
      <p className="text-muted">The share ends anywhere from ₹80 to ₹120, no place favoured.</p>
      <Chart
        title="CDF of the call’s payoff"
        x={[-5, 40]}
        y={[0, 1]}
        xLabel="payoff (₹)"
        showY={(v) => pc(v)}
        series={[
          {
            name: 'Chance to be paid this or less',
            tone: 'main',
            points: [
              [-5, 0],
              [0, 0],
              [0, lump],
              [w, 1],
              [40, 1],
            ],
          },
        ]}
      />
      <Slider label="Strike" shown={`₹${k}`} min={80} max={119} value={k} onChange={setK} />
      <Facts
        rows={[
          ['The lump: worth nothing', pc(lump, 1)],
          ['Average payoff', `₹${mean.toFixed(2)}`],
          ['Standard deviation', `₹${Math.sqrt(second - mean ** 2).toFixed(2)}`],
        ]}
      />
    </Try>
  );
}

function Waits() {
  const [bid, setBid] = useState(50);
  const [ask, setAsk] = useState(30);
  const [r1, r2] = [bid / 100, ask / 100];
  const line = (r: number) => curve(0, 10, (x) => Math.exp(-r * x), 50);
  return (
    <Try title="Which quote is hit first?">
      <Chart
        title="Chance of still waiting"
        x={[0, 10]}
        y={[0, 1]}
        xLabel="seconds"
        showY={(v) => pc(v)}
        series={[
          { name: 'Bid not hit', tone: 'other', points: line(r1) },
          { name: 'Offer not hit', tone: 'loss', points: line(r2) },
          { name: 'Neither', tone: 'main', points: line(r1 + r2) },
        ]}
      />
      <Controls>
        <Slider
          label="Hits per second on your bid"
          shown={r1.toFixed(2)}
          min={5}
          max={200}
          value={bid}
          onChange={setBid}
        />
        <Slider
          label="Hits per second on your offer"
          shown={r2.toFixed(2)}
          min={5}
          max={200}
          value={ask}
          onChange={setAsk}
        />
      </Controls>
      <Facts
        rows={[
          ['Average time to the first hit', `${(1 / (r1 + r2)).toFixed(2)} s`],
          ['It is the bid', pc(r1 / (r1 + r2), 1)],
          ['It is the offer', pc(r2 / (r1 + r2), 1)],
        ]}
      />
    </Try>
  );
}

function Bell() {
  const [mu, setMu] = useState(10);
  const [sd, setSd] = useState(40);
  const [at, setAt] = useState(-60);
  const [m, s, x] = [mu / 10, sd / 10, at / 10];
  const z = (x - m) / s;
  return (
    <Try title="How bad can a day be?">
      <Area
        title="Profit in a day (₹ lakh)"
        f={(v) => phi((v - m) / s) / s}
        x={[-15, 15]}
        top={0.42}
        from={-15}
        to={x}
        xLabel="₹ lakh"
      />
      <Controls>
        <Slider
          label="Average"
          shown={m.toFixed(1)}
          min={-30}
          max={50}
          value={mu}
          onChange={setMu}
        />
        <Slider
          label="Standard deviation"
          shown={s.toFixed(1)}
          min={10}
          max={80}
          value={sd}
          onChange={setSd}
        />
      </Controls>
      <Slider
        label="A result of this or worse"
        shown={x.toFixed(1).replace('-', '−')}
        min={-150}
        max={100}
        value={at}
        onChange={setAt}
      />
      <Facts
        rows={[
          ['Standard deviations from the average', z.toFixed(2).replace('-', '−')],
          ['Chance', pc(N(z), 2)],
          [
            'About one day in',
            N(z) > 1e-9 ? Math.round(1 / N(z)).toLocaleString('en-IN') : 'never',
          ],
        ]}
      />
    </Try>
  );
}

function Gamma() {
  const [n, setN] = useState(3);
  const [rate, setRate] = useState(10);
  const r = rate / 10;
  return (
    <Try title="Wait for more than one">
      <Chart
        title={`Time until trade ${n}`}
        x={[0, 20]}
        y={[0, 0.6]}
        xLabel="seconds"
        showY={(v) => v.toFixed(1)}
        series={[
          {
            name: 'Gamma',
            tone: 'main',
            fill: true,
            points: curve(0.01, 20, (x) => gammaPdf(x, n, r), 160),
          },
          {
            name: 'Bell with the same mean and spread',
            tone: 'other',
            dash: true,
            points: curve(0, 20, (x) => (phi((x * r - n) / Math.sqrt(n)) * r) / Math.sqrt(n), 160),
          },
        ]}
      />
      <Controls>
        <Slider
          label="Trades to wait for"
          shown={String(n)}
          min={1}
          max={30}
          value={n}
          onChange={setN}
        />
        <Slider
          label="Trades per second"
          shown={r.toFixed(1)}
          min={5}
          max={40}
          value={rate}
          onChange={setRate}
        />
      </Controls>
      <Facts
        rows={[
          ['Average wait', `${(n / r).toFixed(1)} s`],
          ['Standard deviation', `${(Math.sqrt(n) / r).toFixed(2)} s`],
          ['Spread as a share of the average', pc(1 / Math.sqrt(n))],
        ]}
      />
    </Try>
  );
}

function Lognormal() {
  const [vol, setVol] = useState(50);
  const s = vol / 100;
  const middles = [
    ['Most common', Math.exp(-s * s)],
    ['Median', 1],
    ['Mean', Math.exp((s * s) / 2)],
  ] as const;
  return (
    <Try title="Mode, median and mean">
      <Chart
        title="A lognormal with median 1"
        x={[0, 4]}
        y={[0, 2.2]}
        xLabel="multiple of the median"
        showY={(v) => v.toFixed(1)}
        mark={{ x: Math.min(middles[2][1], 4), label: 'mean' }}
        series={[
          {
            name: 'Density',
            tone: 'main',
            fill: true,
            points: curve(0.001, 4, (x) => lognormalPdf(x, 0, s), 200),
          },
        ]}
      />
      <Slider
        label="Spread of the log (s)"
        shown={s.toFixed(2)}
        min={20}
        max={120}
        value={vol}
        onChange={setVol}
      />
      <Facts
        rows={[
          ...middles.map(([k, v]) => [k, v.toFixed(3)] as const),
          ['Results below the mean', pc(N(s / 2), 1)],
        ]}
      />
    </Try>
  );
}

function SharePrice() {
  const [mu, setMu] = useState(10);
  const [vol, setVol] = useState(30);
  const [t, setT] = useState(20);
  const a = { s: 100, mu: mu / 100, vol: vol / 100, t };
  const at = (years: number) => ({ ...a, t: years });
  const top = Math.max(200, 1.15 * meanPrice(a));
  return (
    <Try title="Average against typical">
      <Chart
        title="₹100 invested"
        x={[0, t]}
        y={[0, top]}
        xLabel="years"
        showY={(v) => `₹${Math.round(v)}`}
        series={[
          { name: 'Average', tone: 'other', points: curve(0, t, (y) => meanPrice(at(y))) },
          {
            name: 'Typical (median)',
            tone: 'main',
            points: curve(0, t, (y) => medianPrice(at(y))),
          },
        ]}
      />
      <Controls>
        <Slider
          label="Average growth a year"
          shown={`${mu}%`}
          min={0}
          max={20}
          value={mu}
          onChange={setMu}
        />
        <Slider
          label="Volatility"
          shown={`${vol}%`}
          min={5}
          max={80}
          value={vol}
          onChange={setVol}
        />
      </Controls>
      <Slider label="Years" shown={String(t)} min={1} max={40} value={t} onChange={setT} />
      <Facts
        rows={[
          ['Average result', `₹${meanPrice(a).toFixed(0)}`],
          ['Typical result', `₹${medianPrice(a).toFixed(0)}`],
          ['Lost to volatility each year', pc(a.vol ** 2 / 2, 1)],
          ['Chance to end below ₹100', pc(1 - endsAbove(a, 100), 1)],
        ]}
      />
    </Try>
  );
}

function AveragePayoff() {
  const [mu, setMu] = useState(5);
  const [vol, setVol] = useState(20);
  const [k, setK] = useState(100);
  const a = { s: 100, mu: mu / 100, vol: vol / 100, t: 1 };
  return (
    <Try title="What the call pays, and how often">
      <Area
        title="Where the share ends after one year"
        f={(x) => lognormalPdf(x, Math.log(100) + a.mu - a.vol ** 2 / 2, a.vol)}
        x={[20, 220]}
        top={0.045}
        from={k}
        to={220}
        xLabel="share price (₹)"
      />
      <Controls>
        <Slider
          label="Average growth"
          shown={`${mu}%`}
          min={-10}
          max={30}
          value={mu}
          onChange={setMu}
        />
        <Slider
          label="Volatility"
          shown={`${vol}%`}
          min={10}
          max={60}
          value={vol}
          onChange={setVol}
        />
      </Controls>
      <Slider label="Strike" shown={`₹${k}`} min={60} max={160} value={k} onChange={setK} />
      <Facts
        rows={[
          ['It pays with chance', pc(endsAbove(a, k), 1)],
          ['Average payoff', `₹${averageCall(a, k).toFixed(2)}`],
          ['Average when it does pay', `₹${(averageCall(a, k) / endsAbove(a, k)).toFixed(2)}`],
        ]}
      />
    </Try>
  );
}

export const WIDGETS: Widgets = {
  'best-quote': BestQuote,
  'add-dice': AddDice,
  'long-run': LongRun,
  'split-bet': SplitBet,
  'two-averages': TwoAverages,
  'skill-or-luck': SkillOrLuck,
  waiting: Waiting,
  rare: Rare,
  area: AreaTry,
  inverse: Inverse,
  'payoff-lump': PayoffLump,
  waits: Waits,
  bell: Bell,
  gamma: Gamma,
  lognormal: Lognormal,
  share: SharePrice,
  'average-payoff': AveragePayoff,
};
