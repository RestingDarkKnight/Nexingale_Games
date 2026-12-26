import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { resetDeskCache } from '@/desk/store';
import { resetBookmarksCache } from '@/lib/bookmarks';
import { resetProgressCache } from '@/lib/progress';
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

  it('leads with the journeys, and leaves games to their own section', () => {
    renderDash();
    expect(screen.getByRole('heading', { level: 1, name: 'Nexingale' })).toBeInTheDocument();
    const lead = screen.getByRole('region', { name: 'Journeys' });
    expect(
      within(lead).getByRole('link', { name: 'Open journey: Coin flip to option price' }),
    ).toHaveAttribute('href', '/journeys/option-price');
    expect(screen.getByRole('region', { name: 'Next journeys' })).toBeInTheDocument();
    const subjects = screen.getByRole('region', { name: 'Subjects' });
    expect(within(subjects).getByRole('link', { name: /^Hedging/ })).toHaveAttribute(
      'href',
      '/learn/hedging',
    );
    expect(screen.getByRole('region', { name: 'Start from the question' })).toBeInTheDocument();
    for (const name of ['Featured game', 'Suggested games', 'Daily puzzles', 'Saved games'])
      expect(screen.queryByRole('region', { name })).toBeNull();
  });

  it('counts the prep track from zero for a new player, and links the next puzzle', () => {
    renderDash();
    const track = screen.getByRole('region', { name: 'Your track' });
    expect(within(track).getByText(/^0\/\d+$/, { selector: 'p' })).toBeInTheDocument();
    expect(within(track).getByRole('link', { name: /^Puzzles/ })).toHaveAttribute(
      'href',
      '/desk/puzzles',
    );
    expect(within(track).getByRole('link', { name: /^Solve / })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/desk\/puzzles\/./),
    );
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
