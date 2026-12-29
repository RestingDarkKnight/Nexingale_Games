/** /courses/<course>/<lesson>: one lesson, in the order its study style asks for. */
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router';

import { cn } from '@/lib/utils';

import { BlockView, ProblemView, type Widgets } from '../course/section-page';
import { LineList, Rich } from '../course/tex';
import type { Block } from '../course/types';
import { SourceTags } from '../source-tags';
import { LectureList } from '../syllabus/lecture-list';
import { lecturesFor } from '../syllabus/lectures';
import { CATALOGUE, lessonsOf, STYLES, type CatalogueCourse, type Style } from './catalogue';
import { Checks } from './checks';
import { slugOf, useLessons, useWidgets, type LoadedLesson } from './load';

/** The block a style puts first, if the lesson has one. */
const LEADS: Readonly<Record<Style, Block['kind'] | undefined>> = {
  concept: undefined,
  proof: 'result',
  lab: 'widget',
  desk: 'widget',
  case: undefined,
};
const LEAD_TITLE = { proof: 'The result', lab: 'Run it first', desk: 'Trade it first' } as const;

export function ordered(style: Style, blocks: readonly Block[]) {
  const i = blocks.findIndex((b) => b.kind === LEADS[style]);
  const lead = blocks[i];
  return { lead, rest: lead ? blocks.filter((_, j) => j !== i) : blocks };
}

export function CourseLessonPage() {
  const { course, lesson } = useParams();
  const c = CATALOGUE.find((x) => x.id === course);
  if (!c || !lessonsOf(c).some((l) => slugOf(l) === lesson))
    return <Navigate to={c ? `/courses/${c.id}` : '/courses'} replace />;
  return <Frame key={c.id} c={c} slug={lesson ?? ''} />;
}

