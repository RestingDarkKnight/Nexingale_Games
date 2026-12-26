import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { TOUR_SECTIONS, TOUR_TEXT } from '@/content/tour';
import { markTourSeen, resetOnboardingCache, ONBOARDING_KEY } from '@/lib/onboarding';

import { SECTIONS } from './tab-bar';
import { openTour, Tour, tourSteps } from './tour';

describe('platform tour', () => {
  it('has a stop for every section in the nav, so new sections are toured', () => {
    const ids = tourSteps().map((s) => s.id);
    for (const s of SECTIONS) expect(ids).toContain(`section-${s.id}`);
    expect(Object.keys(TOUR_SECTIONS).sort()).toEqual(SECTIONS.map((s) => s.id).sort());
  });

  it('starts by itself on Home for a new device, walks every stop and is then remembered', () => {
    vi.useFakeTimers();
    localStorage.removeItem(ONBOARDING_KEY);
    resetOnboardingCache();
    render(
      <MemoryRouter initialEntries={['/']}>
        <Tour />
      </MemoryRouter>,
    );
    act(() => {
      vi.advanceTimersByTime(700);
    });
    vi.useRealTimers();
    const steps = tourSteps();
    for (const [i, s] of steps.entries()) {
      expect(screen.getByRole('heading', { name: s.title })).toBeInTheDocument();
      fireEvent.click(
        screen.getByRole('button', {
          name: i + 1 === steps.length ? TOUR_TEXT.done : TOUR_TEXT.next,
        }),
      );
    }
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      (JSON.parse(localStorage.getItem(ONBOARDING_KEY) ?? '{}') as { tour: string[] }).tour,
    ).toHaveLength(steps.length);
  });

  it('only shows stops this device has not seen (e.g. a new section)', () => {
    vi.useFakeTimers();
    const steps = tourSteps();
    markTourSeen(steps.slice(1).map((s) => s.id));
    render(
      <MemoryRouter initialEntries={['/']}>
        <Tour />
      </MemoryRouter>,
    );
    act(() => {
      vi.advanceTimersByTime(700);
    });
    vi.useRealTimers();
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
  });

  it('can be replayed from anywhere', () => {
    markTourSeen(tourSteps().map((s) => s.id));
    render(
      <MemoryRouter initialEntries={['/progress']}>
        <Tour />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    act(() => {
      openTour();
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: TOUR_TEXT.skip }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
