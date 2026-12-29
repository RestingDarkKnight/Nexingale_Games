/** The things to try in part 6. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';
import { seeded } from '@/journeys/maths';

import { EX, callAt } from '../black-scholes/maths';
import { Bars } from '../course/bars';
import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import { Plane, type XY } from '../several-variables/plane';
import {
  N,
  RATINGS,
  callDraws,
  congruential,
  endsAt,
  normalDraws,
  powerOf,
  queueWait,
  reaches,
  touches,
  walk,
} from './maths';

const fix = (x: number, d: number) => x.toFixed(d).replace('-', '−');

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

const mean = (x: readonly number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const spread = (x: readonly number[]) => {
  const m = mean(x);
  return Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / x.length);
};

function Walks() {
  const [n, setN] = useState(100);
  const [seed, again] = useSeed('Walk again');
  const paths = useMemo(() => [0, 1, 2].map((j) => walk(n, seed * 10 + j)), [n, seed]);
  const pts = (x: readonly number[]) => x.map((v, i): Pt => [i, v]);
  const edge = (s: number) => curve(0, n, (x) => s * 2 * Math.sqrt(x), 60);
  const top = 3.4 * Math.sqrt(n);
  return (
    <Try title="Simulate random walks">
      <Chart
        title={`${n} steps`}
        series={[
          { name: 'Walk 1', points: pts(paths[0] ?? []), tone: 'main' },
          { name: 'Walk 2', points: pts(paths[1] ?? []), tone: 'other' },
          { name: 'Walk 3', points: pts(paths[2] ?? []), tone: 'loss' },
          { name: '±2√n', points: edge(1), tone: 'quiet', dash: true },
          { name: 'Lower edge', points: edge(-1), tone: 'quiet', dash: true },
        ]}
        x={[0, n]}
        y={[-top, top]}
        xLabel="Steps"
        showY={(v) => fix(v, 0)}
      />
      <Slider
        label="Steps"
        shown={String(n)}
        min={20}
        max={2000}
        step={20}
        value={n}
        onChange={setN}
      />
      <Facts
        rows={[
          ['Typical distance at the end, √n', Math.sqrt(n).toFixed(1)],
          ['Chance to end exactly at zero', pc(endsAt(n, 0), 1)],
        ]}
      />
      {again}
    </Try>
  );
}

function Arcsine() {
  const [seed, again] = useSeed('Another 2000 games');
  const bins = useMemo(() => {
    const u = seeded(seed);
    const out = new Array<number>(10).fill(0);
    for (let g = 0; g < 2000; g++) {
      let [s, up] = [0, 0];
      for (let i = 0; i < 400; i++) {
        const before = s;
        s += u() < 0.5 ? 1 : -1;
        if (s + before > 0) up++;
      }
      const k = Math.min(Math.floor(up / 40), 9);
      out[k] = (out[k] ?? 0) + 1 / 2000;
    }
    return out;
  }, [seed]);
  return (
    <Try title="Explore the arcsine law">
      <Bars
        title="2000 games of 400 tosses. Bar 0 is up to 10% of the time, bar 9 is 90% and more"
        values={bins}
        show={(v) => pc(v, 0)}
        lit={(k) => k === 0 || k === 9}
      />
      <Facts
        rows={[
          ['One player leads 90% of the time or more', pc((bins[0] ?? 0) + (bins[9] ?? 0), 0)],
          ['Theory', '41%'],
        ]}
      />
      {again}
    </Try>
  );
}

/** A walk of n steps that touches a well before the end, and the step at which it does. */
function touching(n: number, a: number, seed: number) {
  for (let k = seed * 100; k < seed * 100 + 99; k++) {
    const x = walk(n, k);
    const i = x.indexOf(a);
    if (i > 0 && i < 0.7 * n && x[n] !== a) return { x, i };
  }
  return { x: walk(n, seed), i: n };
}

function Passage() {
  const [a, setA] = useState(6);
  const [seed, again] = useSeed('Another path', 3);
  const n = 100;
  const found = useMemo(() => touching(n, a, seed), [a, seed]);
  const above = Array.from({ length: n }, (_, i) => a + 1 + i).reduce(
    (s, b) => s + endsAt(n, b),
    0,
  );
  return (
    <Try title="Explore the reflection principle">
      <Chart
        title={`A walk of ${n} steps and its mirror image after the first touch`}
        series={[
          { name: 'Path', points: found.x.map((v, i): Pt => [i, v]), tone: 'main' },
          {
            name: 'Mirror image',
            points: found.x.slice(found.i).map((v, i): Pt => [found.i + i, 2 * a - v]),
            tone: 'other',
          },
          {
            name: 'Level',
            points: [
              [0, a],
              [n, a],
            ],
            tone: 'loss',
            dash: true,
          },
        ]}
        x={[0, n]}
        y={[-30, 40]}
        xLabel="Steps"
        showY={(v) => fix(v, 0)}
      />
      <Slider label="Level" shown={String(a)} min={1} max={25} value={a} onChange={setA} />
      <Facts
        rows={[
          ['Chance to end above the level', pc(above, 1)],
          ['Chance to end exactly on it', pc(endsAt(n, a), 1)],
          ['Chance to touch it: twice the first, plus the second', pc(touches(n, a), 1)],
        ]}
      />
      {again}
    </Try>
  );
}

