/** The player's side of the Games section: today's puzzles, recent rounds and saved games. */
import { Award, Bookmark, Check } from 'lucide-react';
import { Link } from 'react-router';

import { GAME_ICONS } from '@/components/shell/game-icon';
import { Panel } from '@/components/ui/panel';
import { useBookmarks } from '@/lib/bookmarks';
import { DAILY_GAMES } from '@/lib/daily';
import { gameById, type GameInfo } from '@/lib/games';
import { dailyDone } from '@/lib/next-activity';
import { useProgress } from '@/lib/progress';

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

export function TodayStrip() {
  const now = new Date();
  const done = DAILY_GAMES.filter((d) => dailyDone(d.id, now)).length;
  return (
    <section aria-label="Daily puzzles" className="mt-8">
      <div className="mb-3 flex items-baseline gap-3">
        <h2 className="display text-2xl">Daily</h2>
        <span className="num text-xs text-muted">
          {done}/{DAILY_GAMES.length}
        </span>
      </div>
      <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
        {DAILY_GAMES.map((d) => (
          <li key={d.id} className="bg-card">
            <Link to={d.path} className="flex items-center gap-3 px-5 py-4 text-sm hover:bg-fg/5">
              <d.icon className="h-4 w-4 text-accent" strokeWidth={1.6} aria-hidden />
              <span className="flex-1 font-medium">{d.name}</span>
              {dailyDone(d.id, now) ? (
                <Check className="h-4 w-4 text-bid" aria-label="Done" />
              ) : (
                <span className="num text-xs text-muted">{d.minutes}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const DAILY_NAMES: Record<string, string> = { sudoku: 'Mini Sudoku', crowns: 'Crowns' };

function ago(iso: string, now: Date): string {
  const m = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

export function RecentRounds() {
  const { progress } = useProgress();
  const now = new Date();
  const rows = (progress.history ?? []).slice(-5).reverse();
  return (
    <section aria-label="Recent rounds">
      <h2 className="display mb-3 text-2xl">Recent rounds</h2>
      <Panel className="p-0 sm:p-0">
        {rows.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted">Your finished rounds will show here.</p>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((r) => {
              const g = gameById(r.gameId);
              const Icon = g ? GAME_ICONS[g.id] : Award;
              return (
                <li
                  key={`${r.gameId}-${r.at}`}
                  className="flex items-center gap-3 px-5 py-3 text-sm"
                >
                  <Icon className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {g?.name ?? DAILY_NAMES[r.gameId] ?? r.gameId}
                    {r.daily && <span className="ml-2 text-xs font-normal text-muted">Daily</span>}
                  </span>
                  <span className="num w-16 text-right">{fmt(r.score)}</span>
                  <span className="num w-16 text-right text-xs text-muted">{ago(r.at, now)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </section>
  );
}

export function SavedGames() {
  const { list } = useBookmarks();
  const games = list.map((id) => gameById(id)).filter((g): g is GameInfo => !!g);
  return (
    <section aria-label="Saved games">
      <h2 className="display mb-3 text-2xl">Saved</h2>
      <Panel className="p-0 sm:p-0">
        {games.length === 0 ? (
          <p className="flex items-center gap-1.5 px-5 py-6 text-sm text-muted">
            <Bookmark className="h-3.5 w-3.5" aria-hidden /> Save a game from its page.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {games.map((g) => {
              const Icon = GAME_ICONS[g.id];
              return (
                <li key={g.id}>
                  <Link
                    to={`/play/${g.id}`}
                    className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-fg/5"
                  >
                    <Icon className="h-4 w-4 text-accent" strokeWidth={1.6} aria-hidden />
                    {g.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </section>
  );
}
