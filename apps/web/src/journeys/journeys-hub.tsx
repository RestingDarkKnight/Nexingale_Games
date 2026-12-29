/** The journeys on Home below the lead one, and the way in from a question. */
import { Link } from 'react-router';

import payoff from '@/assets/payoff.webp';
import { RollStop } from '@/components/roll/roll';
import { SearchBox } from '@/components/search-box';
import { RuledList, RuledRow } from '@/components/ui/ruled-list';

import { JOURNEYS, QUESTIONS } from './catalog';

const HEADLINE = 'display text-[11.5vw] md:text-[5.2vw]';

export function MoreJourneys() {
  return (
    <section
      aria-label="More journeys"
      className="lilac grid gap-10 px-4 py-12 md:min-h-[45rem] md:grid-cols-2 md:gap-14 md:px-[3.6%] md:py-14"
    >
      <div className="flex flex-col justify-between gap-8">
        <h2 className={HEADLINE}>
          More
          <br />
          journeys
        </h2>
        <img
          src={payoff}
          alt=""
          width={1200}
          height={741}
          loading="lazy"
          className="relative z-10 w-full max-w-[35rem]"
        />
      </div>
      <div className="flex flex-col justify-between gap-6">
        <RollStop className="hidden aspect-square h-[20rem] self-center md:block" />
        <RuledList className="relative z-10">
          {JOURNEYS.slice(1).map((j, i) =>
            j.to ? (
              <RuledRow
                key={j.id}
                n={i + 2}
                to={j.to}
                meta={`${j.outline?.stages.length ?? 0} stages`}
              >
                {j.name}
              </RuledRow>
            ) : (
              <RuledRow key={j.id} n={i + 2} meta="Soon" label={`${j.name} (soon)`}>
                {j.name}
              </RuledRow>
            ),
          )}
        </RuledList>
      </div>
    </section>
  );
}

export function QuestionLinks() {
  return (
    <section
      aria-label="Start from the question"
      className="grid gap-10 px-4 py-12 md:grid-cols-2 md:gap-14 md:px-[3.6%] md:py-14"
    >
      <div className="flex flex-col gap-8">
        <h2 className={HEADLINE}>
          Start
          <br />
          from the
          <br />
          question
        </h2>
        <div className="relative z-10 md:max-w-md">
          <SearchBox />
        </div>
        <RollStop className="hidden h-64 w-64 self-center md:block" />
      </div>
      <RuledList className="relative z-10">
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
      <RollStop className="mx-auto h-44 w-44 md:hidden" />
    </section>
  );
}
