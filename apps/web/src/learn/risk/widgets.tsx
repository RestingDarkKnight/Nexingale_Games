/** The things to try in part 14. */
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
  cdsLegs,
  coveredExposure,
  cva,
  merton,
  poolPdf,
  slice,
  sliceSpread,
  survival,
  swapExposure,
  worstShare,
} from './credit';
import {
  TERMS,
  bestOf,
  betGrowth,
  bettor,
  covariance,
  curveCov,
  drawdown,
  eigen,
  everFall,
  frontier,
  kelly,
  normalQuantile,
  record,
  ruinByDoubling,
  spiral,
  tangency,
} from './portfolio';
import {
  deltaGammaVar,
  fatEs,
  fatVar,
  kupiec,
  lossYears,
  missChance,
  normalEs,
  normalVar,
  tPdf,
} from './tails';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const percent = (v: number) => `${fix(v, 0)}%`;
const small = (v: number) => `${fix(v, 1)}%`;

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

function Spiral() {
  const [leverage, setLeverage] = useState(8);
  const [shock, setShock] = useState(3);
  const [impact, setImpact] = useState(10);
  const path = spiral(leverage, shock / 100, impact / 100, 12);
  const last = path[path.length - 1] ?? { price: 0, own: 0 };
  const calm = (impact / 100) * (leverage - 1) < 1;
  return (
    <Try title="Simulate a deleveraging spiral">
      <Chart
        title="In per cent of the start, after each round of selling"
        series={[
          { name: 'Price', points: path.map((p, i): Pt => [i, 100 * p.price]), tone: 'main' },
          { name: 'Own money', points: path.map((p, i): Pt => [i, 100 * p.own]), tone: 'loss' },
        ]}
        x={[0, 12]}
        y={[0, 100]}
        xLabel="Round"
        showY={percent}
      />
      <Controls>
        <Slider
          label="Leverage"
          shown={`${leverage} to 1`}
          min={2}
          max={25}
          value={leverage}
          onChange={setLeverage}
        />
        <Slider
          label="First fall"
          shown={`${shock}%`}
          min={1}
          max={10}
          value={shock}
          onChange={setShock}
        />
        <Slider
          label="Fall if all is sold"
          shown={`${impact}%`}
          min={0}
          max={40}
          value={impact}
          onChange={setImpact}
        />
      </Controls>
      <Facts
        rows={[
          ['Own money left', pc(last.own, 0)],
          ['Price fell by', pc(1 - last.price, 1)],
          ['Each fall against the last', `${fix((impact / 100) * (leverage - 1), 2)} times`],
          ['So the spiral', calm ? 'dies out' : 'feeds itself'],
        ]}
      />
    </Try>
  );
}

const MEANS = [0.08, 0.11, 0.14];
const VOLS = [0.12, 0.2, 0.3];

function Frontier() {
  const [link, setLink] = useState(20);
  const [bank, setBank] = useState(60);
  const [wish, setWish] = useState(110);
  const cov = covariance(VOLS, link / 100);
  const line = frontier(MEANS, cov);
  const best = tangency(MEANS, cov, bank / 1000);
  const goal = wish / 1000;
  const { mean: middle, vol: least } = line.safest;
  const steep = (line.vol(middle + 0.01) ** 2 - least ** 2) / 1e-4;
  const branch = (sign: 1 | -1) =>
    curve(least, 0.35, (v) => middle + sign * Math.sqrt((v * v - least * least) / steep)).map(
      ([v, m]): Pt => [100 * v, 100 * m],
    );
  const mix = line.weights(goal);
  return (
    <Try title="Explore the efficient frontier">
      <Chart
        title="Mean return against volatility"
        series={[
          { name: 'Efficient', points: branch(1), tone: 'main' },
          { name: 'Same risk, less return', points: branch(-1), tone: 'quiet', dash: true },
          {
            name: 'Bank and best mix',
            // The last point runs back along the line to the bank rate at zero risk.
            points: [...branch(1).map(([v]) => v), 0].map((v): Pt => [
              v,
              bank / 10 + v * best.sharpe,
            ]),
            tone: 'other',
          },
        ]}
        x={[0, 35]}
        y={[4, 18]}
        xLabel="Volatility"
        showX={percent}
        showY={percent}
        mark={{ x: 100 * line.vol(goal), label: 'Yours' }}
      />
      <Controls>
        <Slider
          label="Correlation of each pair"
          shown={fix(link / 100, 2)}
          min={-40}
          max={90}
          value={link}
          onChange={setLink}
        />
        <Slider
          label="Mean you want"
          shown={small(wish / 10)}
          min={80}
          max={150}
          value={wish}
          onChange={setWish}
        />
        <Slider
          label="Bank rate"
          shown={small(bank / 10)}
          min={0}
          max={75}
          value={bank}
          onChange={setBank}
        />
      </Controls>
      <Facts
        rows={[
          ['Your weights', mix.map((w) => pc(w)).join(', ')],
          ['Your volatility', pc(line.vol(goal), 1)],
          ['Best mix with the bank', best.weights.map((w) => pc(w)).join(', ')],
          ['Its Sharpe ratio', fix(best.sharpe, 2)],
        ]}
      />
      <p className="text-sm text-muted">
        Three shares with means 8%, 11%, 14% and volatilities 12%, 20%, 30%.
      </p>
    </Try>
  );
}

