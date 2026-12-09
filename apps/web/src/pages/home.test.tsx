import { render, screen, within } from '@testing-library/react';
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

describe('HomePage', () => {
  it('lists all seven games and links the MVP ones and Balloon Risk into the arena', () => {
    renderHome();
    const hub = screen.getByRole('region', { name: 'Games' });
    expect(within(hub).getAllByRole('article')).toHaveLength(7);
    expect(within(hub).getByRole('link', { name: /Make Me a Market/ })).toHaveAttribute(
      'href',
      '/play/make_me_a_market',
    );
    expect(within(hub).getByRole('link', { name: /Probability Arena/ })).toBeInTheDocument();
    expect(within(hub).getByRole('link', { name: /Mental Math Blitz/ })).toBeInTheDocument();
    expect(within(hub).getByRole('link', { name: /Balloon Risk/ })).toHaveAttribute(
      'href',
      '/play/balloon_pop',
    );
    expect(within(hub).getAllByText('Coming to the arena')).toHaveLength(3);
  });

  it('shows the desk stats from saved progress', () => {
    saveProgress(
      recordSession(EMPTY_PROGRESS, {
        gameId: 'mental_math',
        score: 14,
        quality: 1,
        at: new Date(),
      }),
    );
    renderHome();
    const desk = screen.getByRole('region', { name: 'Your desk' });
    expect(within(desk).getByRole('group', { name: 'Sessions' })).toHaveTextContent('1');
    expect(within(desk).getByRole('group', { name: 'Day streak' })).toHaveTextContent('1');
    expect(within(desk).getByRole('group', { name: 'XP' })).toHaveTextContent('50');
  });
});
