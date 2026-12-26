/** The journeys on Home below the live one: what comes next, and the way in from a question. */
import { Link } from 'react-router';

import payoff from '@/assets/payoff.webp';
import { SearchBox } from '@/components/search-box';
import { RuledList, RuledRow } from '@/components/ui/ruled-list';

import { JOURNEYS, QUESTIONS } from './catalog';

const HEADLINE = 'display text-[11.5vw] md:text-[5.2vw]';

export function PlannedJourneys() {
  return (
    <section
      aria-label="Next journeys"
      className="lilac grid gap-10 px-4 py-12 md:min-h-[45rem] md:grid-cols-2 md:gap-14 md:px-[3.6%] md:py-14"
    >
      <div className="flex flex-col justify-between gap-8">
        <h2 className={HEADLINE}>
          Next
          <br />
          journeys
        </h2>
        <img
          src={payoff}
          alt=""
          width={1200}
          height={741}
          loading="lazy"
          className="w-full max-w-[35rem]"
        />
      </div>
      <RuledList className="self-end">
        {JOURNEYS.map((j, i) =>
          j.to ? null : (
            <RuledRow key={j.id} n={i + 1} meta="Soon" label={`${j.name} (soon)`}>
              {j.name}
            </RuledRow>
          ),
        )}
      </RuledList>
    </section>
  );
}

export function QuestionLinks() {
  return (
    <section
      aria-label="Start from the question"
      className="lilac grid gap-10 px-4 py-12 md:grid-cols-2 md:gap-14 md:px-[3.6%] md:py-14"
    >
      <div className="flex flex-col gap-8">
        <h2 className={HEADLINE}>
          Start
          <br />
          from the
          <br />
          question
        </h2>
        <div className="md:max-w-md">
          <SearchBox />
        </div>
      </div>
      <RuledList>
        {QUESTIONS.map((q, i) => (
          <RuledRow key={q.ask} n={i + 1}>
            <span className="text-lg md:text-[1.375rem]">{q.ask}</span>
            <span className="mt-1 flex flex-wrap gap-x-6 text-base font-normal">
              {q.answers.map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  className="inline-flex min-h-9 items-center gap-2 underline decoration-line underline-offset-4 hover:decoration-current"
                >
                  {a.label} <span className="num text-xs text-muted uppercase">{a.kind}</span>
                </Link>
              ))}
            </span>
          </RuledRow>
        ))}
      </RuledList>
    </section>
  );
}