const SHAPES = ['Level', 'Slope', 'Bend'] as const;
const INK = ['main', 'other', 'loss'] as const;

function Components() {
  const [link, setLink] = useState(10);
  const parts = useMemo(() => eigen(curveCov(link / 100)), [link]);
  const total = parts.reduce((s, p) => s + p.value, 0);
  const share = (i: number) => (parts[i]?.value ?? 0) / total;
  return (
    <Try title="Principal components of a yield curve">
      <Chart
        title="A typical day of each component, in basis points"
        series={SHAPES.map((name, i) => {
          const p = parts[i] ?? { value: 0, vector: [] };
          const sign = (p.vector[0] ?? 0) < 0 ? -1 : 1;
          return {
            name,
            tone: INK[i] ?? 'main',
            points: p.vector.map((v, k): Pt => [TERMS[k] ?? 0, sign * v * Math.sqrt(p.value)]),
          };
        })}
        x={[0.25, 30]}
        y={[-6, 8]}
        xLabel="Years"
        logX
      />
      <Controls>
        <Slider
          label="How fast links fade along the curve"
          shown={fix(link / 100, 2)}
          min={2}
          max={60}
          value={link}
          onChange={setLink}
        />
      </Controls>
      <Facts
        rows={[
          ['Level explains', pc(share(0), 1)],
          ['Slope', pc(share(1), 1)],
          ['Bend', pc(share(2), 1)],
          ['Left for the other seven', pc(1 - share(0) - share(1) - share(2), 1)],
        ]}
      />
    </Try>
  );
}

const LEVELS = [
  { value: '95', label: '95%' },
  { value: '97.5', label: '97.5%' },
  { value: '99', label: '99%' },
  { value: '99.9', label: '99.9%' },
] as const;

function Tail() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]['value']>('99');
  const [nu, setNu] = useState(4);
  const p = Number(level) / 100;
  const scale = Math.sqrt((nu - 2) / nu);
  const v = fatVar(p, 1, nu);
  const pdf = (x: number) => tPdf(x / scale, nu) / scale;
  const bell = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
  return (
    <Try title="Compare VaR for normal and fat-tailed losses">
      <Segmented label="Level" options={LEVELS} value={level} onChange={setLevel} />
      <Chart
        title="The loss side of one day, in units of volatility"
        series={[
          { name: 'Normal', points: curve(1, 6, bell, 160), tone: 'other', dash: true },
          { name: 'Fat tails', points: curve(1, 6, pdf, 160), tone: 'main' },
          {
            name: 'Beyond VaR',
            points: curve(1, 6, (x) => (x >= v ? pdf(x) : 0), 160),
            tone: 'loss',
            fill: true,
          },
        ]}
        x={[1, 6]}
        y={[0, 0.25]}
        xLabel="Loss"
        mark={{ x: v, label: 'VaR' }}
      />
      <Controls>
        <Slider
          label="Degrees of freedom"
          shown={String(nu)}
          min={3}
          max={30}
          value={nu}
          onChange={setNu}
        />
      </Controls>
      <Facts
        rows={[
          ['VaR, fat tails', fix(v, 2)],
          ['VaR, normal', fix(normalVar(p, 1), 2)],
          ['ES, fat tails', fix(fatEs(p, 1, nu), 2)],
          ['ES, normal', fix(normalEs(p, 1), 2)],
        ]}
      />
    </Try>
  );
}

