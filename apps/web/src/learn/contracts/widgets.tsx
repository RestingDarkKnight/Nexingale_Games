/** The things to try in part 9. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import {
  DEAL,
  annuityOf,
  bond,
  bootstrap,
  carry,
  emi,
  forwardsOf,
  legValue,
  marginAccount,
  owed,
  pays,
  swapRate,
  total,
  withYield,
  zeros,
  type Leg,
} from './maths';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const lakh = (x: number) => `₹${(x / 1e5).toFixed(1)} lakh`;
const rupees = (x: number) => `₹${Math.round(x).toLocaleString('en-IN')}`;

function Loan() {
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);
  const r = rate / 100;
  const pay = emi(50e5, r, years);
  const left = (y: number) => owed(50e5, r, years, y * 12) / 1e5;
  return (
    <Try title="Explore a loan repayment schedule">
      <Chart
        title="Still owed, in lakh rupees"
        series={[
          { name: 'Owed', points: curve(0, years, left), tone: 'main', fill: true },
          {
            name: 'If you paid it back evenly',
            points: curve(0, years, (y) => 50 * (1 - y / years)),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, years]}
        y={[0, 50]}
        xLabel="Years"
        showY={(v) => v.toFixed(0)}
      />
      <Controls>
        <Slider
          label="Yearly rate"
          shown={`${rate.toFixed(1)}%`}
          min={5}
          max={16}
          step={0.1}
          value={rate}
          onChange={setRate}
        />
        <Slider
          label="Years"
          shown={String(years)}
          min={1}
          max={30}
          value={years}
          onChange={setYears}
        />
      </Controls>
      <Facts
        rows={[
          ['Monthly payment', rupees(pay)],
          ['Interest in the first month', rupees((50e5 * r) / 12)],
          ['Interest in total', lakh(pay * years * 12 - 50e5)],
          [
            'Half is paid back after',
            `${
              curve(0, years, left, 400)
                .find(([, v]) => v <= 25)?.[0]
                .toFixed(1) ?? ''
            } years`,
          ],
        ]}
      />
    </Try>
  );
}

function BondPrice() {
  const [coupon, setCoupon] = useState(7);
  const [years, setYears] = useState(10);
  const [y, setY] = useState(8);
  const b = bond(coupon, y / 100, years);
  return (
    <Try title="Bond price and yield">
      <Chart
        title={`A ${years}-year bond with coupon ${coupon}`}
        series={[
          {
            name: 'Price',
            points: curve(1, 15, (v) => bond(coupon, v / 100, years).price, 80),
            tone: 'main',
          },
          {
            name: 'Face value',
            points: [
              [1, 100],
              [15, 100],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[1, 15]}
        y={[0, 250]}
        xLabel="Yield, in %"
        showY={(v) => v.toFixed(0)}
        mark={{ x: y, label: 'you' }}
      />
      <Slider
        label="Yield"
        shown={`${y.toFixed(1)}%`}
        min={1}
        max={15}
        step={0.1}
        value={y}
        onChange={setY}
      />
      <Controls>
        <Slider
          label="Coupon"
          shown={String(coupon)}
          min={0}
          max={12}
          value={coupon}
          onChange={setCoupon}
        />
        <Slider
          label="Years"
          shown={String(years)}
          min={1}
          max={30}
          value={years}
          onChange={setYears}
        />
      </Controls>
      <Facts
        rows={[
          ['Price', b.price.toFixed(2)],
          ['Of that, the final 100', (100 / (1 + y / 100) ** years).toFixed(2)],
          [
            'Price if the yield rises by 1 point',
            bond(coupon, y / 100 + 0.01, years).price.toFixed(2),
          ],
        ]}
      />
    </Try>
  );
}

function Duration() {
  const [years, setYears] = useState(10);
  const [move, setMove] = useState(2);
  const b = bond(7, 0.07, years);
  const line = (d: number) => 100 * (1 - (b.modified * d) / 100);
  const bend = (d: number) => line(d) + (100 * b.convexity * (d / 100) ** 2) / 2;
  const truth = (d: number) => bond(7, 0.07 + d / 100, years).price;
  return (
    <Try title="Duration and convexity approximations">
      <Chart
        title={`A ${years}-year bond at par, coupon 7`}
        series={[
          { name: 'True price', points: curve(-5, 5, truth), tone: 'main' },
          { name: 'Duration only', points: curve(-5, 5, line), tone: 'loss' },
          { name: 'With convexity', points: curve(-5, 5, bend), tone: 'other', dash: true },
        ]}
        x={[-5, 5]}
        y={[0, 220]}
        xLabel="Change in yield, in points"
        showX={(v) => fix(v, 0)}
        showY={(v) => v.toFixed(0)}
        mark={{ x: move, label: 'you' }}
      />
      <Slider
        label="Change in yield"
        shown={`${fix(move, 1)} points`}
        min={-5}
        max={5}
        step={0.1}
        value={move}
        onChange={setMove}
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
        rows={[
          ['True price', truth(move).toFixed(2)],
          ['Duration only', line(move).toFixed(2)],
          ['With convexity', bend(move).toFixed(2)],
          ['Duration, modified duration', `${b.duration.toFixed(2)}, ${b.modified.toFixed(2)}`],
          ['Convexity', b.convexity.toFixed(1)],
          ['Loss on ₹1 crore per 0.01%', rupees(b.modified * 1000)],
        ]}
      />
    </Try>
  );
}

/** Par coupons for years 1 to 10, rising evenly, with one quote pushed up. */
const parCurve = (first: number, last: number, bump = 0) =>
  Array.from(
    { length: 10 },
    (_, i) => (first + ((last - first) * i) / 9 + (i === 4 ? bump : 0)) / 100,
  );

