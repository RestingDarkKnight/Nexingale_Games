/** /journeys: the scroll-driven journeys, and "start from the question" links into the platform. */
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import { SectionHead } from '@/pages/prep/prep-home';
import { useResearch } from '@/research/store';

import { JOURNEYS, JOURNEY_FACTS, OPTION_CHECKS_ID, QUESTIONS, type Answer } from './catalog';
import { SurfaceArt } from './surface-art';

const TONE: Record<Answer['kind'], string> = {
  Journey: 'bg-accent',
  Game: 'bg-bid',
  Paper: 'bg-info',
  Puzzle: 'bg-warn',
};

export function JourneyCard() {
  const { research } = useResearch();
  const solved = research.solved[OPTION_CHECKS_ID]?.length ?? 0;
  const live = JOURNEYS[0];
  if (!live?.to) return null;
  return (
    <Link
      to={live.to}
      aria-label={live.name}
      data-slot="card"
      className="group grid overflow-hidden rounded-2xl border border-line bg-card transition-colors hover:border-line-strong md:grid-cols-[minmax(0,1.2fr)_1fr]"
    >
      <span className="block border-b border-line bg-surface/50 md:order-2 md:border-b-0 md:border-l">
        <SurfaceArt className="block h-full max-h-64 w-full md:max-h-none" />
      </span>
      <span className="flex flex-col justify-center p-6 sm:p-8">
        <span className="display text-3xl sm:text-4xl">{live.name}</span>
        <span className="mt-3 text-[15px] leading-relaxed text-muted">{live.blurb}</span>
        <span className="num mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          <span>{JOURNEY_FACTS.stages} stages</span>
          <span>1 game</span>
          <span>
            {solved}/{JOURNEY_FACTS.checks} checks
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-sm text-accent">
            Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </span>
      </span>
    </Link>
  );
}

export function JourneysPage() {
  return (
    <div className="pt-8 sm:pt-12">
      <header className="max-w-2xl">
        <h1 className="display text-4xl sm:text-5xl">Journeys</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Scroll through one idea in 3D, then run it yourself.
        </p>
      </header>
      <section aria-label="Open now" className="mt-8">
        <JourneyCard />
      </section>
      <section aria-label="Coming next" className="mt-5">
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {JOURNEYS.filter((j) => !j.to).map((j) => (
            <li key={j.id} className="bg-card p-5" aria-label={`${j.name} (soon)`}>
              <span className="flex items-baseline justify-between gap-3">
                <span className="display text-xl">{j.name}</span>
                <span className="num text-xs text-muted">Soon</span>
              </span>
              <span className="mt-1 block text-sm text-muted">{j.blurb}</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="Start from the question" className="mt-14">
        <SectionHead title="Start from the question" />
        <ul className="divide-y divide-line">
          {QUESTIONS.map((q) => (
            <li
              key={q.ask}
              className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"
            >
              <span className="text-[15px]">{q.ask}</span>
              <span className="flex flex-wrap gap-x-6 gap-y-2">
                {q.answers.map((a) => (
                  <Link
                    key={a.to}
                    to={a.to}
                    className="inline-flex items-center gap-2 text-sm hover:text-accent hover:underline"
                  >
                    <span aria-hidden className={`h-2 w-2 rounded-full ${TONE[a.kind]}`} />
                    <span>
                      {a.label} <span className="text-xs text-muted">{a.kind}</span>
                    </span>
                  </Link>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
