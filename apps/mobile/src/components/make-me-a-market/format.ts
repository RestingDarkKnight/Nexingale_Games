import { market } from '@trading-arena/engine';

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['♠', '♥', '♦', '♣'];

/** Deck index → "K♠". */
export function cardLabel(index: number): string {
  return `${RANKS[market.cardValue(index) - 1] ?? '?'}${SUITS[market.cardSuit(index)] ?? ''}`;
}

export const isRed = (index: number) =>
  market.cardSuit(index) === 1 || market.cardSuit(index) === 2;

/** Price with one decimal only when needed: 35, 30.5. */
export function px(x: number): string {
  return Number.isInteger(x) ? String(x) : x.toFixed(1);
}

/** Signed money: +2.50, −1.25, 0.00. */
export function signed(x: number, dp = 2): string {
  const r = Math.round(x * 10 ** dp) / 10 ** dp;
  if (r === 0) return (0).toFixed(dp);
  return r > 0 ? `+${r.toFixed(dp)}` : `−${Math.abs(r).toFixed(dp)}`;
}

export function percent(x: number): string {
  return `${Math.round(x * 100)}%`;
}

export const ERROR_TEXT: Record<string, string> = {
  E_TICK: 'Prices move in steps of 0.5.',
  E_CROSSED: 'Your bid must be below your ask.',
  E_TOO_WIDE: 'That spread is wider than this round allows.',
  E_RANGE: 'Price out of range.',
  E_RATE: 'Slow down: too many changes in one second.',
  E_LATE: 'Too late: the round closed.',
  E_NO_QUOTE: 'Set a bid and an ask first.',
};

/** One tape line from the player's side. */
export function arrivalText(a: { outcome: 'buy' | 'sell' | 'pass'; price: number | null }): string {
  if (a.outcome === 'buy') return `bought from you at ${px(a.price ?? 0)} (you sold)`;
  if (a.outcome === 'sell') return `sold to you at ${px(a.price ?? 0)} (you bought)`;
  return 'passed';
}
