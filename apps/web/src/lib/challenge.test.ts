import { describe, expect, it } from 'vitest';

import { challengeSeed, challengeShare, challengeStatus, saveChallenge } from './challenge';

describe('Daily Challenge', () => {
  it('gives each game a different seed per day, the same for everyone', () => {
    const a = challengeSeed('make_me_a_market', '2026-12-10');
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(challengeSeed('make_me_a_market', '2026-12-10')).toBe(a);
    expect(challengeSeed('make_me_a_market', '2026-12-11')).not.toBe(a);
    expect(challengeSeed('balloon_pop', '2026-12-10')).not.toBe(a);
  });

  it('counts only the first finished try of the day', () => {
    const now = new Date();
    const s = challengeStatus('probability_arena', now);
    expect(s.result).toBeNull();
    saveChallenge('probability_arena', {
      day: s.day,
      number: s.number,
      score: 7,
      quality: 0.7,
      line: 'Score 7',
    });
    saveChallenge('probability_arena', {
      day: s.day,
      number: s.number,
      score: 9,
      quality: 0.9,
      line: 'Score 9',
    });
    expect(challengeStatus('probability_arena', now).result?.score).toBe(7);
    expect(challengeStatus('make_me_a_market', now).result).toBeNull();
  });

  it('shares a short line', () => {
    expect(
      challengeShare(
        'Make Me a Market',
        { day: '2026-12-10', number: 1, score: 12, quality: 0.81, line: 'P&L +12' },
        'u',
      ),
    ).toBe('Nexingale Daily Challenge #1 · Make Me a Market\nP&L +12 · skill 81%\nu');
  });
});
