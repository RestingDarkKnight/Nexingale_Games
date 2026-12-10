/**
 * Price Guess item bank: everyday Indian prices, each with a public source and an as-of date.
 * Prices are in paise (₹1 = 100 paise). Items marked `volatile` move often (fuel, gas) and must be
 * re-checked every month; every item is re-checked before each release.
 *
 * Sources were read on 10 Dec 2026 through web search; several are news reports of official price
 * lists. Where reports disagreed, the item uses the figure most sources gave and says so in `note`.
 */

export interface PriceItem {
  readonly id: string;
  readonly name: string;
  /** Size, variant or place, shown under the name. */
  readonly detail: string;
  readonly category: 'food' | 'transport' | 'fees' | 'vehicles' | 'gadgets' | 'home' | 'travel';
  readonly paise: number;
  readonly asOf: string;
  readonly source: string;
  readonly volatile?: boolean;
  readonly note?: string;
}

export const PRICE_BANK_VERSION = '2026-12-10';

export const PRICE_BANK: readonly PriceItem[] = [
  {
    id: 'postcard',
    name: 'India Post postcard',
    detail: 'Single postcard, inland',
    category: 'fees',
    paise: 50,
    asOf: '2026-12',
    source: 'https://app.indiapost.gov.in/enterpriseportal/postal-rates',
  },
  {
    id: 'inland_letter',
    name: 'Inland letter card',
    detail: 'India Post',
    category: 'fees',
    paise: 250,
    asOf: '2026-12',
    source: 'https://app.indiapost.gov.in/enterpriseportal/postal-rates',
  },
  {
    id: 'parle_g',
    name: 'Parle-G biscuits',
    detail: 'Smallest pack',
    category: 'food',
    paise: 500,
    asOf: '2025-03',
    source: 'https://yourstory.com/2023/06/parle-g-rs5-price-strategy',
    note: 'The pack has held its price for decades while its weight shrank.',
  },
  {
    id: 'platform_ticket',
    name: 'Railway platform ticket',
    detail: 'Standard rate, Indian Railways',
    category: 'transport',
    paise: 1000,
    asOf: '2015-04',
    source:
      'https://www.business-standard.com/article/pti-stories/railway-platform-ticket-to-cost-rs-10-from-apr-1-115032300551_1.html',
    note: 'Divisions can raise it for festivals and melas.',
  },
  {
    id: 'metro_min',
    name: 'Delhi Metro, shortest trip',
    detail: 'Minimum token fare',
    category: 'transport',
    paise: 1100,
    asOf: '2025-08',
    source:
      'https://www.outlookindia.com/national/delhi-metro-fare-hike-2025-new-minimum-and-maximum-ticket-prices-effective-25-august',
  },
  {
    id: 'maggi',
    name: 'Maggi 2-Minute Noodles',
    detail: 'Single 70 g pack',
    category: 'food',
    paise: 1500,
    asOf: '2026-07',
    source:
      'https://www.angelone.in/news/stocks/nestl-india-cuts-maggi-pack-sizes-by-up-to-9-while-keeping-prices-unchanged',
    note: 'Nestlé cut the pack from 75 g to 70 g in 2026 and kept the price.',
  },
  {
    id: 'taj_entry',
    name: 'Taj Mahal entry ticket',
    detail: 'Indian adult, grounds only',
    category: 'travel',
    paise: 5000,
    asOf: '2026-05',
    source: 'https://tajmahal.gov.in',
    note: 'The main mausoleum costs ₹200 more. A rise to ₹80 was proposed in May 2026.',
  },
  {
    id: 'amul_butter_100',
    name: 'Amul Butter',
    detail: '100 g pack, MRP',
    category: 'food',
    paise: 5800,
    asOf: '2025-09',
    source:
      'https://www.businesstoday.in/latest/corporate/story/amul-cuts-prices-on-700-products-starting-monday-after-gst-slash-see-whats-cheaper-494981-2025-09-20',
  },
  {
    id: 'metro_max',
    name: 'Delhi Metro, longest trip',
    detail: 'Token fare, over 32 km',
    category: 'transport',
    paise: 6400,
    asOf: '2025-08',
    source:
      'https://www.outlookindia.com/national/delhi-metro-fare-hike-2025-new-minimum-and-maximum-ticket-prices-effective-25-august',
  },
  {
    id: 'petrol_delhi',
    name: 'Petrol',
    detail: '1 litre in Delhi',
    category: 'transport',
    paise: 9864,
    asOf: '2026-05',
    source:
      'https://www.newsonair.gov.in/fuel-prices-in-national-capital-increased-by-about-90-paise-per-litre/',
    volatile: true,
  },
  {
    id: 'amul_butter_500',
    name: 'Amul Butter',
    detail: '500 g pack, MRP',
    category: 'food',
    paise: 28500,
    asOf: '2025-09',
    source:
      'https://www.freepressjournal.in/business/amul-cuts-prices-on-700-products-after-gst-rollback-check-new-rates',
  },
  {
    id: 'lpg_delhi',
    name: 'Cooking gas cylinder',
    detail: '14.2 kg domestic LPG, Delhi',
    category: 'home',
    paise: 94200,
    asOf: '2026-06',
    source:
      'https://newsonair.gov.in/lpg-cooking-gas-price-increased-by-%e2%82%b929-per-14-2-kg-cylinder/',
    volatile: true,
  },
  {
    id: 'jee_main_fee',
    name: 'JEE Main application fee',
    detail: '2026, one paper, general male',
    category: 'fees',
    paise: 100000,
    asOf: '2025-10',
    source:
      'https://engineering.careers360.com/articles/jee-mains-2026-registration-fee-for-general-obc-sc/st-and-female',
  },
  {
    id: 'passport_fee',
    name: 'Indian passport',
    detail: 'Fresh, 36 pages, normal',
    category: 'fees',
    paise: 250000,
    asOf: '2026-07',
    source:
      'https://www.deccanherald.com/india/centre-hikes-passport-fees-to-come-into-effect-from-july-1-check-new-charges-here-4052198',
    note: 'Raised from ₹1,500 on 1 July 2026.',
  },
  {
    id: 'cat_fee',
    name: 'CAT exam fee',
    detail: '2025, general category',
    category: 'fees',
    paise: 260000,
    asOf: '2025-08',
    source: 'https://bschool.careers360.com/articles/cat-exam-fees-2025-increased',
  },
  {
    id: 'mumbai_sqft',
    name: 'One square foot of a Mumbai flat',
    detail: 'City average asking price, 2026',
    category: 'home',
    paise: 3_860_000,
    asOf: '2026-03',
    source: 'https://www.squareyards.com/property-rates-in-mumbai',
    note: 'Asking prices from a property portal; South Mumbai averages about ₹46,000.',
  },
  {
    id: 'activa',
    name: 'Honda Activa 110',
    detail: 'Standard, ex-showroom Delhi',
    category: 'vehicles',
    paise: 7_471_300,
    asOf: '2025-09',
    source:
      'https://www.bikedekho.com/news/honda-scooter-range-new-prices-after-gst-rate-cut-cheaper-by-rs-8200-18394',
  },
  {
    id: 'iphone_17',
    name: 'iPhone 17',
    detail: '256 GB, India launch price',
    category: 'gadgets',
    paise: 8_290_000,
    asOf: '2025-09',
    source:
      'https://www.businesstoday.in/technology/news/story/apple-iphone-17-series-india-pricing-heres-how-much-iphone-17-air-iphone-17-pro-iphone-17-pro-max-will-cost-you-493296-2025-09-10',
  },
  {
    id: 'iphone_17_pro_max',
    name: 'iPhone 17 Pro Max',
    detail: '256 GB, India launch price',
    category: 'gadgets',
    paise: 14_990_000,
    asOf: '2025-09',
    source:
      'https://www.businesstoday.in/technology/news/story/apple-iphone-17-series-india-pricing-heres-how-much-iphone-17-air-iphone-17-pro-iphone-17-pro-max-will-cost-you-493296-2025-09-10',
  },
  {
    id: 'classic_350',
    name: 'Royal Enfield Classic 350',
    detail: 'Base variant, ex-showroom',
    category: 'vehicles',
    paise: 18_111_800,
    asOf: '2025-09',
    source:
      'https://www.autocarindia.com/bike-news/royal-enfield-350-models-become-more-affordable-after-gst-cut-437135',
  },
  {
    id: 'alto_k10',
    name: 'Maruti Suzuki Alto K10',
    detail: 'Base petrol, ex-showroom',
    category: 'vehicles',
    paise: 36_990_000,
    asOf: '2025-09',
    source: 'https://www.autocarindia.com/car-news/maruti-suzuki-price-cuts-437189',
  },
  {
    id: 'nexon',
    name: 'Tata Nexon',
    detail: 'Base petrol, ex-showroom',
    category: 'vehicles',
    paise: 73_200_000,
    asOf: '2025-09',
    source:
      'https://www.autocarindia.com/car-news/tata-motors-gst-price-cuts-nexon-cheaper-by-up-to-rs-125-lakh-437228',
  },
];

/** Price bands used to give every round a mix of cheap and expensive items. */
export function bandOf(paise: number): 0 | 1 | 2 {
  if (paise < 10_000) return 0; // under ₹100
  if (paise < 1_000_000) return 1; // ₹100 to ₹10,000
  return 2; // ₹10,000 and up
}
