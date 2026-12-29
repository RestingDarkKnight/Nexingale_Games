/** The end of the market-maker journey. Play: quote from eight positions. Run: 500 days of rules. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';

import { Histogram, Row, Slider, money } from '../controls';
import {
  FAR,
  FEE,
  PLAIN,
  ROUNDS,
  S0,
  SAME,
  average,
  bestQuote,
  days,
  score,
  spots,
  spreadOf,
  value,
  type Quote,
  type Spot,
} from './maths';

const newSeed = () => Math.floor(Math.random() * 1e9);

export function MakerDesk() {
  const [mode, setMode] = useState<'play' | 'run'>('play');
  return (
    <div>
      <Segmented
        label="Game or simulator"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'play', label: 'Set the quotes' },
          { value: 'run', label: 'Run 500 days' },
        ]}
      />
      <div className="mt-6">{mode === 'play' ? <Play /> : <Simulator />}</div>
    </div>
  );
}

/* ---------- simulator ---------- */

const DAYS = 500;
const AXIS = { lo: -40, hi: 120, step: 40 };
const PRESETS = [
  { name: 'Fixed quotes', fear: 0, vol: 20, informed: 0 },
  { name: 'Lean', fear: 10, vol: 20, informed: 0 },
  { name: 'Very careful', fear: 50, vol: 20, informed: 0 },
  { name: 'Sharp callers', fear: 10, vol: 20, informed: 60 },
  { name: 'Wild day', fear: 0, vol: 40, informed: 0 },
] as const;

function verdict(profit: number, sd: number, pile: number): string {
  if (profit < 0) return 'You are paying people to trade with you.';
  if (sd > profit / 3) return 'Good on average, but the pile decides many of these days.';
  if (pile < 3) return 'Calm days. Some of that calm was paid for in lost trades.';
  return 'Steady pay for the risk you hold.';
}

function Simulator() {
  const [set, setSet] = useState<{ fear: number; vol: number; informed: number }>({
    fear: 10,
    vol: 20,
    informed: 20,
  });
  const run = useMemo(() => {
    const fear = set.fear / 100;
    const ds = days(
      { ...PLAIN, fear, lean: fear > 0, vol: set.vol / 10, informed: set.informed / 100 },
      DAYS,
      17,
    );
    return {
      profits: ds.map((d) => d.profit - d.trades * FEE),
      pile: spreadOf(ds.map((d) => d.q)).sd,
      trades: average(ds, (d) => d.trades),
      picked: average(ds, (d) => d.picked),
    };
  }, [set]);
  const { mean, sd } = spreadOf(run.profits);
  const change = (part: Partial<typeof set>) => {
    setSet((s) => ({ ...s, ...part }));
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
        <h3 className="text-sm font-medium">Profit a day after fees, {DAYS} days</h3>
        <Histogram values={run.profits} mean={mean} axis={AXIS} />
        <p className="mt-3 text-sm" aria-live="polite">
          {verdict(mean, sd, run.pile)}
        </p>
      </section>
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
          label="Dislike of risk, γ"
          shown={(set.fear / 100).toFixed(2)}
          min={0}
          max={50}
          value={set.fear}
          onChange={(fear) => {
            change({ fear });
          }}
        />
        <Slider
          label="Usual move in a day"
          shown={`₹${(set.vol / 10).toFixed(1)}`}
          min={5}
          max={40}
          value={set.vol}
          onChange={(vol) => {
            change({ vol });
          }}
        />
        <Slider
          label="Callers who know"
          shown={`${set.informed}%`}
          min={0}
          max={100}
          value={set.informed}
          onChange={(informed) => {
            change({ informed });
          }}
        />
        <dl className="divide-y divide-line border-y border-line text-sm">
          <Row label="Average profit" value={money(mean)} />
          <Row label="Usual surprise" value={`±${money(sd)}`} />
          <Row label="Lost to callers who know" value={money(run.picked)} />
          <Row label="Trades a day" value={run.trades.toFixed(0)} />
          <Row label="Usual pile at the close" value={`±${run.pile.toFixed(1)} shares`} />
        </dl>
      </div>
    </div>
  );
}

/* ---------- game ---------- */

const BEST_KEY = 'nexingale.maker.best.v1';
function loadBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

const START: Quote = { bid: 0.65, ask: 0.65 };
const holding = (q: number) => (q === 0 ? 'Nothing' : `${Math.abs(q)} ${q > 0 ? 'long' : 'short'}`);
const timeLeft = (time: number) => {
  const m = Math.round(time * 375);
  return `${Math.floor(m / 60)}h ${m % 60}m`;
};

