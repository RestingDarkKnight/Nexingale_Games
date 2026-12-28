/** /courses: every course, by track. */
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { cn } from '@/lib/utils';

import { CATALOGUE, lessonsOf, TRACKS } from './catalogue';
import { EXERCISES } from './counts';
import { Daylight } from './daylight';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;

export function CoursesPage() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>();
  const shown = CATALOGUE.filter((c) => !level || c.level === level);
  return (
    <div className="study pt-8 sm:pt-12">
      <div className="flex items-start justify-between gap-4">
        <h1 className="display text-4xl sm:text-5xl">Courses</h1>
        <Daylight />
      </div>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
        Probability to market execution in {CATALOGUE.length} courses. Start with one marked
        Beginner, or go straight to what you need.
      </p>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Level">
        {[undefined, ...LEVELS].map((l) => (
          <button
            key={l ?? 'All'}
            type="button"
            aria-pressed={level === l}
            onClick={() => {
              setLevel(l);
            }}
            className={cn(
              'min-h-11 rounded-xl border px-4 text-sm',
              level === l
                ? 'border-accent bg-accent font-semibold text-on-accent'
                : 'border-line hover:border-accent',
            )}
          >
            {l ?? 'All'}
          </button>
        ))}
      </div>
      {TRACKS.map((t) => {
        const rows = shown.filter((c) => c.track === t);
        return (
          rows.length > 0 && (
            <section key={t} aria-label={t} className="mt-12 grid gap-4 lg:grid-cols-[11rem_1fr]">
              <h2 className="text-xl font-semibold">{t}</h2>
              <ul className="divide-y divide-line border-y border-line">
                {rows.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={`/courses/${c.id}`}
                      className="group grid gap-x-8 gap-y-1.5 py-5 sm:grid-cols-[minmax(0,1fr)_auto]"
                    >
                      <span className="text-xl leading-snug font-semibold group-hover:text-accent">
                        {c.title}
                      </span>
                      <span className="flex items-center gap-2 text-sm font-medium text-accent sm:justify-end">
                        {c.level}
                        <ArrowRight className="hidden h-4 w-4 transition-transform group-hover:translate-x-1 sm:block" />
                      </span>
                      <span className="max-w-2xl leading-relaxed text-muted">{c.blurb}</span>
                      <span className="text-sm text-muted sm:col-start-1">
                        {c.sections.length} sections, {lessonsOf(c).length} lessons,{' '}
                        {EXERCISES[c.id]} solved problems
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
    </div>
  );
}
