/** The things to try in the mixed trade. Choices go into one plan, which the last chapter runs. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Bars } from '../course/bars';
import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import {
  CAPITAL,
  DAYS,
  HALF,
  LOT,
  MARKET,
  NIGHT,
  SHARE,
  TRUTH,
  fair,
  growth,
  growthAtEnd,
  impliedAt,
  legsOf,
  live,
  lives,
  money,
  nightSize,
  pastNights,
  varianceLeft,
  worth,
  type Plan,
} from './maths';
import { usePlan } from './plan';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const rupees = (x: number, d = 0) =>
  `${x < 0 && Number(x.toFixed(d)) !== 0 ? '−' : ''}₹${Math.abs(x).toFixed(d)}`;
const whole = (x: number) =>
  `${x < 0 ? '−' : ''}₹${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const line = (xs: readonly number[]): Pt[] => xs.map((v, i) => [i, v] as const);
const Kept = () => <p className="text-sm text-muted">Kept in your plan for the last chapter.</p>;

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

function Crush() {
  const [day, setDay] = useState(0);
  const [size, setSize] = useState(7.5);
  const view = { quiet: MARKET.quiet, night: size / 100 };
  const shown = impliedAt(day, DAYS, view);
  const ends = Array.from({ length: 63 - day }, (_, i) => day + i + 1);
  return (
    <Try title="Implied volatility around an event">
      <Chart
        title="Implied volatility, by the day on which an option ends"
        series={[
          {
            name: 'With the night inside',
            points: ends.map((e) => [e, impliedAt(day, e, view)] as const),
            tone: 'main',
          },
          {
            name: 'Quiet days only',
            points: [
              [day, 0.22],
              [63, 0.22],
            ],
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 63]}
        y={[0, 1]}
        xLabel="last day of the option"
        showY={(y) => pc(y, 0)}
        mark={{ x: DAYS, label: 'our option' }}
      />
      <Controls>
        <Slider
          label="Today is day"
          shown={String(day)}
          min={0}
          max={15}
          value={day}
          onChange={setDay}
        />
        <Slider
          label="Size of the night in the prices"
          shown={`${size.toFixed(1)}%`}
          min={0}
          max={15}
          step={0.5}
          value={size}
          onChange={setSize}
        />
      </Controls>
      <Facts
        rows={[
          ['Our option shows', pc(shown, 1)],
          [
            'Straddle at ₹1000',
            rupees(
              worth(legsOf({ side: 'buy', wings: false }), SHARE, varianceLeft(day, view)).price,
              1,
            ),
          ],
          [
            'Part of the variance in that night',
            day <= NIGHT ? pc((size / 100) ** 2 / varianceLeft(day, view), 0) : 'the night is over',
          ],
        ]}
      />
    </Try>
  );
}

function Side() {
  const { plan, set } = usePlan();
  const legs = legsOf({ side: plan.side, wings: false });
  const start = worth(legs, SHARE, varianceLeft(0)).price;
  return (
    <Try title="Choose the trade">
      <Segmented
        label="Your side"
        options={[
          { value: 'sell', label: 'Sell the straddle' },
          { value: 'buy', label: 'Buy it' },
        ]}
        value={plan.side}
        onChange={(side) => {
          set({ side });
        }}
      />
      <Chart
        title="Gain at the end, ₹ a share"
        series={[
          {
            name: 'Your side',
            points: curve(750, 1250, (s) => worth(legs, s, 0).price - start, 100),
            tone: 'main',
          },
        ]}
        x={[750, 1250]}
        y={[-200, 200]}
        xLabel="share price at the end"
        showX={(x) => x.toFixed(0)}
        showY={(y) => fix(y, 0)}
      />
      <Facts
        rows={[
          [plan.side === 'sell' ? 'You get now' : 'You pay now', rupees(Math.abs(start), 1)],
          [
            plan.side === 'sell' ? 'You gain if it ends between' : 'You gain if it ends outside',
            `₹${(SHARE - Math.abs(start)).toFixed(0)} and ₹${(SHARE + Math.abs(start)).toFixed(0)}`,
          ],
        ]}
      />
      <Kept />
    </Try>
  );
}

function Past() {
  const [n, setN] = useState(24);
  const [seed, again] = useSeed('Another company, same truth', 3);
  const nights = useMemo(() => pastNights(n, seed), [n, seed]);
  const { size, error } = nightSize(nights);
  const big = Math.max(...nights.map(Math.abs));
  return (
    <Try title="Test the edge on past events">
      <Bars
        title="Size of each past night, in percent"
        values={nights.map((x) => 100 * Math.abs(x))}
        show={(v) => v.toFixed(0)}
        lit={(k) => Math.abs(nights[k - 1] ?? 0) > MARKET.night}
        from={1}
        top={25}
      />
      <p className="text-sm text-muted">Bright bars were larger than the 7.5% in the prices.</p>
      <Slider
        label="Nights you can look at"
        shown={String(n)}
        min={8}
        max={60}
        value={n}
        onChange={setN}
      />
      <Facts
        rows={[
          ['A typical night', `${pc(size, 1)} ± ${pc(error, 1)}`],
          ['The prices say', pc(MARKET.night, 1)],
          ['The gap, in errors', fix((MARKET.night - size) / error, 1)],
          ['The wildest night', pc(big, 1)],
        ]}
      />
      {again}
    </Try>
  );
}

function Fair() {
  const [usual, setUsual] = useState(4.5);
  const [odds, setOdds] = useState(10);
  const [quiet, setQuiet] = useState(20);
  const legs = legsOf({ side: 'buy', wings: false });
  const view = { ...TRUTH, usual: usual / 100, quiet: quiet / 100 };
  const market = worth(legs, SHARE, varianceLeft(0)).price;
  const at = (p: number) => fair(legs, SHARE, { ...view, odds: p });
  const mine = at(odds / 100);
  return (
    <Try title="Break-even beliefs">
      <Chart
        title="Value of the straddle in ₹, by the chance of a wild night"
        series={[
          { name: 'Your value', points: curve(0, 60, (p) => at(p / 100), 30), tone: 'main' },
          {
            name: 'Price',
            points: [
              [0, market],
              [60, market],
            ],
            tone: 'other',
            dash: true,
          },
        ]}
        x={[0, 60]}
        y={[40, 100]}
        xLabel="chance of a night of size 12%"
        showX={(x) => `${x.toFixed(0)}%`}
        showY={(y) => y.toFixed(0)}
        mark={{ x: odds, label: 'your belief' }}
      />
      <Controls>
        <Slider
          label="Chance of a wild night"
          shown={`${odds}%`}
          min={0}
          max={60}
          value={odds}
          onChange={setOdds}
        />
        <Slider
          label="Size of a usual night"
          shown={`${usual.toFixed(1)}%`}
          min={2}
          max={9}
          step={0.5}
          value={usual}
          onChange={setUsual}
        />
        <Slider
          label="Volatility of quiet days"
          shown={`${quiet}%`}
          min={14}
          max={30}
          value={quiet}
          onChange={setQuiet}
        />
      </Controls>
      <Facts
        rows={[
          ['Worth to you', rupees(mine, 1)],
          ['Price', rupees(market, 1)],
          [
            'Edge of a seller',
            `${rupees(market - mine, 1)} a share, ${whole((market - mine) * LOT)} a lot`,
          ],
        ]}
      />
    </Try>
  );
}

function Shape() {
  const { plan, set } = usePlan();
  const { side, wings, lots } = plan;
  const legs = legsOf(plan);
  const start = worth(legs, SHARE, varianceLeft(0)).price;
  const end = (s: number) => worth(legs, s, 0).price - start;
  const grow = useMemo(
    () => Array.from({ length: 31 }, (_, n) => [n, 100 * growthAtEnd({ side, wings }, n)] as const),
    [side, wings],
  );
  const best = grow.reduce((a, b) => (b[1] > a[1] ? b : a));
  const at = (move: number) =>
    money(Math.min(end(SHARE * (1 + move)), end(SHARE * (1 - move))), lots);
  return (
    <Try title="Position size and maximum loss">
      <Segmented
        label="Insurance at 880 and 1120"
        options={[
          { value: 'no', label: 'No wings' },
          { value: 'yes', label: 'With wings' },
        ]}
        value={wings ? 'yes' : 'no'}
        onChange={(v) => {
          set({ wings: v === 'yes' });
        }}
      />
      <Slider
        label="Lots of 250 shares"
        shown={String(lots)}
        min={1}
        max={30}
        value={lots}
        onChange={(v) => {
          set({ lots: v });
        }}
      />
      <Chart
        title="Gain at the end, in percent of your ₹10 lakh"
        series={[
          {
            name: 'Your trade',
            points: curve(750, 1250, (s) => (100 * money(end(s), lots)) / CAPITAL, 100),
            tone: 'main',
          },
        ]}
        x={[750, 1250]}
        y={[-60, 60]}
        xLabel="share price at the end"
        showX={(x) => x.toFixed(0)}
        showY={(y) => `${fix(y, 0)}%`}
      />
      <Chart
        title="Mean growth of your money per trade, in percent"
        series={[{ name: 'Growth', points: grow.filter(([, g]) => g > -4), tone: 'other' }]}
        x={[0, 30]}
        y={[-3, 3]}
        xLabel="lots"
        showY={(y) => fix(y, 0)}
        mark={{ x: lots, label: 'you' }}
      />
      <Facts
        rows={[
          ['If it ends 10% away', whole(at(0.1))],
          ['If it ends 25% away', whole(at(0.25))],
          ['Lots with the best growth', best[1] > 0 ? String(best[0]) : 'none, do not trade'],
        ]}
      />
      <Kept />
    </Try>
  );
}

function Entry() {
  const { plan, set } = usePlan();
  const [filled, setFilled] = useState(60);
  const [away, setAway] = useState(50);
  const d = away / 100;
  const legs = legsOf(plan).length;
  const wait = (f: number) => (1 - f) * (HALF + d);
  const edge = Math.abs(worth(legsOf(plan), SHARE, varianceLeft(0)).price - fair(legsOf(plan)));
  const pay = legs * (plan.orders === 'take' ? HALF : wait(filled / 100));
  return (
    <Try title="Market order or limit order">
      <Segmented
        label="Your orders"
        options={[
          { value: 'take', label: 'Take the bid' },
          { value: 'wait', label: 'Wait at the middle' },
        ]}
        value={plan.orders}
        onChange={(orders) => {
          set({ orders });
        }}
      />
      <Chart
        title="Mean cost of one option, in ₹"
        series={[
          { name: 'Waiting', points: curve(0, 100, (f) => wait(f / 100), 20), tone: 'main' },
          {
            name: 'Taking',
            points: [
              [0, HALF],
              [100, HALF],
            ],
            tone: 'other',
            dash: true,
          },
        ]}
        x={[0, 100]}
        y={[0, 2]}
        xLabel="chance to be filled"
        showX={(x) => `${x.toFixed(0)}%`}
        showY={(y) => y.toFixed(1)}
        mark={{ x: filled, label: 'now' }}
      />
      <Controls>
        <Slider
          label="Chance to be filled"
          shown={`${filled}%`}
          min={0}
          max={100}
          step={5}
          value={filled}
          onChange={setFilled}
        />
        <Slider
          label="Price moves away if not"
          shown={`${away} paise`}
          min={0}
          max={100}
          step={5}
          value={away}
          onChange={setAway}
        />
      </Controls>
      <Facts
        rows={[
          ['Options in your trade', String(legs)],
          ['Edge on paper', rupees(edge, 1)],
          ['Paid to get in', `${rupees(pay, 2)}, ${pc(pay / edge, 0)} of the edge`],
          ['Waiting pays above', `${((100 * d) / (HALF + d)).toFixed(0)}% filled`],
        ]}
      />
      <Kept />
    </Try>
  );
}

const HEDGES = [
  { value: 'never', label: 'Never' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'daily', label: 'Daily' },
] as const;

function Hedge() {
  const { plan, set } = usePlan();
  const [seed, again] = useSeed('Another month', 11);
  const { side, wings, orders } = plan;
  const base: Plan = { ...plan, exit: 'expiry' };
  const mine = live(base, seed);
  const bare = live({ ...base, hedge: 'never' }, seed);
  const swings = useMemo(
    () =>
      HEDGES.map(({ value }) => {
        const r = lives({ side, wings, orders, lots: 1, exit: 'expiry', hedge: value }, 1500);
        return [value, `${rupees(r.mean, 1)} ± ${r.sd.toFixed(0)}`] as const;
      }),
    [side, wings, orders],
  );
  const reach = Math.max(60, ...mine.path.map(Math.abs), ...bare.path.map(Math.abs)) * 1.1;
  const say = (k: Plan['hedge']) => swings.find(([v]) => v === k)?.[1] ?? '';
  return (
    <Try title="Compare hedging schedules">
      <Segmented
        label="Trade the share"
        options={HEDGES}
        value={plan.hedge}
        onChange={(h) => {
          set({ hedge: h });
        }}
      />
      <Chart
        title="Gain so far, ₹ a share"
        series={[
          { name: 'Your hedge', points: line(mine.path), tone: 'main' },
          { name: 'No hedge', points: line(bare.path), tone: 'quiet', dash: true },
        ]}
        x={[0, DAYS]}
        y={[-reach, reach]}
        xLabel="trading days"
        showY={(y) => fix(y, 0)}
        mark={{ x: NIGHT, label: 'the night' }}
      />
      <Facts
        rows={[
          ['1500 months, never', say('never')],
          ['1500 months, weekly', say('weekly')],
          ['1500 months, daily', say('daily')],
        ]}
      />
      {again}
      <Kept />
    </Try>
  );
}

function Night() {
  const { plan, set } = usePlan();
  const [seed, setSeed] = useState(21);
  const [day, setDay] = useState(0);
  const whole21 = useMemo(() => live({ ...plan, exit: 'expiry' }, seed), [plan, seed]);
  const left = useMemo(() => live({ ...plan, exit: 'morning' }, seed), [plan, seed]);
  const [gone, setGone] = useState(false);
  const run = gone ? left : whole21;
  const seen = run.path.slice(0, day + 1);
  const share = run.share[day] ?? SHARE;
  const over = gone || day === DAYS;
  const now = seen.at(-1) ?? 0;
  const reach = Math.max(60, ...seen.map(Math.abs)) * 1.1;
  const morning = day === NIGHT + 1 && !gone;
  return (
    <Try title="Follow the trade day by day">
      <Chart
        title="Your gain so far, ₹ a share"
        series={[{ name: 'Gain after costs', points: line(seen), tone: 'main' }]}
        x={[0, DAYS]}
        y={[-reach, reach]}
        xLabel="trading days"
        showY={(y) => fix(y, 0)}
        mark={{ x: NIGHT, label: 'results tonight' }}
      />
      <Facts
        rows={[
          ['Day', `${day} of ${DAYS}`],
          ['Share', `₹${share.toFixed(0)}`],
          [
            'Prices show a volatility of',
            day < DAYS ? pc(impliedAt(day), 0) : 'nothing, it is over',
          ],
          ['Your gain', `${rupees(now, 1)} a share, ${whole(money(now, plan.lots))} in all`],
          ...(over
            ? ([
                [
                  'Before, night, after',
                  [run.before, run.night, run.after].map((x) => fix(x, 0)).join(' · '),
                ],
                ['Costs', rupees(-run.costs, 1)],
              ] as const)
            : []),
        ]}
      />
      {morning && (
        <p className="font-medium" role="status">
          The share opened at ₹{share.toFixed(0)}. Stay or go?
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {over ? (
          <Button
            onClick={() => {
              setSeed(seed + 1);
              setDay(0);
              setGone(false);
            }}
          >
            Live another month
          </Button>
        ) : morning ? (
          <>
            <Button
              onClick={() => {
                set({ exit: 'morning' });
                setGone(true);
              }}
            >
              Close it now
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                set({ exit: 'expiry' });
                setDay(day + 1);
              }}
            >
              Stay to the end
            </Button>
          </>
        ) : (
          <>
            <Button
              onClick={() => {
                setDay(day + 1);
              }}
            >
              {day === NIGHT ? 'Sleep, if you can' : 'Next day'}
            </Button>
            {day !== NIGHT && (
              <Button
                variant="secondary"
                onClick={() => {
                  setDay(day < NIGHT ? NIGHT : DAYS);
                }}
              >
                {day < NIGHT ? 'To the evening before' : 'To the end'}
              </Button>
            )}
          </>
        )}
      </div>
    </Try>
  );
}

const BIN = 20;
const LOW = -10;
function Verdict() {
  const { plan, set } = usePlan();
  const [ran, setRan] = useState<{ plan: Plan; out: ReturnType<typeof lives> } | null>(null);
  const [round, setRound] = useState(0);
  const same = ran !== null && JSON.stringify(ran.plan) === JSON.stringify(plan);
  const bins = useMemo(() => {
    const b = Array.from({ length: 17 }, () => 0);
    for (const x of ran?.out.totals ?? []) {
      const i = Math.min(16, Math.max(0, Math.floor(x / BIN) - LOW));
      b[i] = (b[i] ?? 0) + 1 / (ran?.out.totals.length ?? 1);
    }
    return b;
  }, [ran]);
  return (
    <Try title="Simulate the plan 2000 times">
      <div className="space-y-3">
        <p className="mb-1 text-sm text-muted">Side</p>
        <Segmented
          label="Side"
          options={[
            { value: 'sell', label: 'Sell' },
            { value: 'buy', label: 'Buy' },
          ]}
          value={plan.side}
          onChange={(side) => {
            set({ side });
          }}
        />
        <p className="mb-1 text-sm text-muted">Insurance</p>
        <Segmented
          label="Insurance"
          options={[
            { value: 'no', label: 'No wings' },
            { value: 'yes', label: 'With wings' },
          ]}
          value={plan.wings ? 'yes' : 'no'}
          onChange={(v) => {
            set({ wings: v === 'yes' });
          }}
        />
        <p className="mb-1 text-sm text-muted">Orders</p>
        <Segmented
          label="Orders"
          options={[
            { value: 'take', label: 'Take' },
            { value: 'wait', label: 'Wait' },
          ]}
          value={plan.orders}
          onChange={(orders) => {
            set({ orders });
          }}
        />
        <p className="mb-1 text-sm text-muted">Hedge</p>
        <Segmented
          label="Hedge"
          options={HEDGES}
          value={plan.hedge}
          onChange={(h) => {
            set({ hedge: h });
          }}
        />
        <p className="mb-1 text-sm text-muted">Way out</p>
        <Segmented
          label="Way out"
          options={[
            { value: 'morning', label: 'Go at dawn' },
            { value: 'expiry', label: 'Stay' },
          ]}
          value={plan.exit}
          onChange={(exit) => {
            set({ exit });
          }}
        />
      </div>
      <Slider
        label="Lots"
        shown={String(plan.lots)}
        min={1}
        max={30}
        value={plan.lots}
        onChange={(lots) => {
          set({ lots });
        }}
      />
      <Button
        onClick={() => {
          setRan({ plan, out: lives(plan, 2000, 1 + 2000 * round) });
          setRound(round + 1);
        }}
      >
        {same ? 'Run 2000 fresh lives' : 'Run my plan'}
      </Button>
      {ran && (
        <>
          {!same && <p className="text-sm text-muted">This is the plan before your last change.</p>}
          <Bars
            title="Gains, in steps of ₹20 a share. The first and last bars hold the rest"
            values={bins}
            show={(v) => pc(v, 0)}
            lit={(k) => k >= 0}
            from={LOW}
          />
          <Facts
            rows={[
              [
                'Mean gain',
                `${rupees(ran.out.mean, 1)} a share, ${whole(money(ran.out.mean, ran.plan.lots))}`,
              ],
              ['Swing', `${rupees(ran.out.sd, 0)} a share`],
              ['Lives with a gain', pc(ran.out.wins, 0)],
              ['Mean of the worst 5%', whole(money(ran.out.tail, ran.plan.lots))],
              ['The worst life', whole(money(ran.out.worst, ran.plan.lots))],
              [
                'Growth of your money per trade',
                `${fix(100 * growth(ran.out.totals, ran.plan.lots), 2)}%`,
              ],
              [
                'Trades until you could know',
                ran.out.mean > 0
                  ? String(Math.ceil(((2 * ran.out.sd) / ran.out.mean) ** 2))
                  : 'it loses on average',
              ],
              [
                'Before · night · after · costs',
                Object.values(ran.out.parts)
                  .map((x) => fix(x, 1))
                  .join(' · '),
              ],
            ]}
          />
        </>
      )}
    </Try>
  );
}

export const WIDGETS: Widgets = {
  crush: Crush,
  side: Side,
  past: Past,
  fair: Fair,
  shape: Shape,
  entry: Entry,
  hedge: Hedge,
  night: Night,
  verdict: Verdict,
};
