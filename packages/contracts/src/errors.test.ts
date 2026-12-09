import { describe, expect, it } from 'vitest';

import { errorEnvelopeSchema, httpStatusFor } from './index';

describe('error envelope', () => {
  it('accepts a well-formed error', () => {
    const parsed = errorEnvelopeSchema.safeParse({
      error: { code: 'E_CROSSED', message: 'Bid must be below ask.', retryable: false },
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects unknown error codes', () => {
    const parsed = errorEnvelopeSchema.safeParse({
      error: { code: 'E_NOPE', message: 'x', retryable: false },
    });
    expect(parsed.success).toBe(false);
  });

  it('maps codes to HTTP statuses', () => {
    expect(httpStatusFor('E_CONSENT')).toBe(403);
    expect(httpStatusFor('E_RATE')).toBe(429);
    expect(httpStatusFor('E_INTERNAL')).toBe(500);
  });
});
