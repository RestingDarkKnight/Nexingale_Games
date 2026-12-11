import { describe, expect, it } from 'vitest';

import { canonicalJson, hashValue } from './hash';

describe('canonical JSON and hashing', () => {
  it('is independent of key order and drops undefined', () => {
    expect(canonicalJson({ b: 1, a: [true, null, 'x'], c: undefined })).toBe(
      '{"a":[true,null,"x"],"b":1}',
    );
    expect(hashValue({ x: 1, y: { b: 2, a: 1 } })).toBe(hashValue({ y: { a: 1, b: 2 }, x: 1 }));
  });

  it('rejects values JSON cannot carry faithfully', () => {
    expect(() => canonicalJson(Number.NaN)).toThrow();
    expect(() => canonicalJson(1n)).toThrow();
  });
});
