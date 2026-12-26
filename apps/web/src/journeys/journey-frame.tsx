/** What the journeys share: header, story, desk, derivations, checks and the list of stages. */
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { Derive } from '@/learn/course/derive';
import type { Step } from '@/learn/course/types';
import { SourceTags } from '@/learn/source-tags';
import type { SourceRef } from '@/learn/sources';
import { CheckCard } from '@/pages/prep/research-page';

import { checksKey, type JourneyId } from './catalog';
import { ScrollStory, StageIndex, type SceneLoader } from './scroll-story';
import type { StoryStage } from './story';

export interface Working {
  readonly id: string;
  readonly title: string;
  readonly lead: string;
  readonly steps: readonly Step[];
  readonly sources: readonly SourceRef[];
}

export interface JourneyCheck {
  readonly prompt: string;
  readonly answer: number;
  readonly shown: string;
  readonly why: string;
  readonly abs?: number;
}

export function JourneyFrame<P extends object>({
  id,
  name,
  title,
  lead,
  stages,
  rest,
  load,
  brands,
  real,
  desk,
  workings,
  checks,
  next,
  note,
}: {
  id: JourneyId;
  name: string;
  title: ReactNode;
  lead: string;
  stages: readonly StoryStage<P>[];
  rest: P;
  load: SceneLoader<P>;
  /** Real firms, shown under the title. */
  brands?: ReactNode;
  /** The same idea in the real world. */
  real?: { readonly title: string; readonly lead: string; readonly body: ReactNode };
  desk: { readonly title: string; readonly lead: string; readonly body: ReactNode };
  workings: readonly Working[];
  checks: readonly JourneyCheck[];
  /** Where to go from here. */
  next: readonly { readonly to: string; readonly label: string; readonly kind: string }[];
  note: string;
}) {
  return (
    <article aria-label={name}>
      <header className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 sm:pt-10 lg:px-10">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Home
        </Link>
        <h1 className="display mt-5 max-w-3xl text-5xl sm:text-7xl">{title}</h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{lead}</p>
        {brands}
        <p className="mt-5 flex items-center gap-2 text-sm text-muted">
          <ArrowDown className="h-4 w-4 text-accent" aria-hidden /> Scroll. Select any word to see
          what it means.
        </p>
      </header>

      <ScrollStory stages={stages} rest={rest} load={load}>
        {(goTo) => (
          <div className="relative border-t border-line">
            <div className="mx-auto max-w-6xl space-y-20 px-4 pt-14 pb-28 sm:px-6 md:pb-16 lg:px-10">
              {real && (
                <section id="stage-real" aria-label={real.title}>
                  <h2 className="display text-4xl sm:text-5xl">{real.title}</h2>
                  <p className="mt-3 mb-6 max-w-xl text-[15px] leading-relaxed text-muted">
                    {real.lead}
                  </p>
                  {real.body}
                </section>
              )}

              <section id="stage-desk" aria-label={desk.title}>
                <h2 className="display text-4xl sm:text-5xl">{desk.title}</h2>
                <p className="mt-3 mb-6 max-w-xl text-[15px] leading-relaxed text-muted">
                  {desk.lead}
                </p>
                {desk.body}
              </section>

              <section id="stage-working" aria-label="Work it out">
                <h2 className="display text-4xl sm:text-5xl">Work it out</h2>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
                  Every line of the working. You fill in the ones that matter.
                </p>
                <div className="mt-6 space-y-10">
                  {workings.map((w) => (
                    <div key={w.id}>
                      <p className="mb-4 max-w-2xl text-[15px] leading-relaxed">{w.lead}</p>
                      <Derive path={`journey-${id}/${w.id}`} title={w.title} steps={w.steps} />
                      <SourceTags refs={w.sources} className="mt-3" />
                    </div>
                  ))}
                </div>
              </section>

              <section id="stage-checks" aria-label="Check yourself">
                <h2 className="display text-4xl">Check yourself</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {checks.map((c, n) => (
                    <CheckCard key={c.prompt} paperId={checksKey(id)} index={n} c={c} />
                  ))}
                </div>
              </section>

              <nav aria-label="Go deeper">
                <h2 className="display text-3xl">Go deeper</h2>
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {next.map((n) => (
                    <li key={n.to}>
                      <Link to={n.to} className="group flex items-center gap-4 py-3.5">
                        <span className="min-w-0 flex-1 font-medium">{n.label}</span>
                        <span className="num text-xs text-muted uppercase">{n.kind}</span>
                        <ArrowRight
                          className="h-4 w-4 text-accent transition-transform group-hover:translate-x-1"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <StageIndex stages={stages} goTo={goTo} />

              <p className="max-w-2xl text-xs leading-relaxed text-muted">{note}</p>
            </div>
          </div>
        )}
      </ScrollStory>
    </article>
  );
}
