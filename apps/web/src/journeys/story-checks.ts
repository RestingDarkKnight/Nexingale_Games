/** Checks every journey must pass, called from each journey's own test file. */
import { expect } from 'vitest';

import { texToHtml } from '@/learn/course/tex';
import { sourceOf, tagText } from '@/learn/sources';

import { frameAt } from './blend';
import type { JourneyCheck, Working } from './journey-frame';
import type { Outline } from './outlines';
import type { StoryStage } from './story';

export function checkStages<P extends object>(
  stages: readonly StoryStage<P>[],
  rest: P,
  outline: Outline,
): void {
  expect(stages.map((s) => [s.id, s.name, s.title])).toEqual(outline.stages.map((s) => [...s]));
  for (const s of stages) {
    expect(s.sources?.length, s.id).toBeGreaterThan(0);
    for (const r of s.sources ?? []) expect(tagText(r)).toContain(sourceOf(r.id).short);
    expect(s.wrong && s.mathWords, s.id).toBeTruthy();
    expect(s.title.split(' ').length, s.title).toBeLessThanOrEqual(5);
    for (const u of [0, 0.23, 0.5, 0.81, 1]) {
      const p = { ...rest, ...s.scene(u) };
      expect(Object.keys(p).sort()).toEqual(Object.keys(rest).sort());
      for (const l of s.labels)
        for (const v of l.at(p)) expect(Number.isFinite(v), `${s.id} ${l.text}`).toBe(true);
      for (const r of s.readouts(p, u))
        expect(r.value, `${s.id} ${r.label}`).not.toMatch(/NaN|Inf|undefined/);
      const plot = s.plot(p, u);
      for (const [x, y] of [
        ...plot.lines.flatMap((l) => l.points),
        ...(plot.dot ? [plot.dot] : []),
      ]) {
        expect(x, `${s.id} x at ${u}`).toBeGreaterThanOrEqual(plot.x[0] - 1e-6);
        expect(x, `${s.id} x at ${u}`).toBeLessThanOrEqual(plot.x[1] + 1e-6);
        expect(y, `${s.id} y at ${u}`).toBeGreaterThanOrEqual(plot.y[0] - 1e-6);
        expect(y, `${s.id} y at ${u}`).toBeLessThanOrEqual(plot.y[1] + 1e-6);
      }
    }
  }
}

/** No scene weight may jump as the reader scrolls. */
export function checkSmooth<P extends object>(
  stages: readonly StoryStage<P>[],
  rest: P,
  weights: readonly (keyof P)[],
): void {
  let before = frameAt(stages, 0, rest);
  for (let f = 0.004; f < stages.length; f += 0.004) {
    const now = frameAt(stages, f, rest);
    for (const k of weights)
      expect(
        Math.abs(Number(now.params[k]) - Number(before.params[k])),
        `${String(k)} at ${f}`,
      ).toBeLessThan(0.06);
    before = now;
  }
}

export function checkWorkings(workings: readonly Working[]): void {
  const parts = (s: string) => s.split('$').filter((_, i) => i % 2 === 1);
  for (const w of workings) {
    for (const s of w.steps) {
      const { ask } = s;
      const lines = [
        s.tex,
        ...parts(s.say),
        ...parts(s.why ?? ''),
        ...parts(ask?.prompt ?? ''),
        ...(ask?.options.flatMap((o) => [o.tex, ...parts(o.no ?? '')]) ?? []),
      ];
      for (const tex of lines) expect(() => texToHtml(tex, true), tex).not.toThrow();
      for (const text of [s.say, s.why ?? '', ask?.prompt ?? ''])
        expect(text.split('$').length % 2, text).toBe(1);
      if (!ask) continue;
      expect(ask.options[0].no).toBeUndefined();
      expect(ask.options[0].tex).toBe(s.tex);
      for (const o of ask.options.slice(1)) expect(o.no, o.tex).toBeTruthy();
      expect(new Set(ask.options.map((o) => o.tex)).size).toBe(ask.options.length);
    }
    expect(w.steps.filter((s) => s.ask).length).toBeGreaterThan(1);
  }
}

/** `expected` is each answer worked out again. */
export function checkAnswers(checks: readonly JourneyCheck[], expected: readonly number[]): void {
  expect(checks).toHaveLength(expected.length);
  checks.forEach((c, i) => {
    const slack = c.abs ?? Math.abs(c.answer) * 0.005;
    expect(Math.abs(c.answer - (expected[i] ?? NaN)), c.prompt).toBeLessThanOrEqual(slack);
  });
}
