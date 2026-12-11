import { afterEach, describe, expect, it } from 'vitest';

import { applyTheme, savedTheme } from './theme';

describe('theme', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('defaults to ivory', () => {
    expect(savedTheme()).toBe('ivory');
  });

  it('ignores a theme saved before Ivory became the default', () => {
    window.localStorage.setItem('nexingale.theme', 'ledger');
    expect(savedTheme()).toBe('ivory');
  });

  it('applies and remembers a theme', () => {
    applyTheme('arcade');
    expect(document.documentElement.dataset['theme']).toBe('arcade');
    expect(savedTheme()).toBe('arcade');
  });

  it('ignores unknown saved values', () => {
    window.localStorage.setItem('nexingale.theme.v2', 'neon');
    expect(savedTheme()).toBe('ivory');
  });
});

describe('kit', () => {
  it('defaults to sheet and remembers a pick', async () => {
    const { applyKit, savedKit } = await import('./theme');
    window.localStorage.clear();
    expect(savedKit()).toBe('sheet');
    applyKit('keycap');
    expect(document.documentElement.dataset['kit']).toBe('keycap');
    expect(savedKit()).toBe('keycap');
    window.localStorage.clear();
  });
});
