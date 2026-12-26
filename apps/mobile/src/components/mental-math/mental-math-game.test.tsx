import { mentalMath, ms, rational, startSession } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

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

describe('MentalMathGame', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('auto-advances as soon as the typed answer is right', async () => {
    const { clock, config, first } = setup('sprint');
    await render(
      <MentalMathGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    expect(screen.getByTestId('question')).toHaveTextContent(first.text);
    clock.advance(3_000);
    for (const k of keysFor(first)) {
      await act(async () => fireEvent.press(screen.getByLabelText(k)));
    }
    expect(screen.getByTestId('question')).not.toHaveTextContent(first.text);
    expect(screen.getByText(/1 correct/)).toBeOnTheScreen();
  });

  it('ends the round when the timer runs out and shows the score', async () => {
    const { clock, config } = setup('warmup');
    await render(
      <MentalMathGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    clock.advance(config.durationMs + config.graceMs);
    await act(() => {
      jest.advanceTimersByTime(300);
      return Promise.resolve();
    });
    expect(screen.getByText('Time!')).toBeOnTheScreen();
    expect(screen.getByTestId('final-score')).toHaveTextContent('0');
  });

  it('test sim: a wrong submitted answer counts and moves on', async () => {
    const { clock, config, first } = setup('test');
    await render(
      <MentalMathGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    clock.advance(2_000);
    await act(async () => fireEvent.press(screen.getByLabelText('9')));
    await act(async () => fireEvent.press(screen.getByLabelText('9')));
    await act(async () => fireEvent.press(screen.getByLabelText('9')));
    await act(async () => fireEvent.press(screen.getByLabelText('9')));
    await act(async () => fireEvent.press(screen.getByText('Submit')));
    expect(screen.getByText(/1 wrong/)).toBeOnTheScreen();
    expect(screen.getByTestId('question')).not.toHaveTextContent(first.text);
  });
});
