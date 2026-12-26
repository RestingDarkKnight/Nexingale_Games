/** The things to try in part 1. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';
import { seeded } from '@/journeys/maths';

import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { pc } from '../format';
import { Bars } from '../course/bars';
import { Chart } from '../course/chart';
import { birthday, choose, meet, neverBelow, overlapRange, winsInTurn } from './maths';

type Roll = readonly [number, number];
const ROLLS: readonly Roll[] = Array.from({ length: 36 }, (_, i) => [
  Math.floor(i / 6) + 1,
  (i % 6) + 1,
]);

/** All 36 rolls of a red and a blue die, with an event lit up. */
function DiceGrid({ lit, label }: { lit: (r: Roll) => boolean; label: string }) {
  const count = ROLLS.filter(lit).length;
  return (
    <div
      role="img"
      aria-label={`${label}: ${count} of 36 rolls`}
      className="num mx-auto grid max-w-sm grid-cols-6 gap-1.5 text-center text-sm"
    >
      {ROLLS.map((r) => (
        <span
          key={r.join()}
          className={
            lit(r)
              ? 'rounded-md bg-accent py-2 font-semibold text-on-accent'
              : 'rounded-md bg-well py-2 text-muted'
          }
        >
          {r[0]},{r[1]}
        </span>
      ))}
    </div>
  );
}

const TOTALS = Array.from({ length: 11 }, (_, i) => i + 2);

