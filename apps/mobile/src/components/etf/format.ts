/** Milli-units (1 = 0.001) to a price with 2 decimals. */
export function px(milli: number): string {
  return (milli / 1000).toFixed(2);
}

/** Signed money with 2 decimals and a real minus sign. */
export function money(milli: number): string {
  const v = milli / 1000;
  const s = Math.abs(v).toFixed(2);
  if (s === '0.00') return '0.00';
  return v > 0 ? `+${s}` : `−${s}`;
}

export function signedQty(q: number): string {
  if (q === 0) return '0';
  const s = Number.isInteger(q) ? String(Math.abs(q)) : Math.abs(q).toFixed(1);
  return q > 0 ? `+${s}` : `−${s}`;
}

export const ERROR_TEXT: Record<string, string> = {
  E_SIZE: 'Not enough size shown at that price this tick.',
  E_LIMIT: 'That would break a position limit (200 per stock, 100 ETF).',
  E_NO_BASKET: 'To create, you must hold the whole basket for each unit.',
  E_NO_ETF: 'To redeem, you need 10 ETF shares per unit.',
  E_STALE_TICK: 'The tick moved on before your order arrived. Prices changed: try again.',
  E_MODE: 'Package orders are off at this level: trade leg by leg.',
};
