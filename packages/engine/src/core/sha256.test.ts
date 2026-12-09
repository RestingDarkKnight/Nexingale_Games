import { createHash, createHmac } from 'node:crypto';

import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../test/fixtures';
import { fromHex, toHex, utf8 } from './bytes';
import { hmacSha256, sha256 } from './sha256';

interface RngFixture {
  hmac: { key: string; data: string; mac: string }[];
  sha256: { data: string; digest: string }[];
}
const fx = loadOracleFixture<RngFixture>('rng.json');

describe('sha256', () => {
  it('matches the oracle vectors (empty, abc, padding boundaries, multi-block, UTF-8)', () => {
    for (const v of fx.sha256) expect(toHex(sha256(fromHex(v.data)))).toBe(v.digest);
  });

  it('matches node:crypto on random inputs', () => {
    fc.assert(
      fc.property(fc.uint8Array({ maxLength: 300 }), (bytes) => {
        expect(toHex(sha256(bytes))).toBe(createHash('sha256').update(bytes).digest('hex'));
      }),
    );
  });
});

describe('hmacSha256', () => {
  it('passes RFC 4231 test cases', () => {
    for (const v of fx.hmac) expect(toHex(hmacSha256(fromHex(v.key), fromHex(v.data)))).toBe(v.mac);
  });

  it('matches node:crypto, including keys longer than one block', () => {
    fc.assert(
      fc.property(
        fc.uint8Array({ maxLength: 150 }),
        fc.uint8Array({ maxLength: 200 }),
        (key, msg) => {
          expect(toHex(hmacSha256(key, msg))).toBe(
            createHmac('sha256', key).update(msg).digest('hex'),
          );
        },
      ),
    );
  });
});

describe('utf8', () => {
  it('matches the platform encoder for any string', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'grapheme' }), (s) => {
        expect(Array.from(utf8(s))).toEqual(Array.from(Buffer.from(s, 'utf8')));
      }),
    );
  });
});
