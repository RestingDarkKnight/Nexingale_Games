/** The things to try in part 17. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import { Book, meanPrice, type Side } from './engine';
import { Ladder, type Rung } from './ladder';
import {
  RandomMarket,
  bounce,
  clear,
  clumping,
  deep,
  filled,
  hawkes,
  memory,
  offered,
  race,
  roll,
  signature,
  splitting,
  wanted,
  wedge,
  type Wish,
} from './maths';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};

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

const BUYS: readonly Wish[] = [
  { price: 104, size: 3 },
  { price: 103, size: 5 },
  { price: 102, size: 4 },
  { price: 101, size: 6 },
  { price: 100, size: 5 },
];
const SELLS: readonly Wish[] = [
  { price: 99, size: 4 },
  { price: 100, size: 3 },
  { price: 101, size: 4 },
  { price: 102, size: 5 },
  { price: 103, size: 6 },
];

function Auction() {
  const [side, setSide] = useState<Side>('buy');
  const [size, setSize] = useState(0);
  const [price, setPrice] = useState(103);
  const mine = { price, size };
  const buys = side === 'buy' ? [...BUYS, mine] : BUYS;
  const sells = side === 'sell' ? [...SELLS, mine] : SELLS;
  const out = clear(buys, sells);
  const steps = (f: (p: number) => number) =>
    curve(98.5, 104.5, (p) => f(Math.round(p * 100) / 100), 240);
  return (
    <Try title="Send your order to the auction">
      <Chart
        title="Shares wanted and offered at each price"
        series={[
          { name: 'Wanted by buyers', points: steps((p) => wanted(buys, p)), tone: 'main' },
          { name: 'Offered by sellers', points: steps((p) => offered(sells, p)), tone: 'other' },
        ]}
        x={[98.5, 104.5]}
        y={[0, 40]}
        xLabel="price in ₹"
        showX={(x) => x.toFixed(0)}
        mark={{ x: out.price, label: 'auction price' }}
      />
      <Segmented
        label="You want to"
        options={[
          { value: 'buy', label: 'Buy' },
          { value: 'sell', label: 'Sell' },
        ]}
        value={side}
        onChange={setSide}
      />
      <Controls>
        <Slider
          label="Your shares"
          shown={String(size)}
          min={0}
          max={15}
          value={size}
          onChange={setSize}
        />
        <Slider
          label="Your limit"
          shown={`₹${price}`}
          min={99}
          max={104}
          value={price}
          onChange={setPrice}
        />
      </Controls>
      <Facts
        rows={[
          ['Auction price', `₹${out.price}`],
          ['Shares traded', String(out.volume)],
          [
            'You',
            size === 0
              ? 'are only watching'
              : (side === 'buy' ? price > out.price : price < out.price)
                ? 'get all your shares'
                : price === out.price
                  ? 'are at the price, and may get a part'
                  : 'do not trade',
          ],
        ]}
      />
    </Try>
  );
}

const START: readonly (readonly [Side, number, number])[] = [
  ['buy', 99.95, 300],
  ['buy', 99.95, 200],
  ['buy', 99.9, 400],
  ['buy', 99.85, 500],
  ['buy', 99.8, 300],
  ['sell', 100.05, 200],
  ['sell', 100.1, 200],
  ['sell', 100.15, 400],
  ['sell', 100.2, 300],
];
const toTicks = (p: number) => Math.round(p * 20);
const rupees = (ticks: number) => (ticks / 20).toFixed(2);

interface Mine {
  readonly book: Book;
  readonly own: Set<number>;
}
function opening(): Mine {
  const book = new Book();
  for (const [side, price, size] of START) book.limit(side, toTicks(price), size);
  return { book, own: new Set() };
}

function Play() {
  const [game, setGame] = useState(opening);
  const [purse, setPurse] = useState({ shares: 0, cash: 0 });
  const [, redraw] = useState(0);
  const [side, setSide] = useState<Side>('buy');
  const [size, setSize] = useState(5);
  const [tick, setTick] = useState(toTicks(100));
  const [news, setNews] = useState('The book is yours. Send an order.');
  const { book } = game;
  const n = size * 100;
  const sign = side === 'buy' ? 1 : -1;
  const settle = (trades: readonly { price: number; size: number }[]) => {
    setPurse({
      shares: purse.shares + sign * trades.reduce((s, t) => s + t.size, 0),
      cash: purse.cash - (sign * trades.reduce((s, t) => s + t.size * t.price, 0)) / 20,
    });
  };
  const tell = (trades: ReturnType<Book['market']>, rest: string) => {
    const done = trades.reduce((s, t) => s + t.size, 0);
    setNews(
      done === 0
        ? rest
        : `${done} traded at ₹${(meanPrice(trades) / 20).toFixed(3)} on average. ${rest}`,
    );
    redraw((x) => x + 1);
  };
  const prices = new Set([...book.prices('buy'), ...book.prices('sell'), tick]);
  const [hi, lo] = [Math.max(...prices), Math.min(...prices)];
  const rungs: Rung[] = [];
  for (let p = Math.min(hi, tick + 8, lo + 14); p >= Math.max(lo, hi - 14); p--)
    rungs.push({
      price: rupees(p),
      buy: book.depth('buy', p),
      sell: book.depth('sell', p),
      mine: [...book.queue('buy', p), ...book.queue('sell', p)].reduce(
        (s, o) => s + (game.own.has(o.id) ? o.size : 0),
        0,
      ),
    });
  const bid = book.best('buy');
  const ask = book.best('sell');
  return (
    <Try title="An exchange of your own">
      <Ladder title="The book. Your own waiting shares stand beside the price" rungs={rungs} />
      <p className="text-sm" aria-live="polite">
        {news}
      </p>
      <Segmented
        label="You want to"
        options={[
          { value: 'buy', label: 'Buy' },
          { value: 'sell', label: 'Sell' },
        ]}
        value={side}
        onChange={setSide}
      />
      <Controls>
        <Slider label="Shares" shown={String(n)} min={1} max={10} value={size} onChange={setSize} />
        <Slider
          label="Price of your limit order"
          shown={`₹${rupees(tick)}`}
          min={toTicks(99.8)}
          max={toTicks(100.2)}
          value={tick}
          onChange={setTick}
        />
        <Button
          onClick={() => {
            const trades = book.market(side, n);
            settle(trades);
            const done = trades.reduce((s, t) => s + t.size, 0);
            tell(trades, done < n ? `${n - done} found nobody.` : '');
          }}
        >
          Take now, at market
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            const { id, trades } = book.limit(side, tick, n);
            game.own.add(id);
            settle(trades);
            const left = book.get(id)?.size ?? 0;
            const level = book.queue(side, tick);
            const ahead = level.slice(0, -1).reduce((s, o) => s + o.size, 0);
            tell(trades, left > 0 ? `${left} wait at ₹${rupees(tick)}, with ${ahead} ahead.` : '');
          }}
        >
          Post a limit order
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setGame(opening());
            setPurse({ shares: 0, cash: 0 });
            setNews('A fresh book.');
          }}
        >
          Start again
        </Button>
      </Controls>
      <Facts
        rows={[
          [
            'Bid and ask',
            `${bid ? `₹${rupees(bid)}` : 'none'} · ${ask ? `₹${rupees(ask)}` : 'none'}`,
          ],
          ['Spread', bid && ask ? `${(ask - bid) * 5} paise` : 'no price'],
          ['Your shares', fix(purse.shares, 0)],
          ['Your cash', `${purse.cash < 0 ? '−' : ''}₹${Math.abs(purse.cash).toFixed(0)}`],
        ]}
      />
    </Try>
  );
}

const LAGS = [1, 2, 3, 5, 10, 20, 50, 100];
function Bounce() {
  const [spread, setSpread] = useState(10);
  const [vol, setVol] = useState(2);
  const [seed, again] = useSeed('Another day', 1);
  const day = useMemo(() => bounce(spread / 100, vol / 100, 5000, seed), [spread, vol, seed]);
  const prices = day.map((d) => d.price);
  const some = day.slice(0, 100);
  const all = some.flatMap((d) => [d.fair, d.price]);
  return (
    <Try title="Measure volatility through the bounce">
      <Chart
        title="The first 100 trades, in paise around ₹100"
        series={[
          { name: 'Last price', points: some.map((d, i): Pt => [i, d.price]), tone: 'main' },
          { name: 'Fair price', points: some.map((d, i): Pt => [i, d.fair]), tone: 'other' },
        ]}
        x={[0, 99]}
        y={[Math.min(...all) - 0.05, Math.max(...all) + 0.05]}
        xLabel="trades"
        showY={(y) => fix(100 * (y - 100), 0)}
      />
      <Chart
        title="Volatility per trade, measured over k trades, in paise"
        series={[
          {
            name: 'Measured',
            points: LAGS.map((k): Pt => [k, 100 * signature(prices, k)]),
            tone: 'main',
          },
          { name: 'True', points: LAGS.map((k): Pt => [k, vol]), tone: 'quiet', dash: true },
        ]}
        x={[1, 100]}
        y={[0, 16]}
        xLabel="k"
        logX
      />
      <Controls>
        <Slider
          label="Spread"
          shown={`${spread} paise`}
          min={0}
          max={20}
          value={spread}
          onChange={setSpread}
        />
        <Slider
          label="True volatility per trade"
          shown={`${vol} paise`}
          min={1}
          max={8}
          value={vol}
          onChange={setVol}
        />
        {again}
      </Controls>
      <Facts
        rows={[
          ['Spread by Roll’s formula', `${(100 * roll(prices)).toFixed(1)} paise`],
          ['Volatility from trade to trade', `${(100 * signature(prices, 1)).toFixed(1)} paise`],
          ['Over 100 trades', `${(100 * signature(prices, 100)).toFixed(1)} paise`],
        ]}
      />
    </Try>
  );
}

const PLACES = Array.from({ length: 12 }, (_, i) => i + 1);
function Race() {
  const [bid, setBid] = useState(5);
  const [ask, setAsk] = useState(2);
  const [leave, setLeave] = useState(14);
  const v = leave / 20;
  const u = useMemo(() => race(1.85, 0.94, v), [v]);
  const at = (b: number, a: number) => u[b]?.[a] ?? 0;
  const fills = useMemo(() => PLACES.map((m) => filled(1.85, 0.94, v, m, ask)), [v, ask]);
  return (
    <Try title="Which queue empties first?">
      <Chart
        title={`Chance that the price goes up next, with ${bid} orders at the bid`}
        series={[
          { name: 'The queue model', points: PLACES.map((a): Pt => [a, at(bid, a)]), tone: 'main' },
          {
            name: 'Plain share, b/(a + b)',
            points: PLACES.map((a): Pt => [a, bid / (a + bid)]),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[1, 12]}
        y={[0, 1]}
        xLabel="orders at the ask"
        showY={(y) => pc(y, 0)}
        mark={{ x: ask, label: 'now' }}
      />
      <Chart
        title="Chance that your order at the bid trades before the price rises"
        series={[
          { name: 'Filled', points: PLACES.map((m, i): Pt => [m, fills[i] ?? 0]), tone: 'main' },
        ]}
        x={[1, 12]}
        y={[0, 1]}
        xLabel="your place in the bid queue"
        showY={(y) => pc(y, 0)}
      />
      <Controls>
        <Slider
          label="Orders at the bid"
          shown={String(bid)}
          min={1}
          max={12}
          value={bid}
          onChange={setBid}
        />
        <Slider
          label="Orders at the ask"
          shown={String(ask)}
          min={1}
          max={12}
          value={ask}
          onChange={setAsk}
        />
        <Slider
          label="Cancellations per order"
          shown={v.toFixed(2)}
          min={0}
          max={30}
          value={leave}
          onChange={setLeave}
        />
      </Controls>
      <Facts
        rows={[
          ['Price goes up next', pc(at(bid, ask), 0)],
          ['Filled if you are first', pc(fills[0] ?? 0, 0)],
          [
            `Filled if you join as number ${bid + 1}`,
            pc(fills[bid] ?? filled(1.85, 0.94, v, bid + 1, ask), 0),
          ],
        ]}
      />
    </Try>
  );
}

const SPAN = 4000;
function Fever() {
  const [strength, setStrength] = useState(80);
  const [seed, again] = useSeed('Another hour', 2);
  const g = strength / 100;
  const count = (times: readonly number[]) => {
    const bins = new Array<number>(120).fill(0);
    for (const t of times)
      if (t < 600) bins[Math.floor(t / 5)] = (bins[Math.floor(t / 5)] ?? 0) + 1;
    return bins.map((n, i): Pt => [i / 12, n]);
  };
  const [burst, calm] = useMemo(
    () => [hawkes(1 - g, g, 1, SPAN, seed), hawkes(1, 0, 1, SPAN, seed + 100)],
    [g, seed],
  );
  const [a, b] = [count(burst), count(calm)];
  return (
    <Try title="Compare Poisson and Hawkes arrivals">
      <Chart
        title="Trades in each five seconds. Both have one trade a second on average"
        series={[
          { name: 'With echo', points: a, tone: 'main' },
          { name: 'Without', points: b, tone: 'quiet' },
        ]}
        x={[0, 10]}
        y={[0, Math.max(30, ...a.map(([, y]) => y))]}
        xLabel="minutes"
      />
      <Controls>
        <Slider
          label="Children of each trade, g"
          shown={g.toFixed(2)}
          min={0}
          max={92}
          value={strength}
          onChange={setStrength}
        />
        {again}
      </Controls>
      <Facts
        rows={[
          ['Trades that are an echo', pc(g, 0)],
          ['Variance over mean, by the formula', (1 / (1 - g) ** 2).toFixed(1)],
          ['Counted here in windows of 40 seconds', clumping(burst, SPAN, 40).toFixed(1)],
        ]}
      />
    </Try>
  );
}

const APART = [1, 2, 4, 8, 16, 32, 64, 128, 256];
function Splits() {
  const [tail, setTail] = useState(15);
  const [crowd, setCrowd] = useState(4);
  const [seed, again] = useSeed('Another week', 3);
  const signs = useMemo(() => splitting(tail / 10, crowd, 40000, seed), [tail, crowd, seed]);
  const c = APART.map((l): Pt => [l, memory(signs, l)]);
  const law = (c[2]?.[1] ?? 0) * 4 ** (tail / 10 - 1);
  return (
    <Try title="Split large orders into small ones">
      <p className="text-sm leading-relaxed break-all text-muted" aria-hidden="true">
        {signs.slice(500, 620).map((s, i) => (
          <span key={i} className={s > 0 ? 'text-bid' : 'text-ask'}>
            {s > 0 ? '▲' : '▼'}
          </span>
        ))}
      </p>
      <Chart
        title="Correlation of two signs, by their distance"
        series={[
          { name: 'Counted in 40,000 trades', points: c, tone: 'main' },
          {
            name: 'Power law with ζ − 1',
            points: APART.map((l): Pt => [l, Math.min(law * l ** (1 - tail / 10), 1)]),
            tone: 'other',
            dash: true,
          },
        ]}
        x={[1, 256]}
        y={[-0.05, 0.6]}
        xLabel="trades apart"
        logX
        showY={(y) => fix(y, 1)}
      />
      <Controls>
        <Slider
          label="Tail of the job sizes, ζ"
          shown={(tail / 10).toFixed(1)}
          min={12}
          max={30}
          value={tail}
          onChange={setTail}
        />
        <Slider
          label="Jobs at the same time"
          shown={String(crowd)}
          min={1}
          max={12}
          value={crowd}
          onChange={setCrowd}
        />
        {again}
      </Controls>
      <Facts
        rows={[
          ['Next trade has the same sign', pc((1 + (c[0]?.[1] ?? 0)) / 2, 0)],
          ['Trade 64 later has the same sign', pc((1 + (c[6]?.[1] ?? 0)) / 2, 1)],
          ['Memory', tail < 20 ? 'long' : 'short'],
        ]}
      />
    </Try>
  );
}

function Wedge() {
  const [share, setShare] = useState(25);
  const [link, setLink] = useState(0);
  const rho = link / 100;
  const s = share / 100;
  return (
    <Try title="The next move in the diffusion limit">
      <Chart
        title="Chance that the price rises next"
        series={[
          {
            name: 'Your correlation',
            points: curve(0.001, 0.999, (x) => wedge(x, 1 - x, rho), 80),
            tone: 'main',
          },
          {
            name: 'Plain share',
            points: curve(0.001, 0.999, (x) => x, 80),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 1]}
        y={[0, 1]}
        xLabel="share of the bid in both queues"
        showX={(x) => pc(x, 0)}
        showY={(y) => pc(y, 0)}
        mark={{ x: s, label: 'now' }}
      />
      <Controls>
        <Slider
          label="Share of the bid"
          shown={pc(s, 0)}
          min={2}
          max={98}
          value={share}
          onChange={setShare}
        />
        <Slider
          label="Correlation of the two queues"
          shown={fix(rho, 2)}
          min={-95}
          max={95}
          value={link}
          onChange={setLink}
        />
      </Controls>
      <Facts
        rows={[
          ['Price goes up next', pc(wedge(s, 1 - s, rho), 1)],
          [
            'Angle of the stretched corner',
            `${((2 * 180 * Math.atan(Math.sqrt((1 + rho) / (1 - rho)))) / Math.PI).toFixed(0)}°`,
          ],
        ]}
      />
    </Try>
  );
}

function Deep() {
  const [scale, setScale] = useState(20);
  const [size, setSize] = useState(5);
  const upTo = (x: number) => 100 * (x - scale * (1 - Math.exp(-x / scale)));
  let push = 0;
  while (upTo(push) < size * 100) push += 0.02;
  let twice = push;
  while (upTo(twice) < size * 200) twice += 0.02;
  return (
    <Try title="Buy into the average book">
      <Chart
        title="Shares waiting at each distance from the price"
        series={[
          { name: 'The book', points: curve(0, 40, (x) => 100 * deep(x, scale), 80), tone: 'main' },
          {
            name: 'What you eat',
            points: curve(0, 40, (x) => (x <= push ? 100 * deep(x, scale) : 0), 80),
            tone: 'other',
            fill: true,
          },
        ]}
        x={[0, 40]}
        y={[0, 100]}
        xLabel="ticks from the price"
      />
      <Controls>
        <Slider
          label="Width of the thin zone, ℓ"
          shown={`${scale} ticks`}
          min={2}
          max={30}
          value={scale}
          onChange={setScale}
        />
        <Slider
          label="Shares you buy"
          shown={String(size * 100)}
          min={1}
          max={60}
          value={size}
          onChange={setSize}
        />
      </Controls>
      <Facts
        rows={[
          ['You push the price by', `${push.toFixed(1)} ticks`],
          ['Square root formula', `${Math.sqrt(2 * scale * size).toFixed(1)} ticks`],
          ['Twice the size would push', `${(twice / push).toFixed(2)} times as far`],
        ]}
      />
    </Try>
  );
}

function Market() {
  const [join, setJoin] = useState(50);
  const [hit, setHit] = useState(10);
  const [leave, setLeave] = useState(10);
  const rates = { join: join / 100, hit: hit / 10, leave: leave / 100 };
  const [world, setWorld] = useState(() => new RandomMarket(rates, 3));
  const [, redraw] = useState(0);
  const [speed, setSpeed] = useState('');
  const run = (n: number) => {
    const from = performance.now();
    for (let i = 0; i < n; i++) world.step(rates);
    const ms = performance.now() - from;
    if (n > 1000)
      setSpeed(`${Math.round(n / Math.max(ms, 1)).toLocaleString('en-IN')} thousand a second`);
    redraw((x) => x + 1);
  };
  const { book, bid, ask, mids } = world;
  const top = Math.ceil((bid + ask) / 2) + 6;
  const rungs = Array.from({ length: 13 }, (_, i): Rung => {
    const p = top - i;
    return { price: String(p), buy: book.depth('buy', p), sell: book.depth('sell', p) };
  });
  const step = Math.max(1, Math.ceil(mids.length / 300));
  const path = mids.flatMap((m, i): Pt[] => (i % step === 0 ? [[i, m]] : []));
  const ys = path.map(([, y]) => y);
  return (
    <Try title="Simulate random traders">
      <Ladder title="The book, prices in ticks" rungs={rungs} />
      <Controls>
        <Button
          onClick={() => {
            run(1);
          }}
        >
          One order
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            run(100);
          }}
        >
          100 orders
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            run(20000);
          }}
        >
          20,000 orders
        </Button>
        <Slider
          label="New limit orders at each price"
          shown={rates.join.toFixed(2)}
          min={15}
          max={150}
          value={join}
          onChange={setJoin}
        />
        <Slider
          label="Market orders on each side"
          shown={rates.hit.toFixed(1)}
          min={2}
          max={40}
          value={hit}
          onChange={setHit}
        />
        <Slider
          label="Cancellations of each order"
          shown={rates.leave.toFixed(2)}
          min={4}
          max={80}
          value={leave}
          onChange={setLeave}
        />
        <Button
          variant="ghost"
          onClick={() => {
            setWorld(new RandomMarket(rates, world.events + 5));
            setSpeed('');
          }}
        >
          Start again
        </Button>
      </Controls>
      {path.length > 20 && (
        <Chart
          title="Mid price, in ticks"
          series={[{ name: 'Mid', points: path, tone: 'main' }]}
          x={[0, mids.length]}
          y={[Math.min(...ys) - 2, Math.max(...ys) + 2]}
          xLabel="orders"
          showX={(x) => (x >= 1000 ? `${Math.round(x / 1000)}k` : x.toFixed(0))}
        />
      )}
      <Facts
        rows={[
          ['Orders sent, trades made', `${world.events} · ${world.trades}`],
          [
            'Mean spread',
            world.time > 0 ? `${(world.spreadSum / world.time).toFixed(2)} ticks` : 'none yet',
          ],
          [
            'Waiting now, and by the balance',
            `${book.waiting.length} · ${Math.max(0, (2 * (12 * rates.join - rates.hit)) / rates.leave).toFixed(0)}`,
          ],
          ...(speed ? [['Your browser, orders handled', speed] as const] : []),
        ]}
      />
    </Try>
  );
}

export const WIDGETS: Widgets = {
  auction: Auction,
  play: Play,
  bounce: Bounce,
  race: Race,
  hawkes: Fever,
  splits: Splits,
  wedge: Wedge,
  deep: Deep,
  market: Market,
};
