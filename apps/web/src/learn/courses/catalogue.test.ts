import { describe, expect, it } from 'vitest';

import { placed, type Course } from '../course/types';
import { CATALOGUE, lessonsOf, TRACKS } from './catalogue';
import { EXERCISES } from './counts';

const files = import.meta.glob('../*/course.ts', { eager: true });
const courses = Object.values(files)
  .flatMap((m) => Object.values(m as Record<string, unknown>))
  .filter((c): c is Course => typeof c === 'object' && c !== null && 'parts' in c);

describe('the course catalogue', () => {
  it('places every section exactly once', () => {
    const built = courses.flatMap((c) => placed(c).map((p) => `${c.id}/${p.section.id}`)).sort();
    expect(
      CATALOGUE.flatMap(lessonsOf)
        .map((l) => l.ref)
        .sort(),
    ).toEqual(built);
  });
  it('gives every lesson its own name and every course a track', () => {
    for (const c of CATALOGUE) {
      const names = lessonsOf(c).map((l) => l.title);
      expect(new Set(names).size).toBe(names.length);
      expect(TRACKS).toContain(c.track);
      const slugs = lessonsOf(c).map((l) => l.ref.split('/')[1]);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });
  it('counts the solved problems right', () => {
    const size = new Map<string, number>(
      courses.flatMap((c) =>
        placed(c).map((p) => [`${c.id}/${p.section.id}`, p.section.problems.length] as const),
      ),
    );
    for (const c of CATALOGUE)
      expect(EXERCISES[c.id]).toBe(lessonsOf(c).reduce((a, l) => a + (size.get(l.ref) ?? 0), 0));
  });
});
