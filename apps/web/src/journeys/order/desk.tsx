/** The end of the order journey. Plan: slice a big order. Play: take or wait, ten times. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { cn } from '@/lib/utils';

import { Histogram, Row, Slider, money } from '../controls';
import { gaussian, seeded } from '../maths';
import {
  ROUNDS,
  best,
  breakEven,
  deals,
  expected,
  left,
  plan,
  score,
  settled,
  type Choice,
  type Deal,
} from './maths';

const newSeed = () => Math.floor(Math.random() * 1e9);
const ticks = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(x).toFixed(1)}`;

export function OrderDesk() {
  const [mode, setMode] = useState<'play' | 'plan'>('play');
  return (
    <div>
      <Segmented
        label="Game or planner"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'play', label: 'Take or wait' },
          { value: 'plan', label: 'Plan a big order' },
        ]}
      />
      <div className="mt-6">{mode === 'play' ? <Play /> : <Planner />}</div>
    </div>
  );
}

/* ---------- planner ---------- */

const DAYS = 600;
const LUCK = (() => {
  const u = seeded(12);
  return Array.from({ length: DAYS }, () => gaussian(u));
})();
const AXIS = { lo: -600_000, hi: 400_000, step: 200_000 };
const PRESETS = [
  { name: 'Even pace', hurry: 0, size: 50, vol: 10 },
  { name: 'Front-loaded', hurry: 30, size: 50, vol: 10 },
  { name: 'In a panic', hurry: 100, size: 50, vol: 10 },
  { name: 'Wild day', hurry: 0, size: 50, vol: 20 },
] as const;

function verdict(cost: number, risk: number): string {
  if (cost > risk) return 'You are paying more to hurry than the wait could usually cost you.';
  if (cost < risk / 5) return 'Cheap on average. On a single day, luck decides nearly all of it.';
  return 'You pay for some certainty. How much is right depends on how a bad day would hurt.';
}

function Planner() {
  const [set, setSet] = useState({ hurry: 0, size: 50, vol: 10 });
  const hurry = set.hurry / 10;
  const { cost, risk } = plan(hurry, set.size * 1000, set.vol / 10);
  const results = useMemo(() => LUCK.map((z) => z * risk - cost), [cost, risk]);
  const change = (part: Partial<typeof set>) => {
    setSet((s) => ({ ...s, ...part }));
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <h3 className="text-sm font-medium">Result against the arrival price, {DAYS} days</h3>
          <Histogram values={results} mean={-cost} axis={AXIS} />
          <p className="mt-3 text-sm" aria-live="polite">
            {verdict(cost, risk)}
          </p>
        </section>
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <h3 className="text-sm font-medium">Shares bought in each half hour</h3>
          <Schedule hurry={hurry} />
        </section>
      </div>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map(({ name, ...p }) => (
            <Button
              key={name}
              size="sm"
              onClick={() => {
                setSet(p);
              }}
            >
              {name}
            </Button>
          ))}
        </div>
        <Slider
          label="Shares to buy"
          shown={(set.size * 1000).toLocaleString('en-IN')}
          min={10}
          max={100}
          value={set.size}
          onChange={(size) => {
            change({ size });
          }}
        />
        <Slider
          label="Hurry"
          shown={hurry.toFixed(1)}
          min={0}
          max={100}
          value={set.hurry}
          onChange={(h) => {
            change({ hurry: h });
          }}
        />
        <Slider
          label="Usual move in a day"
          shown={`${(set.vol * 0.15).toFixed(1)}%`}
          min={3}
          max={30}
          value={set.vol}
          onChange={(vol) => {
            change({ vol });
          }}
        />
        <dl className="divide-y divide-line border-y border-line text-sm">
          <Row label="Average cost" value={money(cost)} />
          <Row label="Usual surprise" value={`±${money(risk)}`} />
          <Row label="Worst 1 in 20 costs" value={money(cost + 1.645 * risk)} />
          <Row label="Bought by midday" value={`${Math.round(100 * (1 - left(hurry, 0.5)))}%`} />
        </dl>
      </div>
    </div>
  );
}

const SLOTS = 12;
function Schedule({ hurry }: { hurry: number }) {
  const bars = Array.from(
    { length: SLOTS },
    (_, i) => left(hurry, i / SLOTS) - left(hurry, (i + 1) / SLOTS),
  );
  const top = Math.max(...bars);
  return (
    <div className="mt-4 flex h-24 items-end gap-1" aria-hidden>
      {bars.map((b, i) => (
        <span
          key={i}
          className="flex-1 rounded-t bg-accent/60"
          style={{ height: `${Math.max(1, (b / top) * 100)}%` }}
        />
      ))}
    </div>
  );
}

/* ---------- game ---------- */

