/**
 * /prep: the reworked Prep hub (11 Dec 2026). Role tracks, the Research Lab and the question
 * library, in the editorial style of the games library. Every number is this device's own.
 */
import { ArrowRight, Check, Circle, CircleDot } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';

import { PrepArt, type PrepArtId } from '@/components/art/game-art';
import { PUZZLES, TOPICS, puzzlePoints, type Puzzle, type Topic } from '@/desk/puzzles';
import { useDesk, type DeskState } from '@/desk/store';
import { JourneyCard } from '@/journeys/journeys-page';
import { useProgress } from '@/lib/progress';
import { ROLE_TRACKS, trackProgress } from '@/lib/role-tracks';
import { cn } from '@/lib/utils';
import { BREAKDOWNS, PAPERS } from '@/research/papers';
import { useResearch } from '@/research/store';

import { Dots, Select } from '../games';

export function SectionHead({ title, to, count }: { title: string; to?: string; count?: string }) {
  return (
    <div className="mb-4 flex items-baseline gap-3 border-b border-line pb-2">
      <h2 className="display text-2xl">{title}</h2>
      {count && <span className="num text-xs text-muted">{count}</span>}
      {to && (
        <Link to={to} className="ml-auto text-sm text-accent hover:underline">
          See all
        </Link>
      )}
    </div>
  );
}

export function Bar({ done, total }: { done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <span
      className="block h-1.5 w-full overflow-hidden rounded-full bg-fg/8"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
    </span>
  );
}

export function PrepPage() {
  return (
    <div className="pt-8 sm:pt-12">
      <header className="max-w-2xl">
        <h1 className="display text-4xl sm:text-5xl">Interview Prep</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Pick a role, read the research, solve real interview questions.
        </p>
      </header>
      <section aria-label="Journeys" className="mt-8">
        <JourneyCard />
      </section>
      <ResearchTeaser />
      <RoleTracks />
      <QuestionLibrary />
    </div>
  );
}