function Frame({ c, slug }: { c: CatalogueCourse; slug: string }) {
  const at = useLessons(c)?.get(slug);
  return (
    <div className="study mx-auto grid max-w-[84rem] gap-x-14 px-4 pt-6 pb-28 sm:px-6 md:pb-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:px-10 xl:grid-cols-[15rem_minmax(0,44rem)_13rem]">
      <nav aria-label="Lessons" className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto pr-2">
          <Contents c={c} slug={slug} />
        </div>
      </nav>
      <div className="min-w-0">
        <Link
          to={`/courses/${c.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden /> {c.title}
        </Link>
        {at ? (
          <Article key={slug} c={c} l={at} />
        ) : (
          <p className="py-20 text-muted">Opening the lesson…</p>
        )}
      </div>
      {at && <OnThisPage l={at} />}
    </div>
  );
}

/** Sections by name; the open one shows its lessons. */
function Contents({ c, slug }: { c: CatalogueCourse; slug: string }) {
  return (
    <ol className="space-y-1 text-sm">
      {c.sections.map((s, i) => {
        const open = s.lessons.some((l) => slugOf(l) === slug);
        const first = s.lessons[0];
        return (
          <li key={s.title}>
            <Link
              to={`/courses/${c.id}/${first ? slugOf(first) : ''}`}
              className={cn(
                'grid grid-cols-[1.75rem_1fr] py-1.5 leading-snug hover:text-fg',
                open ? 'font-semibold' : 'text-muted',
              )}
            >
              <span className="num">{i + 1}</span>
              {s.title}
            </Link>
            {open && (
              <ol className="mt-1 mb-3 ml-2 border-l border-line">
                {s.lessons.map((l) => {
                  const here = slugOf(l) === slug;
                  return (
                    <li key={l.ref}>
                      <Link
                        to={`/courses/${c.id}/${slugOf(l)}`}
                        aria-current={here ? 'page' : undefined}
                        className={cn(
                          '-ml-px block border-l-2 py-1.5 pl-4.5 leading-snug',
                          here
                            ? 'border-accent font-medium text-accent'
                            : 'border-transparent text-muted hover:text-fg',
                        )}
                      >
                        {l.title}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </li>
        );
      })}
    </ol>
  );
}

const nameOf = (b: Block) =>
  b.kind === 'definition'
    ? b.term
    : b.kind === 'head' || b.kind === 'result' || b.kind === 'derive'
      ? b.title
      : undefined;
const anchor = (name: string) => `at-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

function OnThisPage({ l }: { l: LoadedLesson }) {
  const { lead, rest } = ordered(l.style, l.placed.section.blocks);
  const names = new Set([...(lead ? [lead] : []), ...rest].flatMap((b) => nameOf(b) ?? []));
  const ends = [...(l.extra ? ['Summary', 'Check your understanding'] : []), 'Solved problems'];
  return (
    <aside className="hidden xl:block">
      <div className="sticky top-24 pt-12 text-sm">
        <p className="mb-2 font-semibold">On this page</p>
        <ul>
          {[...names, ...ends].map((n) => (
            <li key={n}>
              <button
                type="button"
                className="py-1 text-left leading-snug text-muted hover:text-fg"
                onClick={() => {
                  document
                    .getElementById(anchor(n))
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {n}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function Article({ c, l }: { c: CatalogueCourse; l: LoadedLesson }) {
  const widgets = useWidgets(l) ?? {};
  const { section, part } = l.placed;
  const { lead, rest } = ordered(l.style, section.blocks);
  const path = `${l.course.id}/${section.id}`;
  const all = lessonsOf(c);
  const at = all.findIndex((x) => x.ref === l.ref);
  const inSection = c.sections.findIndex((s) => s.lessons.some((x) => x.ref === l.ref));
  const n = `${inSection + 1}.${(c.sections[inSection]?.lessons.findIndex((x) => x.ref === l.ref) ?? 0) + 1}`;
  return (
    <article>
      <header className="mt-5">
        <h1 className="display text-3xl text-balance sm:text-[2.75rem]">{l.title}</h1>
        <p className="mt-3 text-[15px] text-muted">
          Lesson {n}. <span className="font-semibold text-accent">{STYLES[l.style].name}.</span>{' '}
          {STYLES[l.style].how}
        </p>
        <p className="mt-6 text-xl leading-relaxed">{section.plain}</p>
        <SourceTags refs={section.sources} className="mt-5" />
      </header>
      <div className="mt-10 space-y-9 text-lg leading-[1.7]">
        {lead && (
          <section className="space-y-4">
            {l.style in LEAD_TITLE && (
              <h2 className="display text-2xl">{LEAD_TITLE[l.style as keyof typeof LEAD_TITLE]}</h2>
            )}
            <Piece b={lead} path={path} widgets={widgets} />
          </section>
        )}
        {rest.map((b, i) => (
          <Piece key={i} b={b} path={path} widgets={widgets} />
        ))}
      </div>
      {l.extra && (
        <>
          <section
            id={anchor('Summary')}
            aria-label="Summary"
            className="mt-16 scroll-mt-24 rounded-2xl bg-panel-strong p-5 sm:p-7"
          >
            <h2 className="display text-2xl sm:text-3xl">Summary</h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-lg leading-relaxed marker:text-accent">
              {l.extra.summary.map((s) => (
                <li key={s}>
                  <Rich>{s}</Rich>
                </li>
              ))}
            </ul>
          </section>
          <section
            id={anchor('Check your understanding')}
            aria-label="Check your understanding"
            className="mt-16 scroll-mt-24"
          >
            <h2 className="display text-2xl sm:text-3xl">Check your understanding</h2>
            <Checks checks={l.extra.checks} />
          </section>
        </>
      )}
      {section.problems.length > 0 && (
        <section
          id={anchor('Solved problems')}
          aria-label="Solved problems"
          className="mt-16 scroll-mt-24"
        >
          <h2 className="display text-2xl sm:text-3xl">Solved problems</h2>
          <p className="mt-2 text-muted">Try each on paper first, then open the solution.</p>
          <ol className="mt-5 border-b border-line">
            {section.problems.map((p, i) => (
              <ProblemView key={i} n={String(i + 1)} p={p} />
            ))}
          </ol>
        </section>
      )}
      <LectureList lectures={lecturesFor(l.course.id, part.name)} />
      <nav aria-label="Next and previous" className="mt-16 grid gap-3 sm:grid-cols-2">
        {[all[at - 1], all[at + 1]].map((x, i) =>
          x ? (
            <Link
              key={x.ref}
              to={`/courses/${c.id}/${slugOf(x)}`}
              className={cn(
                'rounded-2xl border border-line p-5 hover:border-accent',
                i === 1 && 'sm:col-start-2 sm:text-right',
              )}
            >
              <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                {i === 0 && <ArrowLeft className="h-4 w-4" aria-hidden />}
                {i === 0 ? 'Previous' : 'Next'}
                {i === 1 && <ArrowRight className="h-4 w-4" aria-hidden />}
              </span>
              <span className="mt-1 block leading-snug font-semibold">{x.title}</span>
            </Link>
          ) : null,
        )}
      </nav>
    </article>
  );
}

/** A block in reading style: definitions and results on calm panels, answers one tap away. */
function Piece({ b, path, widgets }: { b: Block; path: string; widgets: Widgets }) {
  const name = nameOf(b);
  const id = name ? anchor(name) : undefined;
  if (b.kind === 'definition' || b.kind === 'result')
    return (
      <section
        id={id}
        aria-label={name}
        className={cn(
          'scroll-mt-24 rounded-2xl p-5 sm:p-7',
          b.kind === 'result' ? 'bg-panel-strong' : 'bg-well',
        )}
      >
        <p className="text-sm font-semibold text-accent">
          {b.kind === 'result' ? 'Result' : 'Definition'}
        </p>
        <h3 className="mt-1 mb-3 text-xl font-semibold">{name}</h3>
        <LineList lines={b.lines} />
      </section>
    );
  if (b.kind === 'example')
    return (
      <section aria-label={b.title} className="border-y border-line py-6">
        <h3 className="mb-3 text-xl font-semibold">{b.title}</h3>
        <LineList lines={b.ask} />
        <details className="mt-4">
          <summary className="w-fit cursor-pointer py-1.5 font-semibold text-accent">
            Show the solution
          </summary>
          <div className="pt-3">
            <LineList lines={b.work} />
          </div>
        </details>
      </section>
    );
  return (
    <div id={id} className="scroll-mt-24">
      <BlockView b={b} path={path} widgets={widgets} />
    </div>
  );
}
