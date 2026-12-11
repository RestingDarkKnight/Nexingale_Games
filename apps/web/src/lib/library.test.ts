import { describe, expect, it } from 'vitest';

import { EMPTY_DESK } from '@/desk/store';

import { gameById } from './games';
import { EMPTY_PROGRESS, recordSession } from './progress';
import {
  CATEGORIES,
  FEATURED_ID,
  LIBRARY,
  NO_FILTER,
  entryProgress,
  filterLibrary,
  isNew,
} from './library';

const names = (c: string) => LIBRARY.filter((e) => e.category === c).map((e) => e.name);

describe('library', () => {
  it('puts the public games first, then quant, trading and interview packs', () => {
    expect(CATEGORIES.map((c) => c.id)).toEqual(['public', 'quant', 'trading', 'interview']);
    expect(names('public')).toEqual([
      'Balloon Pop',
      'Higher or Lower',
      'Guesstimate',
      'Daily Number',
    ]);
    expect(names('quant')).toEqual(['Mental Math Blitz', 'Probability Arena', 'Fermi Estimation']);
    expect(names('trading')).toEqual(
      expect.arrayContaining([
        'Make Me a Market',
        'ETF Arbitrage',
        'Market of Cards',
        'Order Book Wars',
      ]),
    );
    expect(names('interview')).toEqual([
      'Advanced Probability',
      'Expected Value Challenges',
      'Market Making Challenges',
      'Risk Management Challenges',
    ]);
    expect(FEATURED_ID).toBe('balloon_pop');
  });

  it('has Balloon Pop once (Trader Mode lives inside it)', () => {
    expect(LIBRARY.filter((e) => /balloon/i.test(e.name))).toHaveLength(1);
  });

  it('only links live games that are really playable here', () => {
    for (const e of LIBRARY) {
      if (e.status === 'soon') expect(e.href).toBeUndefined();
      if (e.status === 'live' && e.href?.startsWith('/play/')) {
        const id = e.href.slice(6).split('?')[0];
        expect(gameById(id)?.playable, e.name).toBe(true);
      }
    }
  });

  it('filters by words, category, difficulty and time', () => {
    expect(filterLibrary({ ...NO_FILTER, q: 'market' }).map((e) => e.id)).toContain(
      'make_me_a_market',
    );
    expect(filterLibrary({ ...NO_FILTER, category: 'interview' })).toHaveLength(4);
    expect(filterLibrary({ ...NO_FILTER, difficulty: 3 }).every((e) => e.difficulty === 3)).toBe(
      true,
    );
    expect(filterLibrary({ ...NO_FILTER, time: 'short' }).every((e) => e.maxMinutes <= 3)).toBe(
      true,
    );
    expect(filterLibrary({ ...NO_FILTER, q: 'zzz' })).toHaveLength(0);
  });

  it('marks games new for 14 days after they joined', () => {
    const hl = LIBRARY.find((e) => e.id === 'higher_lower');
    if (!hl) throw new Error('missing');
    expect(isNew(hl, new Date(2026, 11, 11))).toBe(true);
    expect(isNew(hl, new Date(2027, 0, 30))).toBe(false);
  });

  it('shows real progress only: a best score once played, solved counts for packs', () => {
    const mm = LIBRARY.find((e) => e.id === 'mental_math');
    const ev = LIBRARY.find((e) => e.id === 'ev_challenges');
    if (!mm || !ev) throw new Error('missing');
    expect(entryProgress(mm, EMPTY_PROGRESS, EMPTY_DESK)).toBeNull();
    const p = recordSession(EMPTY_PROGRESS, {
      gameId: 'mental_math',
      score: 12,
      quality: 1,
      at: new Date(),
    });
    expect(entryProgress(mm, p, EMPTY_DESK)).toEqual({ label: 'Best', value: '12' });
    expect(entryProgress(ev, p, EMPTY_DESK)?.value).toMatch(/^0\/\d+$/);
  });
});
