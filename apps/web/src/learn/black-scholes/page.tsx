/** /learn/black-scholes: the cover. /learn/black-scholes/<section>: one numbered section. */
import { Check } from 'lucide-react';
import { Link, useParams } from 'react-router';

import payoff from '@/assets/payoff.webp';
import { buttonVariants } from '@/components/ui/button';
import { RuledList, RuledRow } from '@/components/ui/ruled-list';
import { useDesk } from '@/desk/store';
import { cn } from '@/lib/utils';

import { SectionPage } from '../course/section-page';
import { filledIn, useCourse } from '../course/store';
import { codesOf, placed } from '../course/types';
import { SOURCES, sourceOf, type SourceId } from '../sources';
import { BLACK_SCHOLES as COURSE } from './course';
import { WIDGETS } from './widgets';

const ALL = placed(COURSE);
const HEADLINE = 'display text-[8.1vw] leading-[0.95] whitespace-nowrap';

export function BlackScholesPage() {
  const { section } = useParams();
  const here = ALL.find((p) => p.section.id === section);
  return here ? (
    <SectionPage key={here.section.id} course={COURSE} here={here} widgets={WIDGETS} />
  ) : (
    <Cover />
  );
}

function Cover() {
  const { filled } = useCourse();
  const { desk } = useDesk();
  const state = ALL.map(({ section, part, n }) => {
    const lines = filledIn(filled, COURSE.id, section);
    const codes = codesOf(section);
    const done = lines.done + codes.filter((c) => desk.code[c]).length;
    const of = lines.of + codes.length;
    return { section, part, n, done, of };
  });
  const total = state.reduce((a, s) => a + s.of, 0);
  const done = state.reduce((a, s) => a + s.done, 0);
  const next = state.find((s) => s.of > 0 && s.done < s.of) ?? state[state.length - 1];
  const books = (Object.keys(SOURCES) as SourceId[]).filter((id) =>
    ALL.some(({ section }) => section.sources.some((r) => r.id === id)),
  );
  return (
    <article>
      <header className="relative overflow-hidden px-4 pt-8 pb-12 md:px-[3.6%] md:pt-10 md:pb-14">
        <h1 aria-label="Can you solve Black–Scholes?">
          <span aria-hidden className={cn(HEADLINE, 'block')}>
            Can you solve
          </span>
          <img
            src={payoff}
            alt=""
            className="pointer-events-none relative z-10 -mt-[4vw] -mb-[1.5vw] ml-auto block w-[62vw] md:-mt-[5.5vw] md:-mb-[2vw] md:w-[42vw]"
          />
          <span aria-hidden className={cn(HEADLINE, 'block text-right')}>
            Black–Scholes?
          </span>
        </h1>
        <div className="relative z-10 mt-8 flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-[34rem] text-lg leading-relaxed md:text-xl">
            Most people can quote it. Few can derive it. Here you do every line yourself, reach the
            same price two more ways, and then break it.
          </p>
          <div className="flex items-center gap-5">
            <Link
              to={`/learn/${COURSE.id}/${next?.section.id ?? ''}`}
              className={buttonVariants({ variant: 'primary', size: 'lg' })}
            >
              {done === 0 ? 'Start' : done === total ? 'Blank page' : 'Carry on'}
            </Link>
            <span className="num text-sm text-muted">
              {done}/{total} steps
            </span>
          </div>
        </div>
      </header>
      {COURSE.parts.map((p, i) => (
        <section
          key={p.name}
          aria-label={p.name}
          className={cn(
            'grid gap-8 px-4 py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:px-[3.6%] md:py-14',
            i % 2 === 0 && 'lilac',
          )}
        >
          <div>
            <h2 className="display text-[10vw] leading-[0.95] md:text-[4.4vw]">{p.name}</h2>
            <p className="mt-4 max-w-sm text-lg text-muted">{p.blurb}</p>
          </div>
          <RuledList>
            {state
              .filter((s) => s.part === p)
              .map((s) => (
                <RuledRow
                  key={s.section.id}
                  n={s.n}
                  to={`/learn/${COURSE.id}/${s.section.id}`}
                  {...(s.of > 0
                    ? {
                        meta:
                          s.done === s.of ? (
                            <Check className="inline h-4 w-4" aria-label="Finished" />
                          ) : (
                            `${s.done}/${s.of}`
                          ),
                      }
                    : {})}
                >
                  {s.section.title}
                </RuledRow>
              ))}
          </RuledList>
        </section>
      ))}
      <footer className="px-4 pt-12 pb-28 text-sm leading-relaxed text-muted md:px-[3.6%] md:pb-14">
        <p className="max-w-2xl">
          You need first-year calculus and the normal distribution. Words, drawings, code and
          problems are Nexingale’s own. Read further in{' '}
          {books.map((b, i) => (
            <span key={b}>
              {i > 0 && (i === books.length - 1 ? ' and ' : ', ')}
              <Link to={`/learn/sources?book=${b}`} className="text-fg hover:underline">
                {sourceOf(b).short}
              </Link>
            </span>
          ))}
          . Prices are examples, not market data. Not trading advice.
        </p>
      </footer>
    </article>
  );
}
