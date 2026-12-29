/** The things to try in part 15. Every model here is trained in the browser. */
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { Slider } from '@/journeys/controls';

import { Chart, type Pt } from '../course/chart';
import type { Widgets } from '../course/section-page';
import { Controls, Facts, Try } from '../course/try';
import { curve, pc } from '../format';
import { Plane } from '../several-variables/plane';
import { Field } from './field';
import { JOB, deltaRule, netRule, newTrainer, practise, prices, report, results } from './hedge';
import {
  GAME,
  SPOTS,
  apply,
  ask,
  attention,
  bell,
  bent,
  bestValues,
  border,
  descend,
  echo,
  families,
  forest,
  growTree,
  kMeans,
  kurtosis,
  leak,
  logistic,
  market,
  noisy,
  policy,
  polyFit,
  qLearn,
  ridge,
  score,
  shuffled,
  stormy,
  straight,
  supportVectors,
  truth,
  volDays,
  volMove,
  worth,
} from './maths';
import { forward, makeNet, sigmoid, train } from './net';

const fix = (x: number, d: number) => {
  const s = x.toFixed(d);
  return Number(s) === 0 ? s.replace('-', '') : s.replace('-', '−');
};
const plain = (d: number) => (v: number) => fix(v, d);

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

const NEW_POINTS = noisy(400, 0.25, 99);

function Fit() {
  const [degree, setDegree] = useState(4);
  const [price, setPrice] = useState(-5);
  const [seed, again] = useSeed('Another 15 points', 3);
  const points = useMemo(() => noisy(15, 0.25, seed), [seed]);
  const lambda = price <= -5 ? 0 : 10 ** price;
  const { f, error } = polyFit(points, degree, lambda);
  const spots = points.map(([x, y]): Pt => [x, y]);
  return (
    <Try title="Training error and test error">
      <Plane
        title="15 points and your curve"
        points={spots}
        range={[-1.5, 1.5]}
        xName="input"
        yName="answer"
        lines={curve(-1, 1, f, 80).flatMap(([x, y], i, all) => {
          const next = all[i + 1];
          return next && Math.abs(y) < 1.5 && Math.abs(next[1]) < 1.5
            ? [{ from: [x, y] as const, to: next }]
            : [];
        })}
      />
      <Controls>
        <Slider
          label="Degree"
          shown={String(degree)}
          min={1}
          max={13}
          value={degree}
          onChange={setDegree}
        />
        <Slider
          label="Price on large weights"
          shown={lambda === 0 ? 'none' : lambda.toPrecision(1)}
          min={-5}
          max={2}
          step={0.5}
          value={price}
          onChange={setPrice}
        />
      </Controls>
      <Facts
        rows={[
          ['Typical miss on these 15', fix(error(points), 2)],
          ['On 400 new points', fix(error(NEW_POINTS), 2)],
          ['Pure noise, the best possible', '0.25'],
          [
            'Miss of the true curve here',
            fix(
              Math.sqrt(points.reduce((s, [x, y]) => s + (y - truth(x)) ** 2, 0) / points.length),
              2,
            ),
          ],
        ]}
      />
      {again}
    </Try>
  );
}