function BackTest() {
  const [truth, setTruth] = useState(20);
  const [seed, again] = useSeed('Another year', 4);
  const chance = truth / 1000;
  const misses = useMemo(() => {
    const u = seeded(seed);
    return Array.from({ length: 250 }, (_, i) => (u() < chance ? i : -1)).filter((i) => i >= 0);
  }, [seed, chance]);
  const n = misses.length;
  const light = n <= 4 ? 'Green' : n <= 9 ? 'Yellow' : 'Red';
  const test = kupiec(250, 0.01, n);
  const bars = Array.from(
    { length: 16 },
    (_, k) => missChance(250, chance, k) - missChance(250, chance, k + 1),
  );
  return (
    <Try title="Backtest a VaR model">
      <Bars
        title="How many misses in 250 days, for the true rate"
        values={bars}
        show={(x) => pc(x, 1)}
        lit={(k) => k === n}
      />
      <Controls>
        <Slider
          label="True chance of a miss per day"
          shown={small(truth / 10)}
          min={2}
          max={50}
          value={truth}
          onChange={setTruth}
        />
      </Controls>
      <Facts
        rows={[
          ['Misses this year', String(n)],
          ['Traffic light', light],
          [
            'Kupiec, suspicious above 3.84',
            `${fix(test, 2)}: ${test > 3.84 ? 'reject' : 'no proof'}`,
          ],
          ['Chance to leave green at this rate', pc(missChance(250, chance, 5))],
        ]}
      />
      {again}
    </Try>
  );
}

function Bend() {
  const [delta, setDelta] = useState(50);
  const [gamma, setGamma] = useState(-4);
  const s = 2;
  const f = (x: number) => delta * x + 0.5 * gamma * x * x;
  const real = Math.max(deltaGammaVar(delta, gamma, s, 0.99), 0);
  const straight = normalVar(0.99, Math.abs(delta) * s);
  return (
    <Try title="VaR of a book with gamma">
      <Chart
        title="Profit in rupees when the share moves"
        series={[
          {
            name: 'Delta only',
            points: curve(-7, 7, (x) => delta * x),
            tone: 'quiet',
            dash: true,
          },
          { name: 'With gamma', points: curve(-7, 7, f), tone: 'main' },
          { name: 'The 1% line', points: curve(-7, 7, () => -real), tone: 'loss' },
        ]}
        x={[-7, 7]}
        y={[-600, 600]}
        xLabel="Move of the share, in rupees"
      />
      <Controls>
        <Slider
          label="Delta"
          shown={fix(delta, 0)}
          min={-80}
          max={80}
          step={5}
          value={delta}
          onChange={setDelta}
        />
        <Slider
          label="Gamma"
          shown={fix(gamma, 0)}
          min={-20}
          max={20}
          value={gamma}
          onChange={setGamma}
        />
      </Controls>
      <Facts
        rows={[
          ['VaR at 99%, delta only', `₹${fix(straight, 0)}`],
          ['VaR at 99%, with the bend', `₹${fix(real, 0)}`],
        ]}
      />
      <p className="text-sm text-muted">The share moves ₹2 a day.</p>
    </Try>
  );
}

