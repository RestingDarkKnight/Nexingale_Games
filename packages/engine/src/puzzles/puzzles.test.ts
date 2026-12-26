import { describe, expect, it } from 'vitest';

import { Rng } from '../core/rng';
import {
  countSudokuSolutions,
  crownConflicts,
  dailyPuzzleSeed,
  generateCrowns,
  generateSudoku,
  isCrownsSolved,
  isSudokuSolved,
  solveCrowns,
  SUDOKU_TARGET_CLUES,
} from './index';

const day = (k: number) => {
  const d = new Date(Date.UTC(2026, 11, 10 + k));
  return d.toISOString().slice(0, 10);
};

describe('daily puzzle seeds', () => {
  it('are fixed per game and day', () => {
    expect(dailyPuzzleSeed('sudoku', '2026-12-10')).toBe(dailyPuzzleSeed('sudoku', '2026-12-10'));
    expect(dailyPuzzleSeed('sudoku', '2026-12-10')).not.toBe(
      dailyPuzzleSeed('crowns', '2026-12-10'),
    );
    expect(dailyPuzzleSeed('sudoku', '2026-12-10')).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('mini sudoku', () => {
  it('30 days: one solution, the solution is valid and matches the givens', () => {
    for (let k = 0; k < 30; k++) {
      const p = generateSudoku(new Rng(dailyPuzzleSeed('sudoku', day(k)), 'sudoku'));
      expect(isSudokuSolved(p.solution)).toBe(true);
      expect(countSudokuSolutions(p.givens)).toBe(1);
      p.givens.forEach((g, i) => {
        if (g) expect(g).toBe(p.solution[i]);
      });
      const clues = p.givens.filter(Boolean).length;
      expect(clues).toBeGreaterThanOrEqual(SUDOKU_TARGET_CLUES);
      expect(clues).toBeLessThanOrEqual(18);
    }
  });

  it('is the same for everyone on a day', () => {
    const a = generateSudoku(new Rng(dailyPuzzleSeed('sudoku', day(0)), 'sudoku'));
    const b = generateSudoku(new Rng(dailyPuzzleSeed('sudoku', day(0)), 'sudoku'));
    expect(a).toEqual(b);
  });
});

describe('crowns', () => {
  it('30 days: one solution, n connected regions, solution valid', () => {
    for (let k = 0; k < 30; k++) {
      const p = generateCrowns(new Rng(dailyPuzzleSeed('crowns', day(k)), 'crowns'));
      const sols = solveCrowns(p.n, p.regions);
      expect(sols).toEqual([p.solution]);
      const cells = p.solution.map((c, r) => r * p.n + c);
      expect(isCrownsSolved(p.n, p.regions, cells)).toBe(true);
      expect(crownConflicts(p.n, p.regions, cells).size).toBe(0);
      expect(new Set(p.regions).size).toBe(p.n);
    }
  });

  it('flags touching crowns', () => {
    const p = generateCrowns(new Rng(dailyPuzzleSeed('crowns', day(0)), 'crowns'));
    expect(crownConflicts(p.n, p.regions, [0, p.n + 1]).size).toBe(2);
  });
});
