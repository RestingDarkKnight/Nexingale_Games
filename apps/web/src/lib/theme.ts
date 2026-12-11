/** Visual theme (design tokens in styles.css). Saved per device; `?theme=` in the URL overrides it. */
export const THEMES = [
  { id: 'ivory', name: 'Plum', blurb: 'Blush page, white cards, plum accent, serif headings.' },
  { id: 'ledger', name: 'Ledger', blurb: 'Amber on blue-black, IBM Plex. Dense and serious.' },
  { id: 'terminal', name: 'Terminal', blurb: 'Lime on black, Geist. Sharp trading desk.' },
  { id: 'arcade', name: 'Arcade', blurb: 'Violet, cyan and pink, Space Grotesk. Playful.' },
] as const;

export type ThemeId = (typeof THEMES)[number]['id'];

// v2 (11 Dec 2026): Ivory became the default, so every device opens in it once.
const KEY = 'nexingale.theme.v2';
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
  return 'ivory';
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
  { id: 'sheet', name: 'Sheet', blurb: 'White cards, soft shadow, thin warm lines.' },
  { id: 'bracket', name: 'Bracket', blurb: 'Terminal keys: corner ticks, mono labels.' },
  { id: 'hairline', name: 'Hairline', blurb: 'Flat, thin lines, no glow.' },
  { id: 'keycap', name: 'Keycap', blurb: 'Raised, pressable buttons, floating dock.' },
] as const;

export type KitId = (typeof KITS)[number]['id'];

const KIT_KEY = 'nexingale.kit.v2';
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
  return 'sheet';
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
