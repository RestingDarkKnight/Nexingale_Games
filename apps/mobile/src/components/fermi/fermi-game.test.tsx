import { fermi } from '@trading-arena/engine';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { FermiGame } from './fermi-game';
import { formatQty, parseMantissa } from './format';

const SEED = '4f'.repeat(32);

describe('format', () => {
  it('parses plain, comma and scientific input and rejects the rest', () => {
    expect(parseMantissa('1,64,999')).toBe(164_999);
    expect(parseMantissa('2.5e6')).toBe(2.5e6);
    expect(parseMantissa('0')).toBeNull();
    expect(parseMantissa('-3')).toBeNull();
    expect(parseMantissa('abc')).toBeNull();
    expect(formatQty(5e12)).toBe('5 × 10¹²');
    expect(formatQty(1e6)).toBe('10⁶');
    expect(formatQty(812)).toBe('812');
  });
});

describe('FermiGame', () => {
  it('point mode: answers, reveals the sourced answer, and finishes', async () => {
    const config = { ...fermi.defaultFermiConfig('point', 4), questions: 2 };
    await render(
      <FermiGame
        config={config}
        seed={SEED}
        now={() => 1_000_000}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    expect(screen.getByText('Question 1/2')).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByText('Submit')));
    expect(screen.getByText('Type a number first.')).toBeOnTheScreen();
    await act(async () => fireEvent.changeText(screen.getByLabelText('Your estimate'), '5'));
    await act(async () => fireEvent.press(screen.getByText('million')));
    expect(screen.getByText('= 5 × 10⁶')).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByText('Submit')));
    expect(screen.getByTestId('reveal')).toBeOnTheScreen();
    expect(screen.getByText(/Computed from the facts/)).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByText('Next question')));
    await act(async () => fireEvent.changeText(screen.getByLabelText('Your estimate'), '1e6'));
    await act(async () => fireEvent.press(screen.getByText('Submit')));
    await act(async () => fireEvent.press(screen.getByText('See results')));
    expect(screen.getByText('Session complete')).toBeOnTheScreen();
    expect(screen.getByTestId('score')).toBeOnTheScreen();
  });

  it('interval mode rejects a reversed range with a prompt', async () => {
    const config = { ...fermi.defaultFermiConfig('interval', 1), questions: 1 };
    await render(
      <FermiGame
        config={config}
        seed={SEED}
        now={() => 1_000_000}
        onExit={jest.fn()}
        onPlayAgain={jest.fn()}
      />,
    );
    await act(async () => fireEvent.changeText(screen.getByLabelText('Low end'), '900'));
    await act(async () => fireEvent.changeText(screen.getByLabelText('High end'), '100'));
    await act(async () => fireEvent.press(screen.getByText('Submit')));
    expect(screen.getByText(/low end is above the high end/)).toBeOnTheScreen();
    await act(async () => fireEvent.changeText(screen.getByLabelText('High end'), '1e9'));
    await act(async () => fireEvent.press(screen.getByText('Submit')));
    expect(screen.getByTestId('reveal')).toBeOnTheScreen();
    await act(async () => fireEvent.press(screen.getByText('See results')));
    expect(screen.getByTestId('calibration')).toBeOnTheScreen();
  });
});
