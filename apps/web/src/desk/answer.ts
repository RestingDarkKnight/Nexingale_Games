/** Reads a typed answer: "0.25", "1/4", "25%", "₹1,200", "-200". Returns NaN when it is not a number. */
export function parseAnswer(raw: string): number {
  const s = raw
    .trim()
    .replace(/[₹,\s]/g, '')
    .replace(/^rs\.?/i, '');
  if (!s) return NaN;
  const pct = /^(-?\d*\.?\d+)%$/.exec(s);
  if (pct?.[1]) return Number(pct[1]) / 100;
  const frac = /^(-?\d*\.?\d+)\/(\d*\.?\d+)$/.exec(s);
  if (frac?.[1] && frac[2]) {
    const d = Number(frac[2]);
    return d === 0 ? NaN : Number(frac[1]) / d;
  }
  return /^-?\d*\.?\d+(e-?\d+)?$/i.test(s) ? Number(s) : NaN;
}

/**
 * Whole-number answers must be exact. Others are right within 1.5% (so 0.306 or 11/36 both pass
 * for 11/36), or within `abs` when the puzzle allows a wider range.
 */
export function isRight(raw: string, answer: number, abs = 0): boolean {
  const v = parseAnswer(raw);
  if (!Number.isFinite(v)) return false;
  if (Number.isInteger(answer) && abs === 0) return Math.abs(v - answer) < 1e-9;
  return Math.abs(v - answer) <= Math.max(abs, Math.abs(answer) * 0.015);
}
