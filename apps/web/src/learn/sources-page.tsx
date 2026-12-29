/** /learn/sources: every book and paper, and everything on the site drawn from each. */
import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';

import { stageLink } from '@/journeys/catalog';
import { MAKER_STAGES } from '@/journeys/maker/stages';
import { ORDER_STAGES } from '@/journeys/order/stages';
import { FOLIO_STAGES } from '@/journeys/portfolio/stages';
import { cn } from '@/lib/utils';

import { BLACK_SCHOLES } from './black-scholes/course';
import { CHANCE } from './chance/course';
import { placed } from './course/types';
import { HEDGE_STAGES } from './hedging/stages';
import { LADDERS } from './quiz/ladders';
import { RANDOM_VARIABLES } from './random-variables/course';
import { LIMITS } from './limits/course';
import { DATA } from './data/course';
import { PROCESSES } from './processes/course';
import { RIGOUR } from './rigour/course';
import { ITO } from './ito/course';
import { CONTRACTS } from './contracts/course';
import { PRICING_OPTIONS } from './pricing-options/course';
import { GREEKS } from './greeks/course';
import { VOLATILITY_COURSE } from './volatility-course/course';
import { BEYOND } from './beyond/course';
import { RISK } from './risk/course';
import { MACHINES } from './machines/course';
import { CROWDS } from './crowds-course/course';
import { BOOK } from './book/course';
import { EXECUTION } from './execution/course';
import { MIXED } from './mixed/course';
import { SEVERAL_VARIABLES } from './several-variables/course';
import { SOURCES, sourceOf, type SourceId, type SourceRef } from './sources';
import { subjectOf } from './subjects';
import { FREE_COURSES } from './syllabus/lectures';
import { VOL_STAGES } from './volatility/stages';

interface Use {
  readonly to: string;
  readonly label: string;
  readonly at?: string;
}

const STORIES = [
  { link: (s: string) => `/learn/hedging?stage=${s}`, stages: HEDGE_STAGES },
  { link: (s: string) => `/learn/volatility?stage=${s}`, stages: VOL_STAGES },
  { link: (s: string) => stageLink('order-life', s), stages: ORDER_STAGES },
  { link: (s: string) => stageLink('market-maker', s), stages: MAKER_STAGES },
  { link: (s: string) => stageLink('portfolio', s), stages: FOLIO_STAGES },
] as const;
const COURSES = [
  CHANCE,
  RANDOM_VARIABLES,
  SEVERAL_VARIABLES,
  LIMITS,
  DATA,
  PROCESSES,
  RIGOUR,
  ITO,
  CONTRACTS,
  PRICING_OPTIONS,
  GREEKS,
  VOLATILITY_COURSE,
  BEYOND,
  RISK,
  MACHINES,
  CROWDS,
  BOOK,
  EXECUTION,
  MIXED,
  BLACK_SCHOLES,
];

/** Stages and course sections that draw on a source, and how many quiz questions do. */
export function usesOf(id: SourceId): { stages: readonly Use[]; questions: number } {
  const stages = STORIES.flatMap(({ link, stages: all }) =>
    all.flatMap((s) =>
      s.sources
        .filter((r: SourceRef) => r.id === id)
        .map((r) => ({
          to: link(s.id),
          label: s.name,
          ...(r.at ? { at: r.at } : {}),
        })),
    ),
  );
  const sections = COURSES.flatMap((c) =>
    placed(c).flatMap(({ section: s }) =>
      s.sources
        .filter((r) => r.id === id)
        .map((r) => ({
          to: `/learn/${c.id}/${s.id}`,
          label: s.title,
          ...(r.at ? { at: r.at } : {}),
        })),
    ),
  );
  const questions = Object.values(LADDERS)
    .flat()
    .flatMap((r) => r.questions)
    .filter((q) => q.source.id === id).length;
  return { stages: [...stages, ...sections], questions };
}

export function SourcesPage() {
  const [params] = useSearchParams();
  const wanted = params.get('book');
  useEffect(() => {
    if (!wanted) return;
    const raf = requestAnimationFrame(() => {
      document.getElementById(`book-${wanted}`)?.scrollIntoView({ block: 'center' });
    });
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [wanted]);
  const ids = Object.keys(SOURCES) as SourceId[];
  const used = ids.filter((id) => usesOf(id).stages.length > 0);
  const waiting = ids.filter((id) => usesOf(id).stages.length === 0);
  return (
    <div className="mx-auto max-w-4xl pt-8 sm:pt-12">
      <Link
        to="/learn"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Subjects
      </Link>
      <h1 className="display mt-5 text-5xl sm:text-6xl">The shelf</h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        Our words, drawings and problems are our own. These are the books and papers behind them. We
        link to the original where it has a public page, and never host copies.
      </p>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {used.map((id) => (
          <Entry key={id} id={id} lit={id === wanted} />
        ))}
      </ul>
      <h2 className="display mt-14 text-3xl">For the next subjects</h2>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {waiting.map((id) => (
          <Entry key={id} id={id} lit={id === wanted} />
        ))}
      </ul>
      <h2 className="display mt-14 text-3xl">Free courses</h2>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        Good teachers who put their lectures online. Topic pages point to the matching lecture. We
        never copy their videos, notes or problems.
      </p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {Object.values(FREE_COURSES).map((c) => (
          <li key={c.url} className="py-4">
            <a
              href={c.url}
              target="_blank"
              rel="noreferrer"
              className="display text-xl hover:text-accent hover:underline"
            >
              {c.name}
            </a>
            <p className="mt-1 text-sm text-muted">{c.by}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Entry({ id, lit }: { id: SourceId; lit: boolean }) {
  const s = sourceOf(id);
  const { stages, questions } = usesOf(id);
  return (
    <li id={`book-${id}`} className={cn('py-5', lit && 'border-l-2 border-l-accent pl-4')}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="display text-xl">
          {s.url ? (
            <a
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="hover:text-accent hover:underline"
            >
              {s.title}
            </a>
          ) : (
            s.title
          )}
        </h3>
        <span className="num text-xs text-muted capitalize">
          {s.kind}, {s.year}
        </span>
      </div>
      <p className="mt-1 text-sm text-muted">{s.authors}</p>
      {stages.length > 0 ? (
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
          {stages.map((u) => (
            <Link key={u.to} to={u.to} className="hover:text-accent hover:underline">
              {u.label} {u.at && <span className="text-xs text-muted">{u.at}</span>}
            </Link>
          ))}
          {questions > 0 && (
            <span className="text-muted">
              {questions} {questions === 1 ? 'question' : 'questions'}
            </span>
          )}
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted">
          Planned for {s.subjects.map((x) => subjectOf(x)?.name ?? x).join(' and ')}.
        </p>
      )}
    </li>
  );
}
