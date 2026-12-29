/** Turns a syllabus section into a course lesson: textbook headings, and lesson names for old topic numbers. */
import type { Section } from '../course/types';
import { LIVE } from '../syllabus/topics';
import { CATALOGUE, lessonsOf } from './catalogue';
import type { Finish, Finished } from './finished/types';

const FILES = import.meta.glob<{ FINISHED: Finished }>('./finished/*.ts');

/** What has been written for a course, if it is finished. */
export async function loadFinished(course: string): Promise<Finished> {
  return (await FILES[`./finished/${course}.ts`]?.())?.FINISHED ?? {};
}

const TITLES = new Map(
  CATALOGUE.flatMap((c) => lessonsOf(c).map((l) => [l.ref, l.title] as const)),
);

/** “The Poisson Distribution” for a topic number of the syllabus. A topic that is a whole course gives none. */
const lessonFor = (topic: string) => {
  const title = TITLES.get(LIVE[topic]?.replace('/learn/', '') ?? '');
  return title && `“${title}”`;
};

/** “topic 4.4” means nothing inside a course, so it becomes the name of the lesson. */
export function nameTopics(text: string): string {
  return text
    .replace(/, topic (\d+\.\d+)(?:,(?= (?!which|and|but|it\b)))?/g, (all, n: string) => {
      const name = lessonFor(n);
      return name ? ` (see ${name})` : all;
    })
    .replace(/\b([Tt])opics (\d+\.\d+) and (\d+\.\d+)/g, (all, T: string, a: string, b: string) => {
      const [x, y] = [lessonFor(a), lessonFor(b)];
      return x && y ? `${T}he lessons ${x} and ${y}` : all;
    })
    .replace(/\b([Tt])opic (\d+\.\d+)/g, (all, T: string, n: string) => {
      const name = lessonFor(n);
      return name ? `${T}he lesson ${name}` : all;
    })
    .replace(/\b([Tt]his|[Nn]ext|[Ll]ast) (?:topic|chapter)\b/g, '$1 lesson');
}

/** Every text in a block or problem. Ids, kinds and TeX stay. */
function texts<T>(value: T, f: (s: string) => string): T {
  if (typeof value === 'string') return f(value) as T;
  if (Array.isArray(value)) return value.map((v: unknown) => texts(v, f)) as T;
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [
      k,
      k === 'id' || k === 'kind' || k === 'tex' ? (v as unknown) : texts(v as unknown, f),
    ]),
  ) as T;
}

export function finish(section: Section, by?: Finish): Section {
  const say = (s: string) =>
    nameTopics((by?.swaps ?? []).reduce((out, [from, to]) => out.replace(from, to), s));
  const head = (kind: string, title: string) =>
    by?.heads[`${kind}:${title}`] ?? by?.heads[title] ?? title;
  return {
    ...section,
    plain: by?.intro ?? section.plain,
    blocks: section.blocks.map((b) => {
      const said = texts(b, say);
      if ('title' in b) return { ...said, title: head(b.kind, b.title) } as typeof b;
      if ('term' in b) return { ...said, term: head(b.kind, b.term) } as typeof b;
      return said;
    }),
    problems: texts(section.problems, say),
  };
}
