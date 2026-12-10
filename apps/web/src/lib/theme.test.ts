import { afterEach, describe, expect, it } from 'vitest';

import { applyTheme, savedTheme } from './theme';

describe('theme', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('defaults to ledger', () => {
    expect(savedTheme()).toBe('ledger');
  });

  it('applies and remembers a theme', () => {
    applyTheme('arcade');
    expect(document.documentElement.dataset['theme']).toBe('arcade');
    expect(savedTheme()).toBe('arcade');
  });

  it('ignores unknown saved values', () => {
    window.localStorage.setItem('nexingale.theme', 'neon');
    expect(savedTheme()).toBe('ledger');
  });
});

describe('kit', () => {
  it('defaults to bracket and remembers a pick', async () => {
    const { applyKit, savedKit } = await import('./theme');
    window.localStorage.clear();
    expect(savedKit()).toBe('bracket');
    applyKit('keycap');
    expect(document.documentElement.dataset['kit']).toBe('keycap');
    expect(savedKit()).toBe('keycap');
    window.localStorage.clear();
  });
});