function Valley() {
  const [rate, setRate] = useState(90);
  const [push, setPush] = useState(0);
  const steep = 20;
  const eta = rate / 1000;
  const path = descend(steep, eta, push / 100, 60);
  const height = path.map(([x, y]) => 0.5 * (x * x + steep * y * y));
  const steps = height.findIndex((h) => h < 0.01);
  return (
    <Try title="Gradient descent on a quadratic">
      <Chart
        title="Height above the bottom, as a power of ten"
        series={[
          {
            name: 'Height',
            points: height.map((h, i): Pt => [i, Math.log10(Math.max(h, 1e-9))]),
            tone: 'main',
          },
        ]}
        x={[0, 60]}
        y={[-6, 4]}
        xLabel="Step"
        showY={plain(0)}
      />
      <Chart
        title="Place across the valley, where it is steep"
        series={[{ name: 'Across', points: path.map(([, y], i): Pt => [i, y]), tone: 'other' }]}
        x={[0, 60]}
        y={[-3, 3]}
        xLabel="Step"
        showY={plain(0)}
      />
      <Controls>
        <Slider
          label="Step size"
          shown={eta.toFixed(3)}
          min={5}
          max={110}
          value={rate}
          onChange={setRate}
        />
        <Slider
          label="Momentum"
          shown={(push / 100).toFixed(2)}
          min={0}
          max={95}
          step={5}
          value={push}
          onChange={setPush}
        />
      </Controls>
      <Facts
        rows={[
          ['Steps to a height of 0.01', steps < 0 ? 'more than 60' : String(steps)],
          ['Limit for plain steps', '0.100'],
        ]}
      />
      <p className="text-sm text-muted">One direction is 20 times steeper than the other.</p>
    </Try>
  );
}

const LOOKS = [
  { value: 1, label: '1 day' },
  { value: 5, label: '5 days' },
  { value: 20, label: '20 days' },
] as const;

