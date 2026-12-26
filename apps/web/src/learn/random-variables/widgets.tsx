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
import { pc } from '../format';
import { add, binomial, poisson } from './maths';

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
        “How alike” is the correlation between two bets, which topic 3.3 defines. Even 5% puts a
        floor under the risk.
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

export const WIDGETS: Widgets = {
  'best-quote': BestQuote,
  'add-dice': AddDice,
  'long-run': LongRun,
  'split-bet': SplitBet,
  'two-averages': TwoAverages,
  'skill-or-luck': SkillOrLuck,
  waiting: Waiting,
  rare: Rare,
};
