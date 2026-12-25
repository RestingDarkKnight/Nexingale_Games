/** What every subject page shares: header, story, instrument, paper replay, quiz door and index. */
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { ScrollStory, StageIndex, type SceneLoader } from '@/journeys/scroll-story';
import type { StoryStage } from '@/journeys/story';

import { LADDERS } from './quiz/ladders';
import { cleared, useQuiz } from './quiz/store';
import { SourceTags } from './source-tags';
import { sourceOf, type SourceId, type SourceRef } from './sources';
import { subjectOf } from './subjects';

interface Block {
  readonly title: string;
  readonly lead: string;
  readonly sources: readonly SourceRef[];
  readonly body: ReactNode;
}

export function SubjectFrame<P extends object>({
  id,
  title,
  lead,
  stages,
  rest,
  load,
  desk,
  replay,
}: {
  id: 'hedging' | 'volatility';
  title: ReactNode;
  lead: string;
  stages: readonly StoryStage<P>[];
  rest: P;
  load: SceneLoader<P>;
  desk: Block;
  replay: Block;
}) {
  const books = [...new Set(stages.flatMap((s) => (s.sources ?? []).map((r) => r.id)))];
  const { quiz } = useQuiz();
  const rungs = LADDERS[id].length;
  const done = cleared(quiz, id);
  return (
    <article aria-label={subjectOf(id)?.name}>
      <header className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 sm:pt-10 lg:px-10">
        <Link
          to="/learn"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Subjects
        </Link>
        <h1 className="display mt-5 max-w-3xl text-5xl sm:text-7xl">{title}</h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">{lead}</p>
        <Bookshelf ids={books} />
        <p className="mt-6 flex items-center gap-2 text-sm text-muted">
          <ArrowDown className="h-4 w-4 text-accent" aria-hidden /> Scroll. Select any word to see
          what it means.
        </p>
      </header>
      <ScrollStory stages={stages} rest={rest} load={load}>
        {(goTo) => (
          <div className="relative border-t border-line">
            <div className="mx-auto max-w-6xl space-y-20 px-4 pt-14 pb-28 sm:px-6 md:pb-16 lg:px-10">
              <Section id="desk" block={desk} />
              <Section id="replay" block={replay} />
              <section id="stage-quiz" aria-label="Quiz">
                <Link
                  to={`/learn/${id}/quiz`}
                  data-slot="card"
                  className="group flex flex-wrap items-center gap-x-8 gap-y-4 rounded-2xl border border-line bg-card p-6 hover:border-accent sm:p-8"
                >
                  <span className="min-w-0 flex-1">
                    <span className="display block text-4xl">Climb the ladder</span>
                    <span className="mt-2 block text-[15px] text-muted">
                      Five rungs, from spotting the idea to a timed boss round.
                    </span>
                  </span>
                  <span className="num text-sm text-muted">
                    {done}/{rungs} rungs
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-accent">
                    {done ? 'Carry on' : 'Start'}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </section>
              <StageIndex stages={stages} goTo={goTo} />
              <p className="max-w-2xl text-xs leading-relaxed text-muted">
                Words, drawings, code and problems are Nexingale’s own; the tags say where to read
                each idea in full. Every number is computed on this page from simulated markets,
                with zero interest rates and no dividends. Not trading advice.
              </p>
            </div>
          </div>
        )}
      </ScrollStory>
    </article>
  );
}

function Bookshelf({ ids }: { ids: readonly SourceId[] }) {
  return (
    <p className="mt-5 max-w-2xl text-sm text-muted">
      From{' '}
      {ids.map((b, i) => (
        <span key={b}>
          {i > 0 && (i === ids.length - 1 ? ' and ' : ', ')}
          <Link
            to={`/learn/sources?book=${b}`}
            className="text-fg hover:text-accent hover:underline"
          >
            {sourceOf(b).short}
          </Link>
        </span>
      ))}
      .
    </p>
  );
}

function Section({ id, block }: { id: string; block: Block }) {
  return (
    <section id={`stage-${id}`} aria-label={block.title}>
      <h2 className="display text-4xl sm:text-5xl">{block.title}</h2>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">{block.lead}</p>
      <SourceTags refs={block.sources} className="mt-4 mb-7" />
      {block.body}
    </section>
  );
}
