import { describe, expect, it } from 'vitest';

import {
  EMPTY_PROGRESS,
  STORAGE_KEY,
  levelFor,
  loadProgress,
  recordSession,
  saveProgress,
  roundsOn,
  streak,
  streakInfo,
  weekKey,
  xpFor,
} from './progress';

const day = (iso: string) => new Date(`${iso}T12:00:00`);

describe('xpFor', () => {
  it('gives 20 for showing up and up to 30 more for quality, clamped', () => {
    expect(xpFor(0)).toBe(20);
    expect(xpFor(1)).toBe(50);
    expect(xpFor(0.5)).toBe(35);
    expect(xpFor(-3)).toBe(20);
    expect(xpFor(9)).toBe(50);
  });
});

describe('levelFor', () => {
  it('starts at level 1 and needs 100 more XP per level than the last', () => {
    expect(levelFor(0)).toEqual({ level: 1, into: 0, needed: 100 });
    expect(levelFor(99)).toEqual({ level: 1, into: 99, needed: 100 });
    expect(levelFor(100)).toEqual({ level: 2, into: 0, needed: 200 });
    expect(levelFor(350)).toEqual({ level: 3, into: 50, needed: 300 });
  });
});

describe('recordSession', () => {
  it('tracks plays, best, last and adds XP and the day', () => {
    let p = recordSession(EMPTY_PROGRESS, {
      gameId: 'mental_math',
      score: 12,
      quality: 0.5,
      at: day('2026-12-08'),
    });
    p = recordSession(p, { gameId: 'mental_math', score: 9, quality: 1, at: day('2026-12-09') });
    expect(p.games['mental_math']).toEqual({
      plays: 2,
      best: 12,
      last: 9,
      lastAt: p.games['mental_math']?.lastAt,
    });
    expect(p.xp).toBe(35 + 50);
    expect(p.days).toEqual(['2026-12-08', '2026-12-09']);
  });

  it('does not repeat a day', () => {
    let p = recordSession(EMPTY_PROGRESS, {
      gameId: 'x',
      score: 1,
      quality: 0,
      at: day('2026-12-09'),
    });
    p = recordSession(p, { gameId: 'x', score: 2, quality: 0, at: day('2026-12-09') });
    expect(p.days).toEqual(['2026-12-09']);
    expect(p.games['x']?.best).toBe(2);
  });
});

describe('streak', () => {
  it('counts consecutive days ending today or yesterday', () => {
    const days = ['2026-12-01', '2026-12-07', '2026-12-08', '2026-12-09'];
    expect(streak(days, day('2026-12-09'))).toBe(3);
    expect(streak(days, day('2026-12-10'))).toBe(3);
    expect(streak(days, day('2026-12-11'))).toBe(0);
    expect(streak([], day('2026-12-09'))).toBe(0);
  });
});

describe('storage', () => {
  it('round-trips and survives junk', () => {
    expect(loadProgress()).toEqual(EMPTY_PROGRESS);
    const p = recordSession(EMPTY_PROGRESS, {
      gameId: 'a',
      score: 3,
      quality: 1,
      at: day('2026-12-09'),
    });
    saveProgress(p);
    expect(loadProgress()).toEqual(p);
    localStorage.setItem(STORAGE_KEY, '{not json');
    expect(loadProgress()).toEqual(EMPTY_PROGRESS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ xp: 'lots' }));
    expect(loadProgress()).toEqual(EMPTY_PROGRESS);
  });
});

describe('daily-goal streak (3 rounds a day, one freeze a week)', () => {
  const rounds = (counts: Record<string, number>) => ({ ...EMPTY_PROGRESS, rounds: counts });

  it('needs 3 rounds a day and survives until today ends', () => {
    const p = rounds({ '2026-12-07': 3, '2026-12-08': 4, '2026-12-09': 3 });
    expect(streakInfo(p, day('2026-12-09'))).toMatchObject({ days: 3, todayMet: true });
    expect(streakInfo(p, day('2026-12-10'))).toMatchObject({
      days: 3,
      todayMet: false,
      todayRounds: 0,
    });
    expect(streakInfo(rounds({ '2026-12-09': 2 }), day('2026-12-09')).days).toBe(0);
  });

  it('counts the rounds recordSession adds', () => {
    let p = EMPTY_PROGRESS;
    for (let i = 0; i < 3; i++)
      p = recordSession(p, { gameId: 'x', score: 1, quality: 0, at: day('2026-12-10') });
    expect(roundsOn(p, '2026-12-10')).toBe(3);
    expect(streakInfo(p, day('2026-12-10')).days).toBe(1);
  });

  it('a free freeze covers one missed day a week, not two', () => {
    // Wed 2 Dec to Thu 10 Dec 2026, missing Sat 5 Dec.
    const p = rounds({
      '2026-12-02': 3,
      '2026-12-03': 3,
      '2026-12-04': 3,
      '2026-12-06': 3,
      '2026-12-07': 3,
      '2026-12-08': 3,
      '2026-12-09': 3,
      '2026-12-10': 3,
    });
    const s = streakInfo(p, day('2026-12-10'));
    expect(s.frozen).toEqual(['2026-12-05']);
    expect(s.days).toBe(8);
    expect(s.freezeReady).toBe(true); // the freeze was last week (Mon 30 Nov – Sun 6 Dec)
    // Two misses in the same week: the second one breaks it.
    const q = rounds({ '2026-12-07': 3, '2026-12-09': 3, '2026-12-11': 3 });
    const t = streakInfo(q, day('2026-12-11'));
    expect(t.frozen).toEqual(['2026-12-10']);
    expect(t.days).toBe(2);
    expect(t.freezeReady).toBe(false);
  });

  it('treats days from before round counting as met', () => {
    const p = { ...EMPTY_PROGRESS, days: ['2026-12-08', '2026-12-09'] };
    expect(streakInfo(p, day('2026-12-09')).days).toBe(2);
  });

  it('weeks start on Monday', () => {
    expect(weekKey(day('2026-12-10'))).toBe('2026-12-07');
    expect(weekKey(day('2026-12-06'))).toBe('2026-11-30');
  });
});
