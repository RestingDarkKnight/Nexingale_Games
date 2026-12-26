const SUP: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

/** 3 significant figures; plain below 10,000, else m × 10^k. */
export function formatQty(x: number): string {
  if (!Number.isFinite(x) || x <= 0) return '—';
  if (x >= 1e-2 && x < 1e4) return String(Number(x.toPrecision(3)));
  const k = Math.floor(Math.log10(x));
  const m = Number((x / 10 ** k).toPrecision(3));
  const exp = Array.from(String(k))
    .map((c) => SUP[c] ?? c)
    .join('');
  return m === 1 ? `10${exp}` : `${String(m)} × 10${exp}`;
}

export const UNITS: readonly { label: string; factor: number }[] = [
  { label: '×1', factor: 1 },
  { label: 'thousand', factor: 1e3 },
  { label: 'lakh', factor: 1e5 },
  { label: 'million', factor: 1e6 },
  { label: 'crore', factor: 1e7 },
  { label: 'billion', factor: 1e9 },
  { label: 'trillion', factor: 1e12 },
];

/**
 * Parses the mantissa box: plain numbers with optional commas, or scientific (5e12).
 * Returns null for anything else, so the UI can prompt instead of guessing.
 */
export function parseMantissa(raw: string): number | null {
  const s = raw.replace(/[,\s_]/g, '');
  if (!/^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d{1,2})?$/.test(s)) return null;
  const v = Number(s);
  return Number.isFinite(v) && v > 0 ? v : null;
}
