import { Medal, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { GAME_ICONS } from '@/components/shell/game-icon';
import { buttonVariants } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { localBoards, type Period } from '@/lib/boards';
import { GAMES, gameById } from '@/lib/games';
import { useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

const PERIODS = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'all', label: 'All time' },
] as const satisfies readonly { value: Period; label: string }[];

const PLAYABLE = GAMES.filter((g) => g.playable);
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

export function LeaderboardPage() {
  const { progress } = useProgress();
  const [params, setParams] = useSearchParams();
  const gameId = gameById(params.get('game') ?? '')?.id ?? PLAYABLE[0]?.id ?? 'daily_number';
  const [period, setPeriod] = useState<Period>('week');
  const source = useMemo(() => localBoards(progress), [progress]);
  const rows = source.top(gameId, period, new Date());
  const game = gameById(gameId);
  const Icon = GAME_ICONS[gameId];

  return (
    <div className="pt-10">
      <Eyebrow>Leaderboards</Eyebrow>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">Your best rounds</h1>
      <p className="mt-2 text-sm text-muted">
        Personal boards from this device. Global and college boards arrive when accounts and
        server-checked scores go live.
      </p>

      <div className="mt-6 space-y-3">
        <Segmented
          className="-mx-1 flex max-w-full flex-nowrap overflow-x-auto [scrollbar-width:none]"
          label="Game"
          options={PLAYABLE.map((g) => ({ value: g.id, label: g.name }))}
          value={gameId}
          onChange={(v) => {
            setParams({ game: v }, { replace: true });
          }}
        />
        <div>
          <Segmented label="Period" options={PERIODS} value={period} onChange={setPeriod} />
        </div>
      </div>

      <Panel className="mt-5" aria-label="Board">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-accent" />
          <span className="font-medium">{game?.name}</span>
          <span className="ml-auto text-xs text-muted">{source.label}</span>
        </div>
        {rows.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-muted">
              No rounds {period === 'today' ? 'today' : period === 'week' ? 'this week' : 'yet'}.
            </p>
            <Link
              to={`/play/${gameId}`}
              className={cn(buttonVariants({ variant: 'primary', size: 'sm' }), 'mt-4')}
            >
              Play {game?.name}
            </Link>
          </div>
        ) : (
          <ol className="mt-3 divide-y divide-line" data-testid="board">
            {rows.map((r) => (
              <motion.li
                key={`${r.at}-${r.rank}`}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.03 * r.rank }}
                className="num flex items-center gap-3 py-2.5 text-sm"
              >
                <span
                  className={cn(
                    'grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs',
                    r.rank === 1
                      ? 'border-warn/50 bg-warn/15 text-warn'
                      : r.rank <= 3
                        ? 'border-line-strong text-fg'
                        : 'border-line text-muted',
                  )}
                >
                  {r.rank === 1 ? <Trophy className="h-3.5 w-3.5" /> : r.rank}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block">{when(r.at)}</span>
                  {r.daily && (
                    <span className="inline-flex items-center gap-1 text-xs text-info">
                      <Medal className="h-3 w-3" /> daily
                    </span>
                  )}
                </span>
                <span className="text-xs text-muted">{Math.round(100 * r.quality)}% skill</span>
                <span className="w-16 text-right text-base font-semibold text-bid">
                  {fmt(r.score)}
                </span>
              </motion.li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}
