import { beforeEach, describe, expect, it } from 'vitest';

import { greetingsFor, pickGreeting } from './greetings';

describe('greetings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('mixes casual lines with time-of-day ones', () => {
    expect(greetingsFor(9)).toContain("What's brewing?");
    expect(greetingsFor(9)).toContain('Good morning');
    expect(greetingsFor(20)).toContain('Good evening');
    expect(greetingsFor(20)).not.toContain('Good morning');
    expect(greetingsFor(2)).toContain('Night owl mode');
  });

  it('keeps every line to four words or fewer', () => {
    for (const h of [2, 9, 14, 20])
      for (const g of greetingsFor(h)) expect(g.split(' ').length).toBeLessThanOrEqual(4);
  });

  it('never repeats the previous visit', () => {
    const at = new Date(2026, 11, 11, 10);
    const first = pickGreeting(at, () => 0);
    expect(pickGreeting(at, () => 0)).not.toBe(first);
  });
});
