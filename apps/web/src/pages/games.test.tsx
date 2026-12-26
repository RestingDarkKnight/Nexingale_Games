import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { resetBookmarksCache } from '@/lib/bookmarks';
import { EMPTY_PROGRESS, recordSession, resetProgressCache, saveProgress } from '@/lib/progress';

import { GamesCatalogPage, GamesPage } from './games';

const at = (el: React.ReactNode) => render(<MemoryRouter>{el}</MemoryRouter>);

describe('GamesPage', () => {
  it('shows the heading, Balloon Pop featured and the Fun Zone first', () => {
    at(<GamesPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Games' })).toBeInTheDocument();
    const feat = screen.getByRole('region', { name: 'Featured game' });
    expect(within(feat).getByRole('link', { name: /Play now/ })).toHaveAttribute(
      'href',
      '/play/balloon_pop?mode=basic',
    );
    const order = screen
      .getAllByRole('region')
      .map((r) => r.getAttribute('aria-label'))
      .filter((n) => n !== 'Featured game');
    expect(order).toEqual([
      'All games',
      'Fun Zone',
      'Quant & Mathematics',
      'Trading & Markets',
      'Daily puzzles',
      'Recent rounds',
      'Saved games',
    ]);
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.getAllByRole('heading', { name: 'Balloon Pop' })).toHaveLength(1);
  });

  it('lists each game with its time; planned games are not links', () => {
    at(<GamesPage />);
    const mmm = screen.getByRole('listitem', { name: 'Make Me a Market' });
    expect(within(mmm).getByText('3–5 min')).toBeInTheDocument();
    expect(within(mmm).getByRole('link')).toHaveAttribute('href', '/play/make_me_a_market');
    const obw = screen.getByRole('listitem', { name: 'Order Book Wars' });
    expect(within(obw).getByText('Soon')).toBeInTheDocument();
    expect(within(obw).queryByRole('link')).toBeNull();
  });

  it('shows one category at a time, keeping each game its number', () => {
    at(<GamesPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Quant' }));
    expect(screen.queryByRole('region', { name: 'Trading & Markets' })).toBeNull();
    const row = screen.getByRole('listitem', { name: 'Probability Arena' });
    expect(within(row).getByText('05')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    expect(screen.getByRole('region', { name: 'Trading & Markets' })).toBeInTheDocument();
  });
});

describe('your side of Games', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgressCache();
    resetBookmarksCache();
  });

  it('shows empty states for a new player and links the dailies', () => {
    at(<GamesPage />);
    expect(screen.getByText('Your finished rounds will show here.')).toBeInTheDocument();
    expect(screen.getByText('Save a game from its page.')).toBeInTheDocument();
    const daily = screen.getByRole('region', { name: 'Daily puzzles' });
    expect(within(daily).getByRole('link', { name: /Sudoku/ })).toHaveAttribute(
      'href',
      '/daily/sudoku',
    );
  });

  it('lists recent rounds once played', () => {
    let p = EMPTY_PROGRESS;
    for (let i = 0; i < 3; i++)
      p = recordSession(p, { gameId: 'mental_math', score: 14, quality: 1, at: new Date() });
    saveProgress(p);
    resetProgressCache();
    at(<GamesPage />);
    const recent = screen.getByRole('region', { name: 'Recent rounds' });
    expect(within(recent).getAllByText('Mental Math Blitz')).toHaveLength(3);
  });
});

describe('GamesCatalogPage', () => {
  it('lists everything in a table and filters by category card', () => {
    at(<GamesCatalogPage />);
    const rows = () => screen.getAllByRole('row').length - 1;
    const all = rows();
    expect(all).toBeGreaterThanOrEqual(12);
    fireEvent.click(screen.getByRole('button', { name: /Fun Zone/ }));
    expect(rows()).toBe(4);
    fireEvent.change(screen.getByRole('combobox', { name: 'Difficulty' }), {
      target: { value: '3' },
    });
    expect(screen.getByText('No games match.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(rows()).toBe(all);
    expect(screen.queryByRole('searchbox')).toBeNull();
  });
});