function Ratings() {
  const [years, setYears] = useState(5);
  const p = powerOf(RATINGS, years);
  const line = (i: number) =>
    Array.from({ length: 31 }, (_, n): Pt => [n, 100 * (powerOf(RATINGS, n)[i]?.[2] ?? 0)]);
  return (
    <Try title="Powers of a transition matrix">
      <Chart
        title="Defaulted by then, in %"
        series={[
          { name: 'Good at the start', points: line(0), tone: 'main' },
          { name: 'Weak at the start', points: line(1), tone: 'loss' },
        ]}
        x={[0, 30]}
        y={[0, 100]}
        xLabel="Years"
        showY={(v) => `${v.toFixed(0)}%`}
        mark={{ x: years, label: 'you' }}
      />
      <Slider
        label="Years"
        shown={String(years)}
        min={1}
        max={30}
        value={years}
        onChange={setYears}
      />
      <Facts
        rows={['Good', 'Weak'].map(
          (n, i) =>
            [
              `${n} becomes good / weak / default`,
              (p[i] ?? []).map((v) => pc(v, 0)).join(' / '),
            ] as const,
        )}
      />
    </Try>
  );
}

function Regimes() {
  const [a, setA] = useState(5);
  const [b, setB] = useState(20);
  const [seed, again] = useSeed('Another 500 days');
  const [pa, pb] = [a / 100, b / 100];
  const days = useMemo(() => {
    const u = seeded(seed);
    const z = normalDraws(500, seed + 40);
    const out: { wild: boolean; r: number }[] = [];
    let wild = false;
    for (const x of z) {
      wild = wild ? u() >= pb : u() < pa;
      out.push({ wild, r: (wild ? 2.5 : 0.8) * x });
    }
    return out;
  }, [pa, pb, seed]);
  const w = pa / (pa + pb);
  return (
    <Try title="Simulate a two-state volatility chain">
      <Chart
        title="Daily returns, in %"
        series={[
          { name: 'Return', points: days.map((d, i): Pt => [i, d.r]), tone: 'main' },
          {
            name: 'Wild spell',
            points: days.map((d, i): Pt => [i, d.wild ? -8 : -9]),
            tone: 'loss',
          },
        ]}
        x={[0, 500]}
        y={[-9, 9]}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <Controls>
        <Slider
          label="Calm turns wild, a day"
          shown={`${a}%`}
          min={1}
          max={50}
          value={a}
          onChange={setA}
        />
        <Slider
          label="Wild turns calm, a day"
          shown={`${b}%`}
          min={1}
          max={50}
          value={b}
          onChange={setB}
        />
      </Controls>
      <Facts
        rows={[
          ['Wild days here', pc(days.filter((d) => d.wild).length / 500, 0)],
          ['Wild days in the long run', pc(w, 0)],
          ['A wild spell lasts, on average', `${(1 / pb).toFixed(1)} days`],
          ['Long-run volatility', `${Math.sqrt((1 - w) * 0.64 + w * 6.25).toFixed(2)}%`],
        ]}
      />
      {again}
    </Try>
  );
}

function Queue() {
  const [load, setLoad] = useState(80);
  const [seed, again] = useSeed('Run it again');
  const rho = load / 100;
  const pts = useMemo(() => {
    const u = seeded(seed);
    let [time, n] = [0, 0];
    const out: Pt[] = [[0, 0]];
    while (time < 300) {
      const rate = rho + (n > 0 ? 1 : 0);
      time -= Math.log(1 - u()) / rate;
      const next = u() * rate < rho ? n + 1 : n - 1;
      out.push([Math.min(time, 300), n], [Math.min(time, 300), next]);
      n = next;
    }
    return out;
  }, [rho, seed]);
  return (
    <Try title="Queue length and utilisation">
      <Chart
        title="Orders waiting"
        series={[{ name: 'In the queue', points: pts, tone: 'main', fill: true }]}
        x={[0, 300]}
        y={[0, Math.max(10, ...pts.map((p) => p[1])) * 1.05]}
        xLabel="Time, in mean service times"
        showY={(v) => v.toFixed(0)}
      />
      <Slider label="Load" shown={`${load}%`} min={10} max={98} value={load} onChange={setLoad} />
      <Facts
        rows={[
          ['Mean number waiting or served', (rho / (1 - rho)).toFixed(1)],
          ['Mean time, in service times', (1 / (1 - rho)).toFixed(1)],
          ['Chance of ten or more', pc(rho ** 10, 1)],
          [
            'Tenth in line, if 1 in 5 ahead cancels per service time',
            queueWait(10, 1, 0.2).toFixed(1),
          ],
        ]}
      />
      {again}
    </Try>
  );
}

