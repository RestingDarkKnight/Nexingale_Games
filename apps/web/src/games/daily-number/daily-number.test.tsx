import { dailyNumber, ms, startSession } from '@trading-arena/engine';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { gameById } from '@/lib/games';
import { dayKey, loadProgress } from '@/lib/progress';

import { DailyNumberScreen } from './daily-number-screen';
import { dailyStatus, puzzleNumber, shareText } from './daily-store';

const game = gameById('daily_number');
if (!game) throw new Error('missing game');

const renderScreen = () =>
  render(
    <MemoryRouter>
      <DailyNumberScreen game={game} />
    </MemoryRouter>,
  );

describe('daily store', () => {
  it('numbers puzzles from 10 Dec 2026 and shares without spoilers', () => {
    expect(puzzleNumber('2026-12-10')).toBe(1);
    expect(puzzleNumber('2027-01-01')).toBe(23);
    const text = shareText(
      {
        day: '2026-12-10',
        number: 1,
        target: 347,
        answer: 347,
        stars: 3,
        points: 100,
        tilesUsed: 4,
        par: 4,
        elapsedMs: 102_000,
        gaveUp: false,
      },
      'https://example.test/#/play/daily_number',
    );
    expect(text).toBe(
      'Nexingale Daily Number #1\n⭐⭐⭐ exact in 4 tiles (par 4) · 1:42\nhttps://example.test/#/play/daily_number',
    );
    expect(text).not.toContain('347');
  });
});

describe('DailyNumberScreen (web)', () => {
  it("plays today's puzzle: combine, undo, submit; counts once and is the same for everyone", () => {
    const today = dayKey(new Date());
    const expected = startSession(
      dailyNumber.dailyNumber,
      dailyNumber.defaultDailyNumberConfig(),
      dailyNumber.dailySeed(today),
      ms(0),
    ).state;
    renderScreen();
    fireEvent.click(screen.getByRole('button', { name: /Play Daily #/ }));
    expect(screen.getByTestId('target')).toHaveTextContent(String(expected.target));
    const tiles = within(screen.getByRole('group', { name: 'Tiles' }));
    const [a, b] = expected.start;
    fireEvent.click(tiles.getAllByRole('button', { name: `Tile ${a}` })[0] as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    fireEvent.click(tiles.getAllByRole('button', { name: `Tile ${b}` }).at(-1) as HTMLElement);
    expect(screen.getByText(`${a} + ${b} = ${(a ?? 0) + (b ?? 0)}`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Undo/ }));
    expect(screen.queryByText('Your steps')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Submit/ }));
    expect(screen.getByTestId('solution')).toHaveTextContent(`= ${expected.target}`);
    expect(screen.getByRole('button', { name: /Share result/ })).toBeInTheDocument();
    expect(dailyStatus(new Date()).done).toBe(true);
    expect(loadProgress().games['daily_number']?.plays).toBe(1);
  });

  it('after the daily is done, offers practice puzzles instead', () => {
    renderScreen();
    fireEvent.click(screen.getByRole('button', { name: /Play Daily #/ }));
    fireEvent.click(screen.getByRole('button', { name: /Give up/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText(/done:/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /practice puzzle/i }));
    expect(screen.getByText(/Practice puzzle ·/)).toBeInTheDocument();
  });
});
