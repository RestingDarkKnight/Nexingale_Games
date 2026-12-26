import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { BlackScholesPage } from '../black-scholes/page';
import { BLACK_SCHOLES } from '../black-scholes/course';
import { FREE_COURSES, LECTURES, lecturesFor } from './lectures';
import { TOPICS } from './topics';

describe('free lectures', () => {
  it('belong to real topics, three at most, without repeats', () => {
    const topics = new Set(TOPICS.map((t) => t.n));
    for (const [n, list] of Object.entries(LECTURES)) {
      expect(topics, n).toContain(n);
      expect(list.length, n).toBeLessThanOrEqual(3);
      expect(new Set(list.map((l) => l.url + l.title)).size, n).toBe(list.length);
      for (const l of list) expect(l.url, n).toMatch(/^https:\/\//);
    }
  });

  it('use every listed course', () => {
    const used = new Set(Object.values(LECTURES).flatMap((l) => l.map((x) => x.course)));
    expect([...used].sort()).toEqual(Object.keys(FREE_COURSES).sort());
  });

  it('are found from the printed topic name', () => {
    expect(lecturesFor('contracts', '9.7 Options from zero')).toBe(LECTURES['9.7']);
    expect(lecturesFor('mixed', 'The idea')).toEqual([]);
  });

  it('show at the end of a section', () => {
    const id = BLACK_SCHOLES.parts[0]?.sections[0]?.id ?? '';
    render(
      <MemoryRouter initialEntries={[`/learn/black-scholes/${id}`]}>
        <Routes>
          <Route path="/learn/black-scholes/:section" element={<BlackScholesPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: /How to Derive the Black-Scholes Equation/ }),
    ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=iMSUU_emIDQ');
  });
});
