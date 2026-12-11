import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Segmented } from './segmented';

const OPTIONS = [
  { value: 1, label: 'Easy' },
  { value: 2, label: 'Standard' },
  { value: 3, label: 'Hard' },
];

describe('Segmented', () => {
  it('is a radio group that marks the chosen option', () => {
    render(<Segmented label="Level" options={OPTIONS} value={2} onChange={vi.fn()} />);
    expect(screen.getByRole('radiogroup', { name: 'Level' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Standard' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Easy' })).not.toBeChecked();
  });

  it('reports clicks and arrow keys', async () => {
    const onChange = vi.fn();
    render(<Segmented label="Level" options={OPTIONS} value={2} onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Hard' }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    screen.getByRole('radio', { name: 'Standard' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith(1);
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(3);
  });
});
