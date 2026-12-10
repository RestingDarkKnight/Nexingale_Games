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
  it('links the five sections', () => {
    at('/');
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Play' })).toHaveAttribute('href', '/?track=play');
    expect(screen.getByRole('link', { name: 'Prep' })).toHaveAttribute('href', '/?track=prep');
    expect(screen.getByRole('link', { name: 'Daily' })).toHaveAttribute(
      'href',
      '/play/daily_number',
    );
    expect(screen.getByRole('link', { name: 'Boards' })).toHaveAttribute('href', '/leaderboard');
    expect(screen.getByRole('link', { name: 'Me' })).toHaveAttribute('href', '/progress');
  });

  it('marks the current section, using the saved track on the home page', () => {
    localStorage.setItem('ta.track.v1', 'prep');
    at('/');
    expect(screen.getByRole('link', { name: 'Prep' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Play' })).not.toHaveAttribute('aria-current');
  });

  it('follows ?track and the progress page', () => {
    at('/?track=play');
    expect(screen.getByRole('link', { name: 'Play' })).toHaveAttribute('aria-current', 'page');
  });

  it('is hidden while a game is open', () => {
    at('/play/higher_lower');
    expect(screen.queryByRole('navigation', { name: 'Sections' })).toBeNull();
  });
});
