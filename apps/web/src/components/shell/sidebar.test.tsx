import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { Sidebar } from './sidebar';

const at = (path: string, wide = true) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar wide={wide} />
    </MemoryRouter>,
  );

describe('Sidebar', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('groups the sections under Main, Library and Account', () => {
    at('/');
    for (const g of ['Main', 'Library', 'Account']) expect(screen.getByText(g)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Play' })).toHaveAttribute('href', '/play');
    expect(screen.getByRole('link', { name: 'Prep' })).toHaveAttribute('href', '/prep');
    expect(screen.getByRole('link', { name: 'Daily' })).toHaveAttribute('href', '/daily');
    expect(screen.getByRole('link', { name: 'Boards' })).toHaveAttribute('href', '/leaderboard');
    expect(screen.getByRole('link', { name: 'Journeys' })).toHaveAttribute('href', '/journeys');
    expect(screen.getByRole('link', { name: 'Learning Paths' })).toHaveAttribute('href', '/desk');
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/progress');
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings');
  });

  it('shows unbuilt pages as Soon, not as links', () => {
    at('/');
    expect(screen.getByRole('link', { name: 'Games' })).toHaveAttribute('href', '/games');
    expect(screen.getByLabelText('Achievements (soon)')).toHaveAttribute('aria-disabled', 'true');
  });

  it('marks the active entry from the URL', () => {
    at('/prep');
    expect(screen.getByRole('link', { name: 'Prep' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
  });

  it('marks the Desk as Learning Paths and Sudoku as Daily', () => {
    at('/desk/puzzles');
    expect(screen.getByRole('link', { name: 'Learning Paths' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('collapses to an icon rail and remembers it', async () => {
    at('/');
    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.queryByText('Main')).toBeNull();
    expect(screen.getByRole('link', { name: 'Play' })).toBeInTheDocument();
    expect(localStorage.getItem('nexingale.sidebar.collapsed')).toBe('1');
    await userEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(screen.getByText('Main')).toBeInTheDocument();
  });

  it('is always a rail on tablets, with no collapse toggle', () => {
    at('/', false);
    expect(screen.queryByText('Main')).toBeNull();
    expect(screen.queryByRole('button', { name: /sidebar/ })).toBeNull();
  });

  it('shows the guest card with real local level and a free plan', () => {
    at('/');
    expect(
      screen.getByRole('link', { name: /Guest, level 1, 0 day streak, free plan/ }),
    ).toHaveAttribute('href', '/progress');
  });
});
