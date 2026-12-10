/**
 * End-of-session screens. Basic: score, survival, pumps, banking rate, best streak, stars.
 * Trader: a "tear sheet" laid out like a fund report — realised vs benchmark vs luck, decision
 * quality, risk bias, consistency, tilt, learning, pressure, and per-balloon reasoning.
 */
import type { balloon } from '@trading-arena/engine';
import { Award, RotateCcw, ShieldAlert, ShieldCheck, Star } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import { NumberTicker } from '@/components/fx/number-ticker';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import { cn } from '@/lib/utils';

import { achievementTitle } from './local-progress';

export interface AwardSummary {
  readonly xp: number;
  readonly coins: number;
  readonly achievements: readonly string[];
  readonly personalBests: readonly string[];
}

type Report = balloon.BalloonReport;

const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

function Shell({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {children}
    </motion.div>
  );
}

function Verified({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 text-xs text-bid">
      <ShieldCheck className="h-3.5 w-3.5" /> Result verified by the server
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs text-warn">
      <ShieldAlert className="h-3.5 w-3.5" /> Practice: scored on this device, not verified
    </span>
  );
}

function Rewards({ award }: { award: AwardSummary | null }) {
  if (!award) return null;
  return (
    <Panel className="flex flex-wrap items-center gap-x-6 gap-y-2" data-testid="rewards">
      <span className="num text-lg font-semibold text-accent">+{award.xp} XP</span>
      {award.coins > 0 && <span className="num text-warn">+{award.coins} coins</span>}
      {award.personalBests.length > 0 && <span className="text-bid">New personal best</span>}
      {award.achievements.map((a) => (
        <span
          key={a}
          className="inline-flex items-center gap-1 rounded-full border border-accent/40 px-2 py-0.5 text-xs text-accent"
        >
          <Award className="h-3 w-3" /> {achievementTitle(a)}
        </span>
      ))}
    </Panel>
  );
}

function Actions({ onExit, onPlayAgain }: { onExit: () => void; onPlayAgain: () => void }) {
  return (
    <div className="flex gap-3">
      <Button variant="primary" size="lg" className="flex-1" onClick={onPlayAgain}>
        <RotateCcw className="h-4 w-4" /> Play again
      </Button>
      <Button size="lg" className="flex-1" onClick={onExit}>
        Change settings
      </Button>
    </div>
  );
}

