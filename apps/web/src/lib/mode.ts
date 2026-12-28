/**
 * Light or dark. Light is the default (Pravir, 28 Dec 2026); the reader's choice is kept on this device. The colours are
 * the tokens in styles.css, switched by `data-mode` on <html>. index.html sets the same attribute
 * before the first paint, so keep the key and the bar colours there in step.
 */
import { useSyncExternalStore } from 'react';

export type Mode = 'dark' | 'light';

export const MODE_KEY = 'nexingale.mode.v1';
/** The phone browser's own bar: the page colour of each mode. */
const BAR: Readonly<Record<Mode, string>> = { dark: '#0b0716', light: '#faf8ff' };

const listeners = new Set<() => void>();

export function getMode(): Mode {
  return document.documentElement.dataset['mode'] === 'dark' ? 'dark' : 'light';
}

function show(mode: Mode) {
  document.documentElement.dataset['mode'] = mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[mode]);
  for (const l of listeners) l();
}

export function setMode(mode: Mode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Private mode: remembered for this visit only.
  }
  show(mode);
}

/** Another tab changed the mode: follow it. */
function onStorage(e: StorageEvent) {
  if (e.key === MODE_KEY) show(e.newValue === 'dark' ? 'dark' : 'light');
}

function subscribe(l: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(l);
  return () => {
    listeners.delete(l);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

export function useMode(): Mode {
  return useSyncExternalStore(subscribe, getMode);
}
