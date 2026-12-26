/** /learn/syllabus: all the topics in learning order, and which are open. */
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';

import { Completion } from './completion';
import { PARTS, topicsOf } from './topics';

export function SyllabusPage() {
  return (
    <div className="mx-auto max-w-4xl pt-8 sm:pt-12">
      <Link
        to="/learn"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Subjects
      </Link>
      <h1 className="display mt-5 text-4xl sm:text-6xl">The syllabus</h1>
      <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">
        From a coin toss to a filled order, in learning order. New topics open as they are finished.
      </p>
      <div className="mt-8">
        <Completion />
      </div>
      {PARTS.map((p) => (
        <section key={p.id} aria-label={p.name} className="mt-12">
          <h2 className="display text-2xl sm:text-3xl">
            <span className="num mr-3 text-base text-accent">{p.n}</span>
            {p.name}
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {topicsOf(p).map((t) => {
              const row = (
                <>
                  <span className="num w-10 shrink-0 text-sm text-muted">{t.n}</span>
                  <span className="min-w-0 flex-1 text-[17px]">{t.name}</span>
                </>
              );
              return (
                <li key={t.n}>
                  {t.to ? (
                    <Link to={t.to} className="flex items-baseline gap-3 py-3 hover:text-accent">
                      {row}
                      <span className="text-sm text-accent">Open</span>
                    </Link>
                  ) : (
                    <span className="flex items-baseline gap-3 py-3 text-muted">
                      {row}
                      <span className="text-sm">Soon</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
