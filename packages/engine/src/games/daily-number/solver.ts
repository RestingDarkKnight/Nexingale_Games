/**
 * Exhaustive solver for the Daily Number Puzzle: every value reachable from a subset of tiles with
 * + − × ÷, where every intermediate result is a positive integer (subtraction must stay above 0,
 * division must be exact). Values are deduplicated per subset, so five tiles solve in milliseconds.
 */

export interface Reach {
  /** Fewest tiles that make the value. */
  readonly tiles: number;
  /** One way to make it, fully bracketed, e.g. "(25 − 3) × 7". */
  readonly expr: string;
}

const popcount = (m: number): number => {
  let n = 0;
  for (let x = m; x; x &= x - 1) n++;
  return n;
};

/** Value → fewest tiles and an expression, over all non-empty subsets of `tiles`. */
export function solveAll(tiles: readonly number[]): Map<number, Reach> {
  const n = tiles.length;
  const full = (1 << n) - 1;
  // per[mask]: value → expression using exactly the tiles in mask
  const per: Map<number, string>[] = Array.from(
    { length: full + 1 },
    () => new Map<number, string>(),
  );
  for (let i = 0; i < n; i++) {
    const v = tiles[i] ?? 0;
    per[1 << i]?.set(v, String(v));
  }
  const masks = Array.from({ length: full }, (_, k) => k + 1).sort(
    (a, b) => popcount(a) - popcount(b) || a - b,
  );
  for (const mask of masks) {
    if (popcount(mask) < 2) continue;
    const out = per[mask];
    if (!out) continue;
    // Unordered splits: sub contains the lowest set bit of mask.
    const low = mask & -mask;
    for (let sub = (mask - 1) & mask; sub > 0; sub = (sub - 1) & mask) {
      if (!(sub & low)) continue;
      const rest = mask ^ sub;
      const A = per[sub];
      const B = per[rest];
      if (!A || !B) continue;
      for (const [a, ea] of A) {
        for (const [b, eb] of B) {
          const add = (v: number, e: string) => {
            if (!out.has(v)) out.set(v, e);
          };
          // + is associative, so its operands need no brackets; − keeps them on the right.
          add(a + b, `(${strip(ea)} + ${strip(eb)})`);
          add(a * b, `${wrap(ea)} × ${wrap(eb)}`);
          if (a > b) add(a - b, `(${strip(ea)} − ${eb})`);
          else if (b > a) add(b - a, `(${strip(eb)} − ${ea})`);
          if (b !== 0 && a % b === 0) add(a / b, `${wrap(ea)} ÷ ${wrap(eb)}`);
          if (a !== 0 && b % a === 0) add(b / a, `${wrap(eb)} ÷ ${wrap(ea)}`);
        }
      }
    }
  }
  const best = new Map<number, Reach>();
  for (const mask of masks) {
    const t = popcount(mask);
    for (const [v, e] of per[mask] ?? []) {
      const prev = best.get(v);
      if (!prev || t < prev.tiles) best.set(v, { tiles: t, expr: strip(e) });
    }
  }
  return best;
}

/** Wraps a product/quotient operand in brackets unless it is a bare number or already bracketed. */
function wrap(e: string): string {
  return /^\d+$/.test(e) || (e.startsWith('(') && closesAtEnd(e)) ? e : `(${e})`;
}

function closesAtEnd(e: string): boolean {
  let depth = 0;
  for (let i = 0; i < e.length; i++) {
    if (e[i] === '(') depth++;
    else if (e[i] === ')') {
      depth--;
      if (depth === 0 && i < e.length - 1) return false;
    }
  }
  return true;
}

/** Drops one outer pair of brackets for display. */
function strip(e: string): string {
  return e.startsWith('(') && closesAtEnd(e) ? e.slice(1, -1) : e;
}