function FirmView() {
  const [assets, setAssets] = useState(115);
  const [vol, setVol] = useState(21);
  const [years, setYears] = useState(1);
  const firm = { assets, debt: 80, vol: vol / 100, r: 0.06, t: years };
  const m = merton(firm);
  return (
    <Try title="Explore the Merton model">
      <Chart
        title="Value today, in ₹ crore, for debt of 80"
        series={[
          {
            name: 'Shares',
            points: curve(30, 200, (a) => merton({ ...firm, assets: a }).equity),
            tone: 'main',
          },
          {
            name: 'Debt',
            points: curve(30, 200, (a) => merton({ ...firm, assets: a }).bond),
            tone: 'other',
          },
        ]}
        x={[30, 200]}
        y={[0, 140]}
        xLabel="Value of the company"
        mark={{ x: assets, label: 'Now' }}
      />
      <Controls>
        <Slider
          label="Value of the company"
          shown={`₹${assets} crore`}
          min={40}
          max={200}
          value={assets}
          onChange={setAssets}
        />
        <Slider
          label="Its volatility"
          shown={`${vol}%`}
          min={5}
          max={60}
          value={vol}
          onChange={setVol}
        />
        <Slider
          label="Years until the debt is due"
          shown={String(years)}
          min={1}
          max={10}
          value={years}
          onChange={setYears}
        />
      </Controls>
      <Facts
        rows={[
          ['Distance to default', fix(m.distance, 2)],
          ['Fair chance of default', pc(m.chance, 1)],
          ['Spread on the debt', pc(m.spread, 2)],
          ['Recovery if it fails', pc(m.recovery)],
          ['Volatility of the shares', pc(m.equityVol)],
        ]}
      />
    </Try>
  );
}

function Pool() {
  const [p, setP] = useState(20);
  const [rho, setRho] = useState(20);
  const chance = p / 1000;
  const bad = worstShare(chance, rho / 100, 0.999);
  const pdf = curve(0.0005, 0.4, (x) => poolPdf(chance, rho / 100, x), 240);
  const top = Math.min(1.1 * Math.max(...pdf.map(([, y]) => y)), 60);
  return (
    <Try title="Loss distribution of a loan portfolio">
      <Chart
        title="How likely each share of defaults is"
        series={[{ name: 'Pool', points: pdf.map(([x, y]): Pt => [100 * x, y]), tone: 'main' }]}
        x={[0, 40]}
        y={[0, top]}
        xLabel="Defaults in one year"
        showX={percent}
        showY={(v) => fix(v, 0)}
        mark={{ x: Math.min(100 * bad, 40), label: '1 in 1000' }}
      />
      <Controls>
        <Slider
          label="Chance of default"
          shown={small(p / 10)}
          min={2}
          max={100}
          value={p}
          onChange={setP}
        />
        <Slider
          label="Correlation"
          shown={fix(rho / 100, 2)}
          min={2}
          max={50}
          value={rho}
          onChange={setRho}
        />
      </Controls>
      <Facts
        rows={[
          ['Defaults on average', pc(chance, 1)],
          ['Defaults in the bad year', pc(bad, 1)],
          ['Capital per ₹100, with 40% recovered', `₹${fix(60 * (bad - chance), 1)}`],
        ]}
      />
    </Try>
  );
}

function Cds() {
  const [hazard, setHazard] = useState(20);
  const [recovery, setRecovery] = useState(40);
  const [years, setYears] = useState(5);
  const h = hazard / 1000;
  const legs = cdsLegs(h, recovery / 100, 0.05, years);
  return (
    <Try title="Price a credit default swap">
      <Chart
        title="Chance that the borrower is still alive"
        series={[
          { name: 'Alive', points: curve(0, 10, (t) => 100 * survival(h, t)), tone: 'main' },
        ]}
        x={[0, 10]}
        y={[0, 100]}
        xLabel="Years"
        showY={percent}
        mark={{ x: years, label: 'End' }}
      />
      <Controls>
        <Slider
          label="Hazard rate per year"
          shown={small(hazard / 10)}
          min={1}
          max={200}
          value={hazard}
          onChange={setHazard}
        />
        <Slider
          label="Recovery"
          shown={`${recovery}%`}
          min={0}
          max={90}
          step={5}
          value={recovery}
          onChange={setRecovery}
        />
        <Slider
          label="Years"
          shown={String(years)}
          min={1}
          max={10}
          value={years}
          onChange={setYears}
        />
      </Controls>
      <Facts
        rows={[
          ['Payout leg', pc(legs.payout, 2)],
          ['Worth of 1% a year', pc(legs.premium / 100, 2)],
          ['Fair spread', pc(legs.spread, 2)],
          ['Triangle: hazard × loss', pc(h * (1 - recovery / 100), 2)],
        ]}
      />
    </Try>
  );
}

