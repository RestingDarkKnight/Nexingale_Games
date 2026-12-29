/** The end of the portfolio journey. Play: size eight bets. Build: a portfolio of six holdings. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';

import { Row, Slider } from '../controls';
import {
  BEST,
  CASH,
  COUNT,
  EQUAL,
  HOLDINGS,
  ROUNDS,
  SAFEST,
  bestBet,
  betGrowth,
  bets,
  meanOf,
  riskOf,
  riskShares,
  score,
  sharpe,
  type Bet,
} from './maths';

const newSeed = () => Math.floor(Math.random() * 1e9);
const pct = (x: number, d = 0) => `${x < 0 ? '−' : ''}${Math.abs(x * 100).toFixed(d)}%`;

export function FolioDesk() {
  const [mode, setMode] = useState<'play' | 'build'>('play');
  return (
    <div>
      <Segmented
        label="Game or builder"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'play', label: 'Size the bet' },
          { value: 'build', label: 'Build a mix' },
        ]}
      />
      <div className="mt-6">{mode === 'play' ? <Play /> : <Builder />}</div>
    </div>
  );
}

/* ---------- builder ---------- */

const PRESETS = [
  { name: 'Equal parts', w: EQUAL },
  { name: 'Best reward', w: BEST },
  { name: 'Safest', w: SAFEST.map((x) => Math.max(0, x)) },
  { name: 'All shares', w: [0.4, 0.3, 0.3, 0, 0, 0] },
] as const;
const points = (w: readonly number[]) => w.map((x) => Math.round(x * 100));

function verdict(w: readonly number[]): string {
  const parts = riskShares(w);
  const top = Math.max(...parts);
  const i = parts.indexOf(top);
  const name = HOLDINGS[i]?.name ?? '';
  if (top > 0.6) return `${name} carry most of the risk here. The rest is decoration.`;
  if (sharpe(w) > sharpe(BEST) - 0.01) return 'This is as good as it gets with these numbers.';
  if (riskOf(w, 1) > 2 * riskOf(w)) return 'Fine in calm years. In a panic the risk doubles.';
  return 'A balanced mix. No single holding decides your year.';
}

function Builder() {
  const [raw, setRaw] = useState<readonly number[]>(points(EQUAL));
  const sum = raw.reduce((a, b) => a + b, 0);
  const w = sum ? raw.map((x) => x / sum) : EQUAL;
  const parts = riskShares(w);
  const risk = riskOf(w);
  const mean = meanOf(w);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <h3 className="text-sm font-medium">Where the money is, and where the risk is</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {HOLDINGS.map((h, i) => (
              <li key={h.name}>
                <p className="flex justify-between">
                  <span>{h.name}</span>
                  <span className="num text-muted">
                    {pct(w[i] ?? 0)} money, {pct(parts[i] ?? 0)} risk
                  </span>
                </p>
                <Bar size={w[i] ?? 0} tone="bg-accent" />
                <Bar size={Math.max(0, parts[i] ?? 0)} tone="bg-ask/70" />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm" aria-live="polite">
            {verdict(w)}
          </p>
        </section>
        <dl className="divide-y divide-line border-y border-line text-sm">
          <Row label="Average return" value={pct(mean, 1)} />
          <Row label="Risk" value={pct(risk, 1)} />
          <Row label="Risk in a panic" value={pct(riskOf(w, 1), 1)} />
          <Row label="Worst 1 in 20 years" value={pct(mean - 1.645 * risk, 1)} />
          <Row
            label="Sharpe ratio"
            value={`${sharpe(w).toFixed(2)} of ${sharpe(BEST).toFixed(2)}`}
          />
        </dl>
      </div>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.name}
              size="sm"
              onClick={() => {
                setRaw(points(p.w));
              }}
            >
              {p.name}
            </Button>
          ))}
        </div>
        {HOLDINGS.map((h, i) => (
          <Slider
            key={h.name}
            label={h.name}
            shown={pct(w[i] ?? 0)}
            min={0}
            max={100}
            value={raw[i] ?? 0}
            onChange={(v) => {
              setRaw((r) => r.map((x, j) => (i === j ? v : x)));
            }}
          />
        ))}
        <p className="text-xs leading-relaxed text-muted">
          The {COUNT} weights always add up to 100%. Cash earns {pct(CASH)}. The worst year assumes
          bell-shaped returns, which is kind.
        </p>
      </div>
    </div>
  );
}

function Bar({ size, tone }: { size: number; tone: string }) {
  return (
    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
      <div className={`h-full ${tone}`} style={{ width: `${Math.min(100, size * 100)}%` }} />
    </div>
  );
}

/* ---------- game ---------- */

const BEST_KEY = 'nexingale.portfolio.best.v1';
function loadBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}
const START = 10;
const MAX = 80;

