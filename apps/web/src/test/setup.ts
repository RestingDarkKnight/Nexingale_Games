import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

import { resetProgressCache } from '@/lib/progress';

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetProgressCache();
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
