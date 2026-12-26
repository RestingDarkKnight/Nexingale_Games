/** The live subjects on Home, with a way into all seven. */
import { Link } from 'react-router';

import { RollStop } from '@/components/roll/roll';
import { buttonVariants } from '@/components/ui/button';
import { RuledList, RuledRow } from '@/components/ui/ruled-list';

import { LADDERS } from './quiz/ladders';
import { cleared, useQuiz } from './quiz/store';
import { SUBJECTS } from './subjects';

export function SubjectStrip() {
  const { quiz } = useQuiz();
  return (
    <section
      aria-label="Subjects"
      className="grid gap-10 px-4 py-12 md:min-h-[36rem] md:grid-cols-2 md:gap-14 md:px-[3.6%] md:py-14"
    >
      <div className="flex flex-col justify-between gap-8">
        <h2 className="display text-[11.5vw] md:text-[5.2vw]">
          From
          <br />
          the books
        </h2>
        <RollStop className="hidden h-[17rem] w-[17rem] self-center md:block" />
      </div>
      <div className="relative z-10 flex flex-col justify-end gap-7">
        <RuledList>
          {SUBJECTS.flatMap((s) =>
            s.id === 'hedging' || s.id === 'volatility' ? [{ ...s, ladder: s.id }] : [],
          ).map((s, i) => (
            <RuledRow
              key={s.id}
              n={i + 1}
              to={`/learn/${s.id}`}
              meta={`${cleared(quiz, s.ladder)}/${LADDERS[s.ladder].length} rungs`}
            >
              {s.name}
              <span className="mt-1 block text-base font-normal text-muted">{s.blurb}</span>
            </RuledRow>
          ))}
        </RuledList>
        <Link
          to="/learn"
          className={buttonVariants({ variant: 'primary', size: 'lg', className: 'self-start' })}
        >
          All seven subjects
        </Link>
      </div>
    </section>
  );
}
