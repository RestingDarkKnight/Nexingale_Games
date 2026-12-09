/**
 * Admin areas planned in architecture/01 ADR-05 and 05 §8.
 * Scaffold only: each will call the API's /v1/admin/* endpoints, never the database directly.
 */
export interface AdminSection {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

export const ADMIN_SECTIONS: readonly AdminSection[] = [
  { id: 'flags', title: 'Integrity flags', description: 'Review flagged sessions.' },
  {
    id: 'items',
    title: 'Question items',
    description: 'Void a disputed question and replay ratings.',
  },
  { id: 'configs', title: 'Game configs', description: 'Publish immutable config versions.' },
  {
    id: 'users',
    title: 'Users and DPDP requests',
    description: 'Look up users, handle export and erasure.',
  },
];
