/**
 * Crowns: an n×n grid split into n coloured regions. Place n crowns so every row, column and region
 * has exactly one, and no two crowns touch (not even at a corner). Generated puzzles have exactly
 * one solution: regions are grown around a hidden valid placement and kept only if a counting
 * solver finds no second answer.
 */
import type { Rng } from '../core/rng';

export const CROWNS_SIZE = 7;

export interface CrownsPuzzle {
  readonly n: number;
  /** Row-major region index (0..n−1) for each cell. */
  readonly regions: readonly number[];
  /** Column of the crown in each row. */
  readonly solution: readonly number[];
}

/** Column per row for every valid placement, stopping at `cap`. */
export function solveCrowns(n: number, regions: readonly number[], cap = 2): number[][] {
  const out: number[][] = [];
  const cols: number[] = [];
  const usedCol = new Array<boolean>(n).fill(false);
  const usedReg = new Array<boolean>(n).fill(false);
  const go = (r: number) => {
    if (out.length >= cap) return;
    if (r === n) {
      out.push([...cols]);
      return;
    }
    for (let c = 0; c < n; c++) {
      const reg = regions[r * n + c] ?? -1;
      if (usedCol[c] || usedReg[reg]) continue;
      const prev = cols[r - 1];
      if (prev !== undefined && Math.abs(prev - c) <= 1) continue;
      usedCol[c] = true;
      usedReg[reg] = true;
      cols.push(c);
      go(r + 1);
      cols.pop();
      usedCol[c] = false;
      usedReg[reg] = false;
    }
  };
  go(0);
  return out;
}

/** True if `crowns` (cell indices) is a full, valid answer. */
export function isCrownsSolved(
  n: number,
  regions: readonly number[],
  crowns: readonly number[],
): boolean {
  if (crowns.length !== n) return false;
  const rows = new Set(crowns.map((i) => Math.floor(i / n)));
  const cols = new Set(crowns.map((i) => i % n));
  const regs = new Set(crowns.map((i) => regions[i]));
  if (rows.size !== n || cols.size !== n || regs.size !== n) return false;
  for (const a of crowns)
    for (const b of crowns)
      if (
        a !== b &&
        Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1 &&
        Math.abs((a % n) - (b % n)) <= 1
      )
        return false;
  return true;
}

/** Crowns breaking a rule with another crown (same row, column, region, or touching). */
export function crownConflicts(
  n: number,
  regions: readonly number[],
  crowns: readonly number[],
): Set<number> {
  const bad = new Set<number>();
  for (const a of crowns)
    for (const b of crowns) {
      if (a === b) continue;
      const ra = Math.floor(a / n);
      const rb = Math.floor(b / n);
      const ca = a % n;
      const cb = b % n;
      if (
        ra === rb ||
        ca === cb ||
        regions[a] === regions[b] ||
        (Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1)
      )
        bad.add(a);
    }
  return bad;
}

function placement(rng: Rng, n: number): number[] {
  const cols: number[] = [];
  const go = (r: number): boolean => {
    if (r === n) return true;
    for (const c of rng.shuffle(
      'place',
      Array.from({ length: n }, (_, k) => k),
    )) {
      const prev = cols[r - 1];
      if (cols.includes(c) || (prev !== undefined && Math.abs(prev - c) <= 1)) continue;
      cols.push(c);
      if (go(r + 1)) return true;
      cols.pop();
    }
    return false;
  };
  go(0);
  return cols;
}

function growRegions(rng: Rng, n: number, cols: readonly number[]): number[] {
  const reg = new Array<number>(n * n).fill(-1);
  cols.forEach((c, r) => (reg[r * n + c] = r));
  let left = n * n - n;
  while (left > 0) {
    // Pick a random unassigned cell next to a region and join it to one neighbouring region.
    const frontier: [number, number][] = [];
    for (let i = 0; i < n * n; i++) {
      if (reg[i] !== -1) continue;
      const r = Math.floor(i / n);
      const c = i % n;
      for (const [dr, dc] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        const v = reg[rr * n + cc] ?? -1;
        if (v >= 0) frontier.push([i, v]);
      }
    }
    const [cell, region] = rng.pick('grow', frontier);
    reg[cell] = region;
    left--;
  }
  return reg;
}

function regionConnected(n: number, reg: readonly number[], region: number): boolean {
  const cells = reg.flatMap((v, i) => (v === region ? [i] : []));
  const first = cells[0];
  if (first === undefined) return false;
  const seen = new Set([first]);
  const q = [first];
  while (q.length) {
    const x = q.pop() ?? 0;
    for (const y of orth(n, x)) {
      if (reg[y] === region && !seen.has(y)) {
        seen.add(y);
        q.push(y);
      }
    }
  }
  return seen.size === cells.length;
}

function orth(n: number, i: number): number[] {
  const r = Math.floor(i / n);
  const c = i % n;
  return [
    r > 0 ? i - n : -1,
    r < n - 1 ? i + n : -1,
    c > 0 ? i - 1 : -1,
    c < n - 1 ? i + 1 : -1,
  ].filter((x) => x >= 0);
}

/**
 * Breaks a second answer by moving one of its crown cells into a neighbouring region, keeping
 * every region connected and the intended crowns where they are. Returns false if no move works.
 */
function repair(
  rng: Rng,
  n: number,
  reg: number[],
  mine: readonly number[],
  other: readonly number[],
): boolean {
  const keep = new Set(mine.map((c, r) => r * n + c));
  const cells = rng.shuffle(
    'repair',
    other.map((c, r) => r * n + c).filter((i) => !keep.has(i)),
  );
  for (const cell of cells) {
    const from = reg[cell] ?? -1;
    for (const nb of rng.shuffle('repair', orth(n, cell))) {
      const to = reg[nb] ?? -1;
      if (to === from) continue;
      reg[cell] = to;
      if (regionConnected(n, reg, from)) return true;
      reg[cell] = from;
    }
  }
  return false;
}

export function generateCrowns(rng: Rng, n = CROWNS_SIZE, maxTries = 4000): CrownsPuzzle {
  for (let t = 0; t < maxTries; t++) {
    const solution = placement(rng, n);
    const regions = growRegions(rng, n, solution);
    for (let fix = 0; fix < 40; fix++) {
      const sols = solveCrowns(n, regions);
      if (sols.length === 1) return { n, regions, solution };
      const other = sols.find((x) => x.some((c, r) => c !== solution[r]));
      if (!other || !repair(rng, n, regions, solution, other)) break;
    }
  }
  throw new Error('crowns: no unique puzzle found');
}