const BEST_KEY = 'nexingale.order.best.v1';
function loadBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function Play() {
  const [seed, setSeed] = useState(newSeed);
  const [picks, setPicks] = useState<readonly Choice[]>([]);
  const [seen, setSeen] = useState(false);
  const [top, setTop] = useState(loadBest);
  const all = useMemo(() => deals(seed), [seed]);
  const round = seen ? picks.length - 1 : picks.length;
  const deal = all[round];

  const choose = (c: Choice) => {
    const next = [...picks, c];
    setPicks(next);
    setSeen(true);
    if (next.length < ROUNDS) return;
    const s = score(all, next);
    if (s <= top) return;
    setTop(s);
    try {
      localStorage.setItem(BEST_KEY, String(s));
    } catch {
      // Private mode: keep it for this visit.
    }
  };

  if (!deal)
    return (
      <Result
        all={all}
        picks={picks}
        top={top}
        onAgain={() => {
          setSeed(newSeed());
          setPicks([]);
        }}
      />
    );
  const pick = seen ? picks[round] : undefined;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <section
        data-slot="card"
        aria-label="The two queues"
        className="rounded-2xl border border-line bg-card p-5"
      >
        <h3 className="text-sm font-medium">
          Order {round + 1} of {ROUNDS}
        </h3>
        <div className="mt-5 space-y-5">
          <Queue label="Sellers at the ask" count={deal.ask} tone="ask" />
          <Queue label="Buyers at the bid, you last" count={deal.place} tone="bid" you />
        </div>
        <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
          <Row label="Take now" value="costs 0.5 ticks" />
          <Row label="Wait, and fill" value="saves 0.5 ticks" />
          <Row label="Wait, and miss" value={`costs ${deal.chase} ticks`} />
        </dl>
      </section>
      <section aria-label="Your choice" className="space-y-5">
        {pick ? (
          <Reveal
            deal={deal}
            pick={pick}
            last={picks.length === ROUNDS}
            onNext={() => {
              setSeen(false);
            }}
          />
        ) : (
          <>
            <p className="text-sm leading-relaxed">
              Orders ahead of you leave by trading or cancelling. If the sellers run out first, the
              price steps up and you have missed. What do you do?
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={() => {
                  choose('take');
                }}
              >
                Take now
              </Button>
              <Button
                size="lg"
                onClick={() => {
                  choose('rest');
                }}
              >
                Wait in line
              </Button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function Queue({
  label,
  count,
  tone,
  you = false,
}: {
  label: string;
  count: number;
  tone: 'bid' | 'ask';
  you?: boolean;
}) {
  return (
    <div>
      <p className="mb-2 flex justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="num">{count}</span>
      </p>
      <div className="flex gap-1.5" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={cn(
              'h-9 flex-1 rounded-md',
              i >= count
                ? 'border border-dashed border-line'
                : you && i === count - 1
                  ? 'bg-accent'
                  : tone === 'bid'
                    ? 'bg-bid/50'
                    : 'bg-ask/50',
            )}
          />
        ))}
      </div>
    </div>
  );
}

function Reveal({
  deal,
  pick,
  last,
  onNext,
}: {
  deal: Deal;
  pick: Choice;
  last: boolean;
  onNext: () => void;
}) {
  const right = pick === best(deal);
  const got = settled(deal, pick);
  const what =
    pick === 'take'
      ? 'You bought at once.'
      : got < 0
        ? 'You filled.'
        : 'The sellers ran out first, and you chased the price.';
  return (
    <div className="space-y-5">
      <div aria-live="polite">
        <p className="display text-4xl">{right ? 'Good choice' : 'Not the best'}</p>
        <p className="mt-2 text-sm text-muted">
          {what} {got < 0 ? 'It saved' : 'It cost'} {ticks(Math.abs(got))} ticks.
        </p>
      </div>
      <dl className="divide-y divide-line border-y border-line text-sm">
        <Row label="Chance of a fill" value={`${Math.round(deal.fill * 100)}%`} />
        <Row label="Chance you needed" value={`${Math.round(breakEven(deal.chase) * 100)}%`} />
        <Row label="Waiting costs on average" value={`${ticks(deal.rest)} ticks`} />
      </dl>
      <Button variant="primary" size="lg" onClick={onNext}>
        {last ? 'See the score' : 'Next order'}
      </Button>
    </div>
  );
}

function Result({
  all,
  picks,
  top,
  onAgain,
}: {
  all: readonly Deal[];
  picks: readonly Choice[];
  top: number;
  onAgain: () => void;
}) {
  const sum = (f: (d: Deal, i: number) => number) => all.reduce((s, d, i) => s + f(d, i), 0);
  const of = (i: number): Choice => picks[i] ?? 'take';
  const rows = [
    { label: 'Your average cost', value: sum((d, i) => expected(d, of(i))) },
    { label: 'Best possible', value: sum((d) => expected(d, best(d))) },
    { label: 'Always taking', value: sum((d) => expected(d, 'take')) },
    { label: 'Always waiting', value: sum((d) => expected(d, 'rest')) },
    { label: 'What luck gave you', value: sum((d, i) => settled(d, of(i))) },
  ];
  return (
    <section aria-label="Result" className="max-w-md space-y-5">
      <div aria-live="polite">
        <p className="display text-6xl">{score(all, picks)}</p>
        <p className="mt-1 text-sm text-muted">
          out of 100 · best {top}. Scored on your choices, not on luck.
        </p>
      </div>
      <dl className="divide-y divide-line border-y border-line text-sm">
        {rows.map((r) => (
          <Row key={r.label} label={r.label} value={`${ticks(r.value)} ticks`} />
        ))}
      </dl>
      <Button variant="primary" size="lg" onClick={onAgain}>
        Play again
      </Button>
    </section>
  );
}
