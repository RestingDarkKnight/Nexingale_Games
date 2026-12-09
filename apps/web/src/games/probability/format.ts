import { rational } from '@trading-arena/engine';

/** "161/36" → "161/36", "6/1" → "6", "-2/3" → "−2/3". */
export function formatExact(value: string): string {
  const r = rational.fromString(value);
  const s = r.d === 1n ? `${r.n}` : `${r.n}/${r.d}`;
  return s.replace(/^-/, '−');
}

/** Points with 2 decimals and an explicit sign. */
export function formatPoints(value: string): string {
  const r = rational.fromString(value);
  const s = rational.toFixed(r, 2);
  return r.n > 0n ? `+${s}` : s.replace(/^-/, '−');
}

export function formatDecimal(value: string, dp = 4): string {
  return rational.toFixed(rational.fromString(value), dp);
}

export const TOPIC_LABELS: Record<string, string> = {
  dice: 'Dice',
  complement: 'Complements',
  geometric: 'Waiting times',
  cards: 'Cards',
  bayes: 'Bayes',
  expected_value: 'Expected value',
  combinatorics: 'Counting',
  linearity: 'Linearity of expectation',
  hypergeometric: 'Hypergeometric',
  optimal_stopping: 'Optimal stopping',
  coupon_collector: 'Coupon collector',
  conditional: 'Conditional probability',
};

export const ERROR_TEXT: Record<string, string> = {
  E_SCHEMA: 'Type a number, a fraction like 5/36, or a percentage.',
  E_RANGE: 'That is out of range. A probability must be between 0 and 1.',
  E_LATE: 'Too late: time ran out for this question.',
};
