/** The seven subjects (Pravir, 26 Dec 2026): six from the books, and one that mixes them. */
import type { SubjectId } from './sources';

export interface Subject {
  readonly id: SubjectId;
  readonly name: string;
  readonly blurb: string;
  /** The question it answers. */
  readonly ask: string;
  readonly instrument: string;
  readonly replay: string;
  /** Live subjects have a page at /learn/<id>. */
  readonly live: boolean;
}

export const SUBJECTS: readonly Subject[] = [
  {
    id: 'hedging',
    name: 'Hedging',
    blurb: 'From owning a risk to a hedge that teaches itself.',
    ask: 'How do I stop losing sleep?',
    instrument: 'Run a desk with costs, jumps and a worst-case button',
    replay: 'Deep Hedging: train a small network to hedge',
    live: true,
  },
  {
    id: 'volatility',
    name: 'Volatility',
    blurb: 'How bumpy the ride is, and why it stays jagged up close.',
    ask: 'How far can this move?',
    instrument: 'Bend an implied volatility surface',
    replay: 'Volatility is Rough: measure a mystery series',
    live: true,
  },
  {
    id: 'pricing',
    name: 'Pricing',
    blurb: 'What a promise about the future is worth today.',
    ask: 'What is this worth?',
    instrument: 'Price one option four ways',
    replay: 'Carr and Madan: a thousand prices at once',
    live: false,
  },
  {
    id: 'order-book',
    name: 'Order book',
    blurb: 'Where prices are made, one order at a time.',
    ask: 'Who is on the other side?',
    instrument: 'Place orders in a live book',
    replay: 'Avellaneda and Stoikov: quote and survive',
    live: false,
  },
  {
    id: 'learning-machines',
    name: 'Learning machines',
    blurb: 'Teaching a program to trade, and catching it cheating.',
    ask: 'Can a machine learn this?',
    instrument: 'Train a trader, then break it',
    replay: 'Bhatia: options at high frequency',
    live: false,
  },
  {
    id: 'crowds',
    name: 'Crowds and value',
    blurb: 'Herds, fat tails and thinking for yourself.',
    ask: 'Is everyone else wrong?',
    instrument: 'Pile up a market until it slides',
    replay: 'Morar: power laws from a sandpile',
    live: false,
  },
  {
    id: 'mixed',
    name: 'Mixed',
    blurb: 'One trade from idea to exit, using all six.',
    ask: 'Can I put it all together?',
    instrument: 'One trade, end to end',
    replay: 'Problems that need two books at once',
    live: false,
  },
];

export const subjectOf = (id: SubjectId) => SUBJECTS.find((s) => s.id === id);
