/**
 * /prep: the Research Lab, role tracks and the question library, with the dice tumbling down past them. Every number is this device's own.
 */
import { Check, Circle, CircleDot } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import papers from '@/assets/papers.webp';
import { Roll, RollStop } from '@/components/roll/roll';
import { SplitHero } from '@/components/roll/split-hero';
import { buttonVariants } from '@/components/ui/button';
import { RuledList, RuledRow } from '@/components/ui/ruled-list';
import { PUZZLES, TOPICS, puzzlePoints, type Puzzle, type Topic } from '@/desk/puzzles';
import { useDesk, type DeskState } from '@/desk/store';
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

const HEADLINE = 'display text-[11.5vw] md:text-[4.4vw]';

export function PrepPage() {
  const { desk } = useDesk();
  const solved = PUZZLES.filter((p) => isDone(desk, p.id)).length;
  const next = [...PUZZLES].sort((a, b) => a.level - b.level).find((p) => !isDone(desk, p.id));
  return (
    <Roll kind="dice">
      <h1 className="sr-only">Interview Prep</h1>
      <SplitHero
        label="Interview prep"
        kind="dice"
        title="Interview Prep"
        top="Interview"
        bottom="Prep"
        className="lilac"
        size="text-[13vw] md:text-[13.2vw]"
        stop="h-[min(40svh,64vw)] md:h-[min(56svh,38vw)]"
        meta={['Question library', `${solved} of ${PUZZLES.length} solved`]}
        text="Pick a role, read the research, solve real interview questions."
        action={next ? { to: `/desk/puzzles/${next.id}`, label: `Next: ${next.title}` } : null}
      />
      <ResearchTeaser />
      <div className="lilac px-4 pt-12 pb-32 md:px-[3.6%] md:pt-14 md:pb-16">
        <RoleTracks />
        <QuestionLibrary />
      </div>
    </Roll>
  );
}

function ResearchTeaser() {
  const { research } = useResearch();
  const read = BREAKDOWNS.filter((p) => (research.solved[p.id]?.length ?? 0) > 0).length;
  return (
    <section
      aria-label="Research Lab"
      className="grid items-center gap-10 px-4 py-12 md:min-h-[40rem] md:grid-cols-2 md:gap-14 md:px-[3.6%] md:py-14"
    >
      <img
        src={papers}
        alt=""
        width={1200}
        height={1072}
        loading="lazy"
        className="relative z-10 w-full max-w-[38rem] max-md:order-last"
      />
      <div className="flex flex-col gap-7">
        <h2 className="display text-[14vw] md:text-[6.6vw]">
          Research
          <br />
          Lab
        </h2>
        <p className="relative z-10 max-w-lg text-xl leading-tight md:text-2xl">
          Landmark quant papers, broken down. The idea, the maths, then check yourself.
        </p>
        <p className="num relative z-10 text-[13px] text-muted uppercase">
          {BREAKDOWNS.length} breakdowns, {PAPERS.length} on the shelf
          {read > 0 && `, ${read} started`}
        </p>
        <div className="flex items-start justify-between gap-4">
          <Link
            to="/prep/research"
            aria-label="Open the Research Lab"
            className={buttonVariants({
              variant: 'primary',
              size: 'lg',
              className: 'relative z-10',
            })}
          >
            Open the Lab
          </Link>
          <RollStop className="hidden h-56 w-72 md:block" />
        </div>
      </div>
    </section>
  );
}

function RoleTracks() {
  const { progress } = useProgress();
  const { desk } = useDesk();
  return (
    <section aria-label="Role tracks" className="grid gap-8 md:grid-cols-2 md:gap-14">
      <h2 className={HEADLINE}>
        Pick
        <br className="hidden md:block" /> a role
      </h2>
      <RuledList className="relative z-10">
        {ROLE_TRACKS.map((t, i) => {
          const pr = trackProgress(t, progress, desk);
          return (
            <RuledRow
              key={t.id}
              n={i + 1}
              to={`/prep/tracks/${t.id}`}
              meta={`${pr.done}/${pr.total}`}
            >
              {t.name}
              <span className="mt-1 block text-base font-normal text-muted">{t.blurb}</span>
            </RuledRow>
          );
        })}
      </RuledList>
    </section>
  );
}

const COLLECTIONS: readonly { level: 1 | 2 | 3; name: string }[] = [
  { level: 1, name: 'Warm-ups' },
  { level: 2, name: 'Interview core' },
  { level: 3, name: 'Hard ones' },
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
    <section aria-label="Question library" className="mt-16 md:mt-24">
      <div className="grid items-end gap-8 md:grid-cols-2 md:gap-14">
        <div className="flex h-full flex-col justify-between gap-8">
          <div>
            <h2 className={HEADLINE}>Questions</h2>
            <p className="num mt-4 text-[13px] text-muted uppercase">
              {solved}/{PUZZLES.length} solved
            </p>
          </div>
          <RollStop className="mx-auto h-36 w-48 md:mx-0 md:h-56 md:w-72" />
        </div>
        <ol className="relative z-10 border-b border-line">
          {COLLECTIONS.map((c) => {
            const pack = PUZZLES.filter((p) => p.level === c.level);
            const on = level === c.level;
            return (
              <li key={c.level} className="border-t border-line">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setLevel(on ? 'all' : c.level);
                  }}
                  className={cn(
                    'flex w-full items-baseline gap-4 py-4 text-left transition-[padding] hover:pl-2 md:gap-5',
                    on && 'pl-2',
                  )}
                >
                  <span aria-hidden className="num w-7 shrink-0 text-[13px] text-muted">
                    {String(c.level).padStart(2, '0')}
                  </span>
                  <span
                    className={cn(
                      'flex-1 text-lg leading-tight font-medium underline-offset-8 md:text-2xl',
                      on && 'underline',
                    )}
                  >
                    {c.name}
                  </span>
                  <span className="num text-[13px] text-muted">
                    {pack.filter((p) => isDone(desk, p.id)).length}/{pack.length}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div
        className="relative z-10 mt-8 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filters"
      >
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

      <div
        className="relative z-10 mt-4 overflow-hidden rounded-2xl border border-line bg-card"
        data-slot="card"
      >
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
