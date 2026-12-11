import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TimerRing } from './timer-ring';

describe('TimerRing', () => {
  it('shows whole seconds left, rounding up, and never below zero', () => {
    const { rerender } = render(<TimerRing msLeft={4100} totalMs={10_000} />);
    expect(screen.getByRole('timer')).toHaveTextContent('5');
    rerender(<TimerRing msLeft={-50} totalMs={10_000} />);
    expect(screen.getByRole('timer')).toHaveTextContent('0');
  });

  it('turns amber then rose as time runs out', () => {
    const { rerender } = render(<TimerRing msLeft={8000} totalMs={10_000} />);
    expect(screen.getByRole('timer')).toHaveAttribute('data-tone', 'calm');
    rerender(<TimerRing msLeft={4000} totalMs={10_000} />);
    expect(screen.getByRole('timer')).toHaveAttribute('data-tone', 'warn');
    rerender(<TimerRing msLeft={1500} totalMs={10_000} />);
    expect(screen.getByRole('timer')).toHaveAttribute('data-tone', 'urgent');
  });
});
