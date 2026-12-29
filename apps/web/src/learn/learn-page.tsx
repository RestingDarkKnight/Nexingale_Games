/** /learn: the seven subjects, which question leads where, and the way into the sources. */
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';

import payoff from '@/assets/payoff.webp';

import { HedgeArt, VolArt } from './art';
import { HEDGE_STAGES } from './hedging/stages';
import { LADDERS } from './quiz/ladders';
import { cleared, useQuiz } from './quiz/store';
import { SOURCES, sourceOf, type SourceId } from './sources';
import { SUBJECTS, type Subject } from './subjects';
import { Completion } from './syllabus/completion';
import { PARTS, topicsOf } from './syllabus/topics';
import { VOL_STAGES } from './volatility/stages';

const booksFor = (id: Subject['id']) =>
  (Object.keys(SOURCES) as SourceId[]).filter((s) => sourceOf(s).subjects.includes(id));
const STAGES = { hedging: HEDGE_STAGES.length, volatility: VOL_STAGES.length };
const isBuilt = (id: string): id is keyof typeof STAGES => id in STAGES;

/** Which stages answer a question: the main one first, then where to go deeper. */
const QUESTIONS: readonly {
  readonly ask: string;
  readonly go: readonly { readonly to: string; readonly label: string; readonly main?: true }[];
}[] = [
  {
    ask: 'Where does the option formula come from?',
    go: [
      { to: '/learn/black-scholes', label: 'Solve it yourself', main: true },
      { to: '/learn/black-scholes/average', label: 'The price as an average' },
      { to: '/journeys/option-price', label: 'The story in 3D' },
    ],
  },
  {
    ask: 'How many shares hedge an option?',
    go: [
      { to: '/learn/hedging?stage=delta', label: 'Delta', main: true },
      { to: '/learn/hedging?stage=rebalance', label: 'Keep adjusting' },
    ],
  },
  {
    ask: 'What if the price jumps overnight?',
    go: [
      { to: '/learn/hedging?stage=gap', label: 'The gap', main: true },
      { to: '/learn/hedging?stage=worst', label: 'The worst case' },
      { to: '/learn/hedging?stage=desk', label: 'Risky desk' },
    ],
  },
  {
    ask: 'How big is a normal day?',
    go: [
      { to: '/learn/volatility?stage=sixteen', label: 'Rule of sixteen', main: true },
      { to: '/learn/volatility?stage=clumps', label: 'Storms cluster' },
    ],
  },
  {
    ask: 'What does the market expect?',
    go: [
      { to: '/learn/volatility?stage=implied', label: 'Implied volatility', main: true },
      { to: '/learn/volatility?stage=smile', label: 'The lean' },
      { to: '/learn/volatility?stage=desk', label: 'Bend the surface' },
    ],
  },
  {
    ask: 'Can a machine hedge better than a formula?',
    go: [
      { to: '/learn/hedging?stage=replay', label: 'Deep Hedging replay', main: true },
      { to: '/learn/hedging?stage=learn', label: 'Let it learn' },
    ],
  },
];

