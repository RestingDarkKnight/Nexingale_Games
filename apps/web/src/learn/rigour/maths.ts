/** The numbers behind part 7. */
import { seeded } from '@/journeys/maths';

import { N, normalQuantile, phi } from '../limits/maths';

export { N, normalQuantile, phi };

/** The intervals left after n steps of cutting out middle thirds. */
export function cantor(n: number): readonly (readonly [number, number])[] {
  let parts: readonly (readonly [number, number])[] = [[0, 1]];
  for (let i = 0; i < n; i++)
    parts = parts.flatMap(([a, b]) => {
      const w = (b - a) / 3;
      return [[a, a + w] as const, [b - w, b] as const];
    });
  return parts;
}

/** The integral of f over [0, 1], with heights rounded down to layers of thickness h. */
export function byLayers(f: (x: number) => number, h: number): number {
  const grid = 4000;
  let s = 0;
  for (let i = 0; i < grid; i++) s += (Math.floor(f((i + 0.5) / grid) / h) * h) / grid;
  return s;
}

/** The eight outcomes of three tosses, and the payoff of each in the text's tree. */
export const TOSSES = ['HHH', 'HHT', 'HTH', 'HTT', 'THH', 'THT', 'TTH', 'TTT'] as const;
export const PAYS = [27, 9, 9, 3, 9, 3, 3, 1] as const;

/** The best forecast of the payoff for each outcome, once the first n tosses are known. */
export function forecastAt(n: number): readonly number[] {
  const size = 2 ** (3 - n);
  return PAYS.map((_, i) => {
    const from = Math.floor(i / size) * size;
    return PAYS.slice(from, from + size).reduce((a, b) => a + b, 0) / size;
  });
}

/**
 * Fair walks watched after every step from 20 to n: the steps at which the t-value first went
 * beyond the limit, in order. Walks that never did so are left out.
 */
export function alarms(limit: number, n: number, seed: number, runs = 1500): readonly number[] {
  const u = seeded(seed);
  const out: number[] = [];
  for (let r = 0; r < runs; r++) {
    let s = 0;
    for (let i = 1; i <= n; i++) {
      s += u() < 0.5 ? 1 : -1;
      if (i >= 20 && Math.abs(s) > limit * Math.sqrt(i)) {
        out.push(i);
        break;
      }
    }
  }
  return out.sort((a, b) => a - b);
}

/** The edge of a walk after n steps, by the law of the iterated logarithm. */
export const edge = (n: number) => Math.sqrt(2 * n * Math.log(Math.log(n)));

/** The t-value of one fair walk, at steps that grow by 4% each time. */
export function tValues(n: number, seed: number): readonly (readonly [number, number])[] {
  const u = seeded(seed);
  const out: (readonly [number, number])[] = [];
  let [s, next] = [0, 10];
  for (let i = 1; i <= n; i++) {
    s += u() < 0.5 ? 1 : -1;
    if (i >= next) {
      out.push([i, s / Math.sqrt(i)]);
      next = Math.max(i + 1, i * 1.04);
    }
  }
  return out;
}
