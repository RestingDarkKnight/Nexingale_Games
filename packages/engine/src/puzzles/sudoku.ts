/**
 * Mini Sudoku: 6×6, boxes of 2 rows × 3 columns, digits 1–6. Every puzzle has exactly one solution
 * (checked by a counting solver while clues are removed).
 */
import type { Rng } from '../core/rng';

export const SUDOKU_SIZE = 6;
export const BOX_ROWS = 2;
export const BOX_COLS = 3;
/** Clues kept; fewer is harder. Removal stops early if no more cells can go without a second answer. */
export const SUDOKU_TARGET_CLUES = 12;

/** Row-major, 0 = empty. */
export type SudokuGrid = readonly number[];

export interface SudokuPuzzle {
  readonly givens: SudokuGrid;
  readonly solution: SudokuGrid;
}

const N = SUDOKU_SIZE;
const boxOf = (i: number) =>
  Math.floor(Math.floor(i / N) / BOX_ROWS) * (N / BOX_COLS) + Math.floor((i % N) / BOX_COLS);

/** Cells that share a row, column or box with cell i (not including i). */
export const PEERS: readonly (readonly number[])[] = Array.from({ length: N * N }, (_, i) =>
  Array.from({ length: N * N }, (_, j) => j).filter(
    (j) =>
      j !== i &&
      (Math.floor(j / N) === Math.floor(i / N) || j % N === i % N || boxOf(j) === boxOf(i)),
  ),
);

function candidates(g: number[], i: number): number[] {
  const used = new Set(PEERS[i]?.map((j) => g[j]));
  return [1, 2, 3, 4, 5, 6].filter((d) => !used.has(d));
}

/** Number of solutions, stopping at `cap`. */
export function countSudokuSolutions(grid: SudokuGrid, cap = 2): number {
  const g = [...grid];
  let found = 0;
  const go = (): void => {
    if (found >= cap) return;
    let best = -1;
    let bestC: number[] = [];
    for (let i = 0; i < g.length; i++) {
      if (g[i] !== 0) continue;
      const c = candidates(g, i);
      if (c.length === 0) return;
      if (best < 0 || c.length < bestC.length) {
        best = i;
        bestC = c;
      }
    }
    if (best < 0) {
      found++;
      return;
    }
    for (const d of bestC) {
      g[best] = d;
      go();
      g[best] = 0;
      if (found >= cap) return;
    }
  };
  go();
  return found;
}

export function isSudokuSolved(grid: SudokuGrid): boolean {
  return grid.every((d, i) => d >= 1 && d <= N && !PEERS[i]?.some((j) => grid[j] === d));
}

/** Cells in conflict with a peer (for red highlights). */
export function sudokuConflicts(grid: SudokuGrid): Set<number> {
  const bad = new Set<number>();
  grid.forEach((d, i) => {
    if (d !== 0 && PEERS[i]?.some((j) => grid[j] === d)) bad.add(i);
  });
  return bad;
}

export function generateSudoku(rng: Rng): SudokuPuzzle {
  const g = new Array<number>(N * N).fill(0);
  const fill = (i: number): boolean => {
    if (i === g.length) return true;
    for (const d of rng.shuffle('fill', candidates(g, i))) {
      g[i] = d;
      if (fill(i + 1)) return true;
    }
    g[i] = 0;
    return false;
  };
  fill(0);
  const solution = [...g];
  const givens = [...g];
  let clues = givens.length;
  for (const i of rng.shuffle(
    'dig',
    Array.from({ length: N * N }, (_, k) => k),
  )) {
    if (clues <= SUDOKU_TARGET_CLUES) break;
    const keep = givens[i] ?? 0;
    givens[i] = 0;
    if (countSudokuSolutions(givens) !== 1) givens[i] = keep;
    else clues--;
  }
  return { givens, solution };
}
