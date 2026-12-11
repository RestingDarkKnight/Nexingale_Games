import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { HomePage } from './home';

const renderHome = (track: 'play' | 'prep' = 'play') =>
  render(
    <MemoryRouter initialEntries={[`/${track}`]}>
      <Routes>
        <Route path="/play" element={<HomePage track="play" />} />
        <Route path="/prep" element={<HomePage track="prep" />} />
      </Routes>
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
    expect(screen.getByRole('heading', { level: 1, name: 'Play' })).toBeInTheDocument();
  });

  it('lists the seven GDD games on Prep, with no Play/Prep switch', () => {
    renderHome('prep');
    expect(screen.queryByRole('radio', { name: 'Play' })).toBeNull();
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
    expect(screen.getByRole('heading', { level: 1, name: 'Prep' })).toBeInTheDocument();
  });
});
