import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { resetDeskCache } from '@/desk/store';
import { resetBookmarksCache } from '@/lib/bookmarks';
import { EMPTY_PROGRESS, recordSession, resetProgressCache, saveProgress } from '@/lib/progress';
import { App } from '@/App';

import { DashboardPage } from './dashboard';

const renderDash = () =>
  render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  );

describe('DashboardPage', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgressCache();
    resetDeskCache();
    resetBookmarksCache();
  });

  it('greets, leads with the journeys, and leaves games to their own section', () => {
    renderDash();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/\S/);
    const lead = screen.getByRole('region', { name: 'Journeys' });
    expect(within(lead).getByRole('link', { name: 'Coin flip to option price' })).toHaveAttribute(
      'href',
      '/journeys/option-price',
    );
    expect(screen.getByRole('region', { name: 'Next journeys' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Start from the question' })).toBeInTheDocument();
    for (const name of ['Featured game', 'Suggested games', 'Daily puzzles', 'Saved games'])
      expect(screen.queryByRole('region', { name })).toBeNull();
  });

  it('shows empty states instead of made-up numbers for a new player', () => {
    renderDash();
    const lvl = screen.getByRole('region', { name: 'Level and streak' });
    expect(within(lvl).getByText('0-day streak')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Achievements' })).getByText('0/11'));
    expect(within(screen.getByRole('region', { name: 'Your track' })).getByText(/^0\/\d+ done$/));
  });

  it('shows real progress: XP, streak and the first achievements', () => {
    let p = EMPTY_PROGRESS;
    for (let i = 0; i < 3; i++)
      p = recordSession(p, { gameId: 'mental_math', score: 14, quality: 1, at: new Date() });
    saveProgress(p);
    resetProgressCache();
    renderDash();
    const lvl = screen.getByRole('region', { name: 'Level and streak' });
    expect(within(lvl).getByText('150')).toBeInTheDocument();
    expect(within(lvl).getByText('1-day streak')).toBeInTheDocument();
    const ach = screen.getByRole('region', { name: 'Achievements' });
    expect(within(ach).getByText('First round')).toBeInTheDocument();
    expect(within(ach).getByText('Daily goal')).toBeInTheDocument();
  });

  it('searches games and Desk puzzles', () => {
    renderDash();
    fireEvent.change(screen.getByRole('searchbox', { name: /Search/ }), {
      target: { value: 'market' },
    });
    const res = screen.getByRole('region', { name: 'Search results' });
    expect(within(res).getByRole('link', { name: /Make Me a Market/ })).toHaveAttribute(
      'href',
      '/play/make_me_a_market',
    );
    fireEvent.change(screen.getByRole('searchbox', { name: /Search/ }), {
      target: { value: 'zzzz' },
    });
    expect(screen.getByText('No matches.')).toBeInTheDocument();
  });
});

describe('routes', () => {
  // The router is shared by these tests, so reset the address once, at the end.
  afterAll(() => {
    window.location.hash = '#/';
  });

  it('sends old ?track links to the Play and Prep pages', async () => {
    window.location.hash = '#/?track=prep';
    render(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Interview Prep' }),
    ).toBeInTheDocument();
  });

  it.each(['#/play', '#/?track=play'])('sends %s to Games', async (hash) => {
    window.location.hash = hash;
    render(<App />);
    await waitFor(() => {
      expect(window.location.hash).toBe('#/games');
    });
    expect(await screen.findByRole('heading', { level: 1, name: 'Games' })).toBeInTheDocument();
  });

  it('sends the old journeys page to the dashboard', async () => {
    window.location.hash = '#/journeys';
    render(<App />);
    expect(await screen.findByRole('region', { name: 'Journeys' })).toBeInTheDocument();
  });
});
