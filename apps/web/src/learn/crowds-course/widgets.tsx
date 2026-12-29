/** The things to try in part 16. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Bars } from '../course/bars';
import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import { Plane } from '../several-variables/plane';
import {
  Pile,
  bestGuess,
  calls,
  demand,
  demandDays,
  depthGuess,
  followSign,
  followed,
  groups,
  growing,
  majority,
  mistaken,
  queue,
  restPoint,
  rounds,
  settle,
  trust,
  wholeFall,
  wrongQueue,
} from './maths';
import { Line, PileBoard } from './pile';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const line = (ys: readonly number[]) => ys.map((y, i): Pt => [i, y]);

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

function Settle() {
  const [eager, setEager] = useState(15);
  const e = eager / 10;
  const gaps = settle(20, e, 12);
  return (
    <Try title="Simulate a cobweb market">
      <Chart
        title="Market price around a natural price of ₹30"
        series={[
          { name: 'Market price', points: line(gaps.map((g) => 30 + g)), tone: 'main' },
          { name: 'Natural price', points: line(gaps.map(() => 30)), tone: 'quiet', dash: true },
        ]}
        x={[0, 12]}
        y={[0, 60]}
        xLabel="seasons"
        showY={(y) => `₹${y.toFixed(0)}`}
      />
      <Controls>
        <Slider
          label="Strength of the reaction, bk"
          shown={e.toFixed(1)}
          min={1}
          max={23}
          value={eager}
          onChange={setEager}
        />
      </Controls>
      <Facts
        rows={[
          ['The gap is multiplied by', fix(1 - e, 1)],
          [
            'What happens',
            e < 1
              ? 'It glides home'
              : e === 1
                ? 'Home in one season'
                : e < 2
                  ? 'It swings, and settles'
                  : e === 2
                    ? 'It swings for ever'
                    : 'It swings wider and wider',
          ],
        ]}
      />
    </Try>
  );
}

function Share() {
  const [growth, setGrowth] = useState(70);
  const [want, setWant] = useState(120);
  const g = growth / 1000;
  const r = want / 1000;
  const v = growing(10, r, g);
  const ten = 1 - ((1 + g) / (1 + r)) ** 10;
  return (
    <Try title="Sensitivity of a discounted cash flow value">
      <Chart
        title="Worth of a share that pays ₹10 next year"
        series={[
          {
            name: 'Worth',
            points: curve(0.03, r - 0.0125, (x) => growing(10, r, x), 80),
            tone: 'main',
          },
        ]}
        x={[0.03, r - 0.0125]}
        y={[0, 800]}
        xLabel="growth for ever"
        showX={(x) => pc(x, 1)}
        showY={(y) => `₹${y.toFixed(0)}`}
        mark={{ x: g, label: 'yours' }}
      />
      <Controls>
        <Slider
          label="Growth"
          shown={pc(g, 1)}
          min={30}
          max={90}
          value={growth}
          onChange={setGrowth}
        />
        <Slider
          label="Return that you want"
          shown={pc(r, 1)}
          min={100}
          max={150}
          value={want}
          onChange={setWant}
        />
      </Controls>
      <Facts
        rows={[
          ['Worth', `₹${v.toFixed(0)}`],
          ['With half a point less growth', `₹${growing(10, r, g - 0.005).toFixed(0)}`],
          ['Part that lies beyond ten years', pc(1 - ten, 0)],
        ]}
      />
    </Try>
  );
}

function Pattern() {
  const [phi, setPhi] = useState(5);
  const [cost, setCost] = useState(20);
  const [seed, again] = useSeed('Another ten years', 3);
  const p = phi / 100;
  const c = cost / 10;
  const { before, after } = useMemo(() => followed(p, 100, c, 2520, seed), [p, c, seed]);
  const year = (ys: readonly number[]) =>
    ys.flatMap((y, i): Pt[] => (i % 21 === 0 ? [[i / 252, y / 100]] : []));
  const all = [...before, ...after].map((y) => y / 100);
  const m = followSign(p, 100, c);
  return (
    <Try title="Test a momentum rule">
      <Chart
        title="Sum of daily gains, daily volatility 1%"
        series={[
          { name: 'Before costs', points: year(before), tone: 'other' },
          { name: 'After costs', points: year(after), tone: 'main' },
        ]}
        x={[0, 10]}
        y={[Math.min(-50, ...all), Math.max(150, ...all)]}
        xLabel="years"
        showY={(y) => `${fix(y, 0)}%`}
      />
      <Controls>
        <Slider
          label="Correlation with yesterday"
          shown={p.toFixed(2)}
          min={0}
          max={15}
          value={phi}
          onChange={setPhi}
        />
        <Slider
          label="Cost of one trade, in basis points"
          shown={c.toFixed(1)}
          min={0}
          max={60}
          value={cost}
          onChange={setCost}
        />
        {again}
      </Controls>
      <Facts
        rows={[
          ['Expected gain a day before costs', `${fix(m.gross, 1)} bp`],
          ['After costs', `${fix(m.net, 1)} bp`],
          ['Years until two standard errors', p === 0 ? 'never' : ((2 / p) ** 2 / 252).toFixed(1)],
        ]}
      />
    </Try>
  );
}

function Bubble() {
  const [copy, setCopy] = useState(5);
  const [seed, again] = useSeed('Another ten years', 3);
  const c = copy / 100;
  const path = useMemo(() => mistaken(0.9, c, 0.05, 2500, seed), [c, seed]);
  const rest = restPoint(0.9, c);
  const shown = path.flatMap((m, i): Pt[] => (i % 10 === 0 ? [[i / 250, m]] : []));
  const level = (y: number) => shown.map(([x]): Pt => [x, y]);
  const size = Math.sqrt(path.reduce((s, m) => s + m * m, 0) / path.length);
  return (
    <Try title="Simulate mispricing">
      <Chart
        title="Price less value, each trader alone keeps 0.9 of a mistake"
        series={[
          { name: 'Mispricing', points: shown, tone: 'main' },
          { name: 'Value', points: level(0), tone: 'quiet' },
          ...(rest > 0
            ? [
                {
                  name: 'Too high, at rest',
                  points: level(rest),
                  tone: 'loss' as const,
                  dash: true,
                },
                {
                  name: 'Too low, at rest',
                  points: level(-rest),
                  tone: 'loss' as const,
                  dash: true,
                },
              ]
            : []),
        ]}
        x={[0, 10]}
        y={[-0.8, 0.8]}
        xLabel="years"
        showY={(y) => `${fix(100 * y, 0)}%`}
      />
      <Controls>
        <Slider
          label="Weight on what the price says"
          shown={c.toFixed(2)}
          min={0}
          max={25}
          value={copy}
          onChange={setCopy}
        />
        {again}
      </Controls>
      <Facts
        rows={[
          ['Sum of both weights', (0.9 + c).toFixed(2)],
          ['Usual size of the mistake', pc(size, 0)],
          ['Times the price crossed its value', String(crossings(path))],
        ]}
      />
    </Try>
  );
}
const crossings = (path: readonly number[]) =>
  path.filter((m, i) => i > 1 && m * (path[i - 1] ?? 0) < 0).length;

function Queue() {
  const [right, setRight] = useState(60);
  const [seed, again] = useSeed('Another queue', 1);
  const q = right / 100;
  const people = queue(q, 60, seed);
  const thought = people.filter((p) => !p.copied).length;
  return (
    <Try title="Simulate an information cascade">
      <Line people={people} />
      <Controls>
        <Slider
          label="Chance that a clue is right"
          shown={pc(q, 0)}
          min={51}
          max={90}
          value={right}
          onChange={setRight}
        />
        {again}
      </Controls>
      <Facts
        rows={[
          ['People who used their own clue', String(thought)],
          ['Good clues in this queue', `${people.filter((p) => p.clue).length} of 60`],
          ['Chance that a long queue is wrong', pc(wrongQueue(q), 1)],
          ['Chance that a secret vote of 101 is wrong', pc(1 - majority(101, q), 1)],
        ]}
      />
    </Try>
  );
}

function Groups() {
  const [friends, setFriends] = useState(90);
  const [seed, again] = useSeed('Other friends', 2);
  const c = friends / 100;
  const sizes = useMemo(() => groups(1000, c, seed), [c, seed]);
  const days = useMemo(() => demandDays(sizes, 0.01, 250, seed + 50), [sizes, seed]);
  const d = demand(sizes, 0.01);
  const alone = demand(new Array<number>(1000).fill(1), 0.01);
  return (
    <Try title="Clusters of traders and price moves">
      <Bars
        title="Sizes of the twelve largest groups"
        values={Array.from({ length: 12 }, (_, i) => sizes[i] ?? 0)}
        show={(v) => v.toFixed(0)}
        from={1}
        lit={(k) => k === 1}
        top={Math.max(40, sizes[0] ?? 0)}
      />
      <Chart
        title="Daily move of the price, 250 days"
        series={[{ name: 'Move', points: line(days), tone: 'main' }]}
        x={[0, 249]}
        y={
          [-100, 100].map((y) => (y * Math.max(100, ...days.map(Math.abs))) / 100) as [
            number,
            number,
          ]
        }
        xLabel="days"
        showY={(y) => fix(y, 0)}
      />
      <Controls>
        <Slider
          label="Friends of each trader"
          shown={c.toFixed(2)}
          min={0}
          max={110}
          value={friends}
          onChange={setFriends}
        />
        {again}
      </Controls>
      <Facts
        rows={[
          ['Mean group of a random trader', d.mine.toFixed(1)],
          ['The formula for endless traders', c < 1 ? (1 / (1 - c)).toFixed(1) : 'no limit'],
          [
            'Volatility against separate traders',
            `${Math.sqrt(d.variance / alone.variance).toFixed(1)} times`,
          ],
          ['Kurtosis, 3 for a bell curve', d.kurtosis.toFixed(1)],
        ]}
      />
    </Try>
  );
}

const SIDE = 30;
function ready() {
  const pile = new Pile(SIDE, 5);
  for (let i = 0; i < 4000; i++) pile.drop();
  pile.sizes.length = 0;
  return pile;
}
const over = (sizes: readonly number[], s: number) =>
  sizes.filter((x) => x >= s).length / Math.max(sizes.length, 1);

function Sand() {
  const [pile] = useState(ready);
  const [, redraw] = useState(0);
  const add = (n: number) => {
    for (let i = 0; i < n; i++) pile.drop();
    redraw((x) => x + 1);
  };
  const { sizes } = pile;
  const last = sizes.at(-1) ?? 0;
  return (
    <Try title="Explore the sandpile model">
      <PileBoard side={SIDE} cells={pile.cells} slid={pile.slid} />
      <Controls>
        <Button
          onClick={() => {
            add(1);
          }}
        >
          One grain
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            let n = 0;
            while (pile.drop() < 200 && n < 2000) n++;
            redraw((x) => x + 1);
          }}
        >
          Until a big slide
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            add(5000);
          }}
        >
          5000 grains
        </Button>
      </Controls>
      <Facts
        rows={[
          ['Grains dropped', String(sizes.length)],
          ['Slips in the last slide', String(last)],
          ['Largest slide so far', String(sizes.reduce((a, b) => Math.max(a, b), 0))],
        ]}
      />
      {sizes.length >= 500 && (
        <Chart
          title="Share of grains that start a slide of this size or more"
          series={[
            {
              name: 'Share',
              tone: 'main',
              points: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512].map((s): Pt => [s, over(sizes, s)]),
            },
          ]}
          x={[1, 512]}
          y={[0, 0.5]}
          xLabel="slips"
          logX
          showY={(y) => pc(y, 0)}
        />
      )}
    </Try>
  );
}

function Spiral() {
  const [leverage, setLeverage] = useState(20);
  const [share, setShare] = useState(50);
  const L = leverage / 10;
  const g = (L - 1) * (share / 100);
  const path = rounds(3, g, 20);
  const end = wholeFall(3, g);
  return (
    <Try title="Simulate a leverage spiral">
      <Chart
        title="Fall of the price after each round of forced sales"
        series={[
          { name: 'Fall so far', points: line(path.map((y) => -Math.min(y, 60))), tone: 'loss' },
          {
            name: 'News alone',
            points: line(path.map((_, i) => (i ? -3 : 0))),
            tone: 'quiet',
            dash: true,
          },
        ]}
        x={[0, 20]}
        y={[-60, 0]}
        xLabel="rounds"
        showY={(y) => `${fix(y, 0)}%`}
      />
      <Controls>
        <Slider
          label="Leverage of the funds"
          shown={L.toFixed(1)}
          min={10}
          max={35}
          value={leverage}
          onChange={setLeverage}
        />
        <Slider
          label="Holdings against market depth, A/D"
          shown={(share / 100).toFixed(2)}
          min={10}
          max={100}
          value={share}
          onChange={setShare}
        />
      </Controls>
      <Facts
        rows={[
          ['Echo of each fall, g', g.toFixed(2)],
          ['Whole fall', end < 100 ? `${end.toFixed(1)}%` : 'no end without outside buyers'],
          ['Capital lost by the funds', end * L < 100 ? pc((end * L) / 100, 0) : 'all of it'],
        ]}
      />
    </Try>
  );
}

function Trust() {
  const [mine, setMine] = useState(20);
  const [same, setSame] = useState(30);
  const rho = same / 100;
  const spots = useMemo(() => calls(10, mine, rho, 220, 8), [mine, rho]);
  const { share, hit } = trust(10, mine, rho);
  const at = (x: number) => [x, share * x] as const;
  const reach = Math.min(60, 60 / Math.max(Math.abs(share), 0.01));
  return (
    <Try title="Combine your view with the market’s">
      <Plane
        title="220 shares: how far you disagree, and what the price then does"
        points={spots}
        range={[-60, 60]}
        xName="your value less price"
        yName="later move"
        lines={[{ from: at(-reach), to: at(reach) }]}
      />
      <Controls>
        <Slider
          label="Your usual error (the crowd’s is 10%)"
          shown={`${mine}%`}
          min={4}
          max={30}
          value={mine}
          onChange={setMine}
        />
        <Slider
          label="Correlation of your errors with theirs"
          shown={rho.toFixed(2)}
          min={0}
          max={90}
          value={same}
          onChange={setSame}
        />
      </Controls>
      <Facts
        rows={[
          ['Part of the disagreement to believe', fix(share, 2)],
          ['How often the price moves your way', pc(hit, 0)],
          ['You say 20% too cheap. Expect', `${fix(20 * share, 1)}%`],
        ]}
      />
    </Try>
  );
}

const CROWDS = {
  random: [6, 3, 1, 0, 0, 0],
  students: [1, 4, 3, 1, 1, 0],
  readers: [1, 1, 3, 3, 2, 2],
} as const;
type Crowd = keyof typeof CROWDS;

function Guess() {
  const [crowd, setCrowd] = useState<Crowd>('students');
  const [guess, setGuess] = useState(33);
  const [open, setOpen] = useState(false);
  const mix = CROWDS[crowd];
  const target = bestGuess(mix);
  const all = mix.reduce<number>((s, x) => s + x, 0);
  const nearest = Math.min(...mix.flatMap((n, k) => (n ? [Math.abs(depthGuess(k) - target)] : [])));
  return (
    <Try title="Play the beauty contest">
      <Segmented
        label="Who plays against you?"
        options={[
          { value: 'random', label: 'Passers-by' },
          { value: 'students', label: 'Students' },
          { value: 'readers', label: 'Traders' },
        ]}
        value={crowd}
        onChange={(c) => {
          setCrowd(c);
          setOpen(false);
        }}
      />
      <Controls>
        <Slider
          label="Your number"
          shown={String(guess)}
          min={0}
          max={100}
          value={guess}
          onChange={(g) => {
            setGuess(g);
            setOpen(false);
          }}
        />
        <Button
          onClick={() => {
            setOpen(true);
          }}
        >
          Show the others
        </Button>
      </Controls>
      {open && (
        <>
          <Bars
            title="Share of players by the steps they think: 0 says 50, 1 says 33, 2 says 22"
            values={mix.map((n) => n / all)}
            show={(v) => pc(v, 0)}
            lit={(k) => Math.abs(depthGuess(k) - target) === nearest}
            top={0.7}
          />
          <Facts
            rows={[
              ['Mean of all players', (1.5 * target).toFixed(1)],
              ['Two-thirds of it', target.toFixed(1)],
              [
                'You',
                Math.abs(guess - target) < nearest
                  ? 'win'
                  : `are ${Math.abs(guess - target).toFixed(1)} away, someone is closer`,
              ],
            ]}
          />
        </>
      )}
    </Try>
  );
}

export const WIDGETS: Widgets = {
  settle: Settle,
  share: Share,
  pattern: Pattern,
  bubble: Bubble,
  queue: Queue,
  groups: Groups,
  pile: Sand,
  spiral: Spiral,
  trust: Trust,
  guess: Guess,
};
