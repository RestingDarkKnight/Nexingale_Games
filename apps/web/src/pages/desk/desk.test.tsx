import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { resetDeskCache } from '@/desk/store';
import { resetProgressCache, STORAGE_KEY } from '@/lib/progress';

import { CodeProblemPage } from './code-page';
import { DeskHome } from './desk-home';
import { LessonPage } from './learn-page';
import { PuzzlePage, PuzzlesPage } from './puzzles-page';
import { WirePage } from './wire-page';

function show(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/desk', element: <DeskHome /> },
      { path: '/desk/puzzles', element: <PuzzlesPage /> },
      { path: '/desk/puzzles/:id', element: <PuzzlePage /> },
      { path: '/desk/learn/:id', element: <LessonPage /> },
      { path: '/desk/wire', element: <WirePage /> },
      { path: '/desk/code/:id', element: <CodeProblemPage /> },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

beforeEach(() => {
  localStorage.clear();
  resetDeskCache();
  resetProgressCache();
});

describe('Desk', () => {
  it('shows four doors and the next puzzle', () => {
    show('/desk');
    for (const name of ['Puzzles', 'Learn', 'Wire', 'Code']) {
      expect(screen.getByRole('link', { name: new RegExp(`^${name},`) })).toBeInTheDocument();
    }
    expect(screen.getByText('Next up')).toBeInTheDocument();
  });

  it('lists puzzles as a three-rung ladder', () => {
    show('/desk/puzzles');
    expect(screen.getByRole('region', { name: 'Rung 1' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Rung 3' })).toBeInTheDocument();
  });

  it('solves a puzzle: wrong, then right, with points, XP and a solution', async () => {
    const user = userEvent.setup();
    show('/desk/puzzles/big-six');
    const input = screen.getByRole('textbox', { name: 'Your answer' });
    await user.type(input, '1/6');
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText('Not yet.')).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, '11/36');
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText(/Right\. \+10 pts/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Solution' })).toHaveTextContent('25 of 36');
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { xp: number };
    expect(saved.xp).toBe(50);
  });

  it('a hint halves the points; a revealed answer earns none', async () => {
    const user = userEvent.setup();
    show('/desk/puzzles/wait-for-six');
    await user.click(screen.getByRole('button', { name: /Hint/ }));
    expect(screen.getByText(/chance 1\/6/)).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Your answer' }), '6');
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText(/Right\. \+5 pts/)).toBeInTheDocument();
  });

  it('walks a lesson card by card to its check', async () => {
    const user = userEvent.setup();
    show('/desk/learn/bid-ask');
    for (let i = 0; i < 4; i++) await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.type(await screen.findByRole('textbox', { name: 'Your answer' }), '250');
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText('Right. Lesson done.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Play Make Me a Market/ })).toHaveAttribute(
      'href',
      '/play/make_me_a_market',
    );
  });

  it('runs code against the tests', async () => {
    const user = userEvent.setup();
    show('/desk/code/mid-and-spread');
    await user.click(screen.getByRole('radio', { name: 'JavaScript' }));
    const editor = screen.getByRole('textbox', { name: 'Code editor' });
    await user.clear(editor);
    await user.click(editor);
    await user.paste('function quote(b, a) { return [(a + b) / 2, a - b] }');
    await user.click(screen.getByRole('button', { name: /Run tests/ }));
    expect(await screen.findByText('All tests pass.')).toBeInTheDocument();
  });

  it('starts in Python with a Python starter, and keeps drafts per language', async () => {
    const user = userEvent.setup();
    show('/desk/code/vwap');
    expect(screen.getByRole('radio', { name: 'Python' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('textbox', { name: 'Code editor' })).toHaveValue(
      'def vwap(trades):\n    pass\n',
    );
    await user.click(screen.getByRole('radio', { name: 'JavaScript' }));
    expect(screen.getByRole('textbox', { name: 'Code editor' })).toHaveValue(
      'function vwap(trades) {\n  \n}\n',
    );
  });

  it('links every wire item to its source', () => {
    show('/desk/wire');
    expect(
      screen.getAllByRole('link', { name: /Business Today|Angel One|Flattrade/ }),
    ).toHaveLength(3);
  });
});
