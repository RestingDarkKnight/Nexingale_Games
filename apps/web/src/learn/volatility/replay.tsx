/**
 * Paper replay: Volatility is rough. Pick a series (or a mystery one), run the paper's measurement
 * on it, guess H, then try the paper's forecast. The series are simulated, so the truth is known.
 */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Row, Slider } from '@/journeys/controls';
import { StagePlot } from '@/journeys/plot';

import { curve } from '../format';
import { LAGS, POWERS, fbm, forecastScores, scaling } from './maths';

const DAYS = 2048;
const NU = 0.3;
type Pick = 'mystery' | 'rough' | 'walk' | 'smooth';
const KNOWN = { rough: 0.12, walk: 0.5, smooth: 0.8 } as const;
/** Table values printed in section 2 of the paper. */
const MEASURED = [
  { name: 'Bund futures', h: 0.082 },
  { name: 'DAX futures', h: 0.125 },
  { name: 'NASDAQ', h: 0.139 },
  { name: 'S&P 500', h: 0.142 },
];
const newSeed = () => 1 + Math.floor(Math.random() * 1e6);
const hidden = (seed: number) => 0.06 + ((seed * 7919) % 1000) / 1000 / 1.6;

export function RoughReplay() {
  const [pick, setPick] = useState<Pick>('mystery');
  const [seed, setSeed] = useState(11);
  const [guess, setGuess] = useState(0.5);
  const [open, setOpen] = useState(false);
  const h = pick === 'mystery' ? hidden(seed) : KNOWN[pick];
  const logVol = useMemo(
    () => fbm(DAYS, h, seed).map((x) => Math.log(0.18) + NU * x * 0.35),
    [h, seed],
  );
  const test = useMemo(() => scaling(logVol), [logVol]);
  const shown = open || pick !== 'mystery';
  const scores = useMemo(
    () =>
      shown ? [1, 5, 20].map((ahead) => ({ ahead, ...forecastScores(logVol, test.h, ahead) })) : [],
    [shown, logVol, test.h],
  );
  const lo = Math.min(...logVol);
  const hi = Math.max(...logVol);
  const all = test.lines.flatMap((l) => l.points.map((p) => p[1]));
  const change = (p: Pick) => {
    setPick(p);
    setOpen(false);
    setSeed(newSeed());
  };
  const off = Math.abs(guess - test.h);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Series"
          value={pick}
          onChange={change}
          options={[
            { value: 'mystery', label: 'Mystery' },
            { value: 'rough', label: 'Rough' },
            { value: 'walk', label: 'Random walk' },
            { value: 'smooth', label: 'Smooth' },
          ]}
        />
        <Button
          onClick={() => {
            change(pick);
          }}
        >
          New series
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <h3 className="display text-xl">1. Look</h3>
          <p className="mt-1 mb-4 text-sm text-muted">
            Eight years of daily volatility, log scale.
          </p>
          <StagePlot
            plot={{
              title: 'Log volatility',
              x: [0, DAYS],
              y: [lo, hi],
              xLabel: 'trading days',
              lines: [{ points: Array.from(logVol, (v, i) => [i, v] as const), tone: 'stock' }],
            }}
          />
        </section>
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <h3 className="display text-xl">2. Measure</h3>
          <p className="mt-1 mb-4 text-sm text-muted">
            Average move over 1 to {LAGS.length} days, five ways of weighing big moves. Straight
            lines mean one rule fits every time scale.
          </p>
          <StagePlot
            plot={{
              title: 'Move size against time gap, log scales',
              x: [0, Math.log(LAGS.length)],
              y: [Math.min(...all), Math.max(...all)],
              xLabel: '1 to 30 days',
              cloud: test.lines.flatMap((l) => l.points.filter((_, i) => i % 3 === 0)),
              lines: test.lines.map((l) => ({
                points: curve(0, Math.log(LAGS.length), (x) => l.level + l.zeta * x, 1),
                tone: 'option' as const,
              })),
            }}
          />
        </section>
        <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
          <h3 className="display text-xl">3. Read off H</h3>
          <p className="mt-1 mb-4 text-sm text-muted">
            Plot the five slopes. They line up, and the steepness of that line is H.
          </p>
          {shown ? (
            <>
              <StagePlot
                plot={{
                  title: 'Slope by weighing power q (grey: random walk)',
                  x: [0, 3.1],
                  y: [0, Math.max(1.6, test.h * 3.1)],
                  xLabel: 'q',
                  cloud: test.lines.map((l) => [l.q, l.zeta] as const),
                  lines: [
                    { points: curve(0, 3.1, (q) => 0.5 * q, 1), tone: 'muted' },
                    { points: curve(0, 3.1, (q) => test.h * q, 1), tone: 'option' },
                  ],
                }}
              />
              <dl className="mt-3 divide-y divide-line text-sm">
                <Row label="Measured H" value={test.h.toFixed(3)} />
                <Row label="H used to make it" value={h.toFixed(3)} />
                {pick === 'mystery' && <Row label="Your guess" value={guess.toFixed(2)} />}
              </dl>
              {pick === 'mystery' && (
                <p className="mt-2 text-sm" aria-live="polite">
                  {off < 0.06
                    ? 'Sharp eye.'
                    : off < 0.15
                      ? 'Close.'
                      : 'Eyes are easy to fool. The slopes are not.'}
                </p>
              )}
            </>
          ) : (
            <div className="space-y-5">
              <Slider
                label="Your guess for H"
                shown={guess.toFixed(2)}
                min={5}
                max={85}
                value={Math.round(guess * 100)}
                onChange={(v) => {
                  setGuess(v / 100);
                }}
              />
              <p className="text-xs text-muted">
                0.1 is jagged, 0.5 a random walk, 0.8 a slow swell.
              </p>
              <Button
                variant="primary"
                onClick={() => {
                  setOpen(true);
                }}
              >
                Show H
              </Button>
            </div>
          )}
        </section>
      </div>
      {shown && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
            <h3 className="display text-xl">4. Forecast</h3>
            <p className="mt-1 mb-3 text-sm text-muted">
              Error left over, out of 1. The paper’s formula weighs every past day using only H.
            </p>
            <table className="num w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr>
                  <th className="py-1.5 font-normal">Days ahead</th>
                  <th className="font-normal">Formula</th>
                  <th className="font-normal">Last value</th>
                  <th className="font-normal">Month average</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line border-t border-line">
                {scores.map((s) => {
                  const best = Math.min(s.rough, s.last, s.month);
                  const cell = (v: number) => (
                    <td className={v === best ? 'text-accent' : undefined}>{v.toFixed(3)}</td>
                  );
                  return (
                    <tr key={s.ahead}>
                      <td className="py-2">{s.ahead}</td>
                      {cell(s.rough)}
                      {cell(s.last)}
                      {cell(s.month)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {test.h >= 0.5 && (
              <p className="mt-3 text-xs text-muted">
                The formula is built for H below 0.5, so it should not shine here.
              </p>
            )}
          </section>
          <section data-slot="card" className="rounded-2xl border border-line bg-card p-5">
            <h3 className="display text-xl">Real markets</h3>
            <p className="mt-1 mb-3 text-sm text-muted">
              What the authors measured. All far below the 0.5 of a random walk.
            </p>
            <dl className="divide-y divide-line text-sm">
              {MEASURED.map((m) => (
                <Row key={m.name} label={m.name} value={m.h.toFixed(3)} />
              ))}
            </dl>
          </section>
        </div>
      )}
      <p className="max-w-3xl text-xs leading-relaxed text-muted">
        The paper uses market data; these series are simulated so you can check the method against a
        known answer. The five powers are q = {POWERS.join(', ')}, as in the paper. Its forecast
        test compares against other models than the two simple rules used here.
      </p>
    </div>
  );
}