function Arrivals() {
  const [buys, setBuys] = useState(3);
  const [sells, setSells] = useState(2);
  const [seed, again] = useSeed('Another ten seconds');
  const rows = useMemo(() => {
    const times = (rate: number, s: number) => {
      const u = seeded(s);
      const out: number[] = [];
      for (let time = -Math.log(1 - u()) / rate; time < 10; time -= Math.log(1 - u()) / rate)
        out.push(time);
      return out;
    };
    return [times(buys, seed * 2), times(sells, seed * 2 + 1)] as const;
  }, [buys, sells, seed]);
  const ink = ['var(--color-accent)', 'var(--color-ask)'];
  return (
    <Try title="Merge two Poisson processes">
      <svg
        viewBox="0 0 400 120"
        className="block w-full"
        role="img"
        aria-label={`${rows[0].length} buys and ${rows[1].length} sells in ten seconds`}
      >
        {[20, 60, 100].map((y) => (
          <line key={y} x1="0" x2="400" y1={y} y2={y} stroke="var(--color-line-strong)" />
        ))}
        {rows.map((r, k) =>
          r.map((time) => (
            <g key={`${k}-${time}`} stroke={ink[k]} strokeWidth="3">
              <line x1={time * 40} x2={time * 40} y1={11 + 40 * k} y2={29 + 40 * k} />
              <line x1={time * 40} x2={time * 40} y1="91" y2="109" />
            </g>
          )),
        )}
      </svg>
      <p className="text-sm text-muted">Buys, sells, and both together, over ten seconds.</p>
      <Controls>
        <Slider
          label="Buys a second"
          shown={buys.toFixed(1)}
          min={0.5}
          max={6}
          step={0.5}
          value={buys}
          onChange={setBuys}
        />
        <Slider
          label="Sells a second"
          shown={sells.toFixed(1)}
          min={0.5}
          max={6}
          step={0.5}
          value={sells}
          onChange={setSells}
        />
      </Controls>
      <Facts
        rows={[
          [
            'Trades here, and expected',
            `${rows[0].length + rows[1].length}, ${(10 * (buys + sells)).toFixed(0)}`,
          ],
          ['The next one is a buy with chance', pc(buys / (buys + sells), 0)],
          ['Mean gap between trades', `${(1 / (buys + sells)).toFixed(2)} s`],
        ]}
      />
      {again}
    </Try>
  );
}

const SYSTEMS = {
  flat: 'Always 1',
  double: 'Double on a loss',
  stop: 'Stop at +5',
  press: 'Double on a win',
} as const;
type System = keyof typeof SYSTEMS;

