import { afterEach, describe, expect, it } from 'vitest';

import { applyTheme, savedTheme } from './theme';

describe('theme', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('defaults to terminal', () => {
    expect(savedTheme()).toBe('terminal');
  });

  it('applies and remembers a theme', () => {
    applyTheme('arcade');
    expect(document.documentElement.dataset['theme']).toBe('arcade');
    expect(savedTheme()).toBe('arcade');
  });

  it('ignores unknown saved values', () => {
    window.localStorage.setItem('nexingale.theme', 'neon');
    expect(savedTheme()).toBe('terminal');
  });
});