/** One flat step a year, for rates that hold over a year. */
const stairs = (x: readonly number[]) =>
  x.flatMap((v, i): Pt[] => [
    [i, 100 * v],
    [i + 1, 100 * v],
  ]);

function Curves() {
  const [first, setFirst] = useState(6);
  const [last, setLast] = useState(7.5);
  const [bump, setBump] = useState(0);
  const par = parCurve(first, last, bump / 100);
  const d = bootstrap(par);
  const f = forwardsOf(d);
  const z = zeros(d);
  return (
    <Try title="Bootstrap a yield curve">
      <Chart
        title="Rates, in %"
        series={[
          { name: 'Forward rate for each year', points: stairs(f), tone: 'loss' },
          { name: 'Zero rate', points: z.map((v, i): Pt => [i + 1, 100 * v]), tone: 'other' },
          { name: 'Par coupon', points: par.map((v, i): Pt => [i + 1, 100 * v]), tone: 'main' },
        ]}
        x={[0, 10]}
        y={[2, 14]}
        xLabel="Years"
        showY={(v) => v.toFixed(0)}
      />
      <Controls>
        <Slider
          label="Par coupon, 1 year"
          shown={`${first.toFixed(1)}%`}
          min={4}
          max={9}
          step={0.1}
          value={first}
          onChange={setFirst}
        />
        <Slider
          label="Par coupon, 10 years"
          shown={`${last.toFixed(1)}%`}
          min={4}
          max={9}
          step={0.1}
          value={last}
          onChange={setLast}
        />
      </Controls>
      <Slider
        label="Push the 5-year quote up by"
        shown={`${(bump / 100).toFixed(2)} points`}
        min={0}
        max={50}
        step={5}
        value={bump}
        onChange={setBump}
      />
      <Facts
        rows={[
          ['Forward rate, year 5', pc(f[4] ?? 0, 2)],
          ['Forward rate, year 6', pc(f[5] ?? 0, 2)],
          ['Zero rate, 10 years', pc(z[9] ?? 0, 2)],
        ]}
      />
    </Try>
  );
}