export function LearnHubPage() {
  const stories = SUBJECTS.filter((s) => isBuilt(s.id));
  return (
    <div className="pt-8 sm:pt-12">
      <header>
        <h1 className="display text-5xl sm:text-6xl">Seven subjects</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
          Built from {Object.keys(SOURCES).length} books and papers. Every item says which one it
          comes from.{' '}
          <Link to="/learn/sources" className="text-accent hover:underline">
            See the shelf
          </Link>
        </p>
      </header>
      <section aria-label="The syllabus" className="mt-10 rounded-2xl bg-panel-strong p-6 sm:p-8">
        <Completion />
        <p className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <span className="text-[15px] text-muted">
            The full path, from probability to market execution.
          </span>
          <Link to="/learn/syllabus" className="font-medium text-accent hover:underline">
            See every topic
          </Link>
        </p>
      </section>
      <section aria-label="Foundations" className="mt-14">
        <h2 className="display text-3xl">Foundations</h2>
        <p className="mt-2 max-w-xl text-[15px] text-muted">
          The maths under all seven subjects, from the first coin toss.
        </p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {PARTS.filter((p) => p.shelf === 'foundations').map((p) => {
            const all = topicsOf(p);
            const live = all.filter((t) => t.to).length;
            const row = (
              <>
                <span className="display min-w-0 flex-1 text-xl sm:text-2xl">{p.name}</span>
                <span className="num shrink-0 text-xs text-muted">
                  {live > 0 ? `${live}/${all.length} topics` : 'Soon'}
                </span>
              </>
            );
            return (
              <li key={p.id}>
                {live > 0 ? (
                  <Link
                    to={`/learn/${p.id}`}
                    className="flex items-baseline gap-4 py-4 hover:text-accent"
                  >
                    {row}
                  </Link>
                ) : (
                  <span className="flex items-baseline gap-4 py-4 text-muted">{row}</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <ul className="mt-14 grid gap-6 lg:grid-cols-2">
        {stories.map((s) => (
          <li key={s.id}>
            <LiveCard s={s} />
          </li>
        ))}
      </ul>
      <Link
        to="/learn/black-scholes"
        aria-label="Can you solve Black–Scholes?"
        className="lilac group mt-6 grid items-center gap-6 overflow-hidden rounded-2xl p-6 sm:p-9 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      >
        <span>
          <span className="display block text-3xl leading-[1.02] sm:text-5xl">
            Can you solve Black–Scholes?
          </span>
          <span className="mt-4 block max-w-lg text-[15px] leading-relaxed text-muted">
            The centrepiece of Pricing. Derive the formula line by line, check it with your own
            code, then break it.
          </span>
          <span className="mt-6 inline-flex items-center gap-1.5 font-medium">
            Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </span>
        <img src={payoff} alt="" className="mx-auto w-full max-w-xs" />
      </Link>
      <Link
        to="/learn/mixed"
        aria-label="One trade, end to end"
        data-slot="card"
        className="group mt-6 flex flex-wrap items-center gap-x-10 gap-y-5 rounded-2xl border border-line bg-card p-6 hover:border-accent sm:p-9"
      >
        <span className="min-w-0 flex-1 basis-80">
          <span className="display block text-3xl sm:text-5xl">One trade, end to end</span>
          <span className="mt-4 block max-w-lg text-[15px] leading-relaxed text-muted">
            The last subject mixes the other six. Take one idea from the first thought to the
            verdict, then live your plan two thousand times.
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-accent">
          Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
      <section aria-label="Courses by subject" className="mt-14">
        <h2 className="display text-3xl">Courses by subject</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {SUBJECTS.filter((s) => s.id !== 'mixed').map((s) => (
            <li
              key={s.id}
              aria-label={s.name}
              className="grid gap-2 py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6"
            >
              <span className="display text-2xl">{s.name}</span>
              <div>
                <p className="text-[15px] text-muted">{s.blurb}</p>
                <ul className="mt-2 space-y-1.5">
                  {PARTS.filter((p) => p.shelf === s.id && p.n > 0).map((p) => (
                    <li key={p.id}>
                      <Link
                        to={`/learn/${p.id}`}
                        className="flex items-baseline gap-4 py-0.5 hover:text-accent"
                      >
                        <span className="min-w-0 flex-1 font-medium">{p.name}</span>
                        <span className="num shrink-0 text-xs text-muted">
                          {p.topics.length} topics
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-14 grid gap-14 lg:grid-cols-2">
        <section aria-label="Start from a question">
          <h2 className="display text-3xl">Start from a question</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {QUESTIONS.map((q) => (
              <li key={q.ask} className="py-4">
                <p className="text-[15px]">{q.ask}</p>
                <p className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  {q.go.map((g) => (
                    <Link
                      key={g.to}
                      to={g.to}
                      className={
                        g.main
                          ? 'text-accent hover:underline'
                          : 'text-muted hover:text-fg hover:underline'
                      }
                    >
                      {g.label}
                    </Link>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-label="Side by side" className="min-w-0">
          <h2 className="display text-3xl">Side by side</h2>
          <table className="mt-4 w-full border-y border-line text-left text-sm">
            <thead className="sr-only">
              <tr>
                <th>Subject</th>
                <th>Question</th>
                <th>Try it</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SUBJECTS.map((s) => (
                <tr key={s.id} className="align-top">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    {s.name}
                  </th>
                  <td className="py-3 pr-4 text-muted">{s.ask}</td>
                  <td className="py-3 text-muted">{s.instrument}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

function LiveCard({ s }: { s: Subject }) {
  const { quiz } = useQuiz();
  if (!isBuilt(s.id)) return null;
  const Art = s.id === 'hedging' ? HedgeArt : VolArt;
  return (
    <Link
      to={`/learn/${s.id}`}
      aria-label={s.name}
      data-slot="card"
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition-colors hover:border-accent"
    >
      <span className="block border-b border-line bg-surface/50">
        <Art className="block h-52 w-full" />
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="display text-4xl">{s.name}</span>
        <span className="mt-2 text-[15px] leading-relaxed text-muted">{s.blurb}</span>
        <span className="mt-4 text-sm">
          {s.instrument}. {s.replay}.
        </span>
        <span className="num mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-xs text-muted">
          <span>{STAGES[s.id]} stages</span>
          <span>{booksFor(s.id).length} sources</span>
          <span>
            {cleared(quiz, s.id)}/{LADDERS[s.id].length} rungs
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-sm text-accent">
            Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </span>
      </span>
    </Link>
  );
}