function Systems() {
  const [kind, setKind] = useState<System>('double');
  const [seed, again] = useSeed('Another 5000 players');
  const ends = useMemo(() => {
    const u = seeded(seed);
    return Array.from({ length: 5000 }, () => {
      let [money, stake] = [0, 1];
      for (let i = 0; i < 60; i++) {
        if (kind === 'stop' && money >= 5) break;
        const win = u() < 0.5;
        money += win ? stake : -stake;
        if (kind === 'double') stake = win ? 1 : Math.min(stake * 2, 64);
        if (kind === 'press') stake = win ? Math.min(stake * 2, 64) : 1;
      }
      return money;
    });
  }, [kind, seed]);
  const sorted = [...ends].sort((a, b) => a - b);
  const at = (q: number) => sorted[Math.floor(q * 4999)] ?? 0;
  return (
    <Try title="Test a betting strategy on a martingale">
      <Segmented
        label="Stake (at most 64)"
        value={kind}
        onChange={setKind}
        options={(Object.keys(SYSTEMS) as System[]).map((value) => ({
          value,
          label: SYSTEMS[value],
        }))}
      />
      <Facts
        rows={[
          ['Players who end ahead', pc(ends.filter((x) => x > 0).length / 5000, 0)],
          ['Middle result', fix(at(0.5), 0)],
          ['Worst 1% lose at least', fix(-at(0.01), 0)],
          ['Best 1% gain at least', fix(at(0.99), 0)],
          [
            'Average result',
            `${fix(mean(ends), 2)} ± ${(spread(ends) / Math.sqrt(5000)).toFixed(2)}`,
          ],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        5000 players, 60 rounds each. The shape changes. The average stays zero, within its error.
      </p>
    </Try>
  );
}

function Exit() {
  const [a, setA] = useState(20);
  const [b, setB] = useState(20);
  const [edge, setEdge] = useState(0);
  const p = 0.5 + edge / 200;
  const q = (x: number) => 100 * reaches(a, b, 0.5 + x / 200);
  return (
    <Try title="Probability of target before stop">
      <Chart
        title="Chance to reach the target first, in %"
        series={[{ name: 'Target first', points: curve(-10, 10, q, 80), tone: 'main', fill: true }]}
        x={[-10, 10]}
        y={[0, 100]}
        xLabel="Edge per step, in %"
        showX={(v) => fix(v, 0)}
        showY={(v) => `${v.toFixed(0)}%`}
        mark={{ x: edge, label: 'you' }}
      />
      <Slider
        label="Edge per step"
        shown={`${fix(edge, 1)}%`}
        min={-10}
        max={10}
        step={0.5}
        value={edge}
        onChange={setEdge}
      />
      <Controls>
        <Slider
          label="Stop, steps below"
          shown={String(a)}
          min={1}
          max={100}
          value={a}
          onChange={setA}
        />
        <Slider
          label="Target, steps above"
          shown={String(b)}
          min={1}
          max={100}
          value={b}
          onChange={setB}
        />
      </Controls>
      <Facts
        rows={[
          ['Target first', pc(reaches(a, b, p), 1)],
          ['Average result, in steps', fix(reaches(a, b, p) * (a + b) - a, 1)],
        ]}
      />
    </Try>
  );
}

const MAKERS = {
  tiny: { label: 'Tiny', a: 65, c: 1, m: 1024 },
  poor: { label: 'Badly chosen', a: 5, c: 3, m: 65536 },
  good: { label: 'Well chosen', a: 1664525, c: 1013904223, m: 4294967296 },
} as const;
type Maker = keyof typeof MAKERS;

function Lattice() {
  const [kind, setKind] = useState<Maker>('poor');
  const { a, c, m } = MAKERS[kind];
  const u = congruential(a, c, m, 7, 1201);
  return (
    <Try title="Test a random number generator">
      <Segmented
        label="Generator"
        value={kind}
        onChange={setKind}
        options={(Object.keys(MAKERS) as Maker[]).map((value) => ({
          value,
          label: MAKERS[value].label,
        }))}
      />
      <Plane
        title="Each number against the next one"
        points={u.slice(1).map((v, i): XY => [u[i] ?? 0, v])}
        range={[0, 1]}
        xName="This one"
        yName="The next"
      />
      <Facts
        rows={[
          ['a, c, m', `${a}, ${c}, ${m}`],
          ['Average (should be 0.5)', mean(u).toFixed(3)],
        ]}
      />
      <p className="text-sm text-muted">
        All three pass the test of the average. Only a picture of pairs gives the bad ones away.
      </p>
    </Try>
  );
}

function Reject() {
  const [c, setC] = useState(1.32);
  const [seed, again] = useSeed('Throw again');
  const f = (x: number) => Math.sqrt(2 / Math.PI) * Math.exp((-x * x) / 2);
  const darts = useMemo(() => {
    const u = seeded(seed);
    return Array.from({ length: 700 }, (): XY => {
      const x = -Math.log(1 - u());
      return [x, u() * c * Math.exp(-x)];
    });
  }, [c, seed]);
  const kept = darts.filter(([x, y]) => y <= f(x)).length;
  return (
    <Try title="Explore rejection sampling">
      <Plane
        title="Yellow darts lie under the half normal and are kept"
        points={darts.map(([x, y]) => [x / 4, y / 2.05])}
        range={[0, 1]}
        xName="x, from 0 to 4"
        yName="Height"
        lit={([x, y]) => y * 2.05 <= f(x * 4)}
        lines={curve(0, 4, f, 40).flatMap(([x, y], i, all) => {
          const next = all[i + 1];
          return next
            ? [{ from: [x / 4, y / 2.05] as const, to: [next[0] / 4, next[1] / 2.05] as const }]
            : [];
        })}
      />
      <Slider
        label="c"
        shown={c.toFixed(2)}
        min={1.32}
        max={2}
        step={0.01}
        value={c}
        onChange={setC}
      />
      <Facts
        rows={[
          ['Kept', pc(kept / 700, 0)],
          ['Theory, 1/c', pc(1 / c, 0)],
        ]}
      />
      {again}
    </Try>
  );
}

function McCall() {
  const [k, setK] = useState<number>(100);
  const [seed, again] = useSeed('New futures');
  const truth = callAt({ ...EX, k });
  const pts = useMemo(() => {
    const pays = callDraws({ ...EX, k }, normalDraws(20_000, seed)).map((d) => d.pay);
    const out: (readonly [number, number, number, number])[] = [];
    let [s, s2] = [0, 0];
    for (const [i, v] of pays.entries()) {
      s += v;
      s2 += v * v;
      const n = i + 1;
      if (n >= 100 && n % 100 === 0) {
        const m = s / n;
        out.push([n, m, 1.96 * Math.sqrt((s2 / n - m * m) / n), Math.sqrt(s2 / n - m * m)]);
      }
    }
    return out;
  }, [k, seed]);
  const last = pts[pts.length - 1] ?? [0, 0, 0, 0];
  return (
    <Try title="Monte Carlo price of a call">
      <Chart
        title="Estimate so far"
        series={[
          { name: 'Simulation', points: pts.map(([n, m]): Pt => [n, m]), tone: 'main' },
          {
            name: 'Black–Scholes',
            points: [
              [100, truth],
              [20_000, truth],
            ],
            tone: 'other',
            dash: true,
          },
        ]}
        band={{ name: '95% range', points: pts.map(([n, m, e]) => [n, m - e, m + e] as const) }}
        x={[100, 20_000]}
        y={[Math.max(truth - 3, 0), truth + 3]}
        logX
        xLabel="Paths"
        showX={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)))}
        showY={(v) => v.toFixed(0)}
      />
      <Slider
        label="Strike"
        shown={String(k)}
        min={70}
        max={150}
        step={5}
        value={k}
        onChange={setK}
      />
      <Facts
        rows={[
          ['Simulation, 20,000 paths', `${last[1].toFixed(3)} ± ${last[2].toFixed(3)}`],
          ['Black–Scholes', truth.toFixed(3)],
          ['Paths for an error of 0.01', Math.round((last[3] / 0.01) ** 2).toLocaleString('en-IN')],
        ]}
      />
      {again}
    </Try>
  );
}