function Margin() {
  const [rate, setRate] = useState(12);
  const [vol, setVol] = useState(25);
  const [seed, setSeed] = useState(3);
  const rows = useMemo(
    () =>
      marginAccount(
        { start: 24_000, margin: rate / 100, keep: 0.75, vol: vol / 100, days: 60 },
        seed,
      ),
    [rate, vol, seed],
  );
  const calls = rows.filter((r) => r.call > 0);
  const paid = calls.reduce((a, r) => a + r.call, 0);
  const first = (rate / 100) * 24_000;
  const gain = (rows[60]?.price ?? 0) - 24_000;
  return (
    <Try title="Follow a futures margin account">
      <Chart
        title="Money in the margin account, one unit at 24,000"
        series={[
          {
            name: 'Account',
            points: rows.map((r, i): Pt => [i, r.cash]),
            tone: 'main',
            fill: true,
          },
          {
            name: 'Top up below this',
            points: rows.map((r, i): Pt => [i, (0.75 * rate * r.price) / 100]),
            tone: 'loss',
            dash: true,
          },
        ]}
        x={[0, 60]}
        y={[0, Math.max(...rows.map((r) => r.cash)) * 1.05]}
        xLabel="Days"
        showY={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v.toFixed(0))}
      />
      <Controls>
        <Slider
          label="Margin"
          shown={`${rate}%`}
          min={3}
          max={40}
          value={rate}
          onChange={setRate}
        />
        <Slider
          label="Volatility a year"
          shown={`${vol}%`}
          min={5}
          max={80}
          step={5}
          value={vol}
          onChange={setVol}
        />
      </Controls>
      <Facts
        rows={[
          ['Exposure for each rupee of margin', (100 / rate).toFixed(1)],
          ['Margin calls', String(calls.length)],
          ['Money added on the way', rupees(paid)],
          ['Gain or loss after 60 days', `${gain < 0 ? '−' : ''}${rupees(Math.abs(gain))}`],
          ['As a share of all money paid in', `${fix((100 * gain) / (first + paid), 0)}%`],
        ]}
      />
      <Button
        variant="secondary"
        onClick={() => {
          setSeed(seed + 1);
        }}
      >
        Another sixty days
      </Button>
    </Try>
  );
}

function Swap() {
  const [k, setK] = useState(7);
  const [shift, setShift] = useState(0);
  const value = (s: number) => {
    const d = bootstrap(parCurve(6 + s, 7.5 + s)).slice(0, 5);
    return { d, v: 100 * (swapRate(d) - k / 100) * annuityOf(d) };
  };
  const { d, v } = value(shift);
  return (
    <Try title="Value an interest rate swap">
      <Chart
        title="What you pay, and what the forwards say you get, in %"
        series={[
          { name: 'Forward rate', points: stairs(forwardsOf(d)), tone: 'other', fill: true },
          {
            name: 'Fixed rate',
            points: [
              [0, k],
              [5, k],
            ],
            tone: 'main',
          },
        ]}
        x={[0, 5]}
        y={[0, 12]}
        xLabel="Years"
        showY={(x) => x.toFixed(0)}
      />
      <Slider
        label="Your fixed rate"
        shown={`${k.toFixed(2)}%`}
        min={4}
        max={10}
        step={0.05}
        value={k}
        onChange={setK}
      />
      <Slider
        label="Move the whole curve"
        shown={`${fix(shift, 1)} points`}
        min={-3}
        max={3}
        step={0.1}
        value={shift}
        onChange={setShift}
      />
      <Facts
        rows={[
          ['Fair fixed rate', pc(swapRate(d), 2)],
          ['Value to you, per 100', fix(v, 2)],
          ['Change if all rates rise by 0.01%', fix(value(shift + 0.01).v - v, 4)],
        ]}
      />
    </Try>
  );
}

