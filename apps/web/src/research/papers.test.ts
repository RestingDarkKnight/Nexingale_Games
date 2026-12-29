import { describe, expect, it } from 'vitest';

import { BREAKDOWNS, PAPERS, RESEARCH_TOPICS, checkRight } from './papers';

describe('research papers', () => {
  it('has unique ids and known topics', () => {
    expect(new Set(PAPERS.map((p) => p.id)).size).toBe(PAPERS.length);
    const topics = new Set(RESEARCH_TOPICS.map((t) => t.id));
    for (const p of PAPERS) expect(topics.has(p.topic), p.id).toBe(true);
  });

  it('links only to public pages, never to a hosted file', () => {
    for (const p of PAPERS) {
      if (!p.url) continue;
      expect(p.url, p.id).toMatch(/^https:\/\/(arxiv\.org\/abs|doi\.org)\//);
    }
    expect(PAPERS.filter((p) => p.kind === 'book').every((p) => !p.url)).toBe(true);
  });

  it('ships eight full breakdowns, each with two checks', () => {
    expect(BREAKDOWNS).toHaveLength(8);
    for (const p of BREAKDOWNS) expect(p.breakdown?.checks).toHaveLength(2);
  });

  it('rejects near misses when a check sets its own tolerance', () => {
    const c = { answer: 99.2, abs: 0.001 };
    expect(checkRight('100', c)).toBe(false);
    expect(checkRight('99.2', c)).toBe(true);
    expect(checkRight('1%', { answer: 0.01 })).toBe(true);
  });

  // Each answer recomputed from the formula the breakdown quotes.
  it('checks are right', () => {
    const ans = (id: string, i: number) => {
      const c = PAPERS.find((p) => p.id === id)?.breakdown?.checks[i];
      if (!c) throw new Error(`${id} ${i}`);
      return c;
    };
    const near = (id: string, i: number, v: number) => {
      const c = ans(id, i);
      expect(checkRight(String(v), c), `${id}#${i}: ${v}`).toBe(true);
    };
    near('avellaneda-stoikov', 0, 100 - 2 * 0.1 * 4 * 1);
    near('avellaneda-stoikov', 1, 0.1 * 4 * 1 + (2 / 0.1) * Math.log(1 + 0.1 / 1.5));
    const pUp = (x: number, y: number) => (2 / Math.PI) * Math.atan(x / y);
    near('cont-de-larrard', 0, pUp(500, 500));
    near('cont-de-larrard', 1, pUp(300, 100));
    near('gould-lob', 0, 1 / 100);
    near('gould-lob', 1, Math.round(0.15 / 0.05));
    near('carr-madan-fft', 0, (2 * Math.PI) / (4096 * 0.25));
    near('carr-madan-fft', 1, 1024 / 10);
    near('svi-arbitrage-free', 0, 0.2 ** 2 * 0.25);
    near('svi-arbitrage-free', 1, 0.01 + 0.1 * (0.1 * 0 + Math.sqrt(0 + 0.2 ** 2)));
    near('story-of-garch', 0, Math.sqrt(0.000002 / (1 - 0.08 - 0.9)));
    near('story-of-garch', 1, Math.log(0.5) / Math.log(0.98));
    const q = (1 - 0.8) / (1.2 - 0.8);
    near('bilokon-nash', 0, q);
    near('bilokon-nash', 1, q * 20 + (1 - q) * 0);
    near('deep-lob-forecasting', 0, 0.6 * 1 - 0.4 * 1 - 2);
    near('deep-lob-forecasting', 1, 5 / 6);
  });
});
