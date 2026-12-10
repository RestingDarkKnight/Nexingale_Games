/**
 * Price Guess (Play track): guess what everyday Indian things cost. Scored on the log of the ratio,
 * so ₹20 guessed for ₹10 is as wrong as ₹2 lakh for ₹1 lakh: the same estimation skill Fermi
 * questions test, which is the "trader version" of this game.
 *
 *   points = round(100 × max(0, 1 − |log2(guess / price)|))
 *
 * Exact = 100, 10% off ≈ 86, 25% off ≈ 68 (high) or 59 (low), a factor of 2 or more = 0.
 * A guess within 10% is a "bullseye". Skill = mean points / 100.
 */
import { z } from 'zod';

import type { Rng } from '../../core/rng';
import { engineError, type GameDefinition, type GameEvent, type Step } from '../../types';
import { bandOf, PRICE_BANK, type PriceItem } from './bank';

export const PRICE_GUESS_ENGINE_VERSION = '1.0.0';

export const priceGuessConfigSchema = z
  .object({
    items: z.number().int().min(1).max(PRICE_BANK.length),
  })
  .strict();
export type PriceGuessConfig = z.infer<typeof priceGuessConfigSchema>;

export function defaultPriceGuessConfig(): PriceGuessConfig {
  return { items: 8 };
}

export const priceGuessActionSchema = z
  .object({
    type: z.literal('guess'),
    i: z.number().int().nonnegative(),
    /** Guess in paise, at least ₹0.01, at most ₹100 crore. */
    paise: z.number().int().min(1).max(1e11),
  })
  .strict();
export type PriceGuessAction = z.infer<typeof priceGuessActionSchema>;

export interface Guess {
  readonly i: number;
  readonly itemId: string;
  readonly paise: number;
  readonly price: number;
  readonly points: number;
  /** guess / price. */
  readonly ratio: number;
  readonly bullseye: boolean;
}

export interface PriceGuessState {
  readonly items: readonly string[];
  readonly guesses: readonly Guess[];
}

export interface PriceGuessView {
  readonly i: number;
  readonly total: number;
  readonly item: Omit<PriceItem, 'paise' | 'source' | 'asOf' | 'note' | 'volatile'> | null;
  /** The last guess with the full item revealed. */
  readonly last: (Guess & { readonly item: PriceItem }) | null;
  readonly points: number;
  readonly done: boolean;
}

export interface PriceGuessResult {
  readonly points: number;
  readonly meanPoints: number;
  readonly skill: number;
  readonly bullseyes: number;
  /** Mean |log10(guess / price)|: 0.1 ≈ off by 26% on average. */
  readonly meanLogError: number;
  /** Share of guesses above the price; 0.5 = no bias. */
  readonly overShare: number;
  readonly guesses: readonly (Guess & { readonly item: PriceItem })[];
}

export function pointsFor(guessPaise: number, pricePaise: number): number {
  const e = Math.abs(Math.log2(guessPaise / pricePaise));
  return Math.round(100 * Math.max(0, 1 - e));
}

export const isBullseye = (guess: number, price: number): boolean =>
  Math.abs(Math.log(guess / price)) <= Math.log(1.1) + 1e-12;

const byId = new Map(PRICE_BANK.map((it) => [it.id, it]));
export const itemById = (id: string): PriceItem | undefined => byId.get(id);

/** Picks `n` distinct items, cycling the three price bands so every round mixes cheap and dear. */
export function pickItems(rng: Rng, n: number): string[] {
  const bands: string[][] = [[], [], []];
  for (const it of rng.shuffle('items', PRICE_BANK)) bands[bandOf(it.paise)]?.push(it.id);
  const out: string[] = [];
  const start = rng.below('items', 3);
  for (let k = 0; out.length < n; k++) {
    const band = bands[(start + k) % 3];
    const id = band?.shift();
    if (id !== undefined) out.push(id);
    if (bands.every((b) => b.length === 0)) break;
  }
  return out;
}

export const priceGuess: GameDefinition<
  PriceGuessConfig,
  PriceGuessState,
  PriceGuessAction,
  PriceGuessView,
  PriceGuessResult
> = {
  id: 'price_guess',
  engineVersion: PRICE_GUESS_ENGINE_VERSION,
  configSchema: priceGuessConfigSchema,
  actionSchema: priceGuessActionSchema,

  init(cfg, rng) {
    return { items: pickItems(rng, cfg.items), guesses: [] };
  },

  nextDeadline: () => null,
  onDeadline: (_cfg, s) => ({ state: s, events: [] }),

  validate(_cfg, s, a) {
    if (s.guesses.length >= s.items.length) return engineError('E_PHASE', 'round is over');
    if (a.i !== s.guesses.length)
      return engineError('E_STALE', `current item is ${s.guesses.length}`);
    return null;
  },

  apply(_cfg, s, a): Step<PriceGuessState> {
    const id = s.items[a.i];
    const item = id === undefined ? undefined : itemById(id);
    if (!item) throw new Error('price_guess: unknown item');
    const g: Guess = {
      i: a.i,
      itemId: item.id,
      paise: a.paise,
      price: item.paise,
      points: pointsFor(a.paise, item.paise),
      ratio: a.paise / item.paise,
      bullseye: isBullseye(a.paise, item.paise),
    };
    const events: GameEvent[] = [{ type: 'guessed', i: a.i, points: g.points } as GameEvent];
    return { state: { ...s, guesses: [...s.guesses, g] }, events };
  },

  isTerminal: (s) => s.guesses.length >= s.items.length,

  view(_cfg, s) {
    const i = s.guesses.length;
    const id = s.items[i];
    const it = id === undefined ? undefined : itemById(id);
    const last = s.guesses.at(-1);
    const lastItem = last ? itemById(last.itemId) : undefined;
    return {
      i,
      total: s.items.length,
      item: it ? { id: it.id, name: it.name, detail: it.detail, category: it.category } : null,
      last: last && lastItem ? { ...last, item: lastItem } : null,
      points: s.guesses.reduce((n, g) => n + g.points, 0),
      done: i >= s.items.length,
    };
  },

  score(_cfg, s) {
    const n = s.guesses.length || 1;
    const points = s.guesses.reduce((t, g) => t + g.points, 0);
    const guesses = s.guesses.flatMap((g) => {
      const item = itemById(g.itemId);
      return item ? [{ ...g, item }] : [];
    });
    return {
      points,
      meanPoints: points / n,
      skill: points / (100 * n),
      bullseyes: s.guesses.filter((g) => g.bullseye).length,
      meanLogError: s.guesses.reduce((t, g) => t + Math.abs(Math.log10(g.ratio)), 0) / n,
      overShare: s.guesses.filter((g) => g.ratio > 1).length / n,
      guesses,
    };
  },
};
