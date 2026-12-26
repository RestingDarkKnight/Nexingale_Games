import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { PUZZLES } from '@/desk/puzzles';
import { DESK_KEY } from '@/desk/store';
import { RESEARCH_KEY } from '@/research/store';

import { PrepPage } from './prep-home';
import { PaperPage, ResearchPage } from './research-page';
import { RoleTrackPage } from './track-page';

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/prep" element={<PrepPage />} />
        <Route path="/prep/tracks/:role" element={<RoleTrackPage />} />
        <Route path="/prep/research" element={<ResearchPage />} />
        <Route path="/prep/research/:id" element={<PaperPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('Prep hub', () => {
  it('shows three role tracks, the Research Lab and the question library, with no search', () => {
    at('/prep');
    expect(screen.getByRole('heading', { level: 1, name: 'Interview Prep' })).toBeInTheDocument();
    const tracks = screen.getByRole('region', { name: 'Role tracks' });
    for (const n of ['Quant Trader', 'Quant Researcher', 'Quant Developer'])
      expect(within(tracks).getByRole('link', { name: new RegExp(n) })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Research Lab/ })).toHaveAttribute(
      'href',
      '/prep/research',
    );
    expect(screen.getByText(`0/${PUZZLES.length} solved`)).toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).toBeNull();
  });

  it('filters the question library by collection and status', () => {
    localStorage.setItem(
      DESK_KEY,
      JSON.stringify({ puzzles: { 'big-six': 'solved' }, lessons: {}, code: {}, drafts: {} }),
    );
    at('/prep');
    const lib = screen.getByRole('region', { name: 'Question library' });
    const rows = () => within(lib).getAllByRole('row').length - 1;
    const all = rows();
    expect(all).toBe(PUZZLES.length);
    fireEvent.click(within(lib).getByRole('button', { name: /Warm-ups/ }));
    expect(rows()).toBeLessThan(all);
    fireEvent.change(within(lib).getByRole('combobox', { name: 'Status' }), {
      target: { value: 'solved' },
    });
    expect(rows()).toBe(1);
    expect(within(lib).getByRole('link', { name: 'Big six' })).toHaveAttribute(
      'href',
      '/desk/puzzles/big-six',
    );
  });
});

describe('Role track page', () => {
  it('lists modules with real progress', () => {
    localStorage.setItem(
      DESK_KEY,
      JSON.stringify({ puzzles: {}, lessons: { 'expected-value': true }, code: {}, drafts: {} }),
    );
    at('/prep/tracks/trader');
    expect(screen.getByRole('heading', { level: 1, name: 'Quant Trader' })).toBeInTheDocument();
    const ev = screen.getByRole('region', { name: 'Expected value' });
    expect(within(ev).getByRole('link', { name: /Expected value/ })).toHaveAttribute(
      'href',
      '/desk/learn/expected-value',
    );
    expect(within(ev).getByText('Done')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Risk and sizing' })).getByRole('link', {
        name: /Trader Mode/,
      }),
    ).toHaveAttribute('href', '/play/balloon_pop?mode=trader');
  });

  it('handles an unknown track', () => {
    at('/prep/tracks/nope');
    expect(screen.getByText('That track is not here.')).toBeInTheDocument();
  });
});

describe('Research Lab', () => {
  it('lists breakdowns, the reading list and the bookshelf', () => {
    at('/prep/research');
    expect(screen.getByRole('heading', { level: 1, name: 'Research Lab' })).toBeInTheDocument();
    const b = screen.getByRole('region', { name: 'Breakdowns' });
    expect(within(b).getAllByRole('article')).toHaveLength(8);
    expect(screen.getByRole('region', { name: 'Bookshelf' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Topic' }), {
      target: { value: 'volatility' },
    });
    expect(within(b).getAllByRole('article')).toHaveLength(2);
  });

  it('checks an answer and remembers it', () => {
    at('/prep/research/avellaneda-stoikov');
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /High-frequency trading in a limit order book/,
      }),
    ).toBeInTheDocument();
    const c1 = screen.getByRole('region', { name: 'Check 1' });
    const input = within(c1).getByRole('textbox');
    fireEvent.change(input, { target: { value: '100' } });
    fireEvent.click(within(c1).getByRole('button', { name: 'Check' }));
    expect(within(c1).getByText('Not yet.')).toBeInTheDocument();
    fireEvent.change(input, { target: { value: '99.2' } });
    fireEvent.click(within(c1).getByRole('button', { name: 'Check' }));
    expect(within(c1).getByText('Right.')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(RESEARCH_KEY) ?? '{}')).toEqual({
      solved: { 'avellaneda-stoikov': [0] },
    });
  });
});
