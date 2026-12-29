/**
 * Real firms named in the lessons. Logos come from each firm's own website and are used only to
 * identify it. `plain` says why a firm is shown by name alone; do not add a logo there without
 * the firm's permission. Terms were read on 26 December 2026.
 */
import airbus from './logos/airbus.svg';
import airtel from './logos/airtel.svg';
import alphagrep from './logos/alphagrep.png';
import asml from './logos/asml.svg';
import ather from './logos/ather.svg';
import axis from './logos/axis-bank.svg';
import delhivery from './logos/delhivery.webp';
import embassy from './logos/embassy-reit.svg';
import flow from './logos/flow-traders.png';
import gland from './logos/gland-pharma.webp';
import graviton from './logos/graviton.png';
import hdfc from './logos/hdfc-bank.svg';
import icici from './logos/icici-bank.svg';
import imc from './logos/imc.svg';
import jane from './logos/jane-street.svg';
import jump from './logos/jump.webp';
import kotak from './logos/kotak.svg';
import nexus from './logos/nexus.png';
import optiver from './logos/optiver.svg';
import sbi from './logos/sbi.png';
import sona from './logos/sona-comstar.png';
import susquehanna from './logos/susquehanna.svg';
import tower from './logos/tower.svg';
import virtu from './logos/virtu.svg';

export interface Brand {
  readonly name: string;
  readonly url: string;
  readonly logo?: string;
  /** White logos need a dark tile. */
  readonly dark?: boolean;
  /** Why there is no logo. */
  readonly plain?: string;
}

const licence = 'Its terms allow the logo only with permission.';

export const BRANDS = {
  airbus: { name: 'Airbus', url: 'https://www.airbus.com/', logo: airbus, dark: true },
  airtel: { name: 'Bharti Airtel', url: 'https://www.airtel.in/', logo: airtel },
  alphagrep: { name: 'AlphaGrep', url: 'https://www.alpha-grep.com/', logo: alphagrep },
  apple: { name: 'Apple', url: 'https://www.apple.com/', plain: licence },
  asml: { name: 'ASML', url: 'https://www.asml.com/', logo: asml },
  ather: { name: 'Ather Energy', url: 'https://www.atherenergy.com/', logo: ather },
  axis: { name: 'Axis Bank', url: 'https://www.axis.bank.in/', logo: axis, dark: true },
  citadel: {
    name: 'Citadel Securities',
    url: 'https://www.citadelsecurities.com/',
    plain: licence,
  },
  delhivery: { name: 'Delhivery', url: 'https://www.delhivery.com/', logo: delhivery },
  drw: { name: 'DRW', url: 'https://www.drw.com/', plain: licence },
  embassy: {
    name: 'Embassy REIT',
    url: 'https://www.embassyofficeparks.com/',
    logo: embassy,
    dark: true,
  },
  flow: { name: 'Flow Traders', url: 'https://www.flowtraders.com/', logo: flow },
  gland: { name: 'Gland Pharma', url: 'https://glandpharma.com/', logo: gland },
  graviton: { name: 'Graviton', url: 'https://www.gravitontrading.com/', logo: graviton },
  hdfc: { name: 'HDFC Bank', url: 'https://www.hdfc.bank.in/', logo: hdfc },
  hrt: {
    name: 'Hudson River Trading',
    url: 'https://www.hudsonrivertrading.com/',
    plain: 'Its website did not give us the official file.',
  },
  icici: { name: 'ICICI Bank', url: 'https://www.icici.bank.in/', logo: icici },
  imc: { name: 'IMC', url: 'https://www.imc.com/', logo: imc },
  jane: { name: 'Jane Street', url: 'https://www.janestreet.com/', logo: jane },
  jump: { name: 'Jump Trading', url: 'https://www.jumptrading.com/', logo: jump },
  kotak: { name: 'Kotak Mahindra Bank', url: 'https://www.kotak.com/', logo: kotak },
  microsoft: { name: 'Microsoft', url: 'https://www.microsoft.com/', plain: licence },
  nexus: { name: 'Nexus Select Trust', url: 'https://www.nexusselecttrust.com/', logo: nexus },
  optiver: { name: 'Optiver', url: 'https://optiver.com/', logo: optiver },
  reliance: {
    name: 'Reliance',
    url: 'https://www.ril.com/',
    plain: 'Its terms keep the logo for its own products.',
  },
  sbi: { name: 'State Bank of India', url: 'https://sbi.bank.in/', logo: sbi },
  sona: { name: 'Sona Comstar', url: 'https://www.sonacomstar.com/', logo: sona, dark: true },
  susquehanna: { name: 'Susquehanna', url: 'https://sig.com/', logo: susquehanna, dark: true },
  tower: { name: 'Tower Research', url: 'https://tower-research.com/', logo: tower, dark: true },
  virtu: { name: 'Virtu Financial', url: 'https://www.virtu.com/', logo: virtu, dark: true },
} as const satisfies Record<string, Brand>;

export type BrandId = keyof typeof BRANDS;
export const brandOf = (id: BrandId): Brand => BRANDS[id];
