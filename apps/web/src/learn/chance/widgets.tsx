/** The things to try in part 1. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';
import { seeded } from '@/journeys/maths';

import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { Bars } from '../course/bars';
import { Chart } from '../course/chart';
import { curve, pc } from '../format';
import {
  birthday,
  choose,
  firstPattern,
  meet,
  neverBelow,
  noRun,
  overlapRange,
  posterior,
  reachTop,
  winsInTurn,
} from './maths';

type Roll = readonly [number, number];
const ROLLS: readonly Roll[] = Array.from({ length: 36 }, (_, i) => [
  Math.floor(i / 6) + 1,
  (i % 6) + 1,
]);

/** All 36 rolls of a red and a blue die, with an event lit up. */
function DiceGrid({
  lit,
  label,
  kept = () => true,
}: {
  lit: (r: Roll) => boolean;
  label: string;
  /** Rolls that the news has not ruled out. */
  kept?: (r: Roll) => boolean;
}) {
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
            !kept(r)
              ? 'rounded-md py-2 text-muted opacity-25'
              : lit(r)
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

const CLUES = {
  none: { label: 'No news', kept: () => true },
  first: { label: 'First is 5', kept: ([a]: Roll) => a === 5 },
  some: { label: 'A 5 somewhere', kept: ([a, b]: Roll) => a === 5 || b === 5 },
  even: { label: 'Total is even', kept: ([a, b]: Roll) => (a + b) % 2 === 0 },
} as const;
type Clue = keyof typeof CLUES;

function GivenGrid() {
  const [clue, setClue] = useState<Clue>('none');
  const { kept } = CLUES[clue];
  const left = ROLLS.filter(kept);
  const hits = left.filter(inA).length;
  return (
    <Try title="Watch the news shrink the world">
      <p className="text-muted">The question: is the total 8 or more?</p>
      <Segmented
        label="What you are told"
        value={clue}
        onChange={setClue}
        options={(Object.keys(CLUES) as Clue[]).map((value) => ({
          value,
          label: CLUES[value].label,
        }))}
      />
      <DiceGrid
        lit={(r) => kept(r) && inA(r)}
        kept={kept}
        label={`Total 8 or more, ${CLUES[clue].label}`}
      />
      <Facts
        rows={[
          ['Rolls still possible', String(left.length)],
          ['Of these, 8 or more', String(hits)],
          ['Chance now', pc(hits / left.length, 1)],
        ]}
      />
    </Try>
  );
}

function CommonCause() {
  const [bad, setBad] = useState(10);
  const [good, setGood] = useState(1);
  const [worse, setWorse] = useState(20);
  const [b, lo, hi] = [bad / 100, good / 100, worse / 100];
  const one = (1 - b) * lo + b * hi;
  const both = (1 - b) * lo ** 2 + b * hi ** 2;
  return (
    <Try title="Two loans that share a year">
      <Slider
        label="Chance of a bad year"
        shown={`${bad}%`}
        min={1}
        max={50}
        value={bad}
        onChange={setBad}
      />
      <Controls>
        <Slider
          label="Default chance, good year"
          shown={`${good}%`}
          min={1}
          max={30}
          value={good}
          onChange={setGood}
        />
        <Slider
          label="Default chance, bad year"
          shown={`${worse}%`}
          min={1}
          max={60}
          value={worse}
          onChange={setWorse}
        />
      </Controls>
      <Facts
        rows={[
          ['One loan defaults', pc(one, 2)],
          ['Both default', pc(both, 3)],
          ['If you wrongly call them independent', pc(one ** 2, 3)],
          ['Too small by a factor of', (both / one ** 2).toFixed(2)],
          ['Second defaults, given the first did', pc(both / one, 1)],
        ]}
      />
      <p className="text-sm text-muted">
        Make the two kinds of year equally risky and the loans become independent.
      </p>
    </Try>
  );
}

function Regimes() {
  const [active, setActive] = useState(25);
  const [storm, setStorm] = useState(5);
  const rows = [
    { name: 'Calm', w: 1 - (active + storm) / 100, p: 0.001 },
    { name: 'Active', w: active / 100, p: 0.02 },
    { name: 'Stormy', w: storm / 100, p: 0.25 },
  ];
  const total = rows.reduce((s, r) => s + r.w * r.p, 0);
  return (
    <Try title="Where do the bad days come from?">
      <Controls>
        <Slider
          label="Active days"
          shown={`${active}%`}
          min={0}
          max={50}
          value={active}
          onChange={setActive}
        />
        <Slider
          label="Stormy days"
          shown={`${storm}%`}
          min={0}
          max={30}
          value={storm}
          onChange={setStorm}
        />
      </Controls>
      <ul className="space-y-3 text-sm">
        {rows.map((r) => (
          <li key={r.name}>
            <span className="flex justify-between gap-4">
              <span className="text-muted">
                {r.name}: {pc(r.w)} of days, a {pc(r.p, 1)} chance on each
              </span>
              <span className="num">{pc((r.w * r.p) / total)}</span>
            </span>
            <span className="mt-1.5 block h-3 rounded bg-well">
              <span
                className="block h-full rounded bg-accent"
                style={{ width: `${((r.w * r.p) / total) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
      <Facts
        rows={[
          ['Chance of a big fall on any day', pc(total, 2)],
          ['About one day in', (1 / total).toFixed(0)],
        ]}
      />
    </Try>
  );
}

/** A thousand days as squares: real crashes, false alarms, and the rest. */
function Alarm() {
  const [rate, setRate] = useState(10);
  const [hit, setHit] = useState(90);
  const [wrong, setWrong] = useState(5);
  const crash = rate;
  const found = Math.round((crash * hit) / 100);
  const falsely = Math.round(((1000 - crash) * wrong) / 100);
  const colour = (i: number) =>
    i < found
      ? 'var(--color-warn)'
      : i < found + falsely
        ? 'var(--color-accent)'
        : i < falsely + crash
          ? 'var(--color-ask)'
          : 'var(--color-line)';
  const p = posterior(rate / 1000, hit / 100, wrong / 100);
  return (
    <Try title="A thousand days">
      <svg
        viewBox="0 0 50 20"
        className="block w-full"
        role="img"
        aria-label={`${found} real alarms, ${falsely} false alarms, ${crash - found} missed crashes`}
      >
        {Array.from({ length: 1000 }, (_, i) => (
          <rect
            key={i}
            x={Math.floor(i / 20) + 0.08}
            y={(i % 20) + 0.08}
            width="0.84"
            height="0.84"
            rx="0.15"
            fill={colour(i)}
          />
        ))}
      </svg>
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {(
          [
            ['var(--color-warn)', 'Alarm, crash'],
            ['var(--color-accent)', 'Alarm, no crash'],
            ['var(--color-ask)', 'Missed crash'],
          ] as const
        ).map(([c, label]) => (
          <span key={label} className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm" style={{ background: c }} aria-hidden /> {label}
          </span>
        ))}
      </p>
      <Slider
        label="Crash days"
        shown={`${(rate / 10).toFixed(1)}%`}
        min={1}
        max={200}
        value={rate}
        onChange={setRate}
      />
      <Controls>
        <Slider
          label="Crashes it catches"
          shown={`${hit}%`}
          min={10}
          max={100}
          value={hit}
          onChange={setHit}
        />
        <Slider
          label="False alarms on other days"
          shown={`${wrong}%`}
          min={0}
          max={30}
          value={wrong}
          onChange={setWrong}
        />
      </Controls>
      <Facts rows={[['It rings. Chance of a crash', pc(p, 1)]]} />
    </Try>
  );
}

/** A coin that is fair or lands heads 70% of the time: toss it and watch the odds. */
function CoinEvidence() {
  const [tosses, setTosses] = useState<readonly boolean[]>([]);
  const [prior, setPrior] = useState(50);
  const beliefs = [prior / 100];
  for (const h of tosses)
    beliefs.push(posterior(beliefs[beliefs.length - 1] ?? 0, h ? 0.7 : 0.3, 0.5));
  const now = beliefs[beliefs.length - 1] ?? 0;
  const add = (h: boolean) => () => {
    setTosses((x) => (x.length < 40 ? [...x, h] : x));
  };
  return (
    <Try title="Is this coin loaded?">
      <p className="text-muted">
        A loaded coin shows heads 70% of the time. A fair one, half the time. Enter what you see.
      </p>
      <Slider
        label="Your belief that it is loaded, before any toss"
        shown={`${prior}%`}
        min={1}
        max={99}
        value={prior}
        onChange={setPrior}
      />
      <Chart
        title="Your belief that it is loaded"
        x={[0, Math.max(10, tosses.length)]}
        y={[0, 1]}
        xLabel="tosses seen"
        showY={(v) => pc(v)}
        series={[
          {
            name: 'Belief',
            tone: 'main',
            points:
              beliefs.length > 1
                ? beliefs.map((b, i) => [i, b] as const)
                : [
                    [0, now],
                    [0.2, now],
                  ],
          },
        ]}
      />
      <div className="flex flex-wrap gap-3">
        <Button size="sm" onClick={add(true)}>
          Heads (×1.4)
        </Button>
        <Button size="sm" onClick={add(false)}>
          Tails (×0.6)
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setTosses([]);
          }}
        >
          Start again
        </Button>
      </div>
      <Facts
        rows={[
          ['Seen', tosses.map((h) => (h ? 'H' : 'T')).join('') || 'nothing yet'],
          ['Odds that it is loaded', `${(now / (1 - now)).toFixed(2)} to 1`],
          ['Chance that it is loaded', pc(now, 1)],
        ]}
      />
    </Try>
  );
}

interface Tally {
  readonly stay: number;
  readonly swap: number;
  readonly games: number;
}

function Monty() {
  const [game, setGame] = useState(1);
  const [pick, setPick] = useState<number | null>(null);
  const [final, setFinal] = useState<number | null>(null);
  const [tally, setTally] = useState<Tally>({ stay: 0, swap: 0, games: 0 });
  const u = useMemo(() => {
    const r = seeded(game * 7919);
    return [r(), r()] as const;
  }, [game]);
  const prize = Math.floor(u[0] * 3);
  const free = [0, 1, 2].filter((d) => d !== pick && d !== prize);
  const opened = pick === null ? null : free[Math.floor(u[1] * free.length)];
  const open = (d: number) => {
    if (pick === null) {
      setPick(d);
      return;
    }
    if (final !== null || d === opened) return;
    setFinal(d);
    setTally((t) => ({
      games: t.games + 1,
      stay: t.stay + (pick === prize ? 1 : 0),
      swap: t.swap + (pick === prize ? 0 : 1),
    }));
  };
  const say =
    pick === null
      ? 'Pick a door.'
      : final === null
        ? `The host opens door ${(opened ?? 0) + 1}. It is empty. Stay with ${pick + 1}, or switch?`
        : final === prize
          ? 'You won.'
          : `You lost. The prize was behind door ${prize + 1}.`;
  return (
    <Try title="Play it">
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((d) => {
          const gone = d === opened;
          const show = final !== null && d === prize;
          return (
            <button
              key={d}
              type="button"
              disabled={gone || final !== null}
              onClick={() => {
                open(d);
              }}
              aria-label={`Door ${d + 1}${gone ? ', open and empty' : ''}`}
              className={
                show
                  ? 'display h-28 rounded-xl bg-warn text-2xl text-on-accent'
                  : gone
                    ? 'h-28 rounded-xl border border-dashed border-line text-sm text-muted'
                    : d === (final ?? pick)
                      ? 'display h-28 rounded-xl border-2 border-accent bg-panel-strong text-2xl'
                      : 'display h-28 rounded-xl border border-line-strong bg-panel-strong text-2xl hover:border-accent'
              }
            >
              {show ? 'Prize' : gone ? 'Empty' : d + 1}
            </button>
          );
        })}
      </div>
      <p role="status">{say}</p>
      <div className="flex flex-wrap gap-3">
        {final !== null && (
          <Button
            size="sm"
            onClick={() => {
              setGame((g) => g + 1);
              setPick(null);
              setFinal(null);
            }}
          >
            Next game
          </Button>
        )}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            const r = seeded(tally.games + 11);
            const right = Array.from({ length: 1000 }, () => r() < 1 / 3).filter(Boolean).length;
            setTally((t) => ({
              games: t.games + 1000,
              stay: t.stay + right,
              swap: t.swap + 1000 - right,
            }));
          }}
        >
          Play 1,000 more
        </Button>
      </div>
      <Facts
        rows={[
          ['Games', tally.games.toLocaleString('en-IN')],
          ['Staying would have won', tally.games ? pc(tally.stay / tally.games, 1) : 'none yet'],
          ['Switching would have won', tally.games ? pc(tally.swap / tally.games, 1) : 'none yet'],
        ]}
      />
    </Try>
  );
}

const PATTERNS = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'] as const;

function PatternRace() {
  const [mine, setMine] = useState<string>('HHH');
  const best = PATTERNS.filter((p) => p !== mine).reduce((a, b) =>
    firstPattern(a, mine) >= firstPattern(b, mine) ? a : b,
  );
  return (
    <Try title="A race you should let others start">
      <p className="text-muted">
        Pick three tosses. The reply is the pattern most likely to turn up before yours.
      </p>
      <div role="group" aria-label="Your pattern" className="grid grid-cols-4 gap-2">
        {PATTERNS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={p === mine}
            onClick={() => {
              setMine(p);
            }}
            className={
              p === mine
                ? 'num rounded-lg bg-accent py-2.5 font-semibold text-on-accent'
                : 'num rounded-lg border border-line-strong bg-panel-strong py-2.5 hover:border-accent'
            }
          >
            {p}
          </button>
        ))}
      </div>
      <Facts
        rows={[
          ['Best reply', best],
          ['The reply comes first', pc(firstPattern(best, mine), 1)],
          ['Yours comes first', pc(firstPattern(mine, best), 1)],
        ]}
      />
      <p className="text-sm text-muted">
        Whatever you pick, some other pattern beats it. There is no best one, as in rock, paper,
        scissors.
      </p>
    </Try>
  );
}

function Streaks() {
  const [n, setN] = useState(50);
  const [run, setRun] = useState(5);
  const some = (k: number) => 1 - noRun(k, run) / 2 ** k;
  return (
    <Try title="How long before a bad run?">
      <Chart
        title={`Chance of at least ${run} losses in a row, with fair trades`}
        x={[1, 250]}
        y={[0, 1]}
        xLabel="trades"
        showY={(v) => pc(v)}
        mark={{ x: n, label: `${n} trades` }}
        series={[
          {
            name: 'Chance',
            tone: 'main',
            points: Array.from({ length: 84 }, (_, i) => [1 + 3 * i, some(1 + 3 * i)] as const),
          },
        ]}
      />
      <Controls>
        <Slider label="Trades" shown={String(n)} min={1} max={250} value={n} onChange={setN} />
        <Slider
          label="Losses in a row"
          shown={String(run)}
          min={2}
          max={10}
          value={run}
          onChange={setRun}
        />
      </Controls>
      <Facts rows={[['Chance of such a run', pc(some(n), 1)]]} />
    </Try>
  );
}

function Ruin() {
  const [edge, setEdge] = useState(490);
  const [start, setStart] = useState(50);
  const p = edge / 1000;
  return (
    <Try title="Reach 100 before 0">
      <Chart
        title="Chance to reach 100 units, by where you start"
        x={[0, 100]}
        y={[0, 1]}
        xLabel="units you start with"
        showY={(v) => pc(v)}
        mark={{ x: start, label: `${start}` }}
        series={[
          {
            name: 'Your game',
            tone: 'main',
            points: curve(0, 100, (i) => reachTop(p, i, 100), 50),
          },
          {
            name: 'A fair game',
            tone: 'quiet',
            dash: true,
            points: curve(0, 100, (i) => i / 100, 50),
          },
        ]}
      />
      <Controls>
        <Slider
          label="Chance to win one bet"
          shown={`${(p * 100).toFixed(1)}%`}
          min={450}
          max={550}
          value={edge}
          onChange={setEdge}
        />
        <Slider
          label="Units at the start"
          shown={String(start)}
          min={1}
          max={99}
          value={start}
          onChange={setStart}
        />
      </Controls>
      <Facts
        rows={[
          ['You reach 100', pc(reachTop(p, start, 100), 1)],
          ['You are ruined', pc(1 - reachTop(p, start, 100), 1)],
        ]}
      />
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
  'given-grid': GivenGrid,
  'common-cause': CommonCause,
  regimes: Regimes,
  alarm: Alarm,
  'coin-evidence': CoinEvidence,
  monty: Monty,
  'pattern-race': PatternRace,
  streaks: Streaks,
  ruin: Ruin,
};
