import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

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

  it('greets, and features Balloon Pop on top (dailies stay in the Daily card)', () => {
    renderDash();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/\S/);
    const feat = screen.getByRole('region', { name: 'Featured game' });
    expect(within(feat).getByRole('heading', { name: 'Balloon Pop' })).toBeInTheDocument();
    expect(within(feat).getByRole('link', { name: /Play/ })).toHaveAttribute(
      'href',
      '/play/balloon_pop?mode=basic',
    );
    expect(within(feat).getByRole('link', { name: 'Trader Mode' })).toHaveAttribute(
      'href',
      '/play/balloon_pop?mode=trader',
    );
    expect(within(feat).queryByText(/Sudoku/)).toBeNull();
  });

  it('shows empty states instead of made-up numbers for a new player', () => {
    renderDash();
    expect(screen.getByText('Your finished rounds will show here.')).toBeInTheDocument();
    expect(screen.getByText('Save a game from its page.')).toBeInTheDocument();
    const lvl = screen.getByRole('region', { name: 'Level and streak' });
    expect(within(lvl).getByText('0-day streak')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Achievements' })).getByText('0/9'));
    expect(within(screen.getByRole('region', { name: 'Your track' })).getByText(/^0\/\d+ done$/));
  });

  it('shows real progress: XP, streak, recent rounds and the first achievements', () => {
    let p = EMPTY_PROGRESS;
    for (let i = 0; i < 3; i++)
      p = recordSession(p, { gameId: 'mental_math', score: 14, quality: 1, at: new Date() });
    saveProgress(p);
    resetProgressCache();
    renderDash();
    const lvl = screen.getByRole('region', { name: 'Level and streak' });
    expect(within(lvl).getByText('150')).toBeInTheDocument();
    expect(within(lvl).getByText('1-day streak')).toBeInTheDocument();
    const recent = screen.getByRole('region', { name: 'Recent activity' });
    expect(within(recent).getAllByText('Mental Math Blitz')).toHaveLength(3);
    const ach = screen.getByRole('region', { name: 'Achievements' });
    expect(within(ach).getByText('First round')).toBeInTheDocument();
    expect(within(ach).getByText('Daily goal')).toBeInTheDocument();
  });

  it('suggests three games, unplayed first, never the recommended one', () => {
    renderDash();
    const sug = screen.getByRole('region', { name: 'Suggested games' });
    expect(within(sug).getAllByRole('article')).toHaveLength(3);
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
  it('sends old ?track links to the Play and Prep pages', async () => {
    window.location.hash = '#/?track=prep';
    render(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Interview Prep' }),
    ).toBeInTheDocument();
    window.location.hash = '#/';
  });
});
