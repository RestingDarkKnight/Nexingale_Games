/**
 * Wire: a short, hand-picked news digest for trading aspirants. Each item is our own one-line
 * summary, a "why it matters" line and a link to the source. Items are checked against the source
 * before they go in (see docs/DESK.md for the weekly routine). Newest first.
 */
export interface WireItem {
  readonly id: string;
  /** ISO date of the source article. */
  readonly date: string;
  readonly tag: 'Rules' | 'Careers' | 'Data';
  readonly headline: string;
  readonly why: string;
  readonly source: { readonly name: string; readonly url: string };
  /** A lesson or puzzle that practises the idea. */
  readonly practise?: { readonly label: string; readonly to: string };
}

export const WIRE: readonly WireItem[] = [
  {
    id: '2026-12-quant-campus',
    date: '2026-12-07',
    tag: 'Careers',
    headline: 'Quant firms lead IIT placements, with offers reported up to ₹2.4 crore',
    why: 'Da Vinci, QuadEye and IMC made pre-placement offers. Their interviews test exactly this kind of maths.',
    source: {
      name: 'Business Today',
      url: 'https://www.businesstoday.in/india/story/quant-giants-bypass-ai-hiring-slump-with-rs2-crore-packages-in-campus-placements-for-iit-engineers-571578-2026-12-07',
    },
    practise: { label: 'Puzzles', to: '/desk/puzzles' },
  },
  {
    id: '2026-12-closing-auction',
    date: '2026-12-04',
    tag: 'Rules',
    headline: 'F&O expiry now settles on a 30-minute VWAP, with a closing auction for stocks',
    why: 'From 7 Dec, expiring contracts settle on the 3:00 to 3:30 pm VWAP, not one closing print.',
    source: {
      name: 'Flattrade Kosh',
      url: 'https://flattrade.in/kosh/sebi-revises-closing-auction-session-market-timings-and-settlement-methodology-for-equity-derivatives-effective-december-7-2026/',
    },
    practise: { label: 'Code: VWAP', to: '/desk/code/vwap' },
  },
  {
    id: '2026-08-sebi-fo-study',
    date: '2026-08-21',
    tag: 'Data',
    headline: 'SEBI study: 87.7% of individual F&O traders lost money in FY26',
    why: 'Active traders fell 18% to 87.5 lakh. Edge, sizing and costs decide who survives.',
    source: {
      name: 'Angel One',
      url: 'https://www.angelone.in/news/market-updates/active-derivatives-trader-base-drops-to-87-5-lakh-in-fy26-sebi-study',
    },
    practise: { label: 'Learn: Sizing a bet', to: '/desk/learn/kelly' },
  },
];
