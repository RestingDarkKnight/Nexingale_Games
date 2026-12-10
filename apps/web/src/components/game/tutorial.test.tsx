import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GUIDE_TEXT, GUIDES } from '@/content/guides';
import { GAMES } from '@/lib/games';
import { guideSeen, ONBOARDING_KEY, resetOnboardingCache } from '@/lib/onboarding';

import { Setup } from './setup';

const game = GAMES.find((g) => g.id === 'higher_lower');
if (!game) throw new Error('missing game');
const guide = GUIDES.higher_lower;
if (!guide) throw new Error('missing guide');

const renderSetup = (onStart = vi.fn()) =>
  render(
    <MemoryRouter>
      <Setup
        game={game}
        rules={<p>Rule text</p>}
        options={null}
        summary="20 calls"
        onStart={onStart}
      />
    </MemoryRouter>,
  );

describe('first visit to a game', () => {
  beforeEach(() => {
    localStorage.removeItem(ONBOARDING_KEY);
    resetOnboardingCache();
  });

  it('shows the instructions first, then Play now starts at once and is remembered', () => {
    const onStart = vi.fn();
    renderSetup(onStart);
    for (const r of guide.rules) expect(screen.getByText(r)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Start game/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: GUIDE_TEXT.playNow }));
    expect(onStart).toHaveBeenCalledOnce();
    expect(guideSeen('higher_lower')).toBe(guide.version);
  });

  it('runs the same trial round for everyone, then starts the game', () => {
    const onStart = vi.fn();
    renderSetup(onStart);
    fireEvent.click(screen.getByRole('button', { name: GUIDE_TEXT.tryTutorial }));
    guide.tutorial.forEach((step, i) => {
      expect(screen.getByText(step.text)).toBeInTheDocument();
      if (step.kind === 'pick') {
        fireEvent.click(screen.getByRole('button', { name: step.options[step.answer] ?? '' }));
        expect(screen.getByRole('status')).toHaveTextContent(GUIDE_TEXT.right);
      }
      const last = i + 1 === guide.tutorial.length;
      fireEvent.click(
        screen.getByRole('button', { name: last ? GUIDE_TEXT.done : GUIDE_TEXT.next }),
      );
    });
    expect(onStart).toHaveBeenCalledOnce();
  });

  it('says so when a pick is wrong, and shows why', () => {
    renderSetup();
    fireEvent.click(screen.getByRole('button', { name: GUIDE_TEXT.tryTutorial }));
    const step = guide.tutorial[0];
    if (step?.kind !== 'pick') throw new Error('first step should be a pick');
    const wrong = step.options.findIndex((_, k) => k !== step.answer);
    fireEvent.click(screen.getByRole('button', { name: step.options[wrong] ?? '' }));
    expect(screen.getByRole('status')).toHaveTextContent(GUIDE_TEXT.notQuite);
    expect(screen.getByRole('status')).toHaveTextContent(step.why);
  });

  it('offers the tutorial again when the guide version goes up', () => {
    const mm = GAMES.find((g) => g.id === 'mental_math');
    const v = GUIDES.mental_math?.version ?? 0;
    if (!mm || v < 2) throw new Error('needs a guide at version 2+');
    localStorage.setItem(
      ONBOARDING_KEY,
      JSON.stringify({ guides: { mental_math: v - 1 }, tour: [] }),
    );
    resetOnboardingCache();
    render(
      <MemoryRouter>
        <Setup game={mm} rules={null} options={null} summary="" onStart={vi.fn()} />
      </MemoryRouter>,
    );
    expect(screen.getByText(GUIDE_TEXT.updated)).toBeInTheDocument();
  });
});

describe('returning player', () => {
  it('goes straight to setup, with the tutorial one tap away', () => {
    renderSetup();
    expect(screen.getByRole('button', { name: /Start game/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: GUIDE_TEXT.howToPlay }));
    expect(screen.getByText(guide.tutorial[0]?.text ?? '')).toBeInTheDocument();
  });
});

describe('number steps', () => {
  it('checks typed answers', () => {
    localStorage.removeItem(ONBOARDING_KEY);
    resetOnboardingCache();
    const mm = GAMES.find((g) => g.id === 'mental_math');
    if (!mm) throw new Error('missing');
    render(
      <MemoryRouter>
        <Setup game={mm} rules={null} options={null} summary="" onStart={vi.fn()} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: GUIDE_TEXT.tryTutorial }));
    fireEvent.change(screen.getByLabelText(GUIDE_TEXT.answerLabel), { target: { value: '100' } });
    fireEvent.click(screen.getByRole('button', { name: GUIDE_TEXT.check }));
    expect(screen.getByRole('status')).toHaveTextContent(GUIDE_TEXT.right);
  });
});
