/** Number parsing and short Indian-style words for Guesstimate answers (any unit, ₹ included). */

const UNITS: Record<string, number> = {
  k: 1e3,
  thousand: 1e3,
  l: 1e5,
  lac: 1e5,
  lakh: 1e5,
  lakhs: 1e5,
  m: 1e6,
  mn: 1e6,
  million: 1e6,
  cr: 1e7,
  crore: 1e7,
  crores: 1e7,
  b: 1e9,
  bn: 1e9,
  billion: 1e9,
  t: 1e12,
  trillion: 1e12,
};

/** "1.8 lakh", "2k", "3e9", "₹1,81,000", "45%" → number; null if not a positive amount. */
export function parseAmount(text: string): number | null {
  const t = text
    .trim()
    .toLowerCase()
    .replace(/[₹,\s%]/g, '')
    .replace(/^rs\.?/, '');
  const m = /^(\d+(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+)([a-z]*)$/.exec(t);
  if (!m) return null;
  const n = Number(m[1]);
  const unit = m[2] ? UNITS[m[2]] : 1;
  if (unit === undefined || !Number.isFinite(n)) return null;
  const v = n * unit;
  return v > 0 && v <= 1e18 ? v : null;
}

const trim = (x: number) => {
  const s = x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
};

/** 3 lakh, 1.5 crore, 2.4 lakh crore; plain below 1 lakh. */
export function words(x: number): string {
  if (x >= 1e12) return `${trim(x / 1e12)} lakh crore`;
  if (x >= 1e7) return `${trim(x / 1e7)} crore`;
  if (x >= 1e5) return `${trim(x / 1e5)} lakh`;
  if (x >= 100) return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(x);
  return trim(x);
}

/** Two significant figures, so a slider gives round answers (3,400 not 3,417.2). */
export function round2(x: number): number {
  if (x <= 0) return x;
  const p = 10 ** (Math.floor(Math.log10(x)) - 1);
  return Math.round(x / p) * p;
}
