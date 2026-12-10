/** Lets a player switch the look (design tokens) between the three themes; saved on this device. */
import { useState } from 'react';

import { Eyebrow, Panel } from '@/components/ui/panel';
import { Segmented } from '@/components/ui/segmented';
import { applyTheme, savedTheme, THEMES, type ThemeId } from '@/lib/theme';

export function ThemePicker() {
  const [theme, setTheme] = useState<ThemeId>(savedTheme);
  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0];
  return (
    <Panel aria-label="Look" className="mt-6">
      <Eyebrow>Look</Eyebrow>
      <Segmented
        label="Theme"
        className="mt-3"
        options={THEMES.map((t) => ({ value: t.id, label: t.name }))}
        value={theme}
        onChange={(id) => {
          setTheme(id);
          applyTheme(id);
        }}
      />
      <p className="mt-2 text-xs text-muted">{current.blurb}</p>
    </Panel>
  );
}
