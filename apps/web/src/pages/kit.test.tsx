import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { KitPage } from './kit';

describe('KitPage', () => {
  it('shows every core component', () => {
    render(
      <MemoryRouter>
        <KitPage />
      </MemoryRouter>,
    );
    for (const name of ['Buttons', 'Inputs', 'Rings', 'Game card']) {
      expect(screen.getByLabelText(name)).toBeInTheDocument();
    }
    expect(screen.getByRole('radiogroup', { name: 'Side' })).toBeInTheDocument();
  });
});