function DiceEvents() {
  const [total, setTotal] = useState(7);
  const count = ROLLS.filter(([a, b]) => a + b === total).length;
  return (
    <Try title="Light up a total">
      <label className="flex items-center gap-3 text-sm">
        <span className="text-muted">Total of the two dice</span>
        <select
          value={total}
          onChange={(e) => {
            setTotal(Number(e.target.value));
          }}
          className="num rounded-lg border border-line-strong bg-panel-strong px-3 py-2"
        >
          {TOTALS.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <DiceGrid lit={([a, b]) => a + b === total} label={`Total ${total}`} />
      <Facts
        rows={[
          ['Rolls that give it', `${count} of 36`],
          ['As a share', `${((count / 36) * 100).toFixed(1)}%`],
        ]}
      />
    </Try>
  );
}

const inA = ([a, b]: Roll) => a + b >= 8;
const inB = ([a, b]: Roll) => a === b;
const OPS = {
  or: { label: 'A or B', lit: (r: Roll) => inA(r) || inB(r) },
  and: { label: 'A and B', lit: (r: Roll) => inA(r) && inB(r) },
  minus: { label: 'A, not B', lit: (r: Roll) => inA(r) && !inB(r) },
  neither: { label: 'Neither', lit: (r: Roll) => !inA(r) && !inB(r) },
} as const;
type Op = keyof typeof OPS;

function DiceAlgebra() {
  const [op, setOp] = useState<Op>('or');
  const n = (f: (r: Roll) => boolean) => ROLLS.filter(f).length;
  return (
    <Try title="Combine two events">
      <p className="text-muted">
        A is “the total is 8 or more”. B is “both dice show the same number”.
      </p>
      <Segmented
        label="Combine"
        value={op}
        onChange={setOp}
        options={(Object.keys(OPS) as Op[]).map((value) => ({ value, label: OPS[value].label }))}
      />
      <DiceGrid lit={OPS[op].lit} label={OPS[op].label} />
      <Facts
        rows={[
          ['Rolls in A', String(n(inA))],
          ['Rolls in B', String(n(inB))],
          [OPS[op].label, String(n(OPS[op].lit))],
        ]}
      />
      <p className="text-sm text-muted">
        “Neither” and “A or B” always add up to 36. That is De Morgan’s law at work.
      </p>
    </Try>
  );
}

/** Two bars that may slide over each other: the overlap has a floor and a ceiling. */
function Overlap() {
  const [a, setA] = useState(70);
  const [b, setB] = useState(70);
  const [slide, setSlide] = useState(50);
  const [lo, hi] = overlapRange(a / 100, b / 100);
  const both = lo + ((hi - lo) * slide) / 100;
  const start = a / 100 - both;
  return (
    <Try title="Slide one event over the other">
      <svg
        viewBox="0 0 100 34"
        className="block w-full"
        role="img"
        aria-label={`A covers ${a}%, B covers ${b}%, both cover ${pc(both)}`}
      >
        <rect width="100" height="34" rx="2" fill="var(--color-well)" />
        <rect y="4" width={a} height="11" rx="1.5" fill="var(--color-accent)" />
        <rect x={start * 100} y="19" width={b} height="11" rx="1.5" fill="var(--color-warn)" />
        <rect
          x={start * 100}
          width={both * 100}
          height="34"
          fill="none"
          stroke="var(--color-fg)"
          strokeWidth="0.5"
          strokeDasharray="1.5 1"
        />
      </svg>
      <Controls>
        <Slider label="P(A)" shown={`${a}%`} min={1} max={99} value={a} onChange={setA} />
        <Slider label="P(B)" shown={`${b}%`} min={1} max={99} value={b} onChange={setB} />
      </Controls>
      <Slider
        label="How much they move together"
        shown={slide === 0 ? 'least' : slide === 100 ? 'most' : `${slide}%`}
        min={0}
        max={100}
        value={slide}
        onChange={setSlide}
      />
      <Facts
        rows={[
          ['Both', pc(both, 1)],
          ['At least one', pc(a / 100 + b / 100 - both, 1)],
          ['Both can be anywhere from', `${pc(lo)} to ${pc(hi)}`],
          ['If independent', pc((a * b) / 1e4, 1)],
        ]}
      />
    </Try>
  );
}

const PLAYERS = [2, 3, 4] as const;

function FirstHead() {
  const [p, setP] = useState(50);
  const [players, setPlayers] = useState<number>(2);
  const chances = Array.from({ length: players }, (_, i) => winsInTurn(p / 100, players, i));
  return (
    <Try title="How much is going first worth?">
      <Segmented
        label="Players"
        value={players}
        onChange={setPlayers}
        options={PLAYERS.map((value) => ({ value, label: `${value} players` }))}
      />
      <Slider
        label="Chance that one try works"
        shown={`${p}%`}
        min={1}
        max={99}
        value={p}
        onChange={setP}
      />
      <ul className="space-y-3 text-sm">
        {chances.map((c, i) => (
          <li key={i}>
            <span className="flex justify-between">
              <span className="text-muted">Player {i + 1} wins</span>
              <span className="num">{pc(c, 1)}</span>
            </span>
            <span className="mt-1.5 block h-3 rounded bg-well">
              <span className="block h-full rounded bg-accent" style={{ width: `${c * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">
        When one try rarely works, going first is worth almost nothing. When it nearly always works,
        going first is everything.
      </p>
    </Try>
  );
}

const DOTS = 400;

function Meeting() {
  const [wait, setWait] = useState(15);
  const [seed, setSeed] = useState(1);
  const w = wait / 60;
  const dots = useMemo(() => {
    const u = seeded(seed);
    return Array.from({ length: DOTS }, () => [u(), u()] as const);
  }, [seed]);
  const hits = dots.filter(([x, y]) => Math.abs(x - y) <= w).length;
  const q = w * 100;
  return (
    <Try title="Shade the part where they meet">
      <svg
        viewBox="0 0 100 100"
        className="mx-auto block w-full max-w-xs"
        role="img"
        aria-label={`They meet in ${pc(meet(w), 1)} of the square`}
      >
        <rect width="100" height="100" fill="var(--color-well)" />
        <polygon
          points={`0,100 ${q},100 100,${q} 100,0 ${100 - q},0 0,${100 - q}`}
          fill="var(--color-accent)"
          opacity="0.35"
        />
        {dots.map(([x, y], i) => (
          <circle
            key={i}
            cx={x * 100}
            cy={100 - y * 100}
            r="0.8"
            fill={Math.abs(x - y) <= w ? 'var(--color-accent)' : 'var(--color-muted)'}
          />
        ))}
      </svg>
      <p className="text-center text-sm text-muted">
        Across: when the first arrives. Up: when the second does.
      </p>
      <Slider
        label="How long each waits"
        shown={`${wait} min`}
        min={1}
        max={60}
        value={wait}
        onChange={setWait}
      />
      <Facts
        rows={[
          ['Shaded area', pc(meet(w), 1)],
          [`Share of ${DOTS} random visits that met`, pc(hits / DOTS, 1)],
        ]}
      />
      <Button
        size="sm"
        onClick={() => {
          setSeed((s) => s + 1);
        }}
      >
        New visits
      </Button>
    </Try>
  );
}

const CALENDARS = [
  { value: 12, label: 'Birth months' },
  { value: 365, label: 'Birthdays' },
  { value: 10_000, label: '4-digit PINs' },
] as const;

function Birthday() {
  const [days, setDays] = useState<number>(365);
  const most = Math.ceil(3 * Math.sqrt(days));
  const [share, setShare] = useState(40);
  const k = Math.max(2, Math.round((share / 100) * most));
  const half = Array.from({ length: most }, (_, i) => i + 1).find((n) => birthday(days, n) >= 0.5);
  return (
    <Try title="Add people until two match">
      <Segmented label="What must match" value={days} onChange={setDays} options={CALENDARS} />
      <Chart
        title="Chance that at least two match"
        x={[1, most]}
        y={[0, 1]}
        xLabel="people in the room"
        showY={(v) => pc(v)}
        mark={{ x: k, label: `${k} people` }}
        series={[
          {
            name: 'Exact',
            tone: 'main',
            points: Array.from({ length: most }, (_, i) => [i + 1, birthday(days, i + 1)] as const),
          },
        ]}
      />
      <Slider
        label="People"
        shown={String(k)}
        min={0}
        max={100}
        value={share}
        onChange={setShare}
      />
      <Facts
        rows={[
          ['Chance of a match', pc(birthday(days, k), 1)],
          ['Pairs in the room', String(choose(k, 2))],
          ['People needed for an even chance', String(half ?? '')],
        ]}
      />
    </Try>
  );
}

function Tries() {
  const [n, setN] = useState(10);
  const [p, setP] = useState(55);
  const chances = Array.from(
    { length: n + 1 },
    (_, k) => choose(n, k) * (p / 100) ** k * (1 - p / 100) ** (n - k),
  );
  const most = chances.reduce((s, c, k) => (2 * k > n ? s + c : s), 0);
  return (
    <Try title="How often does an edge show?">
      <Bars
        title={`Wins in ${n} trades`}
        values={chances}
        show={(v) => pc(v, 1)}
        lit={(k) => 2 * k > n}
      />
      <Controls>
        <Slider label="Trades" shown={String(n)} min={1} max={40} value={n} onChange={setN} />
        <Slider
          label="Chance to win one"
          shown={`${p}%`}
          min={30}
          max={70}
          value={p}
          onChange={setP}
        />
      </Controls>
      <Facts rows={[['Chance to win more than half', pc(most, 1)]]} />
      <p className="text-sm text-muted">
        The bright bars are the results with more wins than losses.
      </p>
    </Try>
  );
}

function Paths() {
  const [up, setUp] = useState(5);
  const [down, setDown] = useState(3);
  const [seed, setSeed] = useState(1);
  const n = up + down;
  const walk = useMemo(() => {
    const u = seeded(seed);
    const steps = [...Array<number>(up).fill(1), ...Array<number>(down).fill(-1)]
      .map((s) => ({ s, at: u() }))
      .sort((a, b) => a.at - b.at);
    const path = [0];
    for (const { s } of steps) path.push((path[path.length - 1] ?? 0) + s);
    return path;
  }, [up, down, seed]);
  const all = choose(n, down);
  const good = neverBelow(up, down);
  return (
    <Try title="Count the ways a price can travel">
      <Chart
        title="One path, chosen at random"
        x={[0, n]}
        y={[-down - 1, up + 1]}
        xLabel="step"
        series={[
          { name: 'Price', tone: 'main', points: walk.map((y, x) => [x, y] as const) },
          {
            name: 'Start',
            tone: 'quiet',
            dash: true,
            points: walk.map((_, x) => [x, 0] as const),
          },
        ]}
      />
      <Controls>
        <Slider label="Ups" shown={String(up)} min={1} max={10} value={up} onChange={setUp} />
        <Slider
          label="Downs"
          shown={String(down)}
          min={1}
          max={10}
          value={down}
          onChange={setDown}
        />
      </Controls>
      <Facts
        rows={[
          ['Paths with these steps', all.toLocaleString('en-IN')],
          ['Never below the start', good.toLocaleString('en-IN')],
          ['As a share', pc(good / all, 1)],
        ]}
      />
      <Button
        size="sm"
        onClick={() => {
          setSeed((s) => s + 1);
        }}
      >
        Another path
      </Button>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  'dice-events': DiceEvents,
  'dice-algebra': DiceAlgebra,
  overlap: Overlap,
  'first-head': FirstHead,
  meeting: Meeting,
  birthday: Birthday,
  tries: Tries,
  paths: Paths,
};
