import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

import { GUIDES } from '@/content/guides';

import { markAllSeen, resetOnboardingCache } from '@/lib/onboarding';
import { resetDeskCache } from '@/desk/store';
import { resetProgressCache } from '@/lib/progress';
import { resetResearchCache } from '@/research/store';

// Most tests start past the first-visit instructions; gate tests clear this themselves.
beforeEach(() => {
  markAllSeen(Object.fromEntries(Object.entries(GUIDES).map(([id, g]) => [id, g.version])), []);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetProgressCache();
  resetResearchCache();
  resetDeskCache();
  resetOnboardingCache();
});

// jsdom lacks these; motion and the fx components ask for them.
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
const g = globalThis as Record<string, unknown>;
g['ResizeObserver'] ??= Observer;
g['IntersectionObserver'] ??= Observer;
const w = window as unknown as Record<string, unknown>;
w['matchMedia'] ??= (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  dispatchEvent: () => false,
});
