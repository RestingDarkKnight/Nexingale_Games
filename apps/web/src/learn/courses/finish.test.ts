import katex from 'katex';
import { describe, expect, it } from 'vitest';

import { placed, type Block, type Course, type Section } from '../course/types';
import { CATALOGUE, lessonsOf } from './catalogue';
import { finish, nameTopics } from './finish';
import type { Finished } from './finished/types';

const parts = import.meta.glob('../*/course.ts', { eager: true });
const courses = Object.values(parts)
  .flatMap((m) => Object.values(m as Record<string, unknown>))
  .filter((c): c is Course => typeof c === 'object' && c !== null && 'parts' in c);
const sections = new Map<string, Section>(
  courses.flatMap((c) => placed(c).map((p) => [`${c.id}/${p.section.id}`, p.section] as const)),
);
const files = import.meta.glob<{ FINISHED?: Finished }>('./finished/*.ts', { eager: true });
const finished = Object.entries(files).flatMap(([path, m]) =>
  m.FINISHED ? [[path.replace('./finished/', '').replace('.ts', ''), m.FINISHED] as const] : [],
);
const titleOf = (b: Block) => ('title' in b ? b.title : 'term' in b ? b.term : undefined);
const maths = (s: string) => {
  expect(s.split('$').length % 2, s).toBe(1);
  s.split('$').forEach((part, i) => {
    if (i % 2) katex.renderToString(part, { throwOnError: true, macros: { '\\E': '\\mathbb{E}' } });
  });
};

it('names the lesson where the text had a topic number', () => {
  expect(nameTopics('Poisson, topic 2.3. Topic 1.2 and topics 1.4 and 1.5.')).toBe(
    'Poisson (see “Bernoulli and Binomial Distributions”). The lesson “The Axioms of Probability” and the lessons “Conditional Probability” and “Bayes’ Theorem”.',
  );
});

describe.each(finished)('%s', (id, done) => {
  const course = CATALOGUE.find((c) => c.id === id);
  const lessons = course ? lessonsOf(course) : [];

  it('covers every lesson of the course and nothing else', () => {
    expect(Object.keys(done).sort()).toEqual(lessons.map((l) => l.ref).sort());
  });

  it.each(lessons.map((l) => l.ref))('%s is complete', (ref) => {
    const from = sections.get(ref);
    const by = done[ref];
    if (!from || !by) throw new Error(ref);
    const old = from.blocks.flatMap((b) => [titleOf(b), `${b.kind}:${titleOf(b)}`]);
    for (const title of Object.keys(by.heads)) expect(old).toContain(title);
    for (const [phrase] of by.swaps ?? []) expect(JSON.stringify(from)).toContain(phrase);

    const to = finish(from, by);
    const titles = to.blocks.flatMap((b) => titleOf(b) ?? []);
    expect(new Set(titles).size, titles.join('; ')).toBe(titles.length);
    expect(
      JSON.stringify([to.blocks, to.problems]).match(
        /.{0,60}(\btopics?|\bparts?|(?<!ch\. \d+, )\bsections?) \d.{0,20}|on the desk/gi,
      ),
    ).toBeNull();
    expect(to.plain).not.toMatch(/[$\\]/);

    expect(by.summary.length).toBeGreaterThanOrEqual(3);
    expect(by.checks).toHaveLength(3);
    for (const c of by.checks) {
      expect(new Set(c.options).size).toBe(c.options.length);
      [c.ask, c.why, ...c.options].forEach(maths);
    }
    by.summary.forEach(maths);
  });
});