function Leak() {
  const [ahead, setAhead] = useState<number>(20);
  const [seed, again] = useSeed('Another random walk', 1);
  const scores = useMemo(
    () => [leak(ahead, 5, true, 0, seed), leak(ahead, 5, false, ahead, seed)] as const,
    [ahead, seed],
  );
  return (
    <Try title="Data leakage on random returns">
      <Segmented label="Guess the sign of" options={LOOKS} value={ahead} onChange={setAhead} />
      <Facts
        rows={[
          ['Right, with a random split', pc(scores[0], 0)],
          ['Right, split by time with a gap', pc(scores[1], 0)],
          ['Possible on a random walk', '50%'],
          ['Overlap of neighbouring answers', pc((ahead - 1) / ahead)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        1200 days. The guess is the vote of the five most similar days in training.
      </p>
    </Try>
  );
}

const DAYS = market(120, 0.25, 5);
const LATER = market(2000, 0.25, 77);
const TRUE_SCORE = score((a, b) => (border(a, b) > 0 ? 1 : 0), LATER);
const KINDS = [
  { value: 'line', label: 'Line' },
  { value: 'squares', label: 'With squares' },
  { value: 'kernel', label: 'Kernel' },
] as const;
type Kind = (typeof KINDS)[number]['value'];

function Border() {
  const [kind, setKind] = useState<Kind>('line');
  const [width, setWidth] = useState(6);
  const model = useMemo(() => {
    if (kind === 'line') return logistic(DAYS, straight);
    if (kind === 'squares') return logistic(DAYS, bent);
    return supportVectors(DAYS, width / 10, 2);
  }, [kind, width]);
  return (
    <Try title="Compare classifiers">
      <Segmented label="Model" options={KINDS} value={kind} onChange={setKind} />
      <Field title="Two signals, 120 days" model={model.f} days={DAYS} />
      {kind === 'kernel' && (
        <Controls>
          <Slider
            label="Width of the bell"
            shown={(width / 10).toFixed(1)}
            min={1}
            max={15}
            value={width}
            onChange={setWidth}
          />
        </Controls>
      )}
      <Facts
        rows={[
          ['Right on these days', pc(score(model.f, DAYS), 1)],
          ['Right on 2000 new days', pc(score(model.f, LATER), 1)],
          ['The true border would get', pc(TRUE_SCORE, 1)],
          ...('used' in model
            ? [['Support vectors', String(model.used)] as const]
            : [['Weights', String(model.w.length)] as const]),
        ]}
      />
    </Try>
  );
}

function Forest() {
  const [depth, setDepth] = useState(4);
  const [count, setCount] = useState(1);
  const model = useMemo(() => {
    if (count > 1) return forest(DAYS, count, depth, 2);
    const tree = growTree(DAYS, depth);
    return (a: number, b: number) => ask(tree, a, b);
  }, [depth, count]);
  return (
    <Try title="Trees and random forests">
      <Field title="Two signals, 120 days" model={model} days={DAYS} />
      <Controls>
        <Slider
          label="Trees"
          shown={String(count)}
          min={1}
          max={100}
          value={count}
          onChange={setCount}
        />
        <Slider
          label="Questions in a row"
          shown={String(depth)}
          min={1}
          max={10}
          value={depth}
          onChange={setDepth}
        />
      </Controls>
      <Facts
        rows={[
          ['Right on these days', pc(score(model, DAYS), 1)],
          ['Right on 2000 new days', pc(score(model, LATER), 1)],
        ]}
      />
    </Try>
  );
}

const SHARES = families(60, 0.22, 4);
const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

function Groups() {
  const [k, setK] = useState(3);
  const [rounds, setRounds] = useState(0);
  const [seed, setSeed] = useState(2);
  const [lit, setLit] = useState(0);
  const { centres, group, costs } = kMeans(SHARES, k, rounds, seed);
  const shown = Math.min(lit, k - 1);
  const mine = new Set(SHARES.filter((_, i) => group[i] === shown));
  const cross = 0.09;
  return (
    <Try title="Run k-means clustering">
      <Plane
        title="60 shares: market loading and rate loading"
        points={SHARES}
        range={[-1.6, 2.4]}
        xName="market"
        yName="rates"
        lit={(p) => mine.has(p)}
        lines={centres.flatMap(([x, y]) => [
          { from: [x - cross, y] as const, to: [x + cross, y] as const },
          { from: [x, y - cross] as const, to: [x, y + cross] as const },
        ])}
      />
      <Controls>
        <Slider
          label="Groups"
          shown={String(k)}
          min={1}
          max={6}
          value={k}
          onChange={(v) => {
            setK(v);
            setRounds(0);
          }}
        />
        <Slider
          label="Show group"
          shown={NAMES[shown] ?? 'A'}
          min={0}
          max={Math.max(k - 1, 1)}
          value={shown}
          onChange={setLit}
        />
      </Controls>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="secondary"
          onClick={() => {
            setRounds(rounds + 1);
          }}
        >
          One round
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setSeed(seed + 1);
            setRounds(0);
          }}
        >
          Another start
        </Button>
      </div>
      <Facts
        rows={[
          ['Rounds', String(rounds)],
          ['Sum of squared distances', fix(costs[costs.length - 1] ?? 0, 1)],
          ['Shares in this group', String(mine.size)],
        ]}
      />
    </Try>
  );
}

function Network() {
  const [hidden, setHidden] = useState(8);
  const [rounds, setRounds] = useState(300);
  const [seed, again] = useSeed('Another random start', 1);
  const made = useMemo(() => {
    const net = makeNet(2, hidden, seed);
    const losses = train(net, DAYS, rounds, 0.05, true);
    const h = new Float64Array(hidden);
    return {
      losses,
      f: (a: number, b: number) => sigmoid(forward(net, [a, b], h)),
    };
  }, [hidden, rounds, seed]);
  return (
    <Try title="Train a neural network">
      <Field title="Two signals, 120 days" model={made.f} days={DAYS} />
      <Chart
        title="Loss in training"
        series={[{ name: 'Loss', points: made.losses.map((v, i): Pt => [i + 1, v]), tone: 'main' }]}
        x={[1, Math.max(rounds, 2)]}
        y={[0, 1]}
        xLabel="Round"
      />
      <Controls>
        <Slider
          label="Hidden units"
          shown={String(hidden)}
          min={1}
          max={30}
          value={hidden}
          onChange={setHidden}
        />
        <Slider
          label="Rounds"
          shown={String(rounds)}
          min={10}
          max={1500}
          step={10}
          value={rounds}
          onChange={setRounds}
        />
      </Controls>
      <Facts
        rows={[
          ['Weights', String(hidden * 4 + 1)],
          ['Right on these days', pc(score(made.f, DAYS), 1)],
          ['Right on 2000 new days', pc(score(made.f, LATER), 1)],
        ]}
      />
      {again}
    </Try>
  );
}

function Memory() {
  const [plainGate, setPlain] = useState(90);
  const [door, setDoor] = useState(99);
  const [news, setNews] = useState(100);
  const [u, f] = [plainGate / 100, door / 100];
  const keep = (k: number) => (k <= news ? f ** k : 0);
  return (
    <Try title="Memory of recurrent networks and LSTMs">
      <Chart
        title="What is left of a note after some steps"
        series={[
          {
            name: 'Plain network',
            points: curve(0, 100, (k) => u ** k, 100),
            tone: 'loss',
          },
          { name: 'LSTM cell', points: curve(0, 100, keep, 100), tone: 'main' },
        ]}
        x={[0, 100]}
        y={[0, 2]}
        xLabel="Steps"
        showY={plain(2)}
      />
      <Controls>
        <Slider
          label="Factor per step, plain"
          shown={u.toFixed(2)}
          min={70}
          max={115}
          value={plainGate}
          onChange={setPlain}
        />
        <Slider
          label="Forget door of the cell"
          shown={f.toFixed(2)}
          min={70}
          max={100}
          value={door}
          onChange={setDoor}
        />
        <Slider
          label="News shuts the door at step"
          shown={news === 100 ? 'never' : String(news)}
          min={5}
          max={100}
          value={news}
          onChange={setNews}
        />
      </Controls>
      <Facts
        rows={[
          ['Plain, after 50 steps', u ** 50 > 100 ? 'over 100' : fix(u ** 50, 3)],
          ['Cell, after 50 steps', fix(keep(50), 3)],
        ]}
      />
    </Try>
  );
}

/** Two-number vectors chosen by hand: the first part stands for rates, the second for shares. */
const WORDS = [
  { word: 'RBI', q: [2, 0.2], k: [1.6, 0.2] },
  { word: 'raises', q: [1.5, 0.4], k: [1.1, 0.3] },
  { word: 'rates', q: [2, 0.6], k: [2, 0.3] },
  { word: 'bank', q: [1, 1.8], k: [0.9, 1.2] },
  { word: 'shares', q: [0.4, 2], k: [0.1, 1.9] },
  { word: 'fall', q: [1.6, 1.6], k: [0.4, 1] },
] as const;

function AttentionView() {
  const [mask, setMask] = useState<'on' | 'off'>('on');
  const [sharp, setSharp] = useState(10);
  const [from, setFrom] = useState(5);
  const table = attention(
    WORDS.map((w) => w.q),
    WORDS.map((w) => w.k),
    mask === 'on',
    sharp / 10,
  );
  const row = table[from] ?? [];
  const best = row.indexOf(Math.max(...row));
  return (
    <Try title="Explore attention weights">
      <Segmented
        label="Future"
        options={[
          { value: 'on', label: 'Hide the future' },
          { value: 'off', label: 'Show all' },
        ]}
        value={mask}
        onChange={setMask}
      />
      <div
        className="grid gap-1 text-xs"
        style={{ gridTemplateColumns: `3.2rem repeat(${WORDS.length}, minmax(0, 1fr))` }}
        role="img"
        aria-label={`“${WORDS[from]?.word ?? ''}” looks most at “${WORDS[best]?.word ?? ''}”.`}
      >
        <span />
        {WORDS.map((w) => (
          <span key={w.word} className="truncate text-center text-muted">
            {w.word}
          </span>
        ))}
        {table.map((weights, i) => [
          <span key={`w${i}`} className={`self-center ${i === from ? 'text-fg' : 'text-muted'}`}>
            {WORDS[i]?.word}
          </span>,
          ...weights.map((a, j) => (
            <span
              key={`${i}-${j}`}
              className="num relative flex h-9 items-center justify-center overflow-hidden rounded-sm"
              style={{ outline: i === from ? '1px solid var(--color-warn)' : undefined }}
            >
              <span
                className="absolute inset-0"
                style={{ background: 'var(--color-accent)', opacity: 0.6 * a }}
              />
              <span className="relative text-fg">{a === 0 ? '·' : Math.round(100 * a)}</span>
            </span>
          )),
        ])}
      </div>
      <Controls>
        <Slider
          label="Word that asks"
          shown={WORDS[from]?.word ?? ''}
          min={0}
          max={WORDS.length - 1}
          value={from}
          onChange={setFrom}
        />
        <Slider
          label="Scores times"
          shown={(sharp / 10).toFixed(1)}
          min={0}
          max={60}
          value={sharp}
          onChange={setSharp}
        />
      </Controls>
      <Facts
        rows={[
          ['Looks most at', WORDS[best]?.word ?? ''],
          ['Weight there', pc(row[best] ?? 0)],
          ['Sum of the row', pc(row.reduce((a, b) => a + b, 0))],
        ]}
      />
      <p className="text-sm text-muted">
        The queries and keys are set by hand here. In a real model they are learned.
      </p>
    </Try>
  );
}

const say = (p: number) => (p > 0 ? 'long' : p < 0 ? 'short' : 'flat');

function Reward() {
  const [power, setPower] = useState(6);
  const [explore, setExplore] = useState(20);
  const [cost, setCost] = useState(6);
  const [seed, again] = useSeed('Another machine', 1);
  const steps = Math.round(1000 * 2 ** (power - 2));
  const game = useMemo(() => ({ ...GAME, cost: cost / 10 }), [cost]);
  const learned = useMemo(
    () => policy(qLearn(game, steps, explore / 100, seed)),
    [game, steps, explore, seed],
  );
  const best = policy(bestValues(game));
  return (
    <Try title="Train a Q-learning agent">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted">
              <th className="py-2 pr-3 font-normal">Signal</th>
              <th className="py-2 pr-3 font-normal">You are</th>
              <th className="py-2 pr-3 font-normal">It goes</th>
              <th className="py-2 font-normal">Best</th>
            </tr>
          </thead>
          <tbody>
            {learned.map((p, i) => (
              <tr key={i} className="border-t border-line">
                <td className="py-2 pr-3">{i > 2 ? 'up' : 'down'}</td>
                <td className="py-2 pr-3">{say(SPOTS[i % 3] ?? 0)}</td>
                <td className={`py-2 pr-3 ${p === best[i] ? '' : 'text-ask'}`}>
                  {say(p)}
                  {p === best[i] ? '' : ' ✗'}
                </td>
                <td className="py-2">{say(best[i] ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Controls>
        <Slider
          label="Days of practice"
          shown={steps.toLocaleString('en-IN')}
          min={1}
          max={10}
          value={power}
          onChange={setPower}
        />
        <Slider
          label="Random actions"
          shown={`${explore}%`}
          min={0}
          max={100}
          step={5}
          value={explore}
          onChange={setExplore}
        />
        <Slider
          label="Cost per unit traded"
          shown={(cost / 10).toFixed(1)}
          min={0}
          max={20}
          value={cost}
          onChange={setCost}
        />
      </Controls>
      <Facts
        rows={[
          ['What it learned earns per day', fix(worth(learned, game), 3)],
          ['The best policy earns', fix(worth(best, game), 3)],
          ['Practice in years of trading', fix(steps / 252, 0)],
        ]}
      />
      {again}
    </Try>
  );
}

const REAL = stormy(2500, 3);
const FORGERS = [
  { value: 'bell', label: 'Bell' },
  { value: 'days', label: 'Days' },
  { value: 'blocks', label: 'Blocks' },
  { value: 'model', label: 'Model' },
] as const;

function Fake() {
  const [forger, setForger] = useState<(typeof FORGERS)[number]['value']>('bell');
  const [block, setBlock] = useState(50);
  const [seed, again] = useSeed('New forgery', 1);
  const made = useMemo(() => {
    if (forger === 'bell') return bell(REAL, seed);
    if (forger === 'days') return shuffled(REAL, 1, seed);
    if (forger === 'blocks') return shuffled(REAL, block, seed);
    return stormy(2500, seed + 7);
  }, [forger, block, seed]);
  const row = (x: readonly number[]) => [kurtosis(x), echo(x, 1), echo(x, 20)] as const;
  const [a, b] = [row(REAL), row(made)];
  const both = (i: 0 | 1 | 2, d: number) => `${fix(a[i], d)} and ${fix(b[i], d)}`;
  const shown = (x: readonly number[]) => x.slice(0, 1000).map((v, i): Pt => [i, v]);
  return (
    <Try title="Compare synthetic return series">
      <Segmented label="Way" options={FORGERS} value={forger} onChange={setForger} />
      <Chart
        title="“Real” days, in per cent"
        series={[{ name: 'Real', points: shown(REAL), tone: 'other' }]}
        x={[0, 1000]}
        y={[-6, 6]}
        xLabel="Day"
      />
      <Chart
        title="Fake days"
        series={[{ name: 'Fake', points: shown(made), tone: 'main' }]}
        x={[0, 1000]}
        y={[-6, 6]}
        xLabel="Day"
      />
      {forger === 'blocks' && (
        <Controls>
          <Slider
            label="Days per block"
            shown={String(block)}
            min={2}
            max={250}
            value={block}
            onChange={setBlock}
          />
        </Controls>
      )}
      <Facts
        rows={[
          ['Kurtosis, real and fake', both(0, 1)],
          ['Link of sizes, 1 day apart', both(1, 2)],
          ['Link of sizes, 20 days apart', both(2, 2)],
        ]}
      />
      {again}
      <p className="text-sm text-muted">
        Our “real” days come from a storm model, so that the last forger can know the truth.
      </p>
    </Try>
  );
}

const TEST_DAYS = volDays(5000, 9);
const missOf = (f: (r: number) => number) =>
  Math.sqrt(TEST_DAYS.reduce((s, d) => s + (d.y - f(d.x[0] ?? 0)) ** 2, 0) / TEST_DAYS.length);

function Surface() {
  const [count, setCount] = useState(250);
  const [hidden, setHidden] = useState(6);
  const [seed, again] = useSeed('Other days', 2);
  const made = useMemo(() => {
    const days = volDays(count, seed);
    const w = ridge(
      days.map((d) => [1, d.x[0] ?? 0]),
      days.map((d) => d.y),
      0,
    );
    const net = makeNet(1, hidden, 3);
    train(net, days, 600, 0.03, false);
    const h = new Float64Array(hidden);
    return {
      days,
      line: (r: number) => apply(w, [1, r]),
      net: (r: number) => forward(net, [r], h),
    };
  }, [count, hidden, seed]);
  return (
    <Try title="Predict implied volatility changes">
      <Chart
        title="Change of implied volatility, in points"
        series={[
          { name: 'Truth', points: curve(-4, 4, volMove), tone: 'quiet', dash: true },
          { name: 'Line', points: curve(-4, 4, made.line), tone: 'other' },
          { name: 'Network', points: curve(-4, 4, made.net), tone: 'main' },
        ]}
        x={[-4, 4]}
        y={[-4, 7]}
        xLabel="Index return in per cent"
      />
      <Controls>
        <Slider
          label="Days for training"
          shown={String(count)}
          min={20}
          max={500}
          step={10}
          value={count}
          onChange={setCount}
        />
        <Slider
          label="Hidden units"
          shown={String(hidden)}
          min={1}
          max={20}
          value={hidden}
          onChange={setHidden}
        />
      </Controls>
      <Facts
        rows={[
          ['Miss of the line, new days', fix(missOf(made.line), 3)],
          ['Miss of the network', fix(missOf(made.net), 3)],
          ['Miss of the truth: pure noise', fix(missOf(volMove), 3)],
          [
            'After a fall of 4%, line and truth',
            `${fix(made.line(-4), 1)} and ${fix(volMove(-4), 1)}`,
          ],
        ]}
      />
      {again}
    </Try>
  );
}

const TEST_PATHS = prices(4000, 123);

function HedgeLab() {
  const [cost, setCost] = useState(5);
  const [trainer, setTrainer] = useState(() => newTrainer(1));
  const [rounds, setRounds] = useState(0);
  const [held, setHeld] = useState(20);
  const c = cost / 1000;
  const fear = 0.5;
  const byDelta = useMemo(() => report(results(deltaRule, TEST_PATHS, c), fear), [c]);
  const made = useMemo(() => {
    const rule = netRule(trainer.net);
    return {
      stats: report(results(rule, TEST_PATHS, c), fear),
      // The network changes in place, so its answers are read off here, once per training.
      line: curve(90, 110, (s) => rule(s, 3, held / 100), 40),
      rounds,
    };
  }, [trainer, c, held, rounds]);
  const start = (next: number) => {
    setCost(next);
    setTrainer(newTrainer(1));
    setRounds(0);
  };
  const go = (n: number) => {
    practise(trainer, n, c, fear);
    setRounds(trainer.rounds);
  };
  const two = (a: number, b: number) => `${fix(a, 2)} and ${fix(b, 2)}`;
  return (
    <Try title="Train a deep hedging network">
      <Chart
        title="Shares held after three of ten dates"
        series={[
          {
            name: 'Delta',
            points: curve(90, 110, (s) => deltaRule(s, 3, 0), 40),
            tone: 'other',
            dash: true,
          },
          { name: 'Network', points: made.line, tone: 'main' },
          { name: 'Holds now', points: curve(90, 110, () => held / 100, 40), tone: 'quiet' },
        ]}
        x={[90, 110]}
        y={[0, 1]}
        xLabel="Share price"
        showY={plain(1)}
      />
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={() => {
            go(100);
          }}
        >
          Train 100 rounds
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            start(cost);
          }}
        >
          Start again
        </Button>
      </div>
      <Controls>
        <Slider
          label="Shares it holds before the trade"
          shown={(held / 100).toFixed(2)}
          min={0}
          max={100}
          step={5}
          value={held}
          onChange={setHeld}
        />
        <Slider
          label="Cost of trading, starts again"
          shown={`${(cost / 10).toFixed(1)}%`}
          min={0}
          max={20}
          value={cost}
          onChange={start}
        />
      </Controls>
      <Facts
        rows={[
          ['Rounds of training', String(made.rounds)],
          ['Mean result, delta and network', two(byDelta.mean, made.stats.mean)],
          ['Spread', two(byDelta.sd, made.stats.sd)],
          ['Mean of the worst 5%', two(byDelta.worst, made.stats.worst)],
          ['Pain', two(byDelta.pain, made.stats.pain)],
        ]}
      />
      <p className="text-sm text-muted">
        A one-month call at {JOB.k}, hedged on {JOB.steps} dates.
      </p>
    </Try>
  );
}

export const WIDGETS: Widgets = {
  fit: Fit,
  valley: Valley,
  leak: Leak,
  border: Border,
  forest: Forest,
  groups: Groups,
  network: Network,
  memory: Memory,
  attention: AttentionView,
  reward: Reward,
  fake: Fake,
  surface: Surface,
  hedge: HedgeLab,
};
