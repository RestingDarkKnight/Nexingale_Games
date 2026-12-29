import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import * as R from './rational';

const ratArb = fc
  .tuple(fc.bigInt({ min: -(10n ** 12n), max: 10n ** 12n }), fc.bigInt({ min: 1n, max: 10n ** 9n }))
  .map(([n, d]) => R.rat(n, d));

describe('rational', () => {
  it('normalises sign and common factors', () => {
    expect(R.rat(38, 24)).toEqual(R.rat(19, 12));
    expect(R.rat(3, -4)).toEqual({ n: -3n, d: 4n });
    expect(R.rat(0, -5)).toEqual({ n: 0n, d: 1n });
    expect(() => R.rat(1, 0)).toThrow();
  });

  it('obeys field identities', () => {
    fc.assert(
      fc.property(ratArb, ratArb, (a, b) => {
        expect(R.sub(R.add(a, b), b)).toEqual(a);
        if (b.n !== 0n) expect(R.div(R.mul(a, b), b)).toEqual(a);
        // Added, not negated: for equal values -0 is not Object.is-equal to 0.
        expect(R.cmp(a, b) + R.cmp(b, a)).toBe(0);
        expect(R.cmp(a, a)).toBe(0);
      }),
    );
  });

  it('rounds half-up (towards +∞ on ties) exactly', () => {
    expect(R.toFixed(R.rat(2, 13), 4)).toBe('0.1538');
    expect(R.toFixed(R.rat(1, 7), 3)).toBe('0.143');
    expect(R.toFixed(R.rat(5, 2), 0)).toBe('3');
    expect(R.toFixed(R.rat(-5, 2), 0)).toBe('-2');
    expect(R.toFixed(R.rat(-1, 1000), 2)).toBe('0.00');
    expect(R.toFixed(R.rat(1098240), 2)).toBe('1098240.00');
    expect(R.toFixed(R.rat(-7, 8), 2)).toBe('-0.87');
  });

  it('round-trips the "n/d" serialisation', () => {
    fc.assert(
      fc.property(ratArb, (a) => {
        expect(R.fromString(R.toString(a))).toEqual(a);
      }),
    );
    expect(() => R.fromString('1.5')).toThrow();
  });

  it('computes binomials and powers', () => {
    expect(R.binomial(52, 5)).toBe(2598960n);
    expect(R.binomial(4, 5)).toBe(0n);
    expect(R.pow(R.rat(5, 6), 4)).toEqual(R.rat(625, 1296));
  });
});
