import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { search } from '@/lib/search';

import { LearnHubPage } from './learn-page';
import { LADDERS } from './quiz/ladders';
import { QuizPage } from './quiz/quiz-page';
import {
  EMPTY_QUIZ,
  answer,
  cleared,
  dueNow,
  finishRung,
  pointsFor,
  resetQuizCache,
  unlocked,
} from './quiz/store';
import { SOURCES, type SourceId } from './sources';
import { SourcesPage, usesOf } from './sources-page';
import { SUBJECTS } from './subjects';
import { PARTS } from './syllabus/topics';

beforeEach(() => {
  localStorage.clear();
  resetQuizCache();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});

const day = (d: number) => new Date(2027, 0, d, 12);

describe('quiz progress', () => {
  it('opens the next rung at four of five and keeps the best', () => {
    expect(unlocked(EMPTY_QUIZ, 'hedging', 0)).toBe(true);
    expect(unlocked(finishRung(EMPTY_QUIZ, 'hedging', 0, 3), 'hedging', 1)).toBe(false);
    const s = finishRung(finishRung(EMPTY_QUIZ, 'hedging', 0, 4), 'hedging', 0, 1);
    expect(unlocked(s, 'hedging', 1)).toBe(true);
    expect(cleared(s, 'hedging')).toBe(1);
    expect(cleared(s, 'volatility')).toBe(0);
  });

  it('brings a miss back after 1, 3 and 7 days, then lets it go', () => {
    let s = answer(EMPTY_QUIZ, 'h-own', false, day(1));
    expect(dueNow(s, day(1))).toEqual([]);
    expect(dueNow(s, day(2))).toEqual(['h-own']);
    s = answer(s, 'h-own', true, day(2));
    expect(dueNow(s, day(4))).toEqual([]);
    expect(dueNow(s, day(5))).toEqual(['h-own']);
    s = answer(s, 'h-own', true, day(5));
    s = answer(s, 'h-own', true, day(12));
    expect(s.missed).toEqual({});
  });

  it('pays once, and half after a hint', () => {
    expect(pointsFor(EMPTY_QUIZ, 'h-own', 10, false)).toBe(10);
    expect(pointsFor(EMPTY_QUIZ, 'h-own', 10, true)).toBe(5);
    expect(pointsFor(answer(EMPTY_QUIZ, 'h-own', true, day(1)), 'h-own', 10, false)).toBe(0);
  });
});

describe('pages', () => {
  const quiz = () =>
    render(
      <MemoryRouter initialEntries={['/learn/hedging/quiz']}>
        <Routes>
          <Route path="/learn/:subject/quiz" element={<QuizPage />} />
        </Routes>
      </MemoryRouter>,
    );

  it('plays a rung: all right opens the next one', async () => {
    const user = userEvent.setup();
    quiz();
    expect(screen.getByRole('button', { name: /Work it out/ })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Spot it/ }));
    for (const q of LADDERS.hedging[0]?.questions ?? []) {
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(q.ask);
      if (q.kind === 'choice') await user.click(screen.getByRole('button', { name: q.options[0] }));
      else {
        await user.type(screen.getByRole('textbox'), String(q.answer));
        await user.click(screen.getByRole('button', { name: 'Check' }));
      }
      expect(screen.getByText('Right.', { exact: false })).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /^(Next|Finish)$/ }));
    }
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('5 of 5');
    expect(screen.getByText('+50 points')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back to ladder' }));
    expect(screen.getByRole('button', { name: /Work it out/ })).toBeEnabled();
  });

  it('ends the boss round when the clock runs out', () => {
    vi.useFakeTimers();
    try {
      localStorage.setItem(
        'nexingale.quiz.v1',
        JSON.stringify({ best: { hedging: [5, 5, 5, 5] }, missed: {}, paid: [] }),
      );
      resetQuizCache();
      quiz();
      act(() => {
        screen.getByRole('button', { name: /Boss round/ }).click();
      });
      act(() => {
        vi.advanceTimersByTime(241_000);
      });
      expect(screen.getByText('Time is up')).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('0 of 5');
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows seven subjects, each with its courses open', () => {
    render(
      <MemoryRouter>
        <LearnHubPage />
      </MemoryRouter>,
    );
    expect(SUBJECTS).toHaveLength(7);
    expect(screen.getByRole('link', { name: 'Hedging' })).toHaveAttribute('href', '/learn/hedging');
    expect(screen.getByRole('link', { name: 'Volatility' })).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Courses by subject' })).getAllByRole('link'),
    ).toHaveLength(PARTS.filter((p) => p.n > 0 && p.shelf !== 'foundations').length);
    expect(screen.getByRole('link', { name: 'One trade, end to end' })).toHaveAttribute(
      'href',
      '/learn/mixed',
    );
    expect(screen.queryByText('Soon')).not.toBeInTheDocument();
  });

  it('lists every source once, with what it was used for', () => {
    render(
      <MemoryRouter>
        <SourcesPage />
      </MemoryRouter>,
    );
    const ids = Object.keys(SOURCES) as SourceId[];
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(ids.length);
    expect(usesOf('hull').stages.length).toBeGreaterThan(5);
  });

  it('is in search', () => {
    expect(search('volatility').some((h) => h.to === '/learn/volatility')).toBe(true);
    expect(search('gap').some((h) => h.to.startsWith('/learn/hedging'))).toBe(true);
  });
});
