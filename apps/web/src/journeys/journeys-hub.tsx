/** The journeys as the dashboard shows them: the live one, what comes next, and question links. */
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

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
        <span className="num text-xs text-accent">Journey</span>
        <span className="display mt-2 text-3xl sm:text-4xl">{live.name}</span>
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

export function PlannedJourneys() {
  return (
    <section aria-label="Next journeys">
      <h2 className="display mb-3 text-2xl">Next journeys</h2>
      <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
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
  );
}

export function QuestionLinks() {
  return (
    <section aria-label="Start from the question">
      <h2 className="display mb-1 text-2xl">Start from the question</h2>
      <ul className="divide-y divide-line">
        {QUESTIONS.map((q) => (
          <li key={q.ask} className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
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
  );
}
