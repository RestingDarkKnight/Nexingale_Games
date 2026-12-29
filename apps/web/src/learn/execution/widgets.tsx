/** The things to try in part 18. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import { Plane } from '../several-variables/plane';
import {
  BASE,
  JOB,
  YEARS,
  account,
  backTest,
  fillSpread,
  flashDay,
  gap,
  gapSharpe,
  kyle,
  kyleRounds,
  learnFromTrades,
  leftOver,
  luck,
  makerDay,
  makerDays,
  parity,
  plan,
  propagate,
  rootImpact,
  stormy,
  tradeGap,
} from './maths';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const line = (xs: readonly number[], from = 0): Pt[] => xs.map((v, i) => [i + from, v] as const);
const thin = (xs: readonly number[], step: number): Pt[] =>
  line(xs).filter(([i]) => i % step === 0 || i === xs.length - 1);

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

function Informed() {
  const [know, setKnow] = useState(20);
  const [high, setHigh] = useState<'high' | 'low'>('high');
  const [seed, again] = useSeed('New traders', 4);
  const path = useMemo(
    () => learnFromTrades(know / 100, high === 'high', 40, seed),
    [know, high, seed],
  );
  const last = path.at(-1);
  return (
    <Try title="Quotes under informed trading">
      <Chart
        title="Quotes after each trade, in ₹"
        series={[
          { name: 'Ask', points: line(path.map((q) => q.ask)), tone: 'other' },
          { name: 'Bid', points: line(path.map((q) => q.bid)), tone: 'main' },
        ]}
        x={[0, 39]}
        y={[88, 112]}
        xLabel="trades so far"
        showY={(y) => y.toFixed(0)}
      />
      <Segmented
        label="The secret value is"
        options={[
          { value: 'high', label: '₹110' },
          { value: 'low', label: '₹90' },
        ]}
        value={high}
        onChange={setHigh}
      />
      <Slider
        label="Traders who know it"
        shown={`${know}%`}
        min={0}
        max={80}
        step={5}
        value={know}
        onChange={setKnow}
      />
      <Facts
        rows={[
          ['First spread', `₹${((know / 100) * 20).toFixed(2)}`],
          [
            'Buys and sells so far',
            `${path.filter((q) => q.buy).length} · ${path.filter((q) => !q.buy).length}`,
          ],
          ['Quotes at the end', last ? `₹${last.bid.toFixed(2)} · ₹${last.ask.toFixed(2)}` : ''],
        ]}
      />
      {again}
    </Try>
  );
}

function Hide() {
  const [value, setValue] = useState(5);
  const [noise, setNoise] = useState(1000);
  const k = kyle(value, noise);
  const slope = 1000 * k.lambda;
  const end = Math.min(8, 8 / slope);
  const [seed, again] = useSeed('60 new days', 1);
  const points = useMemo(
    () => kyleRounds(value, noise, 60, seed).map(([x, y]) => [x / 1000, y] as const),
    [value, noise, seed],
  );
  return (
    <Try title="Trade on private information">
      <Plane
        title="Each dot is a day: orders seen by the maker, and the secret"
        points={points}
        range={[-8, 8]}
        xName="orders in thousands"
        yName="value less old price, ₹"
        lines={[{ from: [-end, -slope * end], to: [end, slope * end] }]}
      />
      <Controls>
        <Slider
          label="Size of the secrets"
          shown={`₹${value}`}
          min={1}
          max={8}
          value={value}
          onChange={setValue}
        />
        <Slider
          label="Ordinary orders"
          shown={`${noise} shares`}
          min={500}
          max={3000}
          step={250}
          value={noise}
          onChange={setNoise}
        />
      </Controls>
      <Facts
        rows={[
          ['The price moves, per 100 shares', `${(k.lambda * 10000).toFixed(1)} paise`],
          ['Shares bought per ₹1 of secret', k.beta.toFixed(0)],
          ['Mean gain from a secret', `₹${k.profit.toFixed(0)}`],
        ]}
      />
      {again}
    </Try>
  );
}

function Lean() {
  const [fear, setFear] = useState(0.1);
  const [vol, setVol] = useState(2);
  const [seed, again] = useSeed('Another day', 4);
  const m = { ...BASE, fear, vol };
  const lean = useMemo(() => makerDay({ ...BASE, fear, vol }, true, seed), [fear, vol, seed]);
  const even = useMemo(() => makerDay({ ...BASE, fear, vol }, false, seed), [fear, vol, seed]);
  const [many, setMany] = useState<{ key: string; lean: string; even: string } | null>(null);
  const key = `${fear} ${vol}`;
  const say = (r: ReturnType<typeof makerDays>) =>
    `${r.gain.toFixed(0)} ± ${r.risk.toFixed(0)}, holding ± ${r.heldRisk.toFixed(0)}`;
  const reach = Math.max(
    10,
    ...lean.map((s) => Math.abs(s.held)),
    ...even.map((s) => Math.abs(s.held)),
  );
  return (
    <Try title="Quote around your inventory">
      <Chart
        title="Shares held during the day"
        series={[
          {
            name: 'Leaning quotes',
            points: thin(
              lean.map((s) => s.held),
              2,
            ),
            tone: 'main',
          },
          {
            name: 'Even quotes',
            points: thin(
              even.map((s) => s.held),
              2,
            ),
            tone: 'loss',
            dash: true,
          },
        ]}
        x={[0, lean.length - 1]}
        y={[-reach, reach]}
        xLabel="part of the day gone"
        showX={(x) => pc(x / (lean.length - 1), 0)}
        showY={(y) => fix(y, 0)}
      />
      <Controls>
        <Slider
          label="Fear of risk"
          shown={fear.toFixed(2)}
          min={0.02}
          max={0.5}
          step={0.02}
          value={fear}
          onChange={setFear}
        />
        <Slider
          label="Volatility"
          shown={`₹${vol} a day`}
          min={1}
          max={4}
          value={vol}
          onChange={setVol}
        />
      </Controls>
      <Facts
        rows={[
          ['Spread at the close', `₹${fillSpread(fear, m.decay).toFixed(2)}`],
          ['Lean per share held, in the morning', `₹${(fear * vol * vol).toFixed(2)}`],
          [
            'Earned today, leaning · even',
            `₹${fix(lean.at(-1)?.worth ?? 0, 0)} · ₹${fix(even.at(-1)?.worth ?? 0, 0)}`,
          ],
          ...(many?.key === key
            ? ([
                ['300 days, leaning', many.lean],
                ['300 days, even', many.even],
              ] as const)
            : []),
        ]}
      />
      <div className="flex flex-wrap gap-3">
        {again}
        <Button
          onClick={() => {
            setMany({
              key,
              lean: say(makerDays(m, true, 300)),
              even: say(makerDays(m, false, 300)),
            });
          }}
        >
          Trade 300 days
        </Button>
      </div>
    </Try>
  );
}

function Accounts() {
  const [half, setHalf] = useState(5);
  const [know, setKnow] = useState(14);
  const [jump, setJump] = useState(30);
  const [seed, again] = useSeed('Another 500 trades', 2);
  const path = useMemo(() => account(half, know / 100, jump, 500, seed), [half, know, jump, seed]);
  const end = path.at(-1);
  const top = Math.max(half * 5, (jump * know) / 20, 10) * 1.2;
  const pts = (f: (p: (typeof path)[number]) => number) =>
    thin(
      path.map((p) => f(p) / 100),
      5,
    );
  return (
    <Try title="A market maker’s profit and loss">
      <Chart
        title="Rupees after each trade of one share"
        series={[
          { name: 'Spread earned', points: pts((p) => p.earned), tone: 'main' },
          { name: 'Lost to those who know', points: pts((p) => p.lost), tone: 'loss', dash: true },
          { name: 'What is left', points: pts((p) => p.net), tone: 'other' },
        ]}
        x={[0, 500]}
        y={[-top, top]}
        xLabel="trades"
        showY={(y) => `₹${fix(y, 0)}`}
      />
      <Controls>
        <Slider
          label="Half spread"
          shown={`${half} paise`}
          min={1}
          max={12}
          value={half}
          onChange={setHalf}
        />
        <Slider
          label="Trades that know"
          shown={`${know}%`}
          min={0}
          max={40}
          value={know}
          onChange={setKnow}
        />
        <Slider
          label="Move after such a trade"
          shown={`${jump} paise`}
          min={5}
          max={60}
          step={5}
          value={jump}
          onChange={setJump}
        />
      </Controls>
      <Facts
        rows={[
          ['Expected per trade', `${fix(half - (know / 100) * jump, 1)} paise`],
          ['You break even at', `${Math.min(100, (100 * half) / jump).toFixed(1)}% who know`],
          ['Left after 500 trades', `₹${fix((end?.net ?? 0) / 100, 1)}`],
        ]}
      />
      {again}
    </Try>
  );
}

function Track() {
  const [fade, setFade] = useState(0.25);
  const [part, setPart] = useState(4);
  const work = 50;
  const path = useMemo(() => propagate(fade, work, 300), [fade]);
  const peak = path[work] ?? 1;
  const at = (i: number) => pc((path[i] ?? 0) / peak, 0);
  const push = rootImpact(0.02, part / 100);
  return (
    <Try title="Price impact and its decay">
      <Chart
        title="Price while you buy 50 times, and after"
        series={[
          {
            name: 'Part of the top',
            points: thin(
              path.map((v) => v / peak),
              2,
            ),
            tone: 'main',
            fill: true,
          },
        ]}
        x={[0, 300]}
        y={[0, 1.1]}
        xLabel="trades"
        showY={(y) => pc(y, 0)}
        mark={{ x: work, label: 'you stop' }}
      />
      <Controls>
        <Slider
          label="Speed of fading β"
          shown={fade.toFixed(2)}
          min={0}
          max={0.7}
          step={0.05}
          value={fade}
          onChange={setFade}
        />
        <Slider
          label="Your part of the day’s volume"
          shown={`${part}%`}
          min={1}
          max={36}
          value={part}
          onChange={setPart}
        />
      </Controls>
      <Facts
        rows={[
          ['Half way through', `${at(25)} of the top`],
          ['50 and 250 trades after', `${at(100)} · ${at(300)}`],
          ['Root law, 2% daily volatility', `the top is ${pc(push, 2)}`],
          [
            'Your mean cost',
            `${pc((2 / 3) * push, 2)}, or ₹${((2 / 3) * push * 1e5).toFixed(0)} per lakh`,
          ],
        ]}
      />
    </Try>
  );
}

const TWAP = plan(JOB, 0);
function Schedule() {
  const [k, setK] = useState(2);
  const p = plan(JOB, k);
  const lakh = (x: number) => `₹${(x * 100).toFixed(0)} lakh`;
  const front = useMemo(
    () =>
      curve(0, 8, (q) => q, 80).map(([q]) => {
        const f = plan(JOB, q);
        return [f.risk * 100, f.cost * 100] as const;
      }),
    [],
  );
  return (
    <Try title="Choose your urgency">
      <Chart
        title="Still unsold during the day"
        series={[
          {
            name: 'Your plan',
            points: curve(0, 1, (x) => leftOver(x, k), 80),
            tone: 'main',
            fill: true,
          },
          {
            name: 'Even speed',
            points: [
              [0, 1],
              [1, 0],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 1]}
        y={[0, 1]}
        xLabel="part of the day gone"
        showX={(x) => pc(x, 0)}
        showY={(y) => pc(y, 0)}
      />
      <Slider
        label="Urgency κT"
        shown={k.toFixed(1)}
        min={0}
        max={8}
        step={0.5}
        value={k}
        onChange={setK}
      />
      <Chart
        title="Cost against risk, in ₹ lakh"
        series={[
          { name: 'All plans', points: [...front].reverse(), tone: 'quiet' },
          {
            name: 'Yours',
            points: [
              [p.risk * 100, 0],
              [p.risk * 100, p.cost * 100],
            ],
            tone: 'main',
          },
        ]}
        x={[20, 60]}
        y={[0, 70]}
        xLabel="risk of the day"
        showX={(x) => x.toFixed(0)}
        showY={(y) => y.toFixed(0)}
      />
      <Facts
        rows={[
          ['Cost · risk', `${lakh(p.cost)} · ${lakh(p.risk)}`],
          ['Even speed would be', `${lakh(TWAP.cost)} · ${lakh(TWAP.risk)}`],
          ['Sold in the first sixth of the day', pc(1 - leftOver(1 / 6, k), 0)],
        ]}
      />
    </Try>
  );
}

function Pair() {
  const [half, setHalf] = useState(10);
  const [enter, setEnter] = useState(1);
  const [cost, setCost] = useState(0.1);
  const [seed, again] = useSeed('Another year', 5);
  const path = useMemo(() => gap(half, 253, seed), [half, seed]);
  const out = tradeGap(path, enter, cost);
  const mean = useMemo(() => {
    const years = 200;
    let sum = 0;
    for (let s = 1; s <= years; s++)
      sum += tradeGap(gap(half, 253, 1000 + s), enter, cost).path.at(-1) ?? 0;
    return sum / years;
  }, [half, enter, cost]);
  const reach = Math.max(4, Math.ceil(Math.max(...out.path.map(Math.abs))));
  return (
    <Try title="Trade a mean-reverting gap">
      <Chart
        title="The gap over a year, in its own deviations"
        series={[
          { name: 'Gap', points: line(path), tone: 'main' },
          {
            name: 'Open above',
            points: [
              [0, enter],
              [252, enter],
            ],
            tone: 'quiet',
            dash: true,
          },
          {
            name: 'Open below',
            points: [
              [0, -enter],
              [252, -enter],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 252]}
        y={[-4, 4]}
        xLabel="days"
        showY={(y) => fix(y, 0)}
      />
      <Chart
        title="Your gain so far, in deviations"
        series={[{ name: 'Gain after cost', points: line(out.path), tone: 'other' }]}
        x={[0, 252]}
        y={[-reach, reach]}
        xLabel="days"
        showY={(y) => fix(y, 0)}
      />
      <Controls>
        <Slider
          label="Half-life"
          shown={`${half} days`}
          min={2}
          max={60}
          value={half}
          onChange={setHalf}
        />
        <Slider
          label="Open at"
          shown={`${enter.toFixed(2)} deviations`}
          min={0.25}
          max={2.5}
          step={0.25}
          value={enter}
          onChange={setEnter}
        />
        <Slider
          label="Cost of each side"
          shown={`${cost.toFixed(2)} deviations`}
          min={0}
          max={0.5}
          step={0.05}
          value={cost}
          onChange={setCost}
        />
      </Controls>
      <Facts
        rows={[
          ['This year', `${out.trades} round trips, ${fix(out.path.at(-1) ?? 0, 1)} deviations`],
          ['Mean of 200 years', `${fix(mean, 1)} deviations`],
          ['Best Sharpe ratio in the gap, no costs', gapSharpe(half).toFixed(1)],
        ]}
      />
      {again}
    </Try>
  );
}

function Free() {
  const [call, setCall] = useState(31.25);
  const [wide, setWide] = useState(50);
  const h = wide / 200;
  const quote = {
    callBid: call - h,
    callAsk: call + h,
    putBid: 23.75 - h,
    putAsk: 23.75 + h,
    stockBid: 1000,
    stockAsk: 1000.2,
  };
  const at = (c: number) => parity({ ...quote, callBid: c - h, callAsk: c + h }, 993);
  const now = parity(quote, 993);
  const best = Math.max(now.conversion, now.reversal);
  return (
    <Try title="Test parity with real quotes">
      <Chart
        title="Sure gain per share in ₹, as the call price moves"
        series={[
          { name: 'Conversion', points: curve(29, 33, (c) => at(c).conversion, 40), tone: 'main' },
          { name: 'Reversal', points: curve(29, 33, (c) => at(c).reversal, 40), tone: 'other' },
          {
            name: 'Nothing',
            points: [
              [29, 0],
              [33, 0],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[29, 33]}
        y={[-3, 2]}
        xLabel="middle of the call’s quote in ₹"
        showX={(x) => x.toFixed(0)}
        showY={(y) => fix(y, 0)}
        mark={{ x: call, label: 'now' }}
      />
      <Controls>
        <Slider
          label="Middle of the call"
          shown={`₹${call.toFixed(2)}`}
          min={29}
          max={33}
          step={0.05}
          value={call}
          onChange={setCall}
        />
        <Slider
          label="Spread of call and put"
          shown={`${wide} paise`}
          min={10}
          max={200}
          step={10}
          value={wide}
          onChange={setWide}
        />
      </Controls>
      <Facts
        rows={[
          ['Conversion', `₹${fix(now.conversion, 2)}`],
          ['Reversal', `₹${fix(now.reversal, 2)}`],
          ['Verdict', best > 0.005 ? 'a gain, if you are first' : 'no trade here'],
        ]}
      />
    </Try>
  );
}

const TRICKS = [
  ['peek', 'Peek at today’s close'],
  ['free', 'Forget the costs'],
  ['best', 'Show the best of 20 rules'],
] as const;
function Fooled() {
  const [lies, setLies] = useState({ peek: false, free: false, best: false });
  const [seed, again] = useSeed('New noise', 14);
  const out = useMemo(() => backTest(lies, seed), [lies, seed]);
  const pts = thin(
    out.path.map((v) => v * 100),
    6,
  );
  const lo = Math.min(-40, ...pts.map((p) => p[1]));
  const hi = Math.max(40, ...pts.map((p) => p[1]));
  return (
    <Try title="Three back-test errors">
      <Chart
        title="Gain in percent, from trading pure noise"
        series={[
          { name: 'Shown to you', points: pts.filter(([i]) => i <= out.cut), tone: 'main' },
          { name: 'The year after', points: pts.filter(([i]) => i >= out.cut), tone: 'loss' },
        ]}
        x={[0, out.path.length - 1]}
        y={[lo, hi]}
        xLabel="years"
        showX={(x) => (x / 252).toFixed(0)}
        showY={(y) => fix(y, 0)}
      />
      <div className="flex flex-wrap gap-3">
        {TRICKS.map(([id, label]) => (
          <Button
            key={id}
            variant={lies[id] ? undefined : 'secondary'}
            aria-pressed={lies[id]}
            onClick={() => {
              setLies({ ...lies, [id]: !lies[id] });
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      <Facts
        rows={[
          [`Sharpe ratio over ${YEARS} years`, fix(out.before, 2)],
          ['Sharpe ratio in the year after', fix(out.after, 2)],
          ['The truth', 'pure noise'],
          ['Upper guide for luck, best of 20', luck(20, YEARS).toFixed(2)],
        ]}
      />
      {again}
    </Try>
  );
}

function Flash() {
  const [fear, setFear] = useState(0.9);
  const [sale, setSale] = useState(2);
  const [halt, setHalt] = useState<'no' | 'yes'>('no');
  const [seed, again] = useSeed('Another day', 1);
  const day = flashDay(fear, sale, halt === 'yes', seed);
  const low = Math.min(-4, Math.floor(day.low));
  const calm = stormy(1, fear / 4);
  return (
    <Try title="A large seller and nervous market makers">
      <Chart
        title="Price in percent, during four hours"
        series={[{ name: 'Price', points: line(day.path.map((p) => p.price)), tone: 'main' }]}
        x={[0, 239]}
        y={[low, 2]}
        xLabel="minutes"
        showY={(y) => fix(y, 0)}
        mark={{ x: 60, label: 'the seller comes' }}
      />
      <Segmented
        label="Ten-minute pause after a 2% fall"
        options={[
          { value: 'no', label: 'No pause' },
          { value: 'yes', label: 'Pause' },
        ]}
        value={halt}
        onChange={setHalt}
      />
      <Controls>
        <Slider
          label="Nerves of the makers"
          shown={fear.toFixed(2)}
          min={0}
          max={1.1}
          step={0.05}
          value={fear}
          onChange={setFear}
        />
        <Slider
          label="Size of the seller"
          shown={sale.toFixed(1)}
          min={0}
          max={3}
          step={0.5}
          value={sale}
          onChange={setSale}
        />
      </Controls>
      <Facts
        rows={[
          ['Lowest price', `${fix(day.low, 1)}%`],
          ['Pauses', String(day.halts)],
          [
            'Volatility at 4mn = nerves',
            calm ? `${calm.toFixed(2)} times the news` : 'no calm state exists',
          ],
        ]}
      />
      {again}
    </Try>
  );
}

export const WIDGETS: Widgets = {
  informed: Informed,
  kyle: Hide,
  maker: Lean,
  account: Accounts,
  impact: Track,
  schedule: Schedule,
  pairs: Pair,
  parity: Free,
  backtest: Fooled,
  flash: Flash,
};
