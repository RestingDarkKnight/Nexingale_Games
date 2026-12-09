import { ms, probability, startSession } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { formatExact, formatPoints } from './format';
import { ProbabilityGame } from './probability-game';

const SEED = '42'.repeat(32);

function setup(mode: 'quick' | 'exact') {
  let t = 1_000_000;
  const clock = { now: () => t, advance: (d: number) => (t += d) };
  return { clock, config: probability.defaultProbabilityConfig(mode, 1) };
}

const tick = () => {
  act(() => {
    vi.advanceTimersByTime(300);
  });
};

describe('ProbabilityGame (web)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('plays a quick question: grades the chosen option, explains, then moves on', () => {
    const { clock, config } = setup('quick');
    const round = startSession(probability.probabilityArena, config, SEED, ms(clock.now())).state;
    render(
      <ProbabilityGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );
    const q0 = round.questions[0];
    if (!q0?.options) throw new Error('expected a multiple-choice question');
    expect(screen.getByText(q0.prompt)).toBeInTheDocument();
    const correct = q0.options.find((o) => o.tag === 'correct');
    if (!correct) throw new Error('no correct option');
    clock.advance(5_000);
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(`^[A-D] ${formatExact(correct.value)}$`) }),
    );
    expect(screen.getByTestId('feedback')).toHaveTextContent('Correct');
    expect(screen.getByTestId('feedback')).toHaveTextContent(`Answer ${formatExact(q0.answer)}`);
    fireEvent.click(screen.getByRole('button', { name: /Next question/ }));
    expect(screen.getByText(round.questions[1]?.prompt ?? '?')).toBeInTheDocument();
  });

  it('times out a question with the lazy clock', () => {
    const { clock, config } = setup('quick');
    render(
      <ProbabilityGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );
    clock.advance(config.questionMs + config.graceMs);
    tick();
    expect(screen.getByTestId('feedback')).toHaveTextContent('Time is up');
  });

  it('exact mode: rejects an out-of-range probability, accepts the exact answer', () => {
    const { clock, config } = setup('exact');
    const round = startSession(probability.probabilityArena, config, SEED, ms(clock.now())).state;
    render(
      <ProbabilityGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={vi.fn()}
      />,
    );
    const input = screen.getByLabelText('Your answer');
    fireEvent.change(input, { target: { value: '1.5' } });
    clock.advance(2_000);
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getByText(/between 0 and 1/)).toBeInTheDocument();
    fireEvent.change(input, { target: { value: round.questions[0]?.answer ?? '?' } });
    fireEvent.submit(input);
    expect(screen.getByTestId('feedback')).toHaveTextContent('Correct');
  });

  it('shows results when the round ends and reports them once', () => {
    const { clock, config } = setup('quick');
    const onPlayAgain = vi.fn();
    const onFinish = vi.fn();
    render(
      <ProbabilityGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={vi.fn()}
        onPlayAgain={onPlayAgain}
        onFinish={onFinish}
      />,
    );
    clock.advance(24 * 3_600_000);
    tick();
    expect(screen.getByRole('heading', { name: 'Round complete' })).toBeInTheDocument();
    expect(screen.getByText(/0 correct · 0 wrong · 10 unanswered/)).toBeInTheDocument();
    expect(onFinish).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: /Play again/ }));
    expect(onPlayAgain).toHaveBeenCalled();
  });
});

describe('format', () => {
  it('formats exact values and points', () => {
    expect(formatExact('6/1')).toBe('6');
    expect(formatExact('-2/3')).toBe('−2/3');
    expect(formatPoints('2/1')).toBe('+2.00');
    expect(formatPoints('-1/3')).toBe('−0.33');
  });
});
