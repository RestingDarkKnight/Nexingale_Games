import { readFileSync } from 'node:fs';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { ModeButton } from '@/components/shell/mode-button';
import { SettingsPage } from '@/pages/settings';

import { getMode, MODE_KEY } from './mode';

// Vitest runs in apps/web, and blanks imported CSS.
const page = readFileSync('index.html', 'utf8');
const css = readFileSync('src/styles.css', 'utf8');

afterEach(() => {
  delete document.documentElement.dataset['mode'];
});

describe('light and dark', () => {
  it('starts light, switches with one tap and remembers it', async () => {
    render(<ModeButton />);
    expect(getMode()).toBe('light');
    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(document.documentElement.dataset['mode']).toBe('dark');
    expect(localStorage.getItem(MODE_KEY)).toBe('dark');
    await userEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(localStorage.getItem(MODE_KEY)).toBe('light');
  });

  it('can be set in Settings', async () => {
    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('radio', { name: 'Light' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(getMode()).toBe('dark');
  });

  it('follows a change made in another tab', () => {
    render(<ModeButton />);
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: MODE_KEY, newValue: 'dark' }));
    });
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
  });

  it('is set before the first paint with the same key', () => {
    expect(page).toContain('<html lang="en" data-mode="light">');
    expect(page).toContain(`localStorage.getItem('${MODE_KEY}') === 'dark'`);
  });
});

/** WCAG contrast of two #rrggbb colours. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe('light colours', () => {
  const block = /html\[data-mode='light'\] \{([^}]*)\}/.exec(css)?.[1] ?? '';
  const colour = (name: string) =>
    new RegExp(`--color-${name}: (#[0-9a-f]{6});`).exec(block)?.[1] ?? '';

  it.each(['fg', 'muted', 'bid', 'ask', 'warn', 'info', 'accent'])(
    'keeps %s readable on every background',
    (name) => {
      for (const back of ['ink', 'card', 'panel-strong', 'well'])
        expect(contrast(colour(name), colour(back)), back).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('keeps button text readable', () => {
    expect(contrast(colour('on-accent'), colour('accent'))).toBeGreaterThanOrEqual(4.5);
  });
});
