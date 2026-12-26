/** /learn/<part>: the topics of one syllabus part. /learn/<part>/<section>: one numbered section. */
import { ArrowLeft, Check } from 'lucide-react';
import { Link, useParams } from 'react-router';

import { SectionPage, type Widgets } from '../course/section-page';
import { filledIn, useCourse } from '../course/store';
import { placed, type Course } from '../course/types';
import { LADDERS } from '../quiz/ladders';
import { cleared, useQuiz } from '../quiz/store';
import { RUNGS, type LadderId } from '../quiz/types';
import { PARTS, topicsOf } from './topics';

const isQuiz = (id: string): id is LadderId => id in LADDERS;

/**
 * `course.parts` holds the finished topics, each named as in the syllabus: `1.1 Sets and outcomes`.
 * A course outside the syllabus, such as the mixed trade, lists its own parts, and may have a lead.
 */
export function PartPage({
  course,
  widgets,
  lead,
}: {
  course: Course;
  widgets: Widgets;
  lead?: string;
}) {
  const { section } = useParams();
  const here = placed(course).find((p) => p.section.id === section);
  return here ? (
    <SectionPage key={here.section.id} course={course} here={here} widgets={widgets} />
  ) : (
    <Cover course={course} lead={lead} />
  );
}

function Cover({ course, lead }: { course: Course; lead: string | undefined }) {
  const { filled } = useCourse();
  const { quiz } = useQuiz();
  const part = PARTS.find((p) => p.id === course.id);
  const all = placed(course);
  const topics = part
    ? topicsOf(part).map(({ n, name }) => ({
        n,
        name,
        built: course.parts.find((p) => p.name === `${n} ${name}`),
      }))
    : course.parts.map((p, i) => ({ n: String(i + 1), name: p.name, built: p }));
  return (
    <div className="mx-auto max-w-4xl pt-8 sm:pt-12">
      <Link
        to={part ? '/learn/syllabus' : '/learn'}
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> {part ? 'Syllabus' : 'Subjects'}
      </Link>
      <h1 className="display mt-5 text-4xl sm:text-6xl">{course.title}</h1>
      {lead && <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted">{lead}</p>}
      {isQuiz(course.id) && (
        <Link
          to={`/learn/${course.id}/quiz`}
          className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-panel-strong px-5 py-4 hover:text-accent"
        >
          <span className="font-medium">Climb the ladder: 25 questions, the last five timed</span>
          <span className="num shrink-0 text-sm text-muted">
            {cleared(quiz, course.id)}/{RUNGS} rungs
          </span>
        </Link>
      )}
      {topics.map((t) => {
        const { built } = t;
        return (
          <section key={t.n} aria-label={t.name} className="mt-10">
            <h2 className="flex items-baseline gap-3 text-xl font-semibold sm:text-2xl">
              <span className="num text-sm text-accent">{t.n}</span>
              <span className="flex-1">{t.name}</span>
              {!built && <span className="text-sm font-normal text-muted">Soon</span>}
            </h2>
            {built && (
              <>
                <p className="mt-1.5 text-muted">{built.blurb}</p>
                <ol className="mt-4 divide-y divide-line border-y border-line">
                  {all
                    .filter((x) => x.part === built)
                    .map(({ section: s, n }) => {
                      const { done, of } = filledIn(filled, course.id, s);
                      return (
                        <li key={s.id}>
                          <Link
                            to={`/learn/${course.id}/${s.id}`}
                            className="flex items-baseline gap-3 py-3 text-[17px] hover:text-accent"
                          >
                            <span className="num w-7 shrink-0 text-sm text-muted">{n}</span>
                            <span className="min-w-0 flex-1">{s.title}</span>
                            {of > 0 && (
                              <span className="num text-xs text-muted">
                                {done === of ? (
                                  <Check
                                    className="inline h-4 w-4 text-accent"
                                    aria-label="Finished"
                                  />
                                ) : (
                                  `${done}/${of}`
                                )}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                </ol>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
