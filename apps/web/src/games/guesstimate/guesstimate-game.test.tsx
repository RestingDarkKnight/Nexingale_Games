import { fermi, guesstimate as G, ms, priceGuess, startSession } from '@trading-arena/engine';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { gameById } from '@/lib/games';

import { parseAmount, round2, words } from './amount';
import { GT_TEXT, GuesstimateGame } from './guesstimate-game';

const SEED = '7e'.repeat(32);
const game = gameById('guesstimate');
if (!game) throw new Error('missing game');

describe('amounts', () => {
  it('parses lakh, crore, million, e-notation and ₹', () => {
    expect(parseAmount('2.5k')).toBe(2500);
    expect(parseAmount('1.8 lakh')).toBe(180_000);
    expect(parseAmount('₹1,81,000')).toBe(181_000);
    expect(parseAmount('3 crore')).toBe(30_000_000);
    expect(parseAmount('5e9')).toBe(5e9);
    expect(parseAmount('45%')).toBe(45);
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('0')).toBeNull();
  });
  it('words and rounding', () => {
    expect(words(150_000_000)).toBe('15 crore');
    expect(words(2_40_000)).toBe('2.4 lakh');
    expect(round2(34_172)).toBe(34_000);
  });
});

describe('GuesstimateGame (web)', () => {
  it('climbs all four levels with typed perfect answers, layered steps included', () => {
    const cfg = G.defaultGuesstimateConfig();
    const qs = startSession(G.guesstimate, cfg, SEED, ms(0)).state.questions;
    const onFinish = vi.fn();
    render(
      <MemoryRouter>
        <GuesstimateGame
          game={game}
          seed={SEED}
          now={() => 1}
          onExit={vi.fn()}
          onPlayAgain={vi.fn()}
          onFinish={onFinish}
        />
      </MemoryRouter>,
    );
    for (const q of qs) {
      if (q.kind === 'layered') {
        const lq = G.layeredById(q.id);
        if (!lq) throw new Error('layered');
        for (const s of lq.steps) {
          fireEvent.change(screen.getByLabelText(`${s.label}: type`), {
            target: { value: String(Math.sqrt(s.lo * s.hi)) },
          });
        }
        expect(screen.getByTestId('layered-total')).not.toHaveTextContent('…');
      } else {
        const v =
          q.kind === 'price'
            ? (priceGuess.itemById(q.id)?.paise ?? 0) / 100
            : Math.sqrt((fermi.questionById(q.id)?.lo ?? 1) * (fermi.questionById(q.id)?.hi ?? 1));
        fireEvent.change(screen.getByLabelText(`${GT_TEXT.answer}: type`), {
          target: { value: String(v) },
        });
      }
      fireEvent.click(screen.getByRole('button', { name: GT_TEXT.lock }));
      expect(screen.getByTestId('reveal-points')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: new RegExp(GT_TEXT.next) }));
    }
    expect(onFinish).toHaveBeenCalledOnce();
    expect(screen.getByTestId('final-points')).toBeInTheDocument();
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ cleared: 4, fellAt: null });
  });

  it('the slider sets an answer too', () => {
    render(
      <MemoryRouter>
        <GuesstimateGame
          game={game}
          seed={SEED}
          now={() => 1}
          onExit={vi.fn()}
          onPlayAgain={vi.fn()}
          onFinish={vi.fn()}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole('button', { name: GT_TEXT.lock })).toBeDisabled();
    fireEvent.change(screen.getByLabelText(`${GT_TEXT.answer}: slider`), {
      target: { value: '700' },
    });
    expect(screen.getByRole('button', { name: GT_TEXT.lock })).toBeEnabled();
    expect(screen.getByTestId('answer-shown')).not.toHaveTextContent('—');
  });
});