function Play() {
  const [seed, setSeed] = useState(newSeed);
  const [sizes, setSizes] = useState<readonly number[]>([]);
  const [draft, setDraft] = useState(START);
  const [seen, setSeen] = useState(false);
  const [top, setTop] = useState(loadBest);
  const all = useMemo(() => bets(seed), [seed]);
  const round = seen ? sizes.length - 1 : sizes.length;
  const bet = all[round];

  const send = () => {
    const next = [...sizes, draft / 100];
    setSizes(next);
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

  if (!bet)
    return (
      <Result
        all={all}
        sizes={sizes}
        top={top}
        onAgain={() => {
          setSeed(newSeed());
          setSizes([]);
          setDraft(START);
        }}
      />
    );
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <section
        data-slot="card"
        aria-label="The bet"
        className="rounded-2xl border border-line bg-card p-5"
      >
        <h3 className="text-sm font-medium">
          Bet {round + 1} of {ROUNDS}
        </h3>
        <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
          <Row label="Chance to win" value={pct(bet.win)} />
          <Row label="Win, per ₹1 bet" value={`₹${bet.pays.toFixed(2)}`} />
          <Row label="Lose" value="your bet" />
        </dl>
        {seen && <GrowthCurve bet={bet} size={draft / 100} />}
      </section>
      <section aria-label="Your size" className="space-y-5">
        {seen ? (
          <Reveal
            bet={bet}
            size={draft / 100}
            last={sizes.length === ROUNDS}
            onNext={() => {
              setSeen(false);
              setDraft(START);
            }}
          />
        ) : (
          <>
            <p className="text-sm leading-relaxed">
              Imagine making this bet again and again. What share of your money makes it grow
              fastest? Zero is allowed.
            </p>
            <Slider
              label="Share of your money"
              shown={`${draft}%`}
              min={0}
              max={MAX}
              value={draft}
              onChange={setDraft}
            />
            <Button variant="primary" size="lg" onClick={send}>
              Place the bet
            </Button>
          </>
        )}
      </section>
    </div>
  );
}

/** Growth per bet for every size, with yours and the best marked. */
function GrowthCurve({ bet, size }: { bet: Bet; size: number }) {
  const f = bestBet(bet);
  const span = Math.max(betGrowth(bet, f), 0.01) * 1.3;
  const x = (s: number) => (s / (MAX / 100)) * 400;
  const y = (g: number) => 60 - (Math.max(-span, g) / span) * 52;
  // Stop where the curve leaves the picture.
  const path = Array.from({ length: 161 }, (_, i) => (i / 160) * (MAX / 100))
    .filter((s) => betGrowth(bet, s) > -span)
    .map((s) => `${x(s).toFixed(1)},${y(betGrowth(bet, s)).toFixed(1)}`)
    .join(' ');
  return (
    <svg
      viewBox="-8 0 416 132"
      className="mt-5 block w-full"
      role="img"
      aria-label={`Growth by size of bet. Best at ${pct(f)}.`}
    >
      <line x1="0" x2="400" y1="60" y2="60" stroke="var(--color-line-strong)" />
      <polyline points={path} fill="none" stroke="var(--color-accent)" strokeWidth="2.5" />
      <circle cx={x(f)} cy={y(betGrowth(bet, f))} r="5" fill="var(--color-bid)" />
      <circle cx={x(size)} cy={y(betGrowth(bet, size))} r="6" fill="var(--color-fg)" />
      <text x="0" y="128" fontSize="11" fill="var(--color-muted)">
        bet nothing
      </text>
      <text x="400" y="128" fontSize="11" textAnchor="end" fill="var(--color-muted)">
        bet {MAX}%
      </text>
    </svg>
  );
}

function Reveal({
  bet,
  size,
  last,
  onNext,
}: {
  bet: Bet;
  size: number;
  last: boolean;
  onNext: () => void;
}) {
  const f = bestBet(bet);
  const got = betGrowth(bet, size);
  const [head, why] =
    f === 0
      ? size === 0
        ? ['Good pass', 'On average this bet loses or breaks even. The best size is zero.']
        : ['No edge here', 'On average this bet loses or breaks even. Any size shrinks your money.']
      : got < 0
        ? ['Far too big', 'It is a good bet, but at this size you shrink on average.']
        : got / betGrowth(bet, f) > 0.9
          ? ['Well sized', 'You are close to the top of the curve.']
          : size > f
            ? ['Too big', 'Past the top, extra risk only slows you down.']
            : ['Too small', 'Safe, but there was more growth to take.'];
  return (
    <div className="space-y-5">
      <div aria-live="polite">
        <p className="display text-4xl">{head}</p>
        <p className="mt-2 text-sm text-muted">{why}</p>
      </div>
      <dl className="divide-y divide-line border-y border-line text-sm">
        <Row label="Best size" value={pct(f)} />
        <Row label="Best growth a bet" value={pct(betGrowth(bet, f), 2)} />
        <Row label="Your growth a bet" value={pct(got, 2)} />
      </dl>
      <Button variant="primary" size="lg" onClick={onNext}>
        {last ? 'See the score' : 'Next bet'}
      </Button>
    </div>
  );
}

function Result({
  all,
  sizes,
  top,
  onAgain,
}: {
  all: readonly Bet[];
  sizes: readonly number[];
  top: number;
  onAgain: () => void;
}) {
  const rows = [
    { label: 'Your sizes', value: score(all, sizes) },
    {
      label: 'Always 10%',
      value: score(
        all,
        all.map(() => 0.1),
      ),
    },
    {
      label: 'Half Kelly',
      value: score(
        all,
        all.map((b) => bestBet(b) / 2),
      ),
    },
    { label: 'Full Kelly', value: 100 },
  ];
  return (
    <section aria-label="Result" className="max-w-md space-y-5">
      <div aria-live="polite">
        <p className="display text-6xl">{score(all, sizes)}</p>
        <p className="mt-1 text-sm text-muted">
          out of 100 · best {top}. Scored on average growth, not on luck.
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
