import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { DrawerNav, TopNav } from './nav';

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <TopNav />
    </MemoryRouter>,
  );
const row = () => within(screen.getByRole('navigation', { name: 'Main' }));

describe('TopNav', () => {
  it('links the seven sections', () => {
    at('/');
    expect(
      row()
        .getAllByRole('link')
        .map((a) => [a.textContent, a.getAttribute('href')]),
    ).toEqual([
      ['Home', '/'],
      ['Subjects', '/learn'],
      ['Prep', '/prep'],
      ['Paths', '/desk'],
      ['Games', '/games'],
      ['Daily', '/daily'],
      ['Boards', '/leaderboard'],
    ]);
  });

  it.each([
    ['/', 'Home'],
    ['/learn/hedging', 'Subjects'],
    ['/prep', 'Prep'],
    ['/desk/puzzles', 'Paths'],
    ['/play/higher_lower', 'Games'],
    ['/games/list', 'Games'],
    ['/journeys/option-price', 'Home'],
  ])('marks %s as %s', (path, name) => {
    at(path);
    expect(row().getByRole('link', { current: 'page' })).toHaveTextContent(name);
  });

  it('keeps Profile and Settings under the name', async () => {
    at('/');
    const button = screen.getByRole('button', { name: /Guest, Lv 1/ });
    expect(screen.queryByRole('link', { name: 'Profile' })).toBeNull();
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/progress');
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('link', { name: 'Profile' })).toBeNull();
    expect(button).toHaveFocus();
  });

  it('closes the name menu when you click elsewhere', async () => {
    at('/');
    await userEvent.click(screen.getByRole('button', { name: /Guest/ }));
    await userEvent.click(document.body);
    expect(screen.queryByRole('link', { name: 'Settings' })).toBeNull();
  });

  it('shows the real local streak', () => {
    at('/');
    expect(screen.getByRole('link', { name: '0-day streak, 0 of 3 rounds today' })).toHaveAttribute(
      'href',
      '/progress',
    );
  });
});

describe('DrawerNav', () => {
  it('keeps learning and games in separate groups', () => {
    render(
      <MemoryRouter>
        <DrawerNav onNavigate={() => undefined} />
      </MemoryRouter>,
    );
    for (const g of ['Learn', 'Games', 'Account']) expect(screen.getByText(g)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All games' })).toHaveAttribute('href', '/games');
    expect(screen.getByRole('link', { name: 'Learning Paths' })).toHaveAttribute('href', '/desk');
  });
});
