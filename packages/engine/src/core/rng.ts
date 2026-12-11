/**
 * Named, counter-based random streams (GDD 00 §4, architecture/03 §5).
 *
 *   raw(stream) = HMAC-SHA256(key = σ, msg = utf8(game) ‖ 0x00 ‖ utf8(stream) ‖ 0x00 ‖ utf8(decimal index))
 *   u           = raw / 2^256
 *
 * Each stream keeps its own counter, so drawing more from one stream never shifts another.
 * Integer draws use rejection sampling (no modulo bias); shuffles are Fisher–Yates.
 * The oracle (oracle/verify_gdd.py, RefRng) implements the same spec with Python's stdlib hmac.
 * Stream names and this byte encoding are part of each game's versioned contract.
 */
import { bytesToBigInt, concatBytes, fromHex, utf8 } from './bytes';
import { hmacSha256, type HmacSha256 } from './sha256';

const TWO_256 = 1n << 256n;
const SEED_RE = /^[0-9a-f]{64}$/;

export type RngCounters = Readonly<Record<string, number>>;

export function isSeedHex(seed: string): boolean {
  return SEED_RE.test(seed);
}

export class Rng {
  readonly #key: Uint8Array;
  readonly #game: Uint8Array;
  readonly #hmac: HmacSha256;
  readonly #counters: Map<string, number>;

  constructor(
    seedHex: string,
    game: string,
    counters: RngCounters = {},
    hmac: HmacSha256 = hmacSha256,
  ) {
    if (!isSeedHex(seedHex))
      throw new Error('Rng: seed must be 32 bytes as 64 lowercase hex characters');
    this.#key = fromHex(seedHex);
    this.#game = utf8(game);
    this.#hmac = hmac;
    this.#counters = new Map(Object.entries(counters));
  }

  /** The next 256-bit value of `stream`, as a bigint in [0, 2^256). */
  raw(stream: string): bigint {
    const index = this.#counters.get(stream) ?? 0;
    this.#counters.set(stream, index + 1);
    const msg = concatBytes(
      this.#game,
      Uint8Array.of(0),
      utf8(stream),
      Uint8Array.of(0),
      utf8(String(index)),
    );
    return bytesToBigInt(this.#hmac(this.#key, msg));
  }

  /** Uniform integer in [0, m), unbiased, for any bigint m in [1, 2^256]. */
  belowBig(stream: string, m: bigint): bigint {
    if (m < 1n || m > TWO_256) throw new RangeError('Rng.belowBig: m must be in [1, 2^256]');
    const limit = (TWO_256 / m) * m;
    for (;;) {
      const v = this.raw(stream);
      if (v < limit) return v % m;
    }
  }

  /** Uniform integer in [0, m) for a safe-integer m ≥ 1. */
  below(stream: string, m: number): number {
    if (!Number.isSafeInteger(m) || m < 1)
      throw new RangeError('Rng.below: m must be a safe integer ≥ 1');
    return Number(this.belowBig(stream, BigInt(m)));
  }

  /** Uniform integer in [lo, hi] inclusive. */
  int(stream: string, lo: number, hi: number): number {
    if (hi < lo) throw new RangeError('Rng.int: hi < lo');
    return lo + this.below(stream, hi - lo + 1);
  }

  pick<T>(stream: string, items: readonly T[]): T {
    if (items.length === 0) throw new RangeError('Rng.pick: empty list');
    return items[this.below(stream, items.length)] as T;
  }

  /** Fisher–Yates, returning a new array. */
  shuffle<T>(stream: string, items: readonly T[]): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = this.below(stream, i + 1);
      const tmp = out[i] as T;
      out[i] = out[j] as T;
      out[j] = tmp;
    }
    return out;
  }

  /** Counters to persist with the session, so the live path can resume exactly where it was. */
  counters(): RngCounters {
    return Object.fromEntries(
      [...this.#counters.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
    );
  }
}
