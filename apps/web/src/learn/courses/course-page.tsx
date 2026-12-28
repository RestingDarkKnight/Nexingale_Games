/** /courses/<course>: what it covers, and its sections and lessons in order. */
import { ArrowLeft, Check } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router';

import { buttonVariants } from '@/components/ui/button';

import { filledIn, useCourse } from '../course/store';
import type { Section } from '../course/types';
import { CATALOGUE, lessonsOf, STYLES } from './catalogue';
import { EXERCISES } from './counts';
import { Daylight } from './daylight';
import { slugOf, useLessons } from './load';

/** What the lesson covers: the terms it defines and the results it states, by name. */
const covers = (s: Section) =>
  [
    ...new Set(
      s.blocks.flatMap((b) =>
        b.kind === 'definition' ? b.term : b.kind === 'result' ? b.title : [],
      ),
    ),
  ]
    .slice(0, 3)
    .join('; ');

export function CourseOutlinePage() {
  const { course } = useParams();
  const c = CATALOGUE.find((x) => x.id === course);
  return c ? <Outline key={c.id} c={c} /> : <Navigate to="/courses" replace />;
}

function Outline({ c }: { c: (typeof CATALOGUE)[number] }) {
  const loaded = useLessons(c);
  const { filled } = useCourse();
  const first = lessonsOf(c)[0];
  return (
    <div className="study mx-auto grid max-w-6xl gap-12 px-4 pt-8 pb-28 sm:px-6 md:pb-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:px-10">
      <nav aria-label="Sections" className="hidden lg:block">
        <ol className="sticky top-24 space-y-1 text-sm">
          {c.sections.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById(`section-${i + 1}`)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="grid w-full grid-cols-[1.75rem_1fr] py-1.5 text-left leading-snug text-muted hover:text-fg"
              >
                <span className="num">{i + 1}</span>
                {s.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/courses"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-fg"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden /> Courses
          </Link>
          <Daylight />
        </div>
        <h1 className="display mt-4 max-w-3xl text-3xl text-balance sm:text-5xl">{c.title}</h1>
        <p className="mt-5 max-w-2xl text-xl leading-relaxed">{c.blurb}</p>
        <dl className="mt-6 grid max-w-2xl gap-x-8 gap-y-3 text-[15px] sm:grid-cols-[auto_1fr]">
          <dt className="text-muted">Level</dt>
          <dd>{c.level}</dd>
          <dt className="text-muted">Contains</dt>
          <dd>
            {c.sections.length} sections, {lessonsOf(c).length} lessons, {EXERCISES[c.id]} solved
            problems
          </dd>
          <dt className="text-muted">You need</dt>
          <dd>{c.needs}</dd>
        </dl>
        {first && (
          <Link
            to={`/courses/${c.id}/${slugOf(first)}`}
            className={buttonVariants({ variant: 'primary', size: 'lg', className: 'mt-7' })}
          >
            Start the course
          </Link>
        )}
        {c.sections.map((s, i) => (
          <section
            key={s.title}
            id={`section-${i + 1}`}
            aria-label={s.title}
            className="mt-14 scroll-mt-24"
          >
            <h2 className="flex gap-3 text-2xl font-semibold">
              <span className="num w-9 shrink-0 text-accent">{i + 1}</span>
              {s.title}
            </h2>
            <p className="mt-1 text-muted sm:pl-12">{s.blurb}</p>
            <ol className="mt-4 divide-y divide-line border-y border-line sm:ml-12">
              {s.lessons.map((l, j) => {
                const at = loaded?.get(slugOf(l));
                const { done, of } = at
                  ? filledIn(filled, at.course.id, at.placed.section)
                  : { done: 0, of: 0 };
                return (
                  <li key={l.ref}>
                    <Link
                      to={`/courses/${c.id}/${slugOf(l)}`}
                      className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-x-2 py-4"
                    >
                      <span className="num pt-0.5 text-sm text-muted">
                        {i + 1}.{j + 1}
                      </span>
                      <span>
                        <span className="block text-lg leading-snug font-medium group-hover:text-accent">
                          {l.title}
                        </span>
                        <span className="mt-1 block leading-relaxed text-muted">
                          {at && covers(at.placed.section)}
                        </span>
                      </span>
                      <span className="flex items-center gap-2 self-start pt-1 text-sm text-muted">
                        {STYLES[l.style].name}
                        {of > 0 && done === of && (
                          <Check className="h-4 w-4 text-accent" aria-label="Finished" />
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