const SLICES = [
  { name: '0–3%', a: 0, d: 0.03, tone: 'loss' },
  { name: '3–7%', a: 0.03, d: 0.07, tone: 'other' },
  { name: '7–15%', a: 0.07, d: 0.15, tone: 'main' },
  { name: '15–100%', a: 0.15, d: 1, tone: 'quiet' },
] as const;

function Tranches() {
  const [hazard, setHazard] = useState(20);
  const [rho, setRho] = useState(15);
  const h = hazard / 1000;
  const lost = SLICES.map((s) =>
    curve(0.02, 0.8, (r) => 100 * slice(1 - survival(h, 5), r, 0.6, s.a, s.d), 13).map(
      ([r, y]): Pt => [100 * r, y],
    ),
  );
  return (
    <Try title="Tranche spreads and correlation">
      <Chart
        title="Mean loss of each slice after five years"
        series={SLICES.map((s, i) => ({ name: s.name, tone: s.tone, points: lost[i] ?? [] }))}
        x={[0, 80]}
        y={[0, 100]}
        xLabel="Correlation"
        showX={percent}
        showY={percent}
        mark={{ x: rho, label: 'Now' }}
      />
      <Controls>
        <Slider
          label="Hazard rate of each loan"
          shown={small(hazard / 10)}
          min={2}
          max={100}
          value={hazard}
          onChange={setHazard}
        />
        <Slider
          label="Correlation"
          shown={fix(rho / 100, 2)}
          min={2}
          max={80}
          value={rho}
          onChange={setRho}
        />
      </Controls>
      <Facts
        rows={SLICES.map((s): readonly [string, string] => [
          `Fair spread, ${s.name}`,
          pc(sliceSpread(h, rho / 100, 0.6, s.a, s.d, 0.05, 5), 2),
        ])}
      />
    </Try>
  );
}

function Exposure() {
  const [years, setYears] = useState(5);
  const [sd, setSd] = useState(10);
  const [hazard, setHazard] = useState(30);
  const [cover, setCover] = useState<'none' | 'daily'>('none');
  const lag = 10 / 252;
  const open = (t: number) => swapExposure(t, years, sd / 1000, 100);
  const covered = (t: number) => coveredExposure(t, years, sd / 1000, 100, lag);
  const now = cover === 'none' ? open : covered;
  return (
    <Try title="Exposure profile of a swap">
      <Segmented
        label="Collateral"
        options={[
          { value: 'none', label: 'No collateral' },
          { value: 'daily', label: 'Daily, 10 days to close' },
        ]}
        value={cover}
        onChange={setCover}
      />
      <Chart
        title="Mean exposure of a swap on ₹100 crore, in ₹ crore"
        series={[
          { name: 'No collateral', points: curve(0, years, open, 80), tone: 'quiet', dash: true },
          { name: 'This deal', points: curve(0, years, now, 80), tone: 'main', fill: true },
        ]}
        x={[0, years]}
        y={[0, Math.max(1.15 * open(years / 3), 0.5)]}
        xLabel="Years"
        showY={(v) => fix(v, 1)}
        mark={{ x: years / 3, label: 'A third' }}
      />
      <Controls>
        <Slider
          label="Years"
          shown={String(years)}
          min={1}
          max={15}
          value={years}
          onChange={setYears}
        />
        <Slider
          label="Rates move per year"
          shown={small(sd / 10)}
          min={2}
          max={30}
          value={sd}
          onChange={setSd}
        />
        <Slider
          label="Hazard of the other side"
          shown={small(hazard / 10)}
          min={1}
          max={150}
          value={hazard}
          onChange={setHazard}
        />
      </Controls>
      <Facts
        rows={[
          ['CVA', `₹${fix(100 * cva(now, hazard / 1000, 0.4, 0.06, years), 1)} lakh`],
          [
            'Without collateral',
            `₹${fix(100 * cva(open, hazard / 1000, 0.4, 0.06, years), 1)} lakh`,
          ],
        ]}
      />
    </Try>
  );
}

