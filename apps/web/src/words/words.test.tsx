import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { HEDGE_STAGES } from '@/learn/hedging/stages';
import { VOL_STAGES } from '@/learn/volatility/stages';
import { JOURNEYS } from '@/journeys/catalog';
import { STAGES } from '@/journeys/option-stages';

import { GLOSSARY } from './glossary';
import {
  clean,
  findEntry,
  isWordy,
  rank,
  readDictionary,
  senseFor,
  sentenceAt,
  topicOf,
} from './lookup';
import { WordLookup } from './word-lookup';

const place = (sentence: string, word: string, path = '/') => ({
  sentence,
  at: sentence.indexOf(word),
  topic: topicOf(path),
});
const sense = (sentence: string, word: string, path?: string) => {
  const p = place(sentence, word, path);
  const e = findEntry(word, p);
  return e ? (senseFor(e, p) ?? '') : undefined;
};

describe('looking a word up', () => {
  it('explains Nexingale, differently in different places', () => {
    const at = (path: string) => sense('Welcome to Nexingale today', 'Nexingale', path);
    expect(findEntry('nexingale,', place('nexingale,', 'nexingale'))?.word).toBe('Nexingale');
    const all = [at('/'), at('/learn/hedging'), at('/learn/volatility'), at('/games')];
    expect(new Set(all).size).toBe(4);
  });

  it('finds other forms and the longer phrase around a word', () => {
    const word = (s: string, w: string) => findEntry(w, place(s, w))?.word;
    expect(word('He hedges daily', 'hedges')).toBe('hedge');
    expect(word('two volatilities', 'volatilities')).toBe('volatility');
    expect(word('The answer is implied volatility.', 'volatility')).toBe('implied volatility');
    expect(word('The volatility surface leans', 'surface')).toBe('volatility surface');
    expect(word('the kitchen table', 'kitchen')).toBeUndefined();
  });

  it('picks the meaning from the sentence', () => {
    expect(sense('Each row: one plan, 400 futures.', 'futures', '/learn/hedging')).toMatch(
      /things to come/,
    );
    expect(sense('Sell one futures contract now.', 'futures', '/learn/hedging')).toMatch(
      /exchange-traded/,
    );
    expect(sense('The bid and ask of the quote', 'ask', '/')).toMatch(/selling price/);
  });

  it('cuts sentences without breaking numbers', () => {
    const t = 'It is calm. A keep rate near 0.94 is common. Watch.';
    expect(sentenceAt(t, t.indexOf('common')).sentence).toBe('A keep rate near 0.94 is common.');
  });

  it('knows what is worth explaining', () => {
    for (const s of ['delta', 'implied volatility', 'H', 'Δ']) expect(isWordy(s), s).toBe(true);
    for (const s of ['', '42', '₹1,000', 'a whole sentence that goes on and on'])
      expect(isWordy(s), s).toBe(false);
    expect(clean(' “Hedges,” ')).toBe('hedges');
  });

  it('has clean entries whose links go to real stages', () => {
    const real = new Set([
      ...HEDGE_STAGES.map((s) => `/learn/hedging?stage=${s.id}`),
      ...VOL_STAGES.map((s) => `/learn/volatility?stage=${s.id}`),
      ...STAGES.map((s) => `/journeys/option-price?stage=${s.id}`),
      ...JOURNEYS.flatMap((j) =>
        (j.outline?.stages ?? []).map(([id]) => `/journeys/${j.id}?stage=${id}`),
      ),
      ...['hedging', 'volatility'].flatMap((x) => [
        `/learn/${x}?stage=desk`,
        `/learn/${x}?stage=replay`,
      ]),
    ]);
    const forms = new Set<string>();
    for (const e of GLOSSARY) {
      expect(e.means.length, e.word).toBeGreaterThan(15);
      expect(forms.has(clean(e.word)), e.word).toBe(false);
      forms.add(clean(e.word));
      if (e.to?.includes('stage=')) expect(real.has(e.to), e.to).toBe(true);
    }
  });

  it('puts the dictionary sense that fits the sentence first', () => {
    const got = rank(
      [
        { part: 'noun', text: 'A sloping side of a river.' },
        { part: 'noun', text: 'An institution that lends money.' },
      ],
      'The bank lends the money for a fee.',
      'bank',
    );
    expect(got[0]?.text).toMatch(/lends/);
    expect(readDictionary({ title: 'No Definitions Found' })).toEqual([]);
  });
});

describe('the button', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.getSelection()?.removeAllRanges();
  });
  const show = (text: string) => {
    render(
      <MemoryRouter initialEntries={['/learn/hedging']}>
        <p data-testid="p">{text}</p>
        <input aria-label="box" />
        <WordLookup />
      </MemoryRouter>,
    );
  };
  const select = (word: string) => {
    Range.prototype.getBoundingClientRect = () => new DOMRect(100, 100, 40, 20);
    const node = screen.getByTestId('p').firstChild;
    if (!node) throw new Error('no text');
    const at = node.textContent?.indexOf(word) ?? 0;
    const r = document.createRange();
    r.setStart(node, at);
    r.setEnd(node, at + word.length);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(r);
    fireEvent(document, new Event('selectionchange'));
  };

  it('appears on selection and opens the meaning in its place', async () => {
    show('You sold a call. Hold delta shares to match it.');
    expect(screen.queryByRole('button', { name: 'Meaning' })).toBeNull();
    select('delta');
    fireEvent.click(await screen.findByRole('button', { name: 'Meaning' }));
    const card = within(screen.getByRole('dialog'));
    expect(card.getByText(/number of shares to hold/)).toBeInTheDocument();
    expect(card.getByRole('link', { name: 'See it in action' })).toHaveAttribute(
      'href',
      '/learn/hedging?stage=delta',
    );
  });

  it('asks the dictionary only after a tap, and says so when it fails', async () => {
    const ask = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    vi.stubGlobal('fetch', ask);
    show('The kitchen is quiet.');
    select('kitchen');
    const button = await screen.findByRole('button', { name: 'Meaning' });
    expect(ask).not.toHaveBeenCalled();
    fireEvent.click(button);
    await waitFor(() => {
      expect(screen.getByText(/did not answer/)).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: 'Wiktionary' })).toBeInTheDocument();
  });
});
