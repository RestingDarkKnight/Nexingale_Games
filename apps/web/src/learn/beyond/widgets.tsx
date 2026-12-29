/** The things to try in part 13. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import {
  EX,
  HESTON,
  N,
  basket,
  bellWave,
  callAt,
  cosCall,
  downOut,
  exchange,
  hestonCall,
  hestonPath,
  impliedVol,
  jumpPrice,
  jumpWave,
  softer,
  spreadVol,
  type Heston,
} from './maths';
import {
  CIR,
  VASICEK,
  bachelier,
  black,
  cirBond,
  hagan,
  hjmDrift,
  sabrDensity,
  shortPath,
  vasicekBond,
  yieldOf,
} from './rates';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const percent = (v: number) => `${fix(v, 0)}%`;
const percent1 = (v: number) => `${fix(v, 1)}%`;
const FLAT = { s: 100, k: 100, r: 0, t: 1 };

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

function JumpView() {
  const [rate, setRate] = useState(5);
  const [size, setSize] = useState(-15);
  const jump = { rate: rate / 10, size: size / 100, spread: 0.1 };
  const smile = (time: number) =>
    curve(
      75,
      125,
      (k) => {
        const d = { ...FLAT, k, t: time };
        return 100 * impliedVol(jumpPrice({ ...d, vol: 0.2 }, jump), d);
      },
      25,
    ).filter(([, v]) => Number.isFinite(v));
  const month = smile(1 / 12);
  const year = smile(1);
  const log = Math.log(1 + jump.size) - 0.005;
  return (
    <Try title="Explore the jump-diffusion smile">
      <Chart
        title="Implied volatility, with 20% between the jumps"
        series={[
          { name: 'One year', points: year, tone: 'other', dash: true },
          { name: 'One month', points: month, tone: 'main' },
        ]}
        x={[75, 125]}
        y={[15, 65]}
        xLabel="Strike"
        showY={percent}
      />
      <Controls>
        <Slider
          label="Jumps per year"
          shown={(rate / 10).toFixed(1)}
          min={0}
          max={30}
          value={rate}
          onChange={setRate}
        />
        <Slider
          label="Mean jump"
          shown={`${fix(size, 0)}%`}
          min={-30}
          max={30}
          value={size}
          onChange={setSize}
        />
      </Controls>
      <Facts
        rows={[
          ['Drift between jumps, with zero rates', pc(-jump.rate * jump.size, 1)],
          ['Total volatility', pc(Math.sqrt(0.04 + jump.rate * (log * log + 0.01)), 1)],
          ['One-year call at 100', jumpPrice({ ...FLAT, vol: 0.2 }, jump).toFixed(2)],
          ['Without jumps', callAt({ ...FLAT, vol: 0.2 }).toFixed(2)],
        ]}
      />
    </Try>
  );
}

function HestonView() {
  const [corr, setCorr] = useState(-70);
  const [wild, setWild] = useState(50);
  const [now, setNow] = useState(20);
  const [months, setMonths] = useState(3);
  const [seed, again] = useSeed('Another year', 3);
  const h: Heston = {
    ...HESTON,
    corr: corr / 100,
    wild: Math.max(wild, 1) / 100,
    v0: (now / 100) ** 2,
  };
  const time = months / 12;
  const width = 2.2 * Math.max(now / 100, 0.2) * Math.sqrt(time);
  const lo = Math.max(70, Math.round(100 * Math.exp(-width)));
  const hi = Math.min(130, Math.round(100 * Math.exp(width)));
  const smile = curve(
    lo,
    hi,
    (k) => 100 * impliedVol(hestonCall({ ...FLAT, k, t: time }, h), { ...FLAT, k, t: time }),
    24,
  ).filter(([, v]) => Number.isFinite(v));
  const path = useMemo(
    () =>
      hestonPath(
        { ...HESTON, corr: corr / 100, wild: Math.max(wild, 1) / 100, v0: (now / 100) ** 2 },
        252,
        seed,
      ),
    [corr, wild, now, seed],
  );
  return (
    <Try title="Explore the Heston smile">
      <Chart
        title={`Implied volatility, ${months} months`}
        series={[{ name: 'Smile', points: smile, tone: 'main' }]}
        x={[70, 130]}
        y={[0, 60]}
        xLabel="Strike"
        showY={percent}
      />
      <Chart
        title="One year: the volatility, and the share less 100"
        series={[
          {
            name: 'Volatility',
            points: path.map((p, i): Pt => [i, 100 * p.vol]),
            tone: 'other',
          },
          { name: 'Share', points: path.map((p, i): Pt => [i, p.s - 100]), tone: 'main' },
        ]}
        x={[0, 252]}
        y={[-60, 70]}
        xLabel="Day"
        showY={(v) => fix(v, 0)}
      />
      <Controls>
        <Slider
          label="Correlation"
          shown={fix(corr / 100, 2)}
          min={-95}
          max={95}
          value={corr}
          onChange={setCorr}
        />
        <Slider
          label="Volatility of volatility"
          shown={(wild / 100).toFixed(2)}
          min={0}
          max={120}
          value={wild}
          onChange={setWild}
        />
        <Slider
          label="Volatility today"
          shown={`${now}%`}
          min={10}
          max={50}
          value={now}
          onChange={setNow}
        />
        <Slider
          label="Months"
          shown={String(months)}
          min={1}
          max={24}
          value={months}
          onChange={setMonths}
        />
      </Controls>
      {again}
      <p className="text-sm text-muted">
        In the long run volatility returns to 20%, with half of the way done in four months.
      </p>
    </Try>
  );
}

const MODELS = {
  bell: { label: 'Black–Scholes', wave: bellWave(0.05, 0.2, 1) },
  jumps: {
    label: 'Merton',
    wave: jumpWave(0.05, 0.2, 1, { rate: 0.5, size: -0.15, spread: 0.1 }),
  },
} as const;
type Model = keyof typeof MODELS;
const HALF = 2;

function Cosine() {
  const [model, setModel] = useState<Model>('bell');
  const [terms, setTerms] = useState(8);
  const { wave } = MODELS[model];
  const density = (count: number) =>
    curve(
      -1,
      1,
      (x) => {
        let sum = 0;
        for (let n = 0; n < count; n++) {
          const w = (n * Math.PI) / (2 * HALF);
          const [re, im] = wave(w);
          const front = re * Math.cos(w * HALF) - im * Math.sin(w * HALF);
          sum += (n === 0 ? 0.5 : 1) * front * Math.cos(w * (x + HALF));
        }
        return sum / HALF;
      },
      120,
    );
  const price = cosCall(wave, EX, HALF, terms);
  const truth = cosCall(wave, EX, HALF, 300);
  return (
    <Try title="Approximate a density with cosines">
      <Segmented
        label="Model"
        value={model}
        onChange={setModel}
        options={(Object.keys(MODELS) as Model[]).map((value) => ({
          value,
          label: MODELS[value].label,
        }))}
      />
      <Chart
        title="Density of the yearly log return"
        series={[
          { name: 'Exact', points: density(200), tone: 'quiet', dash: true },
          { name: `${terms} terms`, points: density(terms), tone: 'main' },
        ]}
        x={[-1, 1]}
        y={[-0.5, 2.5]}
        xLabel="Log return"
        showX={(v) => fix(v, 1)}
        showY={(v) => fix(v, 1)}
      />
      <Slider
        label="Terms"
        shown={String(terms)}
        min={1}
        max={48}
        value={terms}
        onChange={setTerms}
      />
      <Facts
        rows={[
          ['Call at 100, from these terms', fix(price, 6)],
          ['Exact', truth.toFixed(6)],
          [
            'Error',
            Math.abs(price - truth)
              .toExponential(0)
              .replace('-', '−'),
          ],
        ]}
      />
    </Try>
  );
}

function Barrier() {
  const [h, setH] = useState(90);
  const [s, setS] = useState(100);
  const [every, setEvery] = useState<'0' | '1' | '5' | '21'>('0');
  const seen = every === '0' ? h : softer(h, EX.vol, Number(every) / 252);
  const value = (x: number) => downOut({ ...EX, s: x }, seen);
  const live = s > h ? value(s) : 0;
  const plain = callAt({ ...EX, s });
  return (
    <Try title="Price a barrier option">
      <Segmented
        label="Who looks"
        value={every}
        onChange={setEvery}
        options={[
          { value: '0', label: 'Always' },
          { value: '1', label: 'Daily' },
          { value: '5', label: 'Weekly' },
          { value: '21', label: 'Monthly' },
        ]}
      />
      <Chart
        title="One-year call with strike 100"
        series={[
          {
            name: 'Down-and-out',
            points: curve(70, 130, (x) => (x > h ? value(x) : 0), 120),
            tone: 'main',
            fill: true,
          },
          {
            name: 'Plain',
            points: curve(70, 130, (x) => callAt({ ...EX, s: x }), 60),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[70, 130]}
        y={[0, 40]}
        xLabel="Share price today"
        showY={(v) => v.toFixed(0)}
        mark={{ x: s, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Share price"
          shown={String(s)}
          min={70}
          max={130}
          value={s}
          onChange={setS}
        />
        <Slider label="Barrier" shown={String(h)} min={70} max={100} value={h} onChange={setH} />
      </Controls>
      <Facts
        rows={[
          ['Down-and-out call', live.toFixed(2)],
          ['Down-and-in call', (plain - live).toFixed(2)],
          ['Plain call', plain.toFixed(2)],
          ['Mirror image of the share', ((h * h) / s).toFixed(1)],
        ]}
      />
    </Try>
  );
}

function Basket() {
  const [corr, setCorr] = useState(20);
  const [vol, setVol] = useState(30);
  const v = vol / 100;
  const at = (c: number) => basket(100, v, c / 100, 1);
  return (
    <Try title="Basket options and correlation">
      <Chart
        title="One-year call on the mean of two shares"
        series={[
          { name: 'Basket', points: curve(-95, 100, at, 40), tone: 'main', fill: true },
          {
            name: 'Two single calls, half each',
            points: [
              [-95, at(100)],
              [100, at(100)],
            ],
            tone: 'other',
            dash: true,
          },
        ]}
        x={[-95, 100]}
        y={[0, 25]}
        xLabel="Correlation in %"
        showX={(c) => fix(c, 0)}
        showY={(c) => c.toFixed(0)}
        mark={{ x: corr, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Correlation"
          shown={fix(corr / 100, 2)}
          min={-95}
          max={100}
          value={corr}
          onChange={setCorr}
        />
        <Slider
          label="Volatility of each"
          shown={`${vol}%`}
          min={10}
          max={60}
          value={vol}
          onChange={setVol}
        />
      </Controls>
      <Facts
        rows={[
          ['Call on the basket', at(corr).toFixed(2)],
          ['Two single calls', at(100).toFixed(2)],
          ['What you save', pc(1 - at(corr) / at(100), 0)],
        ]}
      />
    </Try>
  );
}

function Exchange() {
  const [corr, setCorr] = useState(50);
  const [v1, setV1] = useState(30);
  const [v2, setV2] = useState(20);
  const at = (c: number) => exchange(100, 100, v1 / 100, v2 / 100, c / 100, 1);
  const sigma = spreadVol(v1 / 100, v2 / 100, corr / 100);
  return (
    <Try title="Price an exchange option">
      <Chart
        title="Right to swap one share for the other, both at 100"
        series={[
          { name: 'Price', points: curve(-100, 99, (c) => at(c), 60), tone: 'main', fill: true },
        ]}
        x={[-100, 100]}
        y={[0, 40]}
        xLabel="Correlation in %"
        showX={(c) => fix(c, 0)}
        showY={(c) => c.toFixed(0)}
        mark={{ x: corr, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Correlation"
          shown={fix(corr / 100, 2)}
          min={-100}
          max={99}
          value={corr}
          onChange={setCorr}
        />
        <Slider
          label="Volatility of share 1"
          shown={`${v1}%`}
          min={5}
          max={60}
          value={v1}
          onChange={setV1}
        />
        <Slider
          label="Volatility of share 2"
          shown={`${v2}%`}
          min={5}
          max={60}
          value={v2}
          onChange={setV2}
        />
      </Controls>
      <Facts
        rows={[
          ['Volatility of the ratio', pc(sigma, 1)],
          ['Price of the swap right', at(corr).toFixed(2)],
          ['Price of “the better of two”', (100 + at(corr)).toFixed(2)],
          ['Chance that you swap, counted in share 2', pc(N(-sigma / 2), 0)],
        ]}
      />
    </Try>
  );
}

function ShortRate() {
  const [kind, setKind] = useState<'vasicek' | 'cir'>('vasicek');
  const [r0, setR0] = useState(30);
  const [speed, setSpeed] = useState(30);
  const [vol, setVol] = useState(100);
  const [seed, again] = useSeed('Other paths', 5);
  const base = kind === 'cir' ? CIR : VASICEK;
  const m = useMemo(
    () => ({ ...base, speed: speed / 100, vol: (base.vol * vol) / 100 }),
    [base, speed, vol],
  );
  const bond = kind === 'cir' ? cirBond : vasicekBond;
  const start = r0 / 1000;
  const paths = useMemo(
    () => [0, 1, 2].map((i) => shortPath(m, kind, start, 10, 10 * seed + i)),
    [m, kind, start, seed],
  );
  const all = paths.flat();
  const tones = ['main', 'other', 'loss'] as const;
  return (
    <Try title="Simulate the Vasicek model">
      <Segmented
        label="Model"
        value={kind}
        onChange={setKind}
        options={[
          { value: 'vasicek', label: 'Vasicek' },
          { value: 'cir', label: 'CIR' },
        ]}
      />
      <Chart
        title="Three possible futures of the short rate"
        series={paths.map((p, i) => ({
          name: `Path ${i + 1}`,
          points: p.map((v, j): Pt => [j / 52, 100 * v]),
          tone: tones[i] ?? 'main',
        }))}
        x={[0, 10]}
        y={[Math.min(0, 100 * Math.min(...all)) - 0.5, Math.max(10, 100 * Math.max(...all))]}
        xLabel="Years"
        showY={percent}
      />
      <Chart
        title="The yield curve today"
        series={[
          {
            name: 'Yield',
            points: curve(0.25, 30, (tau) => 100 * yieldOf(bond(start, tau, m), tau), 60),
            tone: 'main',
          },
        ]}
        x={[0, 30]}
        y={[0, 12]}
        xLabel="Years to maturity"
        showY={percent}
      />
      <Controls>
        <Slider
          label="Short rate today"
          shown={`${(r0 / 10).toFixed(1)}%`}
          min={5}
          max={120}
          value={r0}
          onChange={setR0}
        />
        <Slider
          label="Pull"
          shown={(speed / 100).toFixed(2)}
          min={5}
          max={150}
          value={speed}
          onChange={setSpeed}
        />
        <Slider label="Noise" shown={`${vol}%`} min={20} max={300} value={vol} onChange={setVol} />
      </Controls>
      {again}
      <p className="text-sm text-muted">
        The home level is 6%. Start above it and the curve turns upside down.
      </p>
    </Try>
  );
}

function CurveView() {
  const [a, setA] = useState(10);
  const [vol, setVol] = useState(10);
  const [shock, setShock] = useState(-10);
  const fade = a / 100;
  const s = vol / 1000;
  const today = (tau: number) => 0.05 + 0.02 * (1 - Math.exp(-tau / 6));
  const after = (tau: number) =>
    today(tau + 1) + hjmDrift(s, fade, tau + 0.5) + ((s * shock) / 10) * Math.exp(-fade * tau);
  return (
    <Try title="Simulate a forward curve">
      <Chart
        title="Forward rates, against the time to go"
        series={[
          { name: 'Today', points: curve(0, 30, (x) => 100 * today(x)), tone: 'quiet', dash: true },
          { name: 'In one year', points: curve(0, 29, (x) => 100 * after(x)), tone: 'main' },
        ]}
        x={[0, 30]}
        y={[1, 11]}
        xLabel="Years"
        showY={percent}
      />
      <Chart
        title="The drift that no free money demands, in basis points a year"
        series={[
          {
            name: 'Drift',
            points: curve(0, 30, (x) => 10_000 * hjmDrift(s, fade, x)),
            tone: 'other',
            fill: true,
          },
        ]}
        x={[0, 30]}
        y={[
          0,
          Math.max(
            10,
            10_500 * hjmDrift(s, fade, 30),
            10_500 * hjmDrift(s, fade, fade > 0.03 ? Math.log(2) / fade : 30),
          ),
        ]}
        xLabel="Years"
        showY={(v) => v.toFixed(0)}
      />
      <Controls>
        <Slider
          label="Volatility of short rates"
          shown={`${vol / 10}%`}
          min={2}
          max={20}
          value={vol}
          onChange={setVol}
        />
        <Slider
          label="How fast it fades with time to go"
          shown={fade.toFixed(2)}
          min={0}
          max={60}
          value={a}
          onChange={setA}
        />
        <Slider
          label="The year’s shock"
          shown={`${fix(shock / 10, 1)} deviations`}
          min={-25}
          max={25}
          value={shock}
          onChange={setShock}
        />
      </Controls>
      <Facts
        rows={[
          ['Drift for five years', `${(10_000 * hjmDrift(s, fade, 5)).toFixed(1)} bp`],
          ['Drift for thirty years', `${(10_000 * hjmDrift(s, fade, 30)).toFixed(1)} bp`],
        ]}
      />
      <p className="text-sm text-muted">
        With no fading the whole curve moves in step, and the drift for long dates grows without
        end.
      </p>
    </Try>
  );
}

function Caplet() {
  const [f, setF] = useState(60);
  const [k, setK] = useState(65);
  const [vol, setVol] = useState(20);
  const [F, K, v] = [f / 1000, k / 1000, vol / 100];
  const lakh = (x: number) =>
    (x * 0.25 * 0.93 * 1e7).toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    });
  const cap = (x: number) => 100 * black(x, K, v, 1);
  return (
    <Try title="Compare lognormal and normal caplet prices">
      <Chart
        title="Value per year of protection, in % of the loan"
        series={[
          {
            name: 'Black',
            points: curve(0.02, 0.12, cap, 50).map(([x, y]): Pt => [100 * x, y]),
            tone: 'main',
          },
          {
            name: 'Bachelier',
            points: curve(0.02, 0.12, (x) => 100 * bachelier(x, K, v * F, 1), 50).map(
              ([x, y]): Pt => [100 * x, y],
            ),
            tone: 'other',
            dash: true,
          },
        ]}
        x={[2, 12]}
        y={[0, 6]}
        xLabel="Forward rate in %"
        showX={(x) => x.toFixed(0)}
        showY={(x) => x.toFixed(1)}
        mark={{ x: f / 10, label: 'you' }}
      />
      <Controls>
        <Slider
          label="Forward rate"
          shown={`${(f / 10).toFixed(1)}%`}
          min={20}
          max={120}
          value={f}
          onChange={setF}
        />
        <Slider
          label="Cap at"
          shown={`${(k / 10).toFixed(1)}%`}
          min={30}
          max={120}
          value={k}
          onChange={setK}
        />
        <Slider
          label="Volatility"
          shown={`${vol}%`}
          min={5}
          max={60}
          value={vol}
          onChange={setVol}
        />
      </Controls>
      <Facts
        rows={[
          ['Black, one quarter on ₹1 crore', `₹${lakh(black(F, K, v, 1))}`],
          ['Bachelier, one quarter on ₹1 crore', `₹${lakh(bachelier(F, K, v * F, 1))}`],
          ['Normal volatility used', `${(10_000 * v * F).toFixed(0)} bp`],
        ]}
      />
      <p className="text-sm text-muted">
        The quarter starts in one year. Both agree at the money and part ways far from it.
      </p>
    </Try>
  );
}

function SabrView() {
  const [beta, setBeta] = useState(50);
  const [rho, setRho] = useState(-30);
  const [nu, setNu] = useState(50);
  const [f, setF] = useState(50);
  const [years, setYears] = useState(1);
  const b = beta / 100;
  // alpha keeps the level at 5% in place when beta moves.
  const m = { alpha: 0.2236 * 0.05 ** (1 - b), beta: b, rho: rho / 100, nu: Math.max(nu, 1) / 100 };
  const F = f / 1000;
  const smile = (x: number) => 100 * hagan(F, x / 100, years, m);
  const back = curve(2, 9, (x) => 100 * hagan(x / 100, x / 100, years, m), 40);
  const broken = curve(0.5, 5, (x) => sabrDensity(F, x / 100, years, m, x / 5000), 60).filter(
    ([, d]) => d < 0,
  );
  const last = broken.at(-1)?.[0];
  return (
    <Try title="Explore the SABR smile">
      <Chart
        title="Black volatility"
        series={[
          { name: 'Smile', points: curve(1, 10, smile, 60), tone: 'main' },
          { name: 'Backbone', points: back, tone: 'other', dash: true },
        ]}
        x={[1, 10]}
        y={[0, 80]}
        xLabel="Strike in %"
        showX={(x) => x.toFixed(1)}
        showY={percent}
        mark={{ x: f / 10, label: 'rate' }}
      />
      <Controls>
        <Slider
          label="Forward rate"
          shown={`${(f / 10).toFixed(1)}%`}
          min={25}
          max={85}
          value={f}
          onChange={setF}
        />
        <Slider
          label="β, how moves scale"
          shown={b.toFixed(2)}
          min={0}
          max={100}
          value={beta}
          onChange={setBeta}
        />
        <Slider
          label="ρ, the tilt"
          shown={fix(rho / 100, 2)}
          min={-90}
          max={90}
          value={rho}
          onChange={setRho}
        />
        <Slider
          label="ν, the bend"
          shown={(nu / 100).toFixed(2)}
          min={0}
          max={120}
          value={nu}
          onChange={setNu}
        />
        <Slider
          label="Years"
          shown={String(years)}
          min={1}
          max={20}
          value={years}
          onChange={setYears}
        />
      </Controls>
      <Facts
        rows={[
          ['At the money', percent1(smile(f / 10))],
          ['Free money for strikes below', last === undefined ? 'none found' : percent1(last)],
        ]}
      />
      <p className="text-sm text-muted">
        Slide the rate: the smile walks along the backbone. Only β decides where the backbone goes.
      </p>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  jumps: JumpView,
  heston: HestonView,
  cosine: Cosine,
  barrier: Barrier,
  basket: Basket,
  exchange: Exchange,
  short: ShortRate,
  curve: CurveView,
  caplet: Caplet,
  sabr: SabrView,
};