function Accidents() {
  const [rate, setRate] = useState(10);
  const [spread, setSpread] = useState(20);
  const [seed, again] = useSeed('Another 40 years', 2);
  const wide = spread / 10;
  const years = useMemo(() => lossYears(rate, 0.1, wide, 40, seed), [rate, wide, seed]);
  const many = useMemo(
    () => lossYears(rate, 0.1, wide, 10000, 99).sort((a, b) => a - b),
    [rate, wide],
  );
  const mean = rate * 0.1 * Math.exp((wide * wide) / 2);
  const at = (p: number) => many[Math.floor(p * many.length)] ?? 0;
  const rupees = (x: number) => `₹${fix(x, x < 10 ? 1 : 0)} crore`;
  return (
    <Try title="Simulate operational losses">
      <Bars
        title="Loss of each year, in ₹ crore"
        values={years}
        show={(v) => fix(v, v < 10 ? 1 : 0)}
        lit={(k) => years[k] === Math.max(...years)}
        top={Math.max(...years)}
      />
      <Controls>
        <Slider
          label="Accidents per year"
          shown={String(rate)}
          min={1}
          max={40}
          value={rate}
          onChange={setRate}
        />
        <Slider
          label="Spread of the size"
          shown={fix(wide, 1)}
          min={5}
          max={25}
          value={spread}
          onChange={setSpread}
        />
      </Controls>
      <Facts
        rows={[
          ['Mean of these 40 years', rupees(years.reduce((a, b) => a + b, 0) / 40)],
          ['True mean', rupees(mean)],
          ['A middle year', rupees(at(0.5))],
          ['1 year in 100', rupees(at(0.99))],
          [
            '1 year in 1000, by the formula',
            rupees(0.1 * Math.exp(wide * normalQuantile(1 - 0.001 / rate)) + mean),
          ],
        ]}
      />
      {again}
    </Try>
  );
}

function Lucky() {
  const [tries, setTries] = useState(20);
  const [skill, setSkill] = useState(0);
  const [seed, again] = useSeed('Search again', 1);
  const YEAR = 252;
  const all = useMemo(
    () => Array.from({ length: tries }, (_, i) => record(skill / 10, 2 * YEAR, 1000 * seed + i)),
    [tries, skill, seed],
  );
  const first = all.reduce(
    (best, x) => ((x[YEAR] ?? 0) > (best[YEAR] ?? 0) ? x : best),
    all[0] ?? [],
  );
  const year = first[YEAR] ?? 0;
  const later = (first[2 * YEAR] ?? 0) - year;
  const scale = (x: number) => 10 * x;
  return (
    <Try title="Select the best back-test">
      <Chart
        title="Profit in per cent, at 10% volatility. You choose after one year"
        series={[
          ...all.slice(0, 3).map((x, i) => ({
            name: `Try ${i + 1}`,
            points: x.filter((_, k) => k % 2 === 0).map((v, k): Pt => [2 * k, scale(v)]),
            tone: 'quiet' as const,
          })),
          {
            name: 'The winner',
            points: first.filter((_, k) => k % 2 === 0).map((v, k): Pt => [2 * k, scale(v)]),
            tone: 'main' as const,
          },
        ]}
        x={[0, 2 * YEAR]}
        y={[-40, 60]}
        xLabel="Day"
        showY={percent}
        mark={{ x: YEAR, label: 'You choose' }}
      />
      <Controls>
        <Slider
          label="Strategies tried"
          shown={String(tries)}
          min={1}
          max={200}
          value={tries}
          onChange={setTries}
        />
        <Slider
          label="True Sharpe ratio of all"
          shown={fix(skill / 10, 1)}
          min={0}
          max={20}
          value={skill}
          onChange={setSkill}
        />
      </Controls>
      <Facts
        rows={[
          ['Sharpe ratio of the winner, year 1', fix(year, 2)],
          ['Expected from luck and skill', fix(skill / 10 + (tries > 1 ? bestOf(tries) : 0), 2)],
          ['Its ratio in year 2', fix(later, 2)],
          ['Its largest drawdown', small(scale(drawdown(first)))],
        ]}
      />
      {again}
    </Try>
  );
}

