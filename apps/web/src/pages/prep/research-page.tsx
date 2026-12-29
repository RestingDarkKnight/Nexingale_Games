/**
 * /prep/research: the Research Lab. Breakdowns first, then the reading list and bookshelf.
 * /prep/research/:id: one breakdown: the idea, why it matters, idea cards, then two checks.
 */
import { ArrowRight, Check, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { PrepArt } from '@/components/art/game-art';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  BREAKDOWNS,
  PAPERS,
  RESEARCH_TOPICS,
  checkRight,
  paperById,
  type Check as CheckQ,
  type Paper,
  type ResearchTopic,
} from '@/research/papers';
import { useResearch } from '@/research/store';

import { Badge, Dots, Select } from '../games';
import { SectionHead } from './prep-home';
import { BackToPrep } from './track-page';

const topicLabel = (t: ResearchTopic) => RESEARCH_TOPICS.find((x) => x.id === t)?.label ?? t;

export function ResearchPage() {
  const { research } = useResearch();
  const [topic, setTopic] = useState<ResearchTopic | 'all'>('all');
  const inTopic = (p: Paper) => topic === 'all' || p.topic === topic;
  const breakdowns = BREAKDOWNS.filter(inTopic);
  const reading = PAPERS.filter((p) => !p.breakdown && p.kind === 'paper' && inTopic(p));
  const books = PAPERS.filter((p) => p.kind === 'book' && inTopic(p));
  return (
    <div className="pt-6 sm:pt-10">
      <BackToPrep />
      <header className="mt-4 max-w-2xl">
        <h1 className="display text-4xl sm:text-5xl">Research Lab</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          The papers quants actually read, in plain words. Every breakdown ends with two checks.
        </p>
      </header>
      <div className="mt-6">
        <Select
          label="Topic"
          value={topic}
          onChange={(v) => {
            setTopic(v as ResearchTopic | 'all');
          }}
          options={RESEARCH_TOPICS.map((t) => ({ value: t.id, label: t.label }))}
        />
      </div>

      <section aria-label="Breakdowns" className="mt-8">
        <SectionHead title="Breakdowns" count={String(breakdowns.length)} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {breakdowns.map((p, i) => {
            const solved = research.solved[p.id]?.length ?? 0;
            const total = p.breakdown?.checks.length ?? 0;
            return (
              <motion.article
                key={p.id}
                aria-label={p.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.03 * i }}
              >
                <Link
                  to={`/prep/research/${p.id}`}
                  data-slot="card"
                  className="group flex h-full flex-col rounded-2xl border border-line bg-card p-5 transition-colors hover:border-line-strong"
                >
                  <span className="num flex items-center justify-between text-[11px] text-muted">
                    <span>
                      {topicLabel(p.topic)} · {p.year}
                    </span>
                    {solved === total && total > 0 && <Badge>Done</Badge>}
                  </span>
                  <span className="display mt-3 text-xl leading-snug">{p.title}</span>
                  <span className="mt-1 text-xs text-muted">{p.authors}</span>
                  <span className="mt-3 text-sm text-fg/80">{p.breakdown?.oneLine}</span>
                  <span className="num mt-auto flex items-center gap-3 pt-4 text-xs text-muted">
                    <Dots level={p.level} />
                    <span>
                      {solved}/{total} checks
                    </span>
                    <ArrowRight className="ml-auto h-4 w-4 text-accent transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </motion.article>
            );
          })}
        </div>
      </section>

      {reading.length > 0 && (
        <section aria-label="Reading list" className="mt-12">
          <SectionHead title="Reading list" count={`${reading.length} · breakdowns coming`} />
          <Shelf items={reading} />
        </section>
      )}
      {books.length > 0 && (
        <section aria-label="Bookshelf" className="mt-12">
          <SectionHead title="Bookshelf" count={String(books.length)} />
          <Shelf items={books} />
        </section>
      )}
    </div>
  );
}