function Tile({
  label,
  value,
  hint,
  tone,
  testId,
}: {
  label: string;
  value: ReactNode;
  hint?: string | undefined;
  tone?: 'bid' | 'ask' | 'warn' | undefined;
  testId?: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-panel p-3">
      <Eyebrow>{label}</Eyebrow>
      <p
        data-testid={testId}
        className={cn(
          'num mt-1 text-xl font-semibold',
          tone === 'bid' && 'text-bid',
          tone === 'ask' && 'text-ask',
          tone === 'warn' && 'text-warn',
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 text-[11px] leading-snug text-muted">{hint}</p>}
    </div>
  );
}

export function BasicResults({
  report,
  award,
  verified,
  onExit,
  onPlayAgain,
}: {
  report: Report;
  award: AwardSummary | null;
  verified: boolean;
  onExit: () => void;
  onPlayAgain: () => void;
}) {
  const s = report.summary;
  return (
    <Shell>
      <Panel className="relative overflow-hidden text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
        />
        <Eyebrow>Balloon Pop</Eyebrow>
        <div data-testid="final-score" className="mt-2 text-6xl font-semibold text-accent">
          <NumberTicker value={s.score} />
        </div>
        <p className="text-sm text-muted">points banked</p>
        <div
          className="mt-3 flex justify-center gap-1"
          aria-label={`${s.stars} of 3 smart-play stars`}
        >
          {[1, 2, 3].map((i) => (
            <Star
              key={i}
              className={cn('h-6 w-6', i <= s.stars ? 'fill-warn text-warn' : 'text-line-strong')}
            />
          ))}
        </div>
        <p className="mt-1 text-xs text-muted">
          Smart play {pct(Math.max(0, report.dqs))}: how close your choices were to the best
          possible.
        </p>
        <div className="mt-2">
          <Verified verified={verified} />
        </div>
      </Panel>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Tile label="Survived" value={`${s.survived}/${s.balloons}`} testId="survived" />
        <Tile label="Total pumps" value={s.totalPumps} testId="total-pumps" />
        <Tile label="Banking rate" value={pct(s.bankingRate)} testId="banking-rate" />
        <Tile label="Best streak" value={s.bestStreak} testId="best-streak" />
      </div>
      <Rewards award={award} />
      <Panel>
        <Eyebrow>Tip</Eyebrow>
        <p className="mt-1 text-sm text-fg/85">
          The best plan on this setting banks after <b>{report.rows[0]?.optimalStop ?? 0}</b> pumps.
          Every balloon is independent, so a pop should not change your next decision.
        </p>
      </Panel>
      <Actions onExit={onExit} onPlayAgain={onPlayAgain} />
    </Shell>
  );
}

function biasLabel(b: number): { text: string; tone: 'bid' | 'warn' | 'ask' } {
  if (Math.abs(b) < 0.03) return { text: 'Risk-neutral', tone: 'bid' };
  return b > 0
    ? { text: 'Too aggressive', tone: b > 0.1 ? 'ask' : 'warn' }
    : { text: 'Too cautious', tone: b < -0.1 ? 'ask' : 'warn' };
}

/** Benchmark → skill cost → luck → realised. */
function Waterfall({ r }: { r: Report }) {
  const items = [
    { label: 'Benchmark EV', value: r.benchmark, kind: 'base' as const },
    { label: 'Decisions cost', value: -r.skillCost, kind: 'delta' as const },
    { label: 'Luck', value: r.luck, kind: 'delta' as const },
    { label: 'Realised', value: r.realised, kind: 'base' as const },
  ];
  const max = Math.max(
    1,
    ...items.map((i) => Math.abs(i.value)),
    r.benchmark + Math.max(0, r.luck),
  );
  return (
    <div className="space-y-2" data-testid="waterfall">
      {items.map((i) => (
        <div
          key={i.label}
          className="grid grid-cols-[7.5rem_1fr_4.5rem] items-center gap-2 text-sm"
        >
          <span className="text-muted">{i.label}</span>
          <div className="h-3 overflow-hidden rounded-full bg-white/5">
            <motion.div
              className={cn(
                'h-full rounded-full',
                i.kind === 'base' ? 'bg-info/80' : i.value >= 0 ? 'bg-bid/80' : 'bg-ask/80',
              )}
              initial={{ width: 0 }}
              animate={{ width: `${(100 * Math.abs(i.value)) / max}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <span
            className={cn(
              'num text-right',
              i.kind === 'delta' && (i.value >= 0 ? 'text-bid' : 'text-ask'),
            )}
          >
            {i.kind === 'delta' && i.value >= 0 ? '+' : ''}
            {i.value.toFixed(0)}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Per-balloon chart: your pumps (bar), the optimal stop (lime tick), the burst point (white tick). */
function StopChart({ rows }: { rows: readonly balloon.BalloonRow[] }) {
  const top = Math.max(
    20,
    ...rows.map((x) => Math.max(x.n + 1, x.optimalStop, Math.min(x.popPoint, 48))),
  );
  return (
    <div>
      <div
        className="flex h-40 items-end gap-[3px]"
        role="img"
        aria-label="Your stop, the optimal stop and the burst point for each balloon"
      >
        {rows.map((x) => (
          <div
            key={x.j}
            className={cn('relative h-full flex-1', (x.j === 6 || x.j === 12) && 'ml-1.5')}
          >
            <div className="absolute inset-x-0 bottom-0 h-full rounded-sm bg-white/[0.03]" />
            <div
              className={cn(
                'absolute inset-x-0 bottom-0 rounded-sm',
                x.outcome === 'banked' ? 'bg-bid/70' : 'bg-ask/70',
              )}
              style={{ height: `${(100 * x.n) / top}%` }}
            />
            <div
              className="absolute inset-x-[-2px] h-[3px] rounded bg-accent"
              style={{ bottom: `${(100 * x.optimalStop) / top}%` }}
            />
            {x.popPoint <= top && (
              <div
                className="absolute inset-x-[-1px] h-[2px] bg-fg/70"
                style={{ bottom: `${(100 * x.popPoint) / top}%` }}
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-bid/70" />
          banked
        </span>
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-ask/70" />
          burst
        </span>
        <span>
          <span className="mr-1 inline-block h-[3px] w-3 rounded bg-accent align-middle" />
          optimal stop
        </span>
        <span>
          <span className="mr-1 inline-block h-[2px] w-3 bg-fg/70 align-middle" />
          burst point
        </span>
      </div>
    </div>
  );
}

export function TearSheet({
  report: r,
  award,
  verified,
  onExit,
  onPlayAgain,
}: {
  report: Report;
  award: AwardSummary | null;
  verified: boolean;
  onExit: () => void;
  onPlayAgain: () => void;
}) {
  const bias = biasLabel(r.riskBias);
  return (
    <Shell>
      <Panel className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-0 h-48 w-80 rounded-full bg-accent/10 blur-3xl"
        />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>Trader&apos;s Balloon · tear sheet</Eyebrow>
            <h2 className="mt-1 text-2xl font-semibold">18 balloons, three regimes</h2>
            <div className="mt-1">
              <Verified verified={verified} />
            </div>
          </div>
          <div className="text-right">
            <Eyebrow>Decision quality</Eyebrow>
            <p data-testid="dqs" className="num text-5xl font-semibold text-accent">
              {pct(Math.max(0, r.dqs))}
            </p>
          </div>
        </div>
        <div className="mt-5">
          <Waterfall r={r} />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Realised points = what the balloons you faced were worth with perfect play, minus what
          your decisions gave up, plus luck. Luck averages zero; decision quality ignores it.{' '}
          {r.rated ? '' : 'Coached session: unrated.'}
        </p>
      </Panel>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Tile
          label="Realised"
          value={r.realised}
          tone={r.realised < 0 ? 'ask' : undefined}
          testId="realised"
        />
        <Tile
          label="Risk bias"
          value={bias.text}
          tone={bias.tone}
          hint={`${(100 * r.riskBias).toFixed(1)} pts of EV`}
          testId="risk-bias"
        />
        <Tile
          label="Consistency"
          value={pct(r.consistency)}
          hint="Steadiness of quality across balloons"
        />
        <Tile
          label="Tilt"
          value={
            r.tilt === null ? '–' : `${r.tilt >= 0 ? '+' : ''}${(100 * r.tilt).toFixed(1)} pts`
          }
          tone={r.tilt !== null && r.tilt < -0.05 ? 'ask' : undefined}
          hint="Quality after a burst minus after a bank (Acts I–II). 0 is ideal."
        />
        <Tile
          label="Learning"
          value={r.learning === null ? '–' : pct(r.learning)}
          hint={`Act III, Bayesian benchmark${r.capacity ? ` · capacity was ${r.capacity}` : ''}`}
          testId="learning"
        />
        <Tile
          label={r.timed ? 'Pressure' : 'Pace'}
          value={r.medianDecisionMs === null ? '–' : `${(r.medianDecisionMs / 1000).toFixed(1)}s`}
          hint={`${r.timeouts} timeout${r.timeouts === 1 ? '' : 's'} · median decision time`}
        />
      </div>

      <Panel>
        <div className="flex items-center justify-between">
          <Eyebrow>By act</Eyebrow>
          <span className="text-xs text-muted">penalty {r.penalty ?? 'off'}</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          {(['I · Memoryless', 'II · Rising', 'III · Unknown batch'] as const).map((name, i) => (
            <div key={name} className="rounded-lg border border-line p-2">
              <p className="text-[11px] text-muted">{name}</p>
              <p className="num text-lg font-semibold">
                {r.actDqs[i] == null ? '–' : pct(r.actDqs[i] ?? 0)}
              </p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <Eyebrow>Every balloon</Eyebrow>
        <div className="mt-3">
          <StopChart rows={r.rows} />
        </div>
        <details className="mt-3 group">
          <summary className="cursor-pointer text-sm text-info">
            Show the reasoning for each balloon
          </summary>
          <ol className="mt-2 space-y-1.5 text-sm">
            {r.rows.map((x) => (
              <li key={x.j} className="grid grid-cols-[2.5rem_1fr] gap-2">
                <span className="num text-muted">#{x.j + 1}</span>
                <span className={cn(x.regret >= 5 && 'text-warn')}>{x.note}</span>
              </li>
            ))}
          </ol>
        </details>
      </Panel>

      <Rewards award={award} />
      <Actions onExit={onExit} onPlayAgain={onPlayAgain} />
    </Shell>
  );
}
