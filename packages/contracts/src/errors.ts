import { z } from 'zod';

/** Error codes from architecture/05_API_CONTRACTS.md §1, with their HTTP status. */
export const ERROR_HTTP_STATUS = {
  E_SCHEMA: 400,
  E_TICK: 400,
  E_CROSSED: 400,
  E_TOO_WIDE: 400,
  E_RANGE: 400,
  E_ONE_SIDED: 400,
  E_STALE_Q: 400,
  E_ALREADY_ANSWERED: 400,
  E_AUTH: 401,
  E_CONSENT: 403,
  E_ENTITLEMENT: 403,
  E_FORBIDDEN: 403,
  E_NOT_FOUND: 404,
  E_SESSION: 404,
  E_STATE: 409,
  E_SEQ: 409,
  E_PHASE: 409,
  E_SESSION_LOCKED: 409,
  E_LATE: 409,
  E_STALE: 409,
  E_CAP: 409,
  E_UPGRADE_REQUIRED: 426,
  E_RATE: 429,
  E_LIMIT: 429,
  E_INTERNAL: 500,
} as const;

export type ErrorCode = keyof typeof ERROR_HTTP_STATUS;

const errorCodes = Object.keys(ERROR_HTTP_STATUS) as [ErrorCode, ...ErrorCode[]];

export const errorCodeSchema = z.enum(errorCodes);

/** The single error envelope every API error uses. */
export const errorEnvelopeSchema = z.object({
  error: z.object({
    code: errorCodeSchema,
    message: z.string().min(1),
    retryable: z.boolean(),
    details: z.record(z.string(), z.unknown()).optional(),
  }),
});

export type ErrorEnvelope = z.infer<typeof errorEnvelopeSchema>;

export function httpStatusFor(code: ErrorCode): number {
  return ERROR_HTTP_STATUS[code];
}