function Play() {
  const [seed, setSeed] = useState(newSeed);
  const [quotes, setQuotes] = useState<readonly Quote[]>([]);
  const [draft, setDraft] = useState(START);
  const [seen, setSeen] = useState(false);
  const [top, setTop] = useState(loadBest);
  const all = useMemo(() => spots(seed), [seed]);
  const round = seen ? quotes.length - 1 : quotes.length;
  const spot = all[round];

  const send = () => {
    const next = [...quotes, draft];
    setQuotes(next);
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

  if (!spot)
    return (
      <Result
        all={all}
        quotes={quotes}
        top={top}
        onAgain={() => {
          setSeed(newSeed());
          setQuotes([]);
          setDraft(START);
        }}
      />
    );
  const best = bestQuote(spot);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <section
        data-slot="card"
        aria-label="Your position"
        className="rounded-2xl border border-line bg-card p-5"
      >
        <h3 className="text-sm font-medium">
          Position {round + 1} of {ROUNDS}
        </h3>
        <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
          <Row label="Shares held" value={holding(spot.q)} />
          <Row label="Time to the close" value={timeLeft(spot.time)} />
          <Row label="Usual move in a day" value={`₹${spot.vol.toFixed(1)}`} />
          <Row label="Mid price" value={`₹${S0.toFixed(2)}`} />
        </dl>
        <Ladder quote={draft} best={seen ? best : undefined} />
      </section>
      <section aria-label="Your quotes" className="space-y-5">
        {seen ? (
          <Reveal
            spot={spot}
            quote={draft}
            last={quotes.length === ROUNDS}
            onNext={() => {
              setSeen(false);
              setDraft(START);
            }}
          />
        ) : (
          <>
            <p className="text-sm leading-relaxed">
              Close quotes trade more, far quotes earn more a trade. Which side do you want to trade
              on?
            </p>
            {(['ask', 'bid'] as const).map((side) => (
              <Slider
                key={side}
                label={side === 'ask' ? 'Sell above the mid' : 'Buy below the mid'}
                shown={`₹${draft[side].toFixed(2)}`}
                min={0}
                max={FAR * 20}
                value={Math.round(draft[side] * 20)}
                onChange={(v) => {
                  setDraft((d) => ({ ...d, [side]: v / 20 }));
                }}
              />
            ))}
            <Button variant="primary" size="lg" onClick={send}>
              Show quotes
            </Button>
          </>
        )}
      </section>
    </div>
  );
}

/** The two quotes on a price line, with the best ones below once you have chosen. */
function Ladder({ quote, best }: { quote: Quote; best?: Quote | undefined }) {
  const x = (off: number) => 200 + (off / FAR) * 180;
  const row = (q: Quote, y: number, name: string, faint: boolean) => (
    <g opacity={faint ? 0.75 : 1}>
      <line x1={x(-q.bid)} x2={x(q.ask)} y1={y} y2={y} stroke="var(--color-line-strong)" />
      <circle cx={x(-q.bid)} cy={y} r={faint ? 5 : 7} fill="var(--color-bid)" />
      <circle cx={x(q.ask)} cy={y} r={faint ? 5 : 7} fill="var(--color-ask)" />
      <text x="0" y={y + 4} fontSize="11" fill="var(--color-muted)">
        {name}
      </text>
    </g>
  );
  return (
    <svg
      viewBox="0 0 400 96"
      className="mt-5 block w-full"
      role="img"
      aria-label={`Bid ${(S0 - quote.bid).toFixed(2)}, ask ${(S0 + quote.ask).toFixed(2)}`}
    >
      <line x1={x(0)} x2={x(0)} y1="14" y2="96" stroke="var(--color-muted)" strokeDasharray="3 4" />
      <text x={x(0)} y="10" fontSize="11" textAnchor="middle" fill="var(--color-muted)">
        mid
      </text>
      {row(quote, 40, 'You', false)}
      {best && row(best, 74, 'Best', true)}
    </svg>
  );
}

function Reveal({
  spot,
  quote,
  last,
  onNext,
}: {
  spot: Spot;
  quote: Quote;
  last: boolean;
  onNext: () => void;
}) {
  const best = bestQuote(spot);
  const share = Math.max(0, Math.round((100 * value(spot, quote)) / value(spot, best)));
  const why =
    spot.q === 0
      ? 'You hold nothing, so neither side needs a push. Quote evenly.'
      : `You are ${spot.q > 0 ? 'long, so make selling easy and buying' : 'short, so make buying easy and selling'} expensive. ${
          spot.time * spot.vol ** 2 >= 2
            ? 'There is a lot of risk left, so lean hard.'
            : 'Little risk is left, so lean gently.'
        }`;
  return (
    <div className="space-y-5">
      <div aria-live="polite">
        <p className="display text-4xl">{share}% of the best</p>
        <p className="mt-2 text-sm text-muted">{why}</p>
      </div>
      <dl className="divide-y divide-line border-y border-line text-sm">
        <Row label="Best ask, above the mid" value={`₹${best.ask.toFixed(2)}`} />
        <Row label="Best bid, below the mid" value={`₹${best.bid.toFixed(2)}`} />
      </dl>
      <Button variant="primary" size="lg" onClick={onNext}>
        {last ? 'See the score' : 'Next position'}
      </Button>
    </div>
  );
}

function Result({
  all,
  quotes,
  top,
  onAgain,
}: {
  all: readonly Spot[];
  quotes: readonly Quote[];
  top: number;
  onAgain: () => void;
}) {
  const rows = [
    { label: 'Your quotes', value: score(all, quotes) },
    {
      label: 'The same quotes every time',
      value: score(
        all,
        all.map(() => SAME),
      ),
    },
    { label: 'Best possible', value: 100 },
  ];
  return (
    <section aria-label="Result" className="max-w-md space-y-5">
      <div aria-live="polite">
        <p className="display text-6xl">{score(all, quotes)}</p>
        <p className="mt-1 text-sm text-muted">
          out of 100 · best {top}. Scored on what your quotes earn on average, not on luck.
        </p>
      </div>
      <dl className="divide-y divide-line border-y border-line text-sm">
        {rows.map((r) => (
          <Row key={r.label} label={r.label} value={String(r.value)} />
        ))}
      </dl>
      <Button variant="primary" size="lg" onClick={onAgain}>
        Play again
      </Button>
    </section>
  );
}
