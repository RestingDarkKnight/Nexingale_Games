import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it } from 'vitest';

import type { Block } from '../course/types';
import { CourseLessonPage, ordered } from './lesson-page';

const text: Block = { kind: 'text', lines: ['a'] };
const widget: Block = { kind: 'widget', id: 'w' };
const result: Block = { kind: 'result', title: 'r', lines: ['b'] };

it('puts first what the study style asks for, and keeps the rest in order', () => {
  expect(ordered('lab', [text, result, widget])).toEqual({ lead: widget, rest: [text, result] });
  expect(ordered('proof', [text, result, widget])).toEqual({ lead: result, rest: [text, widget] });
  expect(ordered('concept', [text, widget]).rest).toEqual([text, widget]);
  expect(ordered('desk', [text]).rest).toEqual([text]);
});

it('opens a lesson under its textbook name', async () => {
  render(
    <MemoryRouter initialEntries={['/courses/probability/sets']}>
      <Routes>
        <Route path="/courses/:course/:lesson" element={<CourseLessonPage />} />
      </Routes>
    </MemoryRouter>,
  );
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Set Operations and De Morgan’s Laws' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Solved problems' })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Summary' })).toBeInTheDocument();

  const check = within(screen.getByRole('region', { name: 'Check your understanding' }));
  fireEvent.click(check.getByRole('button', { name: 'Both fail' }));
  expect(check.getByText('Not quite.')).toBeInTheDocument();
  expect(check.getByLabelText('Right answer').closest('button')).toHaveTextContent(
    'At least one fails',
  );
});
