import { ms, priceGuess, startSession } from '@trading-arena/engine';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { gameById } from '@/lib/games';

import { describeRatio, formatRupees, parseRupees, wordsRupees } from './format';
import { PriceGuessGame } from './price-guess-game';

const SEED = '5d'.repeat(32);
const game = gameById('price_guess');
if (!game) throw new Error('missing game');

describe('rupee input', () => {
  it('parses plain amounts, k / lakh / crore and ₹ with Indian commas', () => {
    expect(parseRupees('15')).toBe(1500);
    expect(parseRupees('0.5')).toBe(50);
    expect(parseRupees('2.5k')).toBe(250_000);
    expect(parseRupees('1.8 lakh')).toBe(18_000_000);
    expect(parseRupees('₹1,81,118')).toBe(18_111_800);
    expect(parseRupees('Rs. 3 crore')).toBe(3_000_000_000);
    expect(parseRupees('abc')).toBeNull();
    expect(parseRupees('0')).toBeNull();
    expect(parseRupees('5 bananas')).toBeNull();
  });

  it('formats Indian style', () => {
    expect(formatRupees(18_111_800)).toBe('₹1,81,118');
    expect(formatRupees(50)).toBe('₹0.50');
    expect(wordsRupees(36_990_000)).toBe('₹3.7 lakh');
    expect(wordsRupees(3_000_000_000)).toBe('₹3 crore');
    expect(describeRatio(1.26)).toBe('26% high');
    expect(describeRatio(0.25)).toBe('4.0× too low');
  });
});

describe('PriceGuessGame (web)', () => {
  it('reveals each price with its source and totals the bill', () => {
    const cfg = priceGuess.defaultPriceGuessConfig();
    const items = startSession(priceGuess.priceGuess, cfg, SEED, ms(0)).state.items;
    const onFinish = vi.fn();
    render(
      <MemoryRouter>
        <PriceGuessGame
          game={game}
          seed={SEED}
          now={() => 1}
          onExit={vi.fn()}
          onPlayAgain={vi.fn()}
          onFinish={onFinish}
        />
      </MemoryRouter>,
    );
    for (const [i, id] of items.entries()) {
      const item = priceGuess.itemById(id);
      if (!item) throw new Error('item');
      expect(screen.getByTestId('item-name')).toHaveTextContent(item.name);
      fireEvent.change(screen.getByLabelText(/Your guess/), {
        target: { value: String(item.paise / 100) },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Guess' }));
      expect(screen.getByTestId('real-price')).toHaveTextContent(formatRupees(item.paise));
      expect(screen.getByTestId('item-points')).toHaveTextContent('+100');
      expect(screen.getByRole('link', { name: /Source, as of/ })).toHaveAttribute(
        'href',
        item.source,
      );
      fireEvent.click(
        screen.getByRole('button', {
          name: i === items.length - 1 ? /See your bill/ : /Next item/,
        }),
      );
    }
    expect(screen.getByTestId('final-points')).toBeInTheDocument();
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      points: 100 * items.length,
      bullseyes: items.length,
    });
  });
});
