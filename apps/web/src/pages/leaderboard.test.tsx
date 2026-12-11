import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { EMPTY_PROGRESS, recordSession, saveProgress } from '@/lib/progress';

import { LeaderboardPage } from './leaderboard';

describe('LeaderboardPage', () => {
  it('shows your best rounds for the chosen game and an empty state for others', () => {
    let p = EMPTY_PROGRESS;
    for (const score of [3, 9, 5])
      p = recordSession(p, { gameId: 'higher_lower', score, quality: 0.5, at: new Date() });
    saveProgress(p);
    render(
      <MemoryRouter initialEntries={['/leaderboard?game=higher_lower']}>
        <LeaderboardPage />
      </MemoryRouter>,
    );
    const rows = within(screen.getByTestId('board')).getAllByRole('listitem');
    expect(rows.map((r) => r.textContent.match(/(\d+)$/)?.[1])).toEqual(['9', '5', '3']);
    fireEvent.click(screen.getByRole('radio', { name: 'Guesstimate' }));
    expect(screen.getByText(/No rounds this week/)).toBeInTheDocument();
  });
});
