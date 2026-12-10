import { ChevronRight, Compass, Flame, Trophy, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router';

import { NumberTicker } from '@/components/fx/number-ticker';
import { GAME_ICONS } from '@/components/shell/game-icon';
import { ThemePicker } from '@/components/shell/theme-picker';
import { openTour } from '@/components/shell/tour';
import { Button } from '@/components/ui/button';
import { TOUR_TEXT } from '@/content/tour';
import { Eyebrow, Panel } from '@/components/ui/panel';
import { GAMES } from '@/lib/games';
import { dayKey, levelFor, roundsOn, streakInfo, useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

export function ProgressPage() {
  const { progress } = useProgress();
  const lvl = levelFor(progress.xp);
  const today = new Date();
  const info = streakInfo(progress, today);
  const days = info.days;
  const frozen = new Set(info.frozen);
  const last28 = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (27 - i));
    return dayKey(d);
  });

  return (
    <div className="pt-10">
      <Eyebrow>Your progress</Eyebrow>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">The desk report</h1>
      <p className="mt-2 text-sm text-muted">
        Saved on this device. Accounts and rated play come later.
      </p>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <Panel className="md:col-span-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-warn" />
            <Eyebrow>Level</Eyebrow>
          </div>
          <div className="mt-2 flex items-end gap-3">
            <NumberTicker value={lvl.level} className="text-5xl font-semibold" />
            <span className="num pb-1.5 text-sm text-muted">
              {lvl.into} / {lvl.needed} XP to level {lvl.level + 1}
            </span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-linear-to-r from-accent to-bid"
              initial={{ width: 0 }}
              animate={{ width: `${(100 * lvl.into) / lvl.needed}%` }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <Zap className="h-3.5 w-3.5 text-accent" /> 20 XP per session, up to 30 more for playing
            well.
          </p>
        </Panel>
        <Panel>
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-ask" />
            <Eyebrow>Day streak</Eyebrow>
          </div>
          <NumberTicker value={days} className="mt-2 text-5xl font-semibold" />
          <p className="num mt-1 text-xs text-muted" data-testid="goal-today">
            Today {Math.min(info.todayRounds, info.goal)}/{info.goal} rounds
            {info.todayMet ? ' · goal met' : ''} · freeze{' '}
            {info.freezeReady ? 'ready this week' : 'used this week'}
          </p>
          <div className="mt-4 grid grid-cols-14 gap-1" aria-label="Last 28 days">
            {last28.map((d) => {
              const n = roundsOn(progress, d);
              return (
                <span
                  key={d}
                  title={`${d}: ${frozen.has(d) ? 'freeze' : `${n} rounds`}`}
                  className={cn(
                    'aspect-square rounded-[3px]',
                    n >= info.goal
                      ? 'bg-bid'
                      : frozen.has(d)
                        ? 'bg-info/70'
                        : n > 0
                          ? 'bg-bid/30'
                          : 'bg-white/8',
                  )}
                />
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted">
            Finish {info.goal} rounds a day, in any game, to keep it. One missed day a week is
            covered by a free freeze.
          </p>
        </Panel>
      </div>

      <h2 className="mt-10 text-lg font-semibold">By game</h2>
      <Panel aria-label="By game" className="mt-3 p-0 sm:p-0">
        <div className="num grid grid-cols-[1fr_3rem_3.5rem_3.5rem_1.25rem] gap-2 border-b border-line px-4 py-2 text-[11px] tracking-wider text-muted uppercase">
          <span>Game</span>
          <span className="text-right">Plays</span>
          <span className="text-right">Best</span>
          <span className="text-right">Last</span>
          <span />
        </div>
        <ul className="divide-y divide-line">
          {GAMES.filter((g) => g.playable).map((g) => {
            const p = progress.games[g.id];
            const Icon = GAME_ICONS[g.id];
            return (
              <li key={g.id} aria-label={g.name}>
                <Link
                  to={`/play/${g.id}`}
                  aria-label={`${p ? 'Play again' : 'Play'}: ${g.name}`}
                  className="num grid grid-cols-[1fr_3rem_3.5rem_3.5rem_1.25rem] items-center gap-2 px-4 py-3 text-sm transition-colors hover:bg-white/[0.03]"
                >
                  <span className="flex min-w-0 items-center gap-2 font-sans">
                    <Icon className="h-4 w-4 shrink-0 text-accent" />
                    <span className="truncate font-medium">{g.name}</span>
                  </span>
                  <span className="text-right">{p ? p.plays : '–'}</span>
                  <span className="text-right text-bid">{p ? fmt(p.best) : '–'}</span>
                  <span className="text-right">{p ? fmt(p.last) : '–'}</span>
                  <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </Panel>
      <ThemePicker />
      <Button variant="ghost" size="sm" className="mt-6" onClick={openTour}>
        <Compass className="h-4 w-4" /> {TOUR_TEXT.replay}
      </Button>
    </div>
  );
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
