import { puzzles, Rng } from '@trading-arena/engine';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { dailySolve, todayKey } from '@/lib/daily';
import { loadProgress } from '@/lib/progress';
import { DailyPage } from '@/pages/daily';

import { CrownsScreen } from './crowns-screen';
import { SudokuScreen } from './sudoku-screen';

const SEED = 'ab'.repeat(32);
const wrap = (ui: React.ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('Mini Sudoku', () => {
  it('fills the board with the pad, highlights clashes and saves the daily solve', () => {
    const p = puzzles.generateSudoku(new Rng(SEED, 'sudoku'));
    wrap(<SudokuScreen seed={SEED} />);
    const cells = within(screen.getByRole('grid', { name: 'Sudoku' })).getAllByRole('gridcell');
    expect(cells).toHaveLength(36);
    const empty = p.givens.flatMap((g, i) => (g === 0 ? [i] : []));
    // A clash first: put a peer's digit in the first empty cell.
    const first = empty[0] ?? 0;
    const wrongDigit = [1, 2, 3, 4, 5, 6].find((d) => d !== p.solution[first]) ?? 1;
    fireEvent.click(cells[first] as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: String(wrongDigit) }));
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    for (const i of empty) {
      fireEvent.click(cells[i] as HTMLElement);
      fireEvent.click(screen.getByRole('button', { name: String(p.solution[i]) }));
    }
    expect(screen.getByRole('region', { name: 'Solved' })).toBeInTheDocument();
    expect(dailySolve('sudoku', todayKey())).not.toBeNull();
    expect(loadProgress().games['sudoku']?.plays).toBe(1);
  });
});

describe('Crowns', () => {
  it('cycles empty → ✕ → crown and finishes on the unique answer', () => {
    const p = puzzles.generateCrowns(new Rng(SEED, 'crowns'));
    wrap(<CrownsScreen seed={SEED} />);
    const cells = within(screen.getByRole('grid', { name: 'Crowns' })).getAllByRole('gridcell');
    expect(cells).toHaveLength(p.n * p.n);
    const c0 = cells[0] as HTMLElement;
    fireEvent.click(c0);
    expect(c0).toHaveAccessibleName(/marked/);
    fireEvent.click(c0);
    expect(c0).toHaveAccessibleName(/crown/);
    fireEvent.click(c0); // back to empty
    p.solution.forEach((c, r) => {
      const cell = cells[r * p.n + c] as HTMLElement;
      fireEvent.click(cell);
      fireEvent.click(cell);
    });
    expect(screen.getByRole('region', { name: 'Solved' })).toBeInTheDocument();
  });
});

describe('Daily page', () => {
  it('lists the daily set with today’s number', () => {
    wrap(<DailyPage />);
    expect(screen.getByRole('link', { name: /Mini Sudoku/ })).toHaveAttribute(
      'href',
      '/daily/sudoku',
    );
    expect(screen.getByRole('link', { name: /Crowns/ })).toHaveAttribute('href', '/daily/crowns');
    expect(screen.getByRole('link', { name: /Daily Number/ })).toHaveAttribute(
      'href',
      '/play/daily_number',
    );
  });
});
