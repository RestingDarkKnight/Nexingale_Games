/** For tests: typesets every formula of a section and checks its blocks are complete. */
import { expect } from 'vitest';

import { problemById } from '@/desk/code-problems';

import type { Widgets } from './section-page';
import { texToHtml } from './tex';
import type { Lines, Section } from './types';

const inline = (s: string) => {
  expect(s.split('$').length % 2, `odd number of $ in: ${s}`).toBe(1);
  return s.split('$').filter((_, i) => i % 2);
};
const texIn = (lines: Lines) => lines.flatMap((l) => (typeof l === 'string' ? inline(l) : [l.tex]));

const allTex = (s: Section): string[] => [
  ...s.blocks.flatMap((b): string[] => {
    switch (b.kind) {
      case 'example':
        return [...texIn(b.ask), ...texIn(b.work)];
      case 'table':
        return [...b.head, ...b.rows.flat()].flatMap(inline);
      case 'derive':
        return b.steps.flatMap((x) => [
          ...inline(x.say),
          ...inline(x.why ?? ''),
          x.tex,
          ...(x.ask
            ? [
                ...inline(x.ask.prompt),
                ...x.ask.options.flatMap((o) => [o.tex, ...inline(o.no ?? '')]),
              ]
            : []),
        ]);
      case 'text':
      case 'definition':
      case 'result':
      case 'care':
        return texIn(b.lines);
      default:
        return [];
    }
  }),
  ...s.problems.flatMap((p) => [...texIn(p.ask), ...inline(p.hint ?? ''), ...texIn(p.work)]),
];

export function checkSection(s: Section, widgets: Widgets) {
  for (const x of allTex(s)) {
    expect(() => texToHtml(x, true), x).not.toThrow();
    expect(x).not.toMatch(/NaN|undefined|Infinity|₹/);
  }
  expect(s.sources.length).toBeGreaterThan(0);
  expect(s.problems.length).toBeGreaterThanOrEqual(3);
  for (const b of s.blocks) {
    // Titles are read out, so they hold no TeX.
    if ('title' in b) expect(b.title).not.toContain('$');
    if (b.kind === 'widget') expect(widgets[b.id], b.id).toBeDefined();
    if (b.kind === 'code') expect(problemById(b.id), b.id).toBeDefined();
    if (b.kind !== 'derive') continue;
    for (const { ask } of b.steps)
      if (ask) {
        // The right line first, and a reason for every wrong one.
        expect(ask.options.map((o) => o.no === undefined)).toEqual(
          ask.options.map((_, i) => i === 0),
        );
        expect(new Set(ask.options.map((o) => o.tex)).size).toBe(ask.options.length);
      }
  }
}
