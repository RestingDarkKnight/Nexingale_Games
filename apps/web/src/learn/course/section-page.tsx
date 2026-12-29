/** One numbered section: plain words, the working, solved problems, and the way on. */
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ComponentType } from 'react';
import { Link } from 'react-router';

import { problemById } from '@/desk/code-problems';
import { CodeRunner } from '@/pages/desk/code-runner';
import { cn } from '@/lib/utils';

import { SourceTags } from '../source-tags';
import { LectureList } from '../syllabus/lecture-list';
import { lecturesFor } from '../syllabus/lectures';
import { Derive } from './derive';
import { LineList, Rich } from './tex';
import { placed, type Block, type Course, type Placed, type Problem } from './types';

export type Widgets = Readonly<Record<string, ComponentType>>;

export function SectionPage({
  course,
  here,
  widgets,
}: {
  course: Course;
  here: Placed;
  widgets: Widgets;
}) {
  const { section, part, n } = here;
  const all = placed(course);
  return (
    <div className="grid gap-12 pt-6 sm:pt-10 lg:grid-cols-[13.5rem_minmax(0,1fr)]">
      <nav aria-label="Sections" className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto">
          <Contents course={course} here={section.id} />
        </div>
      </nav>
      <article className="max-w-[46rem] min-w-0">
        <Link
          to={`/learn/${course.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> {course.title}
        </Link>
        <header className="mt-5">
          <p className="num text-sm text-accent">
            {part.name}, {n} of {all.length}
          </p>
          <h1 className="display mt-2 text-3xl leading-[1.05] sm:text-5xl">{section.title}</h1>
          <p className="mt-5 text-xl leading-relaxed">{section.plain}</p>
          <SourceTags refs={section.sources} className="mt-5" />
        </header>
        <div className="mt-10 space-y-8 text-[17px] leading-relaxed">
          {section.blocks.map((b, i) => (
            <BlockView key={i} b={b} path={`${course.id}/${section.id}`} widgets={widgets} />
          ))}
        </div>
        {section.problems.length > 0 && (
          <section aria-label="Solved problems" className="mt-16">
            <h2 className="display text-2xl sm:text-3xl">Solved problems</h2>
            <p className="mt-2 text-muted">
              Try each on paper first. The full working is one tap away.
            </p>
            <ol className="mt-5 border-b border-line">
              {section.problems.map((p, i) => (
                <ProblemView key={i} n={`${n}.${i + 1}`} p={p} />
              ))}
            </ol>
          </section>
        )}
        <LectureList lectures={lecturesFor(course.id, part.name)} />
        <Onward course={course} n={n} />
      </article>
    </div>
  );
}

export function Contents({ course, here }: { course: Course; here?: string }) {
  const all = placed(course);
  return course.parts.map((p) => (
    <div key={p.name} className="mb-6 text-sm">
      <p className="mb-1.5 font-semibold">{p.name}</p>
      <ol>
        {all
          .filter((x) => x.part === p)
          .map(({ section: s, n }) => (
            <li key={s.id}>
              <Link
                to={`/learn/${course.id}/${s.id}`}
                aria-current={s.id === here ? 'page' : undefined}
                className={cn(
                  'grid grid-cols-[1.5rem_1fr] py-1 leading-snug hover:text-fg',
                  s.id === here ? 'text-accent' : 'text-muted',
                )}
              >
                <span className="num text-xs leading-5">{n}</span>
                {s.title}
              </Link>
            </li>
          ))}
      </ol>
    </div>
  ));
}

export function BlockView({ b, path, widgets }: { b: Block; path: string; widgets: Widgets }) {
  switch (b.kind) {
    case 'text':
      return <LineList lines={b.lines} />;
    case 'head':
      return <h2 className="display pt-6 text-2xl sm:text-3xl">{b.title}</h2>;
    case 'definition':
      return (
        <section aria-label={`Definition: ${b.term}`} className="border-l-2 border-accent pl-5">
          <h3 className="mb-2 font-semibold text-accent">{b.term}</h3>
          <LineList lines={b.lines} />
        </section>
      );
    case 'result':
      return (
        <section aria-label={b.title} className="lilac rounded-2xl p-5 sm:p-7">
          <h3 className="mb-3 text-lg font-semibold">{b.title}</h3>
          <LineList lines={b.lines} />
        </section>
      );
    case 'derive':
      return <Derive path={`${path}/${b.id}`} title={b.title} steps={b.steps} />;
    case 'example':
      return (
        <section aria-label={b.title} className="rounded-2xl bg-panel-strong/50 p-5 sm:p-7">
          <h3 className="mb-3 text-lg font-semibold">{b.title}</h3>
          <LineList lines={b.ask} />
          <div className="mt-4 border-t border-line pt-4">
            <LineList lines={b.work} />
          </div>
        </section>
      );
    case 'care':
      return (
        <section aria-label={b.title} className="border-l-2 border-warn pl-5 text-base">
          <h3 className="mb-2 font-semibold text-warn">{b.title}</h3>
          <LineList lines={b.lines} />
        </section>
      );
    case 'table':
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-y border-line text-left text-base">
            <thead className="text-sm text-muted">
              <tr>
                {b.head.map((h) => (
                  <th key={h} scope="col" className="py-2.5 pr-4 font-medium">
                    <Rich>{h}</Rich>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {b.rows.map((r, i) => (
                <tr key={i} className="align-top">
                  {r.map((c, j) => (
                    <td key={j} className="py-2.5 pr-4">
                      <Rich>{c}</Rich>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'widget': {
      const W = widgets[b.id];
      return W ? <W /> : null;
    }
    case 'code': {
      const p = problemById(b.id);
      return p ? (
        <section
          aria-label={p.title}
          data-slot="card"
          className="rounded-2xl border border-line bg-card p-5 text-base sm:p-7"
        >
          <h3 className="text-lg font-semibold">{p.title}</h3>
          <CodeRunner problem={p} />
        </section>
      ) : null;
    }
  }
}

export function ProblemView({ n, p }: { n: string; p: Problem }) {
  return (
    <li className="border-t border-line py-5">
      <div className="grid grid-cols-[2.75rem_minmax(0,1fr)]">
        <span className="num pt-1 text-sm text-accent">{n}</span>
        <div className="min-w-0 text-[17px] leading-relaxed">
          <LineList lines={p.ask} />
          <div className="mt-3 space-y-1 text-base">
            {p.hint && (
              <details>
                <summary className="w-fit cursor-pointer py-1 text-accent">Hint</summary>
                <p className="py-2 text-muted">
                  <Rich>{p.hint}</Rich>
                </p>
              </details>
            )}
            <details>
              <summary className="w-fit cursor-pointer py-1 text-accent">Solution</summary>
              <div className="py-3">
                <LineList lines={p.work} />
              </div>
            </details>
          </div>
        </div>
      </div>
    </li>
  );
}

function Onward({ course, n }: { course: Course; n: number }) {
  const all = placed(course);
  const back = all[n - 2];
  const next = all[n];
  const cls = 'group flex items-center gap-3 py-5 hover:text-accent';
  return (
    <nav aria-label="Next and previous" className="mt-16 border-y border-line">
      {next && (
        <Link to={`/learn/${course.id}/${next.section.id}`} className={cls}>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-muted">Next</span>
            <span className="display block text-xl sm:text-2xl">{next.section.title}</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
      {back && (
        <Link
          to={`/learn/${course.id}/${back.section.id}`}
          className={cn(cls, next && 'border-t border-line')}
        >
          <ArrowLeft className="h-5 w-5 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-muted">Previous</span>
            <span className="block">{back.section.title}</span>
          </span>
        </Link>
      )}
    </nav>
  );
}
