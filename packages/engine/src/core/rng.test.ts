import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../test/fixtures';
import { Rng } from './rng';

interface StreamFixture {
  seed: string;
  raw: { game: string; stream: string; values: string[] };
  below: { game: string; stream: string; values: { m: string; values: string[] }[] };
  shuffle52: { game: string; stream: string; values: number[] };
}
const fx = loadOracleFixture<{ streams: StreamFixture[] }>('rng.json');

describe('Rng (HMAC-SHA256 named streams)', () => {
  it('reproduces the oracle raw stream values', () => {
    for (const s of fx.streams) {
      const rng = new Rng(s.seed, s.raw.game);
      for (const hex of s.raw.values) expect(rng.raw(s.raw.stream)).toBe(BigInt(`0x${hex}`));
    }
  });

  it('reproduces the oracle rejection-sampled integers, including m > 2^53', () => {
    for (const s of fx.streams) {
      const rng = new Rng(s.seed, s.below.game);
      for (const { m, values } of s.below.values) {
        for (const v of values) expect(rng.belowBig(s.below.stream, BigInt(m))).toBe(BigInt(v));
      }
    }
  });

  it('reproduces the oracle Fisher–Yates shuffle of a deck', () => {
    for (const s of fx.streams) {
      const rng = new Rng(s.seed, s.shuffle52.game);
      expect(
        rng.shuffle(
          s.shuffle52.stream,
          Array.from({ length: 52 }, (_, i) => i),
        ),
      ).toEqual(s.shuffle52.values);
    }
  });

  it('keeps streams independent: drawing from one does not shift another', () => {
    const seed = fx.streams[0]?.seed ?? '';
    const a = new Rng(seed, 'g');
    const b = new Rng(seed, 'g');
    for (let i = 0; i < 10; i++) a.raw('noise');
    expect(a.raw('cards')).toBe(b.raw('cards'));
  });

  it('separates games and resumes from persisted counters', () => {
    const seed = fx.streams[1]?.seed ?? '';
    expect(new Rng(seed, 'g1').raw('s')).not.toBe(new Rng(seed, 'g2').raw('s'));
    const live = new Rng(seed, 'g');
    live.raw('s');
    live.raw('s');
    const resumed = new Rng(seed, 'g', live.counters());
    expect(resumed.raw('s')).toBe(live.raw('s'));
  });

  it('rejects malformed seeds and ranges', () => {
    expect(() => new Rng('abc', 'g')).toThrow();
    const rng = new Rng('0'.repeat(64), 'g');
    expect(() => rng.below('s', 0)).toThrow();
    expect(() => rng.int('s', 3, 2)).toThrow();
    expect(() => rng.pick('s', [])).toThrow();
  });

  it('is roughly uniform (chi-square on 6 buckets, 6000 draws)', () => {
    const rng = new Rng('ab'.repeat(32), 'g');
    const counts = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 6000; i++) {
      const k = rng.below('die', 6);
      counts[k] = (counts[k] ?? 0) + 1;
    }
    const chi2 = counts.reduce((acc, c) => acc + (c - 1000) ** 2 / 1000, 0);
    expect(chi2).toBeLessThan(20.5); // p ≈ 0.001 for 5 degrees of freedom
  });
});
