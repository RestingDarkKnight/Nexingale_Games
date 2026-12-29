import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { GAMES } from '@/lib/games';

import { Setup } from './setup';

describe('Setup', () => {
  it('puts Start before the folded rules on phones', () => {
    const game = GAMES.find((g) => g.id === 'higher_lower');
    if (!game) throw new Error('missing game');
    render(
      <MemoryRouter>
        <Setup
          game={game}
          rules={<p>Rule text</p>}
          options={null}
          summary="20 calls"
          onStart={vi.fn()}
        />
      </MemoryRouter>,
    );
    const start = screen.getByRole('button', { name: /Start game/ });
    const rules = screen.getByText('Rule text');
    expect(start.compareDocumentPosition(rules) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(rules.closest('details')).not.toHaveAttribute('open');
  });
});
