import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { saveProgress, recordSession, EMPTY_PROGRESS } from '@/lib/progress';

import { HomePage } from './home';

const renderHome = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <HomePage />
    </MemoryRouter>,
  );

describe('HomePage', () => {
  it('opens on the Play tab with the casual games, daily puzzle first', () => {
    renderHome();
    const hub = screen.getByRole('region', { name: 'Games' });
    const cards = within(hub).getAllByRole('article');
    expect(cards).toHaveLength(5);
    expect(cards[0]).toHaveTextContent('Daily Number');
    expect(within(hub).getByRole('link', { name: /Higher or Lower/ })).toHaveAttribute(
      'href',
      '/play/higher_lower',
    );
    expect(within(hub).getByRole('link', { name: /Guesstimate/ })).toHaveAttribute(
      'href',
      '/play/guesstimate',
    );
    // Mental Math is in Play too, opening the mixed-difficulty mode.
    expect(within(hub).getByRole('link', { name: /Mental Math/ })).toHaveAttribute(
      'href',
      '/play/mental_math?mode=mix',
    );
    // Balloon Risk shows as Balloon Pop in Play and opens the basic mode.
    expect(within(hub).getByRole('link', { name: /Balloon Pop/ })).toHaveAttribute(
      'href',
      '/play/balloon_pop?mode=basic',
    );
    expect(screen.getByRole('link', { name: /Solve Daily #/ })).toBeInTheDocument();
  });

  it('switches to Prep, lists the seven GDD games, and remembers the choice', () => {
    renderHome();
    fireEvent.click(screen.getByRole('radio', { name: 'Prep' }));
    const hub = screen.getByRole('region', { name: 'Games' });
    expect(within(hub).getAllByRole('article')).toHaveLength(7);
    expect(within(hub).getByRole('link', { name: /Make Me a Market/ })).toHaveAttribute(
      'href',
      '/play/make_me_a_market',
    );
    expect(within(hub).getByRole('link', { name: /Balloon Risk/ })).toHaveAttribute(
      'href',
      '/play/balloon_pop',
    );
    expect(within(hub).getAllByText('Soon')).toHaveLength(3);
    expect(localStorage.getItem('ta.track.v1')).toBe('prep');
  });

  it('honours ?track=prep in the link', () => {
    renderAt('/?track=prep');
    expect(screen.getByRole('radio', { name: 'Prep' })).toHaveAttribute('aria-checked', 'true');
  });

  it('leads with a Today card: goal ring, streak, XP and the one next action', () => {
    renderHome();
    const today = screen.getByRole('region', { name: 'Today' });
    expect(within(today).getByText('0 of 3 rounds today')).toBeInTheDocument();
    expect(within(today).getByRole('link', { name: /Solve Daily #/ })).toHaveAttribute(
      'href',
      '/play/daily_number',
    );
  });

  it('Prep tab points the Today card at the flagship', () => {
    renderAt('/?track=prep');
    const today = screen.getByRole('region', { name: 'Today' });
    expect(within(today).getByRole('link', { name: /Make a market/ })).toHaveAttribute(
      'href',
      '/play/make_me_a_market',
    );
  });

  it('shows streak and XP from saved progress (streak needs 3 rounds a day)', () => {
    let p = EMPTY_PROGRESS;
    for (let i = 0; i < 3; i++)
      p = recordSession(p, { gameId: 'mental_math', score: 14, quality: 1, at: new Date() });
    saveProgress(p);
    renderHome();
    const today = screen.getByRole('region', { name: 'Today' });
    expect(within(today).getByText('3 of 3 rounds today')).toBeInTheDocument();
    expect(within(today).getByRole('group', { name: 'Day streak' })).toHaveTextContent('1');
    expect(within(today).getByRole('group', { name: 'XP' })).toHaveTextContent('150');
  });
});
