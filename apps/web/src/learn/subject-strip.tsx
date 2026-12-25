/** The live subjects on the dashboard, with a way into all seven. */
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { LADDERS } from './quiz/ladders';
import { cleared, useQuiz } from './quiz/store';
import { SUBJECTS } from './subjects';

export function SubjectStrip() {
  const { quiz } = useQuiz();
  return (
    <section aria-label="Subjects">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="display text-2xl">From the books</h2>
        <Link to="/learn" className="text-sm text-accent hover:underline">
          All seven subjects
        </Link>
      </div>
      <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
        {SUBJECTS.flatMap((s) =>
          s.id === 'hedging' || s.id === 'volatility' ? [{ ...s, ladder: s.id }] : [],
        ).map((s) => (
          <li key={s.id}>
            <Link
              to={`/learn/${s.id}`}
              aria-label={s.name}
              className="group flex h-full flex-col bg-card p-5 hover:bg-surface"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="display text-xl">{s.name}</span>
                <ArrowRight className="h-4 w-4 text-accent transition-transform group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block text-sm text-muted">{s.blurb}</span>
              <span className="num mt-3 text-xs text-muted">
                {cleared(quiz, s.ladder)}/{LADDERS[s.ladder].length} rungs
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