function Shelf({ items }: { items: readonly Paper[] }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
      {items.map((p) => (
        <li key={p.id} className="flex items-start gap-4 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="font-medium">{p.title}</p>
            <p className="mt-0.5 text-xs text-muted">
              {p.authors} · {p.year}
              {p.venue ? ` · ${p.venue}` : ''}
            </p>
          </div>
          <span className="num hidden shrink-0 text-[11px] text-muted sm:block">
            {topicLabel(p.topic)}
          </span>
          {p.url && (
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${p.title}: open the paper`}
              className="shrink-0 text-muted hover:text-accent"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

export function PaperPage() {
  const { id } = useParams();
  const p = paperById(id);
  if (!p?.breakdown)
    return (
      <div className="pt-10">
        <BackToPrep to="/prep/research" label="Research Lab" />
        <p className="pt-10 text-center text-muted">That breakdown is not here yet.</p>
      </div>
    );
  const b = p.breakdown;
  const i = BREAKDOWNS.indexOf(p);
  const next = BREAKDOWNS[i + 1];
  return (
    <article className="mx-auto max-w-3xl pt-6 sm:pt-10" aria-label={p.title}>
      <BackToPrep to="/prep/research" label="Research Lab" />
      <header className="mt-6">
        <p className="num text-xs text-accent">
          {topicLabel(p.topic)} · {p.year}
        </p>
        <h1 className="display mt-2 text-3xl leading-tight sm:text-4xl">{p.title}</h1>
        <p className="mt-2 text-sm text-muted">
          {p.authors}
          {p.venue ? ` · ${p.venue}` : ''}
        </p>
        {p.url && (
          <a
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
          >
            Read the paper <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </header>

      <section
        aria-label="In one line"
        data-slot="card"
        className="mt-6 grid overflow-hidden rounded-2xl border border-line bg-card sm:grid-cols-[1fr_200px]"
      >
        <div className="p-6">
          <p className="text-2xl leading-snug font-medium">{b.oneLine}</p>
          <p className="mt-3 text-sm text-muted">
            <span className="font-medium text-fg">Why it matters. </span>
            {b.why}
          </p>
        </div>
        <PrepArt id="papers" label="" className="hidden sm:block" />
      </section>

      <section aria-label="Key ideas" className="mt-10">
        <SectionHead title="Key ideas" />
        <ol className="space-y-3">
          {b.ideas.map((c, n) => (
            <li
              key={c.big}
              data-slot="card"
              className="flex gap-4 rounded-2xl border border-line bg-card p-5"
            >
              <span className="num mt-0.5 text-xs text-accent">
                {String(n + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.big}</p>
                {c.math && (
                  <p className="num mt-2 overflow-x-auto rounded-lg bg-well px-3 py-2 text-sm whitespace-nowrap">
                    {c.math}
                  </p>
                )}
                {c.small && <p className="mt-2 text-sm text-muted">{c.small}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Check yourself" className="mt-10">
        <SectionHead title="Check yourself" />
        <div className="space-y-4">
          {b.checks.map((c, n) => (
            <CheckCard key={c.prompt} paperId={p.id} index={n} c={c} />
          ))}
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        {b.tryIt && (
          <Link
            to={b.tryIt.to}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm hover:border-line-strong"
          >
            Try it: {b.tryIt.label} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
        {next && (
          <Link
            to={`/prep/research/${next.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm text-on-accent"
          >
            Next paper <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </article>
  );
}

/** One typed check. `paperId` is its key in the check store (journeys use `journey:<id>`). */
export function CheckCard({ paperId, index, c }: { paperId: string; index: number; c: CheckQ }) {
  const { research, solve } = useResearch();
  const already = research.solved[paperId]?.includes(index) ?? false;
  const [value, setValue] = useState('');
  const [state, setState] = useState<'open' | 'wrong' | 'right' | 'shown'>(
    already ? 'right' : 'open',
  );
  const done = state === 'right' || state === 'shown';
  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (done || !value.trim()) return;
    if (checkRight(value, c)) {
      setState('right');
      solve(paperId, index);
    } else setState('wrong');
  };
  return (
    <section
      aria-label={`Check ${index + 1}`}
      data-slot="card"
      className={cn(
        'rounded-2xl border bg-card p-5',
        state === 'right' ? 'border-bid/40' : 'border-line',
      )}
    >
      <p className="font-medium">{c.prompt}</p>
      <form onSubmit={submit} className="mt-4 flex gap-2">
        <Input
          aria-label={`Answer to check ${index + 1}`}
          placeholder="0.25, 1/4 or 25%"
          value={value}
          disabled={done}
          onChange={(e) => {
            setValue(e.target.value);
            if (state === 'wrong') setState('open');
          }}
          className={cn(state === 'wrong' && 'border-ask/60')}
        />
        <Button type="submit" variant="primary" disabled={done || !value.trim()}>
          Check
        </Button>
      </form>
      <div className="mt-2 flex min-h-7 items-center text-sm">
        {state === 'wrong' && <span className="text-ask">Not yet.</span>}
        {!done && (
          <button
            type="button"
            onClick={() => {
              setState('shown');
            }}
            className="ml-auto text-muted hover:text-fg"
          >
            Show answer
          </button>
        )}
      </div>
      {done && (
        <div className="mt-1 rounded-xl bg-well px-4 py-3 text-sm">
          <p className="flex items-center gap-2 font-medium">
            {state === 'right' && <Check className="h-4 w-4 text-bid" aria-hidden />}
            {state === 'right' ? 'Right.' : 'Answer:'} <span className="num">{c.shown}</span>
          </p>
          <p className="mt-1 text-muted">{c.why}</p>
        </div>
      )}
    </section>
  );
}
