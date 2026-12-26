/**
 * Fermi question bank (GDD 05 §4). Every answer is real and sourced, or computed exactly
 * from facts stated in the question (level 4, synthetic markets).
 *
 * The truth band [lo, hi] is the range the cited sources support, kept deliberately wide where
 * sources disagree or the figure moves year to year. Retrieved 9 Dec 2026.
 * STATUS: first draft, needs a second person to check each figure before launch
 * (docs/KNOWN_LIMITATIONS.md).
 */

export type FermiLevel = 1 | 2 | 3 | 4;

export interface FermiSource {
  readonly title: string;
  readonly url: string;
}

export interface FermiQuestion {
  readonly id: string;
  readonly level: FermiLevel;
  readonly region: 'india' | 'global' | 'synthetic';
  readonly text: string;
  /** The unit the answer is given in (the UI fixes it; no conversion). */
  readonly unit: string;
  readonly lo: number;
  readonly hi: number;
  /** Shown on reveal: the reference figure in words. */
  readonly answer: string;
  /** A model factor tree, one line per factor, shown on reveal. */
  readonly factors: readonly string[];
  readonly sources: readonly FermiSource[];
  readonly retrieved: string;
}

const RETRIEVED = '2026-12-09';

export const FERMI_BANK: readonly FermiQuestion[] = [
  // ── Level 1: 2–3 factors, everyday quantities ─────────────────────────────
  {
    id: 'seconds-year',
    level: 1,
    region: 'global',
    text: 'How many seconds are there in one year?',
    unit: 'seconds',
    lo: 31_536_000,
    hi: 31_622_400,
    answer: '31,536,000 (365 days) to 31,622,400 (leap year), about 3.15 × 10⁷',
    factors: [
      '60 s × 60 min = 3,600 s per hour',
      '× 24 h = 86,400 s per day',
      '× 365 days ≈ 3.15 × 10⁷',
    ],
    sources: [{ title: 'Exact arithmetic: 60 × 60 × 24 × 365 (or 366)', url: '' }],
    retrieved: RETRIEVED,
  },
  {
    id: 'heartbeats-day',
    level: 1,
    region: 'global',
    text: "How many times does a resting adult's heart beat in one day?",
    unit: 'beats',
    lo: 86_400,
    hi: 144_000,
    answer: '86,400 to 144,000 (a normal resting rate of 60–100 beats per minute)',
    factors: [
      '60–100 beats per minute',
      '× 60 min = 3,600–6,000 per hour',
      '× 24 h ≈ 0.9–1.4 lakh',
    ],
    sources: [
      {
        title: 'American Heart Association: Target heart rates (normal resting 60–100 bpm)',
        url: 'https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'olympic-pool',
    level: 1,
    region: 'global',
    text: 'How many litres of water does an Olympic swimming pool (50 m long, 25 m wide) hold?',
    unit: 'litres',
    lo: 2_500_000,
    hi: 3_750_000,
    answer: '2.5 million litres at the 2 m minimum depth, 3.75 million at the recommended 3 m',
    factors: [
      '50 m × 25 m = 1,250 m² of surface',
      '× 2–3 m deep = 2,500–3,750 m³',
      '× 1,000 litres per m³',
    ],
    sources: [
      {
        title: 'World Aquatics Facilities Rules (FR 2: 50 m × 25 m, depth ≥ 2 m, 3 m recommended)',
        url: 'https://www.worldaquatics.com/swimming/rules',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'earth-circumference',
    level: 1,
    region: 'global',
    text: 'How long is the Earth’s equator?',
    unit: 'km',
    lo: 40_000,
    hi: 40_100,
    answer: 'About 40,075 km (equatorial radius 6,378 km)',
    factors: ['Radius ≈ 6,400 km', '× 2π ≈ 6.28', '≈ 40,000 km'],
    sources: [
      {
        title: 'NASA NSSDCA Earth Fact Sheet (equatorial radius 6,378.137 km)',
        url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'india-population',
    level: 1,
    region: 'india',
    text: 'How many people live in India (2025)?',
    unit: 'people',
    lo: 1.43e9,
    hi: 1.48e9,
    answer: 'About 1.46 billion (146 crore), UN estimate for 2025',
    factors: [
      'Census 2011: 121 crore',
      '+ about 1 % growth a year for 14 years (× 1.15)',
      '≈ 140–146 crore',
    ],
    sources: [
      {
        title: 'UN World Population Prospects 2024 (India, 2025)',
        url: 'https://population.un.org/wpp/',
      },
    ],
    retrieved: RETRIEVED,
  },

  // ── Level 2: 3–4 factors, India context ───────────────────────────────────
  {
    id: 'ir-passengers-day',
    level: 2,
    region: 'india',
    text: 'How many passenger journeys does Indian Railways carry on an average day?',
    unit: 'passengers per day',
    lo: 2.0e7,
    hi: 2.3e7,
    answer:
      'About 2 crore: 741 crore passengers in FY 2025-26 is 2.03 crore a day (some reports say 2.3 crore)',
    factors: [
      'About 13,000 passenger trains a day',
      '× a few hundred to a few thousand riders per train (suburban trains carry the most)',
      '≈ 1,500 per train on average → 2 crore',
    ],
    sources: [
      {
        title: 'Business Today, “Indian Railways moves 23 million passengers daily” (9 Jul 2026)',
        url: 'https://www.businesstoday.in/latest/trends/photo/did-you-know-indian-railways-moves-23-million-passengers-daily-nearly-australias-entire-population-542039-2026-07-09',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'ir-trains-day',
    level: 2,
    region: 'india',
    text: 'How many passenger trains does Indian Railways run on an average day?',
    unit: 'trains',
    lo: 13_000,
    hi: 13_500,
    answer: 'About 13,200 (over 13,000 including about 5,800 suburban trains)',
    factors: [
      'About 7,300 stations',
      '× a few departures per station per day, shared between stations',
      'Suburban networks add thousands of short runs',
    ],
    sources: [
      {
        title:
          'PIB, Ministry of Railways (more than 13,000 passenger trains, incl. 5,774 suburban)',
        url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2112484',
      },
      {
        title: 'Business Today (13,198 passenger trains daily, 7,325 stations)',
        url: 'https://www.businesstoday.in/latest/trends/photo/did-you-know-indian-railways-moves-23-million-passengers-daily-nearly-australias-entire-population-542039-2026-07-09',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'post-offices',
    level: 2,
    region: 'india',
    text: 'How many post offices are there in India?',
    unit: 'post offices',
    lo: 164_000,
    hi: 170_000,
    answer: 'About 1.65 lakh, roughly 90 % of them rural',
    factors: [
      'About 6.4 lakh villages',
      '÷ one branch office serving about 4 villages',
      '≈ 1.6 lakh, plus a few thousand urban offices',
    ],
    sources: [
      {
        title: 'India Post: Postal Network',
        url: 'https://www.indiapost.gov.in/po-network',
      },
      {
        title: 'Angel One / Economic Times: network total 1,64,999 (Apr 2026)',
        url: 'https://www.angelone.in/news/economy/india-post-adds-11000-new-offices-in-four-years-taking-total-network-to-164999',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'mumbai-local',
    level: 2,
    region: 'india',
    text: 'How many passenger journeys does the Mumbai suburban railway carry per day?',
    unit: 'passengers per day',
    lo: 6.0e6,
    hi: 7.5e6,
    answer: 'About 62 lakh a day in 2022-23 (about 75 lakh before 2020)',
    factors: [
      'About 3,000 train services a day',
      '× 12 cars × a few hundred people per car over the whole run',
      '≈ 2,000 riders per service → 60 lakh',
    ],
    sources: [
      {
        title: 'Mumbai Suburban Railway (Wikipedia, citing Central and Western Railway figures)',
        url: 'https://en.wikipedia.org/wiki/Mumbai_Suburban_Railway',
      },
    ],
    retrieved: RETRIEVED,
  },

  // ── Level 3: 4+ factors, less familiar domains ────────────────────────────
  {
    id: 'india-electricity',
    level: 3,
    region: 'india',
    text: 'How much electricity did India generate in FY 2024-25?',
    unit: 'TWh (billion kWh)',
    lo: 1_800,
    hi: 1_840,
    answer: 'About 1,821 TWh (billion units)',
    factors: [
      'About 1,400 kWh per person per year',
      '× 146 crore people ≈ 2,000 TWh',
      'minus transmission losses and captive use → about 1,800 TWh generated by utilities',
    ],
    sources: [
      {
        title: 'CREA, India power sector overview FY 2024-25 (1,821 BU)',
        url: 'https://energyandcleanair.org/publication/india-power-sector-overview-fy-2024-25/',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'light-year',
    level: 3,
    region: 'global',
    text: 'How many kilometres is one light-year?',
    unit: 'km',
    lo: 9.46e12,
    hi: 9.461e12,
    answer: '9.4607 × 10¹² km',
    factors: ['Light: 3 × 10⁵ km per second', '× 3.15 × 10⁷ seconds per year', '≈ 9.5 × 10¹² km'],
    sources: [
      {
        title: 'Light-year (Wikipedia; IAU definition c × 365.25 days = 9.4607 × 10¹⁵ m)',
        url: 'https://en.wikipedia.org/wiki/Light-year',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'moon-distance',
    level: 3,
    region: 'global',
    text: 'How far is the Moon from the Earth, on average?',
    unit: 'km',
    lo: 363_000,
    hi: 406_000,
    answer: 'About 384,400 km on average (363,300 at perigee, 405,500 at apogee)',
    factors: [
      'Light takes about 1.3 s to reach the Moon',
      '× 3 × 10⁵ km/s ≈ 3.9 × 10⁵ km',
      'Or: about 30 Earth diameters (30 × 12,700 km)',
    ],
    sources: [
      {
        title: 'NASA NSSDCA Moon Fact Sheet',
        url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html',
      },
    ],
    retrieved: RETRIEVED,
  },
  {
    id: 'sun-power-earth',
    level: 3,
    region: 'global',
    text: 'How much solar power reaches the Earth (top of the atmosphere, whole planet)?',
    unit: 'watts',
    lo: 1.73e17,
    hi: 1.75e17,
    answer: 'About 1.74 × 10¹⁷ W: 1,361 W/m² × π × (6,371 km)²',
    factors: [
      'Solar constant ≈ 1,361 W per m²',
      'Earth’s disc: π × (6.4 × 10⁶ m)² ≈ 1.3 × 10¹⁴ m²',
      'Product ≈ 1.7 × 10¹⁷ W',
    ],
    sources: [
      {
        title: 'NASA NSSDCA Earth Fact Sheet (solar irradiance 1,361 W/m², mean radius 6,371 km)',
        url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html',
      },
    ],
    retrieved: RETRIEVED,
  },

  // ── Level 4: trading-flavoured, computed from the facts given ─────────────
  {
    id: 'synthetic-notional',
    level: 4,
    region: 'synthetic',
    text: 'A synthetic exchange lists 2,000 stocks. Each trades 50,000 times a day on average, 100 shares a trade, at ₹500 a share. What is the daily traded notional?',
    unit: '₹',
    lo: 5e12,
    hi: 5e12,
    answer: '₹5 × 10¹² (₹5 lakh crore)',
    factors: ['2,000 × 50,000 = 10⁸ trades', '× 100 shares = 10¹⁰ shares', '× ₹500 = ₹5 × 10¹²'],
    sources: [{ title: 'Computed from the facts in the question', url: '' }],
    retrieved: RETRIEVED,
  },
  {
    id: 'synthetic-quotes',
    level: 4,
    region: 'synthetic',
    text: 'A market maker updates its quotes 10 times a second on each of 40 instruments for a 6 h 15 min session. How many quote updates is that per day?',
    unit: 'quote updates',
    lo: 9e6,
    hi: 9e6,
    answer: '9,000,000 (10 × 40 × 22,500 s)',
    factors: [
      '6 h 15 min = 22,500 s',
      '× 10 per second = 2.25 lakh per instrument',
      '× 40 instruments = 90 lakh',
    ],
    sources: [{ title: 'Computed from the facts in the question', url: '' }],
    retrieved: RETRIEVED,
  },
  {
    id: 'synthetic-trades',
    level: 4,
    region: 'synthetic',
    text: 'An exchange receives 1,200 orders a second on average over a 6 h 15 min session, and 3 % of orders lead to a trade. How many trades happen per day?',
    unit: 'trades',
    lo: 810_000,
    hi: 810_000,
    answer: '810,000 (1,200 × 22,500 × 0.03)',
    factors: [
      '22,500 s in the session',
      '× 1,200 orders/s = 2.7 crore orders',
      '× 3 % = 8.1 lakh trades',
    ],
    sources: [{ title: 'Computed from the facts in the question', url: '' }],
    retrieved: RETRIEVED,
  },
];

export function questionsAtLevel(level: FermiLevel | 0): readonly FermiQuestion[] {
  return level === 0 ? FERMI_BANK : FERMI_BANK.filter((q) => q.level === level);
}

export function questionById(id: string): FermiQuestion | undefined {
  return FERMI_BANK.find((q) => q.id === id);
}
