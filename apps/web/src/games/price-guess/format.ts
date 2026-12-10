/** Rupee parsing and Indian-style formatting for Price Guess. Amounts are in paise. */

const UNITS: Record<string, number> = {
  k: 1e3,
  thousand: 1e3,
  l: 1e5,
  lac: 1e5,
  lakh: 1e5,
  lakhs: 1e5,
  cr: 1e7,
  crore: 1e7,
  crores: 1e7,
};

/** "₹1,81,000", "1.8 lakh", "2k", "0.5", "1.5 cr" → paise; null if it is not a positive amount. */
export function parseRupees(text: string): number | null {
  const t = text
    .trim()
    .toLowerCase()
    .replace(/[₹,\s]/g, '')
    .replace(/^rs\.?/, '');
  const m = /^(\d+(?:\.\d+)?|\.\d+)([a-z]*)$/.exec(t);
  if (!m) return null;
  const n = Number(m[1]);
  const unit = m[2] ? UNITS[m[2]] : 1;
  if (unit === undefined || !Number.isFinite(n)) return null;
  const paise = Math.round(n * unit * 100);
  return paise >= 1 && paise <= 1e11 ? paise : null;
}

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** ₹1,81,118 or ₹0.50. */
export function formatRupees(paise: number): string {
  const r = paise / 100;
  return `₹${Number.isInteger(r) ? inr.format(r) : r.toFixed(2)}`;
}

/** ₹1.81 lakh, ₹3.7 crore, or plain rupees below a lakh. */
export function wordsRupees(paise: number): string {
  const r = paise / 100;
  const short = (x: number) => (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2));
  if (r >= 1e7) return `₹${short(r / 1e7).replace(/\.?0+$/, '')} crore`;
  if (r >= 1e5) return `₹${short(r / 1e5).replace(/\.?0+$/, '')} lakh`;
  return formatRupees(paise);
}

/** "26% high", "spot on", "2.0× too low". */
export function describeRatio(ratio: number): string {
  if (Math.abs(ratio - 1) < 0.005) return 'spot on';
  if (ratio >= 2) return `${ratio.toFixed(1)}× too high`;
  if (ratio <= 0.5) return `${(1 / ratio).toFixed(1)}× too low`;
  return ratio > 1
    ? `${Math.round(100 * (ratio - 1))}% high`
    : `${Math.round(100 * (1 - ratio))}% low`;
}
