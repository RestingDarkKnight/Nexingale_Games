import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import { loadOracleFixture } from '../../test/fixtures';
import {
  acceptMentalMath,
  acceptProbability,
  parseAnswer,
  type MentalMathAnswerKind,
} from './parse';
import { fromString, rat, toFixed, toString } from './rational';

interface ParserFixture {
  parse: { input: string; value: string | null }[];
  mental_math_accept: {
    kind: 'exact' | 'decimal' | 'approx';
    truth: string;
    input: string;
    accept: boolean;
    dp?: number;
    tol?: string;
  }[];
  probability_accept: { truth: string; input: string; accept: boolean }[];
}
const fx = loadOracleFixture<ParserFixture>('parser.json');

describe('parseAnswer (oracle differential)', () => {
  it.each(fx.parse)('parses %j like the oracle', ({ input, value }) => {
    const v = parseAnswer(input);
    expect(v === null ? null : toString(v)).toBe(value);
  });

  it('round-trips canonical forms of any rational (fraction, decimal, percent)', () => {
    fc.assert(
      fc.property(
        fc.bigInt({ min: -(10n ** 9n), max: 10n ** 9n }),
        fc.integer({ min: 0, max: 6 }),
        (n, dp) => {
          const x = rat(n, 10n ** BigInt(dp));
          expect(parseAnswer(`${x.n}/${x.d}`)).toEqual(x);
          expect(parseAnswer(toFixed(x, dp))).toEqual(x);
          expect(parseAnswer(`${toFixed(rat(x.n * 100n, x.d), dp)}%`)).toEqual(x);
        },
      ),
    );
  });
});

describe('acceptance rules (oracle differential)', () => {
  it('Mental Math exact / decimal / approx cases', () => {
    for (const c of fx.mental_math_accept) {
      const rule: MentalMathAnswerKind =
        c.kind === 'exact'
          ? { kind: 'exact' }
          : c.kind === 'decimal'
            ? { kind: 'decimal', dp: c.dp ?? 0 }
            : { kind: 'approx', tol: fromString(c.tol ?? '0/1') };
      expect({ ...c, got: acceptMentalMath(fromString(c.truth), c.input, rule) }).toEqual({
        ...c,
        got: c.accept,
      });
    }
  });

  it(`Probability Arena numeric equivalence (${fx.probability_accept.length} cases)`, () => {
    for (const c of fx.probability_accept) {
      expect({ ...c, got: acceptProbability(fromString(c.truth), c.input) }).toEqual({
        ...c,
        got: c.accept,
      });
    }
  });

  it('GDD 02 §6 worked example for 2/13', () => {
    const t = rat(2, 13);
    for (const ok of ['2/13', '4/26', '0.154', '0.1538', '15.38%'])
      expect(acceptProbability(t, ok)).toBe(true);
    for (const bad of ['0.15', '15%', '0.153']) expect(acceptProbability(t, bad)).toBe(false);
  });
});
