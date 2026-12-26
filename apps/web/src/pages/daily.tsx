/** The Daily tab: today's set of puzzles, the same for everyone. */
import { Check, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router';

import { dailyStatus } from '@/games/daily-number/daily-store';
import { clock, DAILY_GAMES, dailyNumberFor, dailySolve, todayKey } from '@/lib/daily';
import { cn } from '@/lib/utils';

export const DAILY_TEXT = { title: 'Daily', set: 'Today' } as const;

export function DailyPage() {
  const now = new Date();
  const day = todayKey(now);
  const number = dailyNumberFor(day);
  const dn = dailyStatus(now);
  const status = (id: string) => {
    if (id === 'daily_number') return dn.done ? (dn.result ? `${dn.result.stars}★` : '✓') : null;
    const s = dailySolve(id as 'sudoku' | 'crowns', day);
    return s ? clock(s.ms) : null;
  };
  const solved = DAILY_GAMES.filter((g) => status(g.id) !== null).length;
  return (
    <div className="mx-auto max-w-md pt-8">
      <div className="flex items-end justify-between">
        <h1 className="display text-3xl">{DAILY_TEXT.title}</h1>
        <span className="num text-sm text-muted">
          #{number} · {solved}/{DAILY_GAMES.length}
        </span>
      </div>
      <ul className="mt-5 space-y-2" data-tour="daily-set">
        {DAILY_GAMES.map((g, i) => {
          const st = status(g.id);
          const Icon = g.icon;
          return (
            <motion.li
              key={g.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={g.path}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border bg-panel p-4 transition-colors hover:border-line-strong',
                  st ? 'border-bid/30' : 'border-line',
                )}
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="flex-1 font-medium">{g.name}</span>
                {st ? (
                  <span className="num flex items-center gap-1 text-sm text-bid">
                    <Check className="h-4 w-4" /> {st}
                  </span>
                ) : (
                  <span className="num text-xs text-muted">{g.minutes}</span>
                )}
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
