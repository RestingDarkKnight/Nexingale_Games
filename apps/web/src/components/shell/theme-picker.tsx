/** Lets a player switch the look: colour theme (tokens) and component finish (kit). Saved per device. */
import { useState } from 'react';

import { Eyebrow, Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import {
  applyKit,
  applyTheme,
  KITS,
  savedKit,
  savedTheme,
  THEMES,
  type KitId,
  type ThemeId,
} from '@/lib/theme';

export function ThemePicker() {
  const [theme, setTheme] = useState<ThemeId>(savedTheme);
  const [kit, setKit] = useState<KitId>(savedKit);
  const t = THEMES.find((x) => x.id === theme) ?? THEMES[0];
  const k = KITS.find((x) => x.id === kit) ?? KITS[0];
  return (
    <Panel aria-label="Look" className="mt-6">
      <Eyebrow>Look</Eyebrow>
      <Segmented
        label="Theme"
        className="mt-3"
        options={THEMES.map((x) => ({ value: x.id, label: x.name }))}
        value={theme}
        onChange={(id) => {
          setTheme(id);
          applyTheme(id);
        }}
      />
      <p className="mt-2 text-xs text-muted">{t.blurb}</p>
      <Segmented
        label="Finish"
        className="mt-4"
        options={KITS.map((x) => ({ value: x.id, label: x.name }))}
        value={kit}
        onChange={(id) => {
          setKit(id);
          applyKit(id);
        }}
      />
      <p className="mt-2 text-xs text-muted">{k.blurb}</p>
    </Panel>
  );
}
