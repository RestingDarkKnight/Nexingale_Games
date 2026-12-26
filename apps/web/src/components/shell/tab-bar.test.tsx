import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { TabBar } from './tab-bar';

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <TabBar />
    </MemoryRouter>,
  );

describe('TabBar', () => {
  it('links Home and four sections', () => {
    at('/');
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Games' })).toHaveAttribute('href', '/games');
    expect(screen.getByRole('link', { name: 'Prep' })).toHaveAttribute('href', '/prep');
    expect(screen.getByRole('link', { name: 'Daily' })).toHaveAttribute('href', '/daily');
    expect(screen.getByRole('link', { name: 'Boards' })).toHaveAttribute('href', '/leaderboard');
  });

  it('marks Home on the dashboard and the list on /prep', () => {
    at('/');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });

  it('follows the Games and Prep pages', () => {
    at('/prep');
    expect(screen.getByRole('link', { name: 'Prep' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Games' })).not.toHaveAttribute('aria-current');
  });

  it('is hidden while a game is open', () => {
    at('/play/higher_lower');
    expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull();
  });
});
