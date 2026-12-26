import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { resetDeskCache } from '@/desk/store';
import { EMPTY_PROGRESS, recordSession, resetProgressCache, saveProgress } from '@/lib/progress';

import { ProgressPage } from './progress';

const achievementsPanel = () => {
  render(
    <MemoryRouter>
      <ProgressPage />
    </MemoryRouter>,
  );
  return within(screen.getByRole('region', { name: 'Achievements' }));
};

describe('ProgressPage achievements', () => {
  beforeEach(() => {
    localStorage.clear();
    resetProgressCache();
    resetDeskCache();
  });

  it('shows none earned for a new player', () => {
    expect(achievementsPanel().getByText('0/11')).toBeInTheDocument();
  });

  it('shows the first ones after a daily goal', () => {
    let p = EMPTY_PROGRESS;
    for (let i = 0; i < 3; i++)
      p = recordSession(p, { gameId: 'mental_math', score: 14, quality: 1, at: new Date() });
    saveProgress(p);
    resetProgressCache();
    const panel = achievementsPanel();
    expect(panel.getByText('First round')).toBeInTheDocument();
    expect(panel.getByText('Daily goal')).toBeInTheDocument();
  });
});
