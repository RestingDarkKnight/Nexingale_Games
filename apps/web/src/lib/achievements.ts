/**
 * Achievements, worked out from what this device already records (progress + desk), so nothing is
 * stored twice and nothing can be claimed twice. Order = roughly the order a player earns them.
 */
import type { DeskState } from '@/desk/store';

import { DAILY_GOAL, levelFor, streakInfo, type Progress } from './progress';

export interface Achievement {
  readonly id: string;
  readonly name: string;
  readonly text: string;
  readonly earned: boolean;
}

export function achievements(p: Progress, desk: DeskState, today: Date): readonly Achievement[] {
  const rounds = Object.values(p.games).reduce((n, g) => n + g.plays, 0);
  const played = Object.values(p.games).filter((g) => g.plays > 0).length;
  const bestDay = Math.max(0, ...Object.values(p.rounds ?? {}));
  const streak = streakInfo(p, today).days;
  const level = levelFor(p.xp).level;
  const solved = Object.values(desk.puzzles).filter((m) => m === 'solved').length;
  // A quiz ladder records how many of its five rungs are cleared.
  const ladder = (id: string) => (p.games[`quiz_${id}`]?.best ?? 0) >= 5;
  const a = (id: string, name: string, text: string, earned: boolean): Achievement => ({
    id,
    name,
    text,
    earned,
  });
  return [
    a('first_round', 'First round', 'Finish any game.', rounds >= 1),
    a('daily_goal', 'Daily goal', `${DAILY_GOAL} rounds in one day.`, bestDay >= DAILY_GOAL),
    a('first_puzzle', 'Puzzle solver', 'Solve a Desk puzzle.', solved >= 1),
    a('explorer', 'Explorer', 'Play 5 different games.', played >= 5),
    a('streak_3', 'Three in a row', '3-day streak.', streak >= 3),
    a('level_5', 'Level 5', 'Reach level 5.', level >= 5),
    a('puzzles_10', 'Ten solved', 'Solve 10 Desk puzzles.', solved >= 10),
    a('streak_7', 'Full week', '7-day streak.', streak >= 7),
    a('ladder_hedging', 'Hedged', 'Clear the hedging ladder.', ladder('hedging')),
    a('ladder_volatility', 'Storm chaser', 'Clear the volatility ladder.', ladder('volatility')),
    a('rounds_100', 'Centurion', 'Finish 100 rounds.', rounds >= 100),
  ];
}
