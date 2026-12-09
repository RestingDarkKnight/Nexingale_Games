import { describe, expect, it } from 'vitest';

import { ADMIN_SECTIONS } from './sections';

describe('admin sections', () => {
  it('have unique ids', () => {
    const ids = ADMIN_SECTIONS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