function KellyView() {
  const [win, setWin] = useState(55);
  const [bet, setBet] = useState(10);
  const [seed, again] = useSeed('Another 300 bets', 5);
  const p = win / 100;
  const best = kelly(p, 1);
  const f = bet / 100;
  const paths = useMemo(
    () => Array.from({ length: 3 }, (_, i) => bettor(p, f, 300, 100 * seed + i)),
    [p, f, seed],
  );
  const g = betGrowth(p, 1, f);
  return (
    <Try title="Growth rate and bet size">
      <Chart
        title="Growth per bet"
        series={[
          {
            name: 'Growth',
            points: curve(0, 0.6, (x) => 100 * betGrowth(p, 1, x)).map(([x, y]): Pt => [
              100 * x,
              y,
            ]),
            tone: 'main',
          },
        ]}
        x={[0, 60]}
        y={[-4, 4]}
        xLabel="Share of wealth per bet"
        showX={percent}
        showY={percent}
        mark={{ x: bet, label: 'You' }}
      />
      <Chart
        title="Three players, wealth as a power of ten"
        series={paths.map((w, i) => ({
          name: `Player ${i + 1}`,
          points: w.map((x, k): Pt => [k, Math.log10(Math.max(x, 1e-6))]),
          tone: INK[i] ?? 'main',
        }))}
        x={[0, 300]}
        y={[-5, 5]}
        xLabel="Bets"
        showY={(v) => fix(v, 0)}
      />
      <Controls>
        <Slider
          label="Chance to win, even money"
          shown={`${win}%`}
          min={50}
          max={65}
          value={win}
          onChange={setWin}
        />
        <Slider
          label="Bet"
          shown={`${bet}% of wealth`}
          min={1}
          max={60}
          value={bet}
          onChange={setBet}
        />
      </Controls>
      <Facts
        rows={[
          ['Kelly size', pc(best)],
          ['Your growth per bet', pc(g, 2)],
          ['Best growth per bet', pc(betGrowth(p, 1, best), 2)],
          [
            'Chance ever to be down by half',
            best > 0 ? `about ${pc(everFall(0.5, f / best))}` : '100%',
          ],
        ]}
      />
      {again}
    </Try>
  );
}

function Doubling() {
  const [losses, setLosses] = useState(8);
  const [seed, again] = useSeed('Another trader', 3);
  const path = useMemo(() => {
    const u = seeded(seed);
    const all = 2 ** losses - 1;
    let [money, stake] = [0, 1];
    const out = [0];
    for (let i = 0; i < 1000; i++) {
      if (stake > 0) {
        if (u() < 0.5) {
          money += stake;
          stake = 1;
        } else {
          money -= stake;
          stake = stake * 2 > all ? 0 : stake * 2;
        }
      }
      out.push(money);
    }
    return { out, dead: stake === 0 };
  }, [losses, seed]);
  const all = 2 ** losses - 1;
  const top = Math.max(100, 50 * Math.ceil(Math.max(...path.out) / 50));
  const low = Math.min(-100, 50 * Math.floor(Math.min(...path.out) / 50));
  return (
    <Try title="Simulate a doubling strategy">
      <Chart
        title="Profit so far, for bets on a fair coin"
        series={[{ name: 'Profit', points: path.out.map((v, i): Pt => [i, v]), tone: 'main' }]}
        x={[0, 1000]}
        y={[low, top]}
        xLabel="Bets"
      />
      <Controls>
        <Slider
          label="Losses in a row you can pay"
          shown={String(losses)}
          min={4}
          max={12}
          value={losses}
          onChange={setLosses}
        />
      </Controls>
      <Facts
        rows={[
          ['Money needed', `${all} units`],
          ['Ruined within 250 bets', pc(ruinByDoubling(0.5, losses, 250))],
          ['Within 1000 bets', pc(ruinByDoubling(0.5, losses, 1000))],
          ['This trader', path.dead ? 'ruined' : `up ${path.out[1000] ?? 0} units`],
        ]}
      />
      {again}
    </Try>
  );
}

export const WIDGETS: Widgets = {
  spiral: Spiral,
  frontier: Frontier,
  components: Components,
  tail: Tail,
  backtest: BackTest,
  bend: Bend,
  firm: FirmView,
  pool: Pool,
  cds: Cds,
  tranches: Tranches,
  exposure: Exposure,
  accidents: Accidents,
  lucky: Lucky,
  kelly: KellyView,
  doubling: Doubling,
};
