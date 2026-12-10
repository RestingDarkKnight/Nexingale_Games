/** Visual theme (design tokens in styles.css). Saved per device; `?theme=` in the URL overrides it. */
export const THEMES = [
  { id: 'terminal', name: 'Terminal', blurb: 'Lime on black, Geist. Sharp trading desk.' },
  { id: 'ledger', name: 'Ledger', blurb: 'Amber on blue-black, IBM Plex. Dense and serious.' },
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
  return 'terminal';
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