function RoleTracks() {
  const { progress } = useProgress();
  const { desk } = useDesk();
  return (
    <section aria-label="Role tracks" className="mt-12">
      <SectionHead title="Role tracks" />
      <div className="grid gap-5 md:grid-cols-3" data-tour="games">
        {ROLE_TRACKS.map((t, i) => {
          const pr = trackProgress(t, progress, desk);
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i }}
            >
              <Link
                to={`/prep/tracks/${t.id}`}
                aria-label={t.name}
                data-slot="card"
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition-colors hover:border-line-strong"
              >
                <PrepArt id={t.id} label="" className="h-32 border-b border-line" />
                <span className="flex flex-1 flex-col p-5">
                  <span className="display text-2xl">{t.name}</span>
                  <span className="mt-1 text-sm text-muted">{t.blurb}</span>
                  <span className="mt-auto pt-5">
                    <span className="num mb-1.5 flex justify-between text-xs text-muted">
                      <span>{t.modules.length} modules</span>
                      <span>
                        {pr.done}/{pr.total}
                      </span>
                    </span>
                    <Bar done={pr.done} total={pr.total} />
                  </span>
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

function ResearchTeaser() {
  const { research } = useResearch();
  const read = BREAKDOWNS.filter((p) => (research.solved[p.id]?.length ?? 0) > 0).length;
  return (
    <section aria-label="Research Lab" className="mt-8">
      <Link
        to="/prep/research"
        data-slot="card"
        className="group grid overflow-hidden rounded-2xl border border-line bg-card transition-colors hover:border-line-strong md:grid-cols-[1fr_minmax(0,1.1fr)]"
      >
        <span className="flex flex-col justify-center p-6 sm:p-8">
          <span className="num text-xs text-accent">Only on Nexingale</span>
          <span className="display mt-2 text-3xl sm:text-4xl">Research Lab</span>
          <span className="mt-3 text-[15px] leading-relaxed text-muted">
            Landmark quant papers, broken down. The idea, the maths, then check yourself.
          </span>
          <span className="num mt-4 flex gap-4 text-xs text-muted">
            <span>{BREAKDOWNS.length} breakdowns</span>
            <span>{PAPERS.length} on the shelf</span>
            {read > 0 && <span>{read} started</span>}
          </span>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
            Open the Lab
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </span>
        <PrepArt id="papers" label="" className="order-first h-44 md:order-none md:h-auto" />
      </Link>
    </section>
  );
}

const COLLECTIONS: readonly { level: 1 | 2 | 3; name: string; text: string; art: PrepArtId }[] = [
  { level: 1, name: 'Warm-ups', text: 'Short questions to get the reflexes going.', art: 'warmup' },
  { level: 2, name: 'Interview core', text: 'The questions desks actually ask.', art: 'core' },
  { level: 3, name: 'Hard ones', text: 'For the final round.', art: 'hard' },
];

type Status = 'all' | 'solved' | 'open';

const isDone = (desk: DeskState, id: string) =>
  desk.puzzles[id] === 'solved' || desk.puzzles[id] === 'hinted';

function QuestionLibrary() {
  const { desk } = useDesk();
  const [level, setLevel] = useState<1 | 2 | 3 | 'all'>('all');
  const [topic, setTopic] = useState<Topic | 'all'>('all');
  const [status, setStatus] = useState<Status>('all');
  const list = PUZZLES.filter(
    (p) =>
      (level === 'all' || p.level === level) &&
      (topic === 'all' || p.topic === topic) &&
      (status === 'all' || (status === 'solved') === isDone(desk, p.id)),
  );
  const solved = PUZZLES.filter((p) => isDone(desk, p.id)).length;
  const filtering = level !== 'all' || topic !== 'all' || status !== 'all';
  return (
    <section aria-label="Question library" className="mt-12">
      <SectionHead title="Question library" count={`${solved}/${PUZZLES.length} solved`} />
      <div className="grid gap-4 sm:grid-cols-3">
        {COLLECTIONS.map((c) => {
          const pack = PUZZLES.filter((p) => p.level === c.level);
          const on = level === c.level;
          return (
            <button
              key={c.level}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setLevel(on ? 'all' : c.level);
              }}
              data-slot="card"
              className={cn(
                'overflow-hidden rounded-2xl border bg-card text-left transition-colors',
                on ? 'border-accent' : 'border-line hover:border-line-strong',
              )}
            >
              <PrepArt id={c.art} label="" className="h-24 border-b border-line" />
              <span className="block p-4">
                <span className="display block text-xl">{c.name}</span>
                <span className="mt-1 block text-sm text-muted">{c.text}</span>
                <span className="num mt-2 block text-xs text-muted">
                  {pack.filter((p) => isDone(desk, p.id)).length}/{pack.length}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
        <Select
          label="Topic"
          value={topic}
          onChange={(v) => {
            setTopic(v as Topic | 'all');
          }}
          options={TOPICS.map((t) => ({ value: t.id, label: t.label }))}
        />
        <Select
          label="Difficulty"
          value={String(level)}
          onChange={(v) => {
            setLevel(v === 'all' ? 'all' : (Number(v) as 1 | 2 | 3));
          }}
          options={['Easy', 'Medium', 'Hard'].map((d, i) => ({ value: String(i + 1), label: d }))}
        />
        <Select
          label="Status"
          value={status}
          onChange={(v) => {
            setStatus(v as Status);
          }}
          options={[
            { value: 'open', label: 'Unsolved' },
            { value: 'solved', label: 'Solved' },
          ]}
        />
        {filtering && (
          <button
            type="button"
            onClick={() => {
              setLevel('all');
              setTopic('all');
              setStatus('all');
            }}
            className="h-9 px-3 text-sm text-muted hover:text-fg"
          >
            Clear
          </button>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card" data-slot="card">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs text-muted">
            <tr>
              <th className="w-10 py-3 pl-4 font-normal">
                <span className="sr-only">Status</span>
              </th>
              <th className="py-3 font-normal">Name</th>
              <th className="hidden py-3 font-normal sm:table-cell">Topic</th>
              <th className="py-3 font-normal">Difficulty</th>
              <th className="hidden py-3 pr-4 text-right font-normal sm:table-cell">Points</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <QuestionRow key={p.id} p={p} desk={desk} />
            ))}
          </tbody>
        </table>
        {list.length === 0 && (
          <p className="px-6 py-10 text-center text-muted">No questions match.</p>
        )}
      </div>
    </section>
  );
}

function QuestionRow({ p, desk }: { p: Puzzle; desk: DeskState }) {
  const mark = desk.puzzles[p.id];
  const done = isDone(desk, p.id);
  return (
    <tr className="border-b border-line last:border-0 hover:bg-fg/3">
      <td className="py-3 pl-4">
        {done ? (
          <Check className="h-4 w-4 text-bid" aria-label="Solved" />
        ) : mark === 'revealed' ? (
          <CircleDot className="h-4 w-4 text-muted" aria-label="Answer seen" />
        ) : (
          <Circle className="h-4 w-4 text-fg/25" aria-label="Not tried" />
        )}
      </td>
      <td className="py-3">
        <Link to={`/desk/puzzles/${p.id}`} className="font-medium hover:text-accent">
          {p.title}
        </Link>
      </td>
      <td className="hidden py-3 text-muted sm:table-cell">
        {TOPICS.find((t) => t.id === p.topic)?.label}
      </td>
      <td className="py-3">
        <Dots level={p.level} />
      </td>
      <td className="num hidden py-3 pr-4 text-right text-xs text-muted sm:table-cell">
        {done ? puzzlePoints(p.level, mark) : p.level * 10}
      </td>
    </tr>
  );
}
