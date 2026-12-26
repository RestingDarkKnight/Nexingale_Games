import { mentalMath, ms, rational, startSession } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MentalMathGame } from './mental-math-game';

const SEED = '33'.repeat(32);

function setup(mode: mentalMath.MentalMathMode) {
  let t = 2_000_000;
  const clock = { now: () => t, advance: (d: number) => (t += d) };
  const config = mentalMath.defaultMentalMathConfig(mode, 2);
  const first = startSession(mentalMath.mentalMath, config, SEED, ms(t)).state.question;
  return { clock, config, first };
}

/** Keys that type the canonical answer of a question. */
function keysFor(q: mentalMath.MathQuestion): string[] {
  const a = rational.fromString(q.answer);
  const s =
    q.rule.kind === 'decimal'
      ? rational.toFixed(a, q.rule.dp)
      : q.rule.kind === 'approx'
        ? rational.toFixed(a, 1)
        : a.d === 1n
          ? `${a.n}`
          : `${a.n}/${a.d}`;
  return Array.from(s);
}

describe('MentalMathGame (web)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('auto-advances as soon as the typed answer is right, from the keypad', () => {
    const { clock, config, first } = setup('sprint');
    render(
      <MentalMathGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );
    expect(screen.getByTestId('question')).toHaveTextContent(first.text);
    clock.advance(3_000);
    for (const k of keysFor(first))
      fireEvent.click(screen.getByRole('button', { name: `Key ${k}` }));
    expect(screen.getByTestId('question')).not.toHaveTextContent(first.text);
    expect(screen.getByTestId('correct')).toHaveTextContent('1');
  });

  it('takes the physical keyboard too', () => {
    const { clock, config, first } = setup('sprint');
    render(
      <MentalMathGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );
    clock.advance(3_000);
    for (const k of keysFor(first)) fireEvent.keyDown(window, { key: k });
    expect(screen.getByTestId('correct')).toHaveTextContent('1');
  });

  it('ends when the timer runs out, shows the score and reports it once', () => {
    const { clock, config } = setup('warmup');
    const onFinish = vi.fn();
    render(
      <MentalMathGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
        onFinish={onFinish}
      />,
    );
    clock.advance(config.durationMs + config.graceMs);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByRole('heading', { name: 'Time!' })).toBeInTheDocument();
    expect(screen.getByTestId('final-score')).toHaveTextContent('0');
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('test sim: a wrong submitted answer counts and moves on', () => {
    const { clock, config, first } = setup('test');
    render(
      <MentalMathGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );
    clock.advance(2_000);
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole('button', { name: 'Key 9' }));
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByTestId('wrong')).toHaveTextContent('1');
    expect(screen.getByTestId('question')).not.toHaveTextContent(first.text);
  });
});
