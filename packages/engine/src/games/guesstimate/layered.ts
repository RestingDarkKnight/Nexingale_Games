/**
 * Layered guesstimates (consulting style): one big number built from steps the player estimates.
 * The player's final answer is the steps combined (× or ÷), so the skill is the structure.
 *
 * Step bands are reference assumptions unless a source is given. The final band is sourced where a
 * published figure exists; otherwise it is the steps' bands combined and marked as a reference
 * estimate. Retrieved 10 Dec 2026. STATUS: draft, needs a second reviewer before launch.
 */

export interface LayeredStep {
  readonly label: string;
  readonly unit: string;
  /** How the step joins the running total (the first step is the starting value). */
  readonly op: 'mul' | 'div';
  /** 'pct' steps are shares typed as 0–100 %; 'log' steps are any positive number. */
  readonly scale: 'pct' | 'log';
  /** Reference band, in the step's own units (a share of 45–70 % is 45, 70). */
  readonly lo: number;
  readonly hi: number;
  readonly source?: string;
}

export interface LayeredQuestion {
  readonly id: string;
  readonly text: string;
  readonly unit: string;
  readonly steps: readonly LayeredStep[];
  readonly lo: number;
  readonly hi: number;
  /** Shown on reveal. */
  readonly answer: string;
  /** Where the final band comes from; absent = reference estimate from the steps. */
  readonly source?: string;
}

const PEOPLE_INDIA: LayeredStep = {
  label: 'People in India',
  unit: 'people',
  op: 'mul',
  scale: 'log',
  lo: 1.43e9,
  hi: 1.48e9,
  source: 'UN World Population Prospects 2024 (as in the Fermi bank)',
};

export const LAYERED_BANK: readonly LayeredQuestion[] = [
  {
    id: 'smartphones-year',
    text: 'How many smartphones are sold in India in a year?',
    unit: 'phones',
    steps: [
      PEOPLE_INDIA,
      { label: 'Share who own a smartphone', unit: '%', op: 'mul', scale: 'pct', lo: 45, hi: 70 },
      {
        label: 'Years before buying a new one',
        unit: 'years',
        op: 'div',
        scale: 'log',
        lo: 2.5,
        hi: 4,
      },
    ],
    lo: 1.45e8,
    hi: 1.6e8,
    answer: 'About 15 crore (152 million shipped in 2025)',
    source: 'https://www.idc.com/resource-center/press-releases/india-smartphone-market-2025-2026/',
  },
  {
    id: 'two-wheelers-year',
    text: 'How many new two-wheelers are sold in India in a year?',
    unit: 'vehicles',
    steps: [
      PEOPLE_INDIA,
      { label: 'Share who own a two-wheeler', unit: '%', op: 'mul', scale: 'pct', lo: 15, hi: 25 },
      { label: 'Years one is kept', unit: 'years', op: 'div', scale: 'log', lo: 8, hi: 12 },
    ],
    lo: 1.9e7,
    hi: 2.2e7,
    answer: 'About 2 crore (SIAM: record domestic sales in FY 2025-26)',
    source:
      'https://www.autocarpro.in/news/auto-industry-hits-7-year-peak-in-fy26-as-all-segments-log-record-sales-132106',
  },
  {
    id: 'chai-mumbai',
    text: 'How many cups of chai are drunk in Mumbai each day?',
    unit: 'cups',
    steps: [
      {
        label: 'People in Mumbai',
        unit: 'people',
        op: 'mul',
        scale: 'log',
        lo: 1.25e7,
        hi: 2.2e7,
        source: 'Census 2011 (Greater Mumbai 1.24 crore) to metro-region estimates (~2.2 crore)',
      },
      { label: 'Share who drink chai daily', unit: '%', op: 'mul', scale: 'pct', lo: 50, hi: 80 },
      { label: 'Cups per drinker per day', unit: 'cups', op: 'mul', scale: 'log', lo: 1.5, hi: 3 },
    ],
    lo: 9.4e6,
    hi: 5.3e7,
    answer: 'Roughly 1 to 5 crore cups (reference estimate)',
  },
  {
    id: 'petrol-pump-day',
    text: 'How many litres of fuel does one busy city petrol pump sell in a day?',
    unit: 'litres',
    steps: [
      {
        label: 'Vehicles filled per day',
        unit: 'vehicles',
        op: 'mul',
        scale: 'log',
        lo: 500,
        hi: 1500,
      },
      { label: 'Litres per fill', unit: 'litres', op: 'mul', scale: 'log', lo: 5, hi: 20 },
    ],
    lo: 2500,
    hi: 30_000,
    answer: 'Roughly 2,500 to 30,000 litres (reference estimate)',
  },
];

/** The steps' answers combined, as the player's final estimate. */
export function combine(q: LayeredQuestion, values: readonly number[]): number {
  return q.steps.reduce((acc, s, k) => {
    const v = (values[k] ?? 0) / (s.scale === 'pct' ? 100 : 1);
    return k === 0 ? v : s.op === 'mul' ? acc * v : acc / v;
  }, 1);
}

export function layeredById(id: string): LayeredQuestion | undefined {
  return LAYERED_BANK.find((q) => q.id === id);
}