function Tricks() {
  const [k, setK] = useState<number>(100);
  const [seed, again] = useSeed('New draws');
  const rows = useMemo(() => {
    const deal = { ...EX, k };
    const z = normalDraws(8000, seed);
    const plain = callDraws(deal, z);
    const back = callDraws(
      deal,
      z.map((x) => -x),
    );
    const pays = plain.map((d) => d.pay);
    const pairs = plain.map((d, i) => (d.pay + (back[i]?.pay ?? 0)) / 2);
    const [mp, me] = [mean(pays), mean(plain.map((d) => d.end))];
    const cov = mean(plain.map((d) => (d.pay - mp) * (d.end - me)));
    const b = cov / spread(plain.map((d) => d.end)) ** 2;
    const fixed = plain.map((d) => d.pay - b * (d.end - EX.s));
    const v = spread(pays) ** 2;
    return [
      ['Plain', mp, 1],
      ['Mirror draws', mean(pairs), v / (2 * spread(pairs) ** 2)],
      ['Share as control', mean(fixed), v / spread(fixed) ** 2],
    ] as const;
  }, [k, seed]);
  return (
    <Try title="Compare variance reduction methods">
      <Slider
        label="Strike"
        shown={String(k)}
        min={60}
        max={140}
        step={5}
        value={k}
        onChange={setK}
      />
      <Facts
        rows={[
          ...rows.map(
            ([n, m, w]) => [n, `${m.toFixed(2)}, each path worth ${w.toFixed(1)}`] as const,
          ),
          ['Black–Scholes', callAt({ ...EX, k }).toFixed(2)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        A pair is counted as two paths. Both tricks shine for low strikes, where the payoff is
        nearly a straight line, and fade for high ones. At {k} the call ends in the money with
        chance {pc(N((Math.log(EX.s / k) + EX.r - EX.vol ** 2 / 2) / EX.vol), 0)}.
      </p>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  walks: Walks,
  arcsine: Arcsine,
  passage: Passage,
  ratings: Ratings,
  regimes: Regimes,
  queue: Queue,
  arrivals: Arrivals,
  systems: Systems,
  exit: Exit,
  lattice: Lattice,
  reject: Reject,
  'mc-call': McCall,
  tricks: Tricks,
};
