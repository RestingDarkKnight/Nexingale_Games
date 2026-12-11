/** What the dashboard recommends next, from this device's own records. */
import { dailyStatus } from '@/games/daily-number/daily-store';

import { DAILY_GAMES, dailySolve, todayKey } from './daily';
import { GAMES, type GameInfo } from './games';
import type { Progress } from './progress';

export interface NextActivity {
  readonly title: string;
  readonly reason: string;
  readonly to: string;
  readonly gameId?: GameInfo['id'];
  readonly minutes: string;
}

export const playable = () => GAMES.filter((g) => g.playable);

export function dailyDone(id: (typeof DAILY_GAMES)[number]['id'], now: Date): boolean {
  return id === 'daily_number' ? dailyStatus(now).done : dailySolve(id, todayKey(now)) !== null;
}

export function nextActivity(p: Progress, now: Date): NextActivity {
  const daily = DAILY_GAMES.find((d) => !dailyDone(d.id, now));
  if (daily)
    return {
      title: daily.name,
      reason: "Today's puzzle",
      to: daily.path,
      minutes: daily.minutes,
      ...(daily.id === 'daily_number' ? { gameId: 'daily_number' as const } : {}),
    };
  const games = playable().filter((g) => g.id !== 'daily_number');
  const fresh = games.find((g) => !p.games[g.id]);
  const pick =
    fresh ??
    [...games].sort((a, b) =>
      (p.games[a.id]?.lastAt ?? '').localeCompare(p.games[b.id]?.lastAt ?? ''),
    )[0];
  if (!pick) throw new Error('no playable games');
  return {
    title: pick.name,
    reason: fresh ? 'New to you' : 'Not played lately',
    to: `/play/${pick.id}`,
    gameId: pick.id,
    minutes: pick.minutes,
  };
}

/** Three games to try: unplayed first, then the least played. Skips the one already recommended. */
export function suggestedGames(p: Progress, skip?: string): readonly GameInfo[] {
  return playable()
    .filter((g) => g.id !== skip && g.id !== 'daily_number')
    .sort((a, b) => (p.games[a.id]?.plays ?? 0) - (p.games[b.id]?.plays ?? 0))
    .slice(0, 3);
}
