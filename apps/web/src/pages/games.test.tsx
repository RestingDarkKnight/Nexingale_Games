import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { ExploreGamesPage, GamesCatalogPage } from './games';

const at = (el: React.ReactNode) => render(<MemoryRouter>{el}</MemoryRouter>);

describe('ExploreGamesPage', () => {
  it('shows the heading, a featured game and three category sections', () => {
    at(<ExploreGamesPage />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Explore the Games' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/learn to think like a trader/)).toBeInTheDocument();
    const feat = screen.getByRole('region', { name: 'Featured game' });
    expect(within(feat).getByRole('link', { name: /Play now/ })).toHaveAttribute(
      'href',
      '/play/make_me_a_market',
    );
    for (const c of ['Quant & Mathematics', 'Trading & Markets', 'Interview Practice'])
      expect(screen.getByRole('region', { name: c })).toBeInTheDocument();
  });

  it('cards carry art, difficulty and time; planned games are not links', () => {
    at(<ExploreGamesPage />);
    const mmm = screen.getAllByRole('article', { name: 'Make Me a Market' })[0];
    if (!mmm) throw new Error('missing');
    expect(within(mmm).getByRole('img', { name: /illustration/ })).toBeInTheDocument();
    expect(within(mmm).getByRole('img', { name: 'Difficulty: Hard' })).toBeInTheDocument();
    const obw = screen.getByRole('article', { name: 'Order Book Wars' });
    expect(within(obw).getByText('Soon')).toBeInTheDocument();
    expect(within(obw).queryByRole('link')).toBeNull();
  });

  it('filters by category and search, and clears', () => {
    at(<ExploreGamesPage />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), {
      target: { value: 'interview' },
    });
    expect(screen.queryByRole('region', { name: 'Trading & Markets' })).toBeNull();
    expect(screen.getByRole('article', { name: 'Expected Value Challenges' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search games' }), {
      target: { value: 'zzz' },
    });
    expect(screen.getByText('No games match.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByRole('region', { name: 'Trading & Markets' })).toBeInTheDocument();
  });
});

describe('GamesCatalogPage', () => {
  it('lists everything in a table and filters by category card', () => {
    at(<GamesCatalogPage />);
    const rows = () => screen.getAllByRole('row').length - 1;
    const all = rows();
    expect(all).toBeGreaterThanOrEqual(16);
    fireEvent.click(screen.getByRole('button', { name: /Interview Practice/ }));
    expect(rows()).toBe(4);
  });
});
