import { ms, probability, startSession } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { ProbabilityGame } from './probability-game';
import { formatExact, formatPoints } from './format';

const SEED = '42'.repeat(32);

function setup(mode: 'quick' | 'exact') {
  let t = 1_000_000;
  const clock = { now: () => t, advance: (ms: number) => (t += ms) };
  const config = probability.defaultProbabilityConfig(mode, 1);
  return { clock, config };
}

// The same seed and start time give the same round the component draws.
describe('ProbabilityGame', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('plays a quick question: shows options, grades the tapped one, then moves on', async () => {
    const { clock, config } = setup('quick');
    const round = startSession(probability.probabilityArena, config, SEED, ms(clock.now())).state;
    await render(
      <ProbabilityGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    const q0 = round.questions[0];
    if (!q0?.options) throw new Error('expected a multiple-choice question');
    expect(screen.getByText(q0.prompt)).toBeOnTheScreen();
    expect(screen.queryByTestId('feedback')).toBeNull();
    const correct = q0.options.find((o) => o.tag === 'correct');
    if (!correct) throw new Error('no correct option');
    clock.advance(5_000);
    await act(async () => fireEvent.press(screen.getByText(formatExact(correct.value))));
    expect(screen.getByTestId('feedback')).toBeOnTheScreen();
    expect(screen.getByText(/Correct/)).toBeOnTheScreen();
    expect(
      screen.getAllByText(new RegExp(`Answer: ${formatExact(q0.answer)}`)).length,
    ).toBeGreaterThan(0);
    await act(async () => fireEvent.press(screen.getByText('Next question')));
    expect(screen.getByText(round.questions[1]?.prompt ?? '?')).toBeOnTheScreen();
  });

  it('times out a question with the lazy clock', async () => {
    const { clock, config } = setup('quick');
    await render(
      <ProbabilityGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    clock.advance(config.questionMs + config.graceMs);
    await act(() => {
      jest.advanceTimersByTime(300);
      return Promise.resolve();
    });
    expect(screen.getByText(/Time is up/)).toBeOnTheScreen();
    expect(screen.getByText(/Next in 8s/)).toBeOnTheScreen();
  });

  it('exact mode: rejects an out-of-range probability, accepts the exact answer', async () => {
    const { clock, config } = setup('exact');
    const round = startSession(probability.probabilityArena, config, SEED, ms(clock.now())).state;
    await render(
      <ProbabilityGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    const input = screen.getByLabelText('Your answer');
    await act(async () => fireEvent.changeText(input, '1.5'));
    clock.advance(2_000);
    await act(async () => fireEvent.press(screen.getByText('Submit')));
    expect(screen.getByText(/between 0 and 1/)).toBeOnTheScreen();
    await act(async () => fireEvent.changeText(input, round.questions[0]?.answer ?? '?'));
    await act(async () => fireEvent.press(screen.getByText('Submit')));
    expect(screen.getByText(/Correct/)).toBeOnTheScreen();
  });

  it('shows the result screen when the round ends', async () => {
    const { clock, config } = setup('quick');
    const onPlayAgain = jest.fn();
    await render(
      <ProbabilityGame
        config={config}
        seed={SEED}
        now={clock.now}
        onExit={jest.fn()}
        onPlayAgain={onPlayAgain}
      />,
    );
    clock.advance(24 * 3_600_000);
    await act(() => {
      jest.advanceTimersByTime(300);
      return Promise.resolve();
    });
    expect(screen.getByText('Round complete')).toBeOnTheScreen();
    expect(screen.getByText(/0 correct · 0 wrong · 10 unanswered/)).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByText('Play again')));
    expect(onPlayAgain).toHaveBeenCalled();
  });
});

describe('format', () => {
  it('formats exact values and points', () => {
    expect(formatExact('6/1')).toBe('6');
    expect(formatExact('-2/3')).toBe('−2/3');
    expect(formatPoints('2/1')).toBe('+2.00');
    expect(formatPoints('-1/3')).toBe('−0.33');
    expect(formatPoints('0/1')).toBe('0.00');
  });
});