function Fx() {
  const [r, setR] = useState(6.5);
  const [f, setF] = useState(4.5);
  const [vol, setVol] = useState(5);
  const fwd = (time: number) => carry(84, r / 100, f / 100, time);
  const at = withYield(84, 85, r / 100, f / 100, vol / 100, 1);
  return (
    <Try title="Compute a currency forward">
      <Chart
        title="Forward rate against time, spot 84"
        series={[
          { name: 'Forward', points: curve(0, 5, fwd), tone: 'main' },
          {
            name: 'Today',
            points: [
              [0, 84],
              [5, 84],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 5]}
        y={[60, 120]}
        xLabel="Years"
        showY={(v) => v.toFixed(0)}
      />
      <Controls>
        <Slider
          label="Rupee rate"
          shown={`${r.toFixed(1)}%`}
          min={0}
          max={12}
          step={0.1}
          value={r}
          onChange={setR}
        />
        <Slider
          label="Dollar rate"
          shown={`${f.toFixed(1)}%`}
          min={0}
          max={12}
          step={0.1}
          value={f}
          onChange={setF}
        />
      </Controls>
      <Slider label="Volatility" shown={`${vol}%`} min={1} max={20} value={vol} onChange={setVol} />
      <Facts
        rows={[
          ['Forward for one year', `₹${fwd(1).toFixed(2)}`],
          ['Right to buy a dollar at ₹85 in a year', `₹${at.call.toFixed(2)}`],
          ['Right to sell a dollar at ₹85 in a year', `₹${at.put.toFixed(2)}`],
          ['Difference', `₹${fix(at.call - at.put, 2)}`],
          ['Discounted forward less 85', `₹${fix((fwd(1) - 85) * Math.exp(-r / 100), 2)}`],
        ]}
      />
    </Try>
  );
}

const SIDES = {
  callBuy: { label: 'Buy call', kind: 'call', n: 1 },
  callSell: { label: 'Sell call', kind: 'call', n: -1 },
  putBuy: { label: 'Buy put', kind: 'put', n: 1 },
  putSell: { label: 'Sell put', kind: 'put', n: -1 },
} as const;
type Side = keyof typeof SIDES;

function Position({ legs, vol, left }: { legs: readonly Leg[]; vol: number; left: number }) {
  const cost = total(legs, (l) => legValue(l, 100, DEAL.vol, DEAL.t));
  const end = (s: number) => total(legs, (l) => pays(l, s)) - cost;
  const now = (s: number) => total(legs, (l) => legValue(l, s, vol, left)) - cost;
  const zero = curve(60, 140, end, 160).flatMap(([s, v], i, a) => {
    const [s0, v0] = a[i - 1] ?? [s, v];
    return v * v0 < 0 ? [(s0 - (v0 * (s - s0)) / (v - v0)).toFixed(1)] : [];
  });
  const all = curve(60, 140, end, 160).map((p) => p[1]);
  return (
    <>
      <Chart
        title="Profit against the share price"
        series={[
          { name: 'At expiry', points: curve(60, 140, end, 160), tone: 'main' },
          { name: 'Before expiry', points: curve(60, 140, now, 160), tone: 'other', dash: true },
          {
            name: 'Zero',
            points: [
              [60, 0],
              [140, 0],
            ],
            tone: 'quiet',
          },
        ]}
        x={[60, 140]}
        y={[-20, 20]}
        xLabel="Share price"
        showY={(v) => fix(v, 0)}
      />
      <Facts
        rows={[
          [cost >= 0 ? 'You pay' : 'You receive', Math.abs(cost).toFixed(2)],
          ['Break-even', zero.length ? zero.join(' and ') : 'none'],
          [
            'Best and worst between 60 and 140',
            `${fix(Math.max(...all), 2)}, ${fix(Math.min(...all), 2)}`,
          ],
        ]}
      />
    </>
  );
}

function When({ left, setLeft }: { left: number; setLeft: (v: number) => void }) {
  return (
    <Slider
      label="Time left, dashed line"
      shown={`${left} days`}
      min={1}
      max={91}
      value={left}
      onChange={setLeft}
    />
  );
}

function Payoff() {
  const [side, setSide] = useState<Side>('callBuy');
  const [k, setK] = useState(100);
  const [left, setLeft] = useState(60);
  const { kind, n } = SIDES[side];
  return (
    <Try title="Payoffs of calls and puts">
      <Segmented
        label="Position"
        value={side}
        onChange={setSide}
        options={(Object.keys(SIDES) as Side[]).map((value) => ({
          value,
          label: SIDES[value].label,
        }))}
      />
      <Position legs={[{ kind, n, k }]} vol={DEAL.vol} left={left / 365} />
      <Slider label="Strike" shown={String(k)} min={80} max={120} value={k} onChange={setK} />
      <When left={left} setLeft={setLeft} />
    </Try>
  );
}

function Checker() {
  const [c, setC] = useState(4.8);
  const [p, setP] = useState(3);
  const [k, setK] = useState(100);
  const pv = k * Math.exp(-DEAL.r * DEAL.t);
  const gap = c - p - (100 - pv);
  const low = Math.max(100 - pv, 0);
  const lowPut = Math.max(pv - 100, 0);
  const verdict =
    c < low - 0.005
      ? 'The call is below its lower limit'
      : p < lowPut - 0.005
        ? 'The put is below its lower limit'
        : Math.abs(gap) < 0.02
          ? 'Nothing to take'
          : gap > 0
            ? 'Sell call, buy put, buy share, borrow'
            : 'Buy call, sell put, sell share, lend';
  return (
    <Try title="Check for put–call parity">
      <Slider label="Strike" shown={String(k)} min={80} max={120} value={k} onChange={setK} />
      <Controls>
        <Slider
          label="Call price"
          shown={c.toFixed(2)}
          min={0}
          max={25}
          step={0.05}
          value={c}
          onChange={setC}
        />
        <Slider
          label="Put price"
          shown={p.toFixed(2)}
          min={0}
          max={25}
          step={0.05}
          value={p}
          onChange={setP}
        />
      </Controls>
      <Facts
        rows={[
          ['Call must be between', `${low.toFixed(2)} and 100`],
          ['Put must be between', `${lowPut.toFixed(2)} and ${pv.toFixed(2)}`],
          ['Call less put, as quoted', fix(c - p, 2)],
          ['Call less put, by parity', fix(100 - pv, 2)],
          ['Gain today per share', Math.abs(gap).toFixed(2)],
        ]}
      />
      <p className="font-semibold">{verdict}.</p>
      <p className="text-sm text-muted">
        Share at 100, three months, 5%, no dividends, no costs. In a real market the gap must also
        pay for four spreads.
      </p>
    </Try>
  );
}

const leg = (kind: Leg['kind'], n: number, k = 100): Leg => ({ kind, n, k });
const PLANS = {
  covered: { label: 'Covered call', legs: [leg('share', 1), leg('call', -1, 105)] },
  collar: { label: 'Collar', legs: [leg('share', 1), leg('put', 1, 95), leg('call', -1, 105)] },
  bull: { label: 'Bull spread', legs: [leg('call', 1), leg('call', -1, 110)] },
  straddle: { label: 'Straddle', legs: [leg('call', 1), leg('put', 1)] },
  strangle: { label: 'Strangle', legs: [leg('put', 1, 95), leg('call', 1, 105)] },
  butterfly: {
    label: 'Butterfly',
    legs: [leg('call', 1, 90), leg('call', -2), leg('call', 1, 110)],
  },
} as const satisfies Record<string, { label: string; legs: readonly Leg[] }>;
type Plan = keyof typeof PLANS;

function Builder() {
  const [plan, setPlan] = useState<Plan>('straddle');
  const [left, setLeft] = useState(60);
  const [vol, setVol] = useState(20);
  return (
    <Try title="Compare option strategies">
      <Segmented
        label="Position"
        value={plan}
        onChange={setPlan}
        options={(Object.keys(PLANS) as Plan[]).map((value) => ({
          value,
          label: PLANS[value].label,
        }))}
      />
      <Position legs={PLANS[plan].legs} vol={vol / 100} left={left / 365} />
      <When left={left} setLeft={setLeft} />
      <Slider
        label="Volatility after you trade"
        shown={`${vol}%`}
        min={5}
        max={60}
        value={vol}
        onChange={setVol}
      />
    </Try>
  );
}

export const WIDGETS: Widgets = {
  loan: Loan,
  bond: BondPrice,
  duration: Duration,
  curve: Curves,
  margin: Margin,
  swap: Swap,
  fx: Fx,
  payoff: Payoff,
  checker: Checker,
  builder: Builder,
};
