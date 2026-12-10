/** Visual theme (design tokens in styles.css). Saved per device; `?theme=` in the URL overrides it. */
export const THEMES = [
  { id: 'ledger', name: 'Ledger', blurb: 'Amber on blue-black, IBM Plex. Dense and serious.' },
  { id: 'terminal', name: 'Terminal', blurb: 'Lime on black, Geist. Sharp trading desk.' },
  { id: 'arcade', name: 'Arcade', blurb: 'Violet, cyan and pink, Space Grotesk. Playful.' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];

const KEY = 'nexingale.theme';
const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

export function savedTheme(): ThemeId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('theme');
    if (isTheme(fromUrl)) return fromUrl;
    const stored = window.localStorage.getItem(KEY);
    if (isTheme(stored)) return stored;
  } catch {
    // storage blocked: fall through to the default
  }
  return 'ledger';
}

export function applyTheme(id: ThemeId, persist = true): void {
  document.documentElement.dataset['theme'] = id;
  if (!persist) return;
  try {
    window.localStorage.setItem(KEY, id);
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
}

/** Component finish (layer 2 of the design pass). Same components, three finishes. */
export const KITS = [
  { id: 'bracket', name: 'Bracket', blurb: 'Terminal keys: corner ticks, mono labels.' },
  { id: 'hairline', name: 'Hairline', blurb: 'Flat, thin lines, no glow.' },
  { id: 'keycap', name: 'Keycap', blurb: 'Raised, pressable buttons, floating dock.' },
] as const;

export type KitId = (typeof KITS)[number]['id'];

const KIT_KEY = 'nexingale.kit';
const isKit = (v: unknown): v is KitId => KITS.some((k) => k.id === v);

export function savedKit(): KitId {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('kit');
    if (isKit(fromUrl)) return fromUrl;
    const stored = window.localStorage.getItem(KIT_KEY);
    if (isKit(stored)) return stored;
  } catch {
    // storage blocked: fall through to the default
  }
  return 'bracket';
}

export function applyKit(id: KitId, persist = true): void {
  document.documentElement.dataset['kit'] = id;
  if (!persist) return;
  try {
    window.localStorage.setItem(KIT_KEY, id);
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
}

/** Home game-list layout (layer 3 of the design pass). `?home=` previews one. */
export const HOME_LAYOUTS = ['watchlist', 'tiles', 'rails'] as const;
export type HomeLayout = (typeof HOME_LAYOUTS)[number];

export function homeLayout(): HomeLayout {
  try {
    const v = new URLSearchParams(window.location.search).get('home');
    if (HOME_LAYOUTS.some((x) => x === v)) return v as HomeLayout;
  } catch {
    // no URL: use the default
  }
  return 'watchlist';
}

/** Today card style on home (layer 3). `?today=` previews one. */
export const TODAY_VARIANTS = ['strip', 'quote', 'hero'] as const;
export type TodayVariant = (typeof TODAY_VARIANTS)[number];

export function todayVariant(): TodayVariant {
  try {
    const v = new URLSearchParams(window.location.search).get('today');
    if (TODAY_VARIANTS.some((x) => x === v)) return v as TodayVariant;
  } catch {
    // no URL: use the default
  }
  return 'strip';
}

/** Game setup page order (layer 3). `?setup=` previews one. */
export const SETUP_VARIANTS = ['first', 'sticky', 'classic'] as const;
export type SetupVariant = (typeof SETUP_VARIANTS)[number];

export function setupVariant(): SetupVariant {
  try {
    const v = new URLSearchParams(window.location.search).get('setup');
    if (SETUP_VARIANTS.some((x) => x === v)) return v as SetupVariant;
  } catch {
    // no URL: use the default
  }
  return 'first';
}
