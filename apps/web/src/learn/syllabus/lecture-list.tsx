/** Free lectures elsewhere that teach the same topic. */
import { ArrowUpRight } from 'lucide-react';

import { FREE_COURSES, type Lecture } from './lectures';

export function LectureList({ lectures }: { lectures: readonly Lecture[] }) {
  if (lectures.length === 0) return null;
  return (
    <section aria-label="Free lectures on this" className="mt-16">
      <h2 className="display text-2xl sm:text-3xl">Free lectures on this</h2>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {lectures.map((l) => {
          const c = FREE_COURSES[l.course];
          return (
            <li key={l.url + l.title}>
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-baseline gap-4 py-3.5 hover:text-accent"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px]">{l.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">
                    {c.name}, {c.by}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 self-center text-muted" aria-hidden />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
