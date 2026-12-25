/**
 * Dashboard (editorial redesign, Stage 2, 11 Dec 2026). The learning side of the app: the journeys lead,
 * then prep, with progression on the right. Games have their own section at /games (Pravir, 25 Dec). Every number comes from this device's own records; empty states say so.
 */
import { ArrowRight, Award, Flame, Search, Snowflake, X } from 'lucide-react';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { GoalRing } from '@/components/fx/goal-ring';
import { Panel } from '@/components/ui/panel';
import { pickGreeting } from '@/content/greetings';
import { CODE_PROBLEMS } from '@/desk/code-problems';
import { LESSONS } from '@/desk/lessons';
import { PUZZLES } from '@/desk/puzzles';
import { useDesk } from '@/desk/store';
import { JourneyCard, PlannedJourneys, QuestionLinks } from '@/journeys/journeys-hub';
import { SubjectStrip } from '@/learn/subject-strip';
import { achievements } from '@/lib/achievements';
import { levelFor, streakInfo, useProgress } from '@/lib/progress';
import { search } from '@/lib/search';
import { cn } from '@/lib/utils';

export function DashboardPage() {
  const now = new Date();
  // A new greeting each visit (Pravir, 11 Dec 2026); fixed for the life of the page.
  const [hello] = useState(() => pickGreeting(now));
  return (
    <div className="pt-8 sm:pt-12">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="num text-xs text-muted">
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="display mt-1 text-4xl sm:text-5xl">{hello}</h1>
        </div>
        <SearchBox />
      </header>
      <section aria-label="Journeys" className="mt-8" data-tour="journeys">
        <JourneyCard />
      </section>
      <div className="mt-8">
        <SubjectStrip />
      </div>
      {/* Phones get one column in reading order: journey, progress, then the rest. */}
      <div className="mt-8 flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="contents lg:block lg:min-w-0 lg:space-y-10">
          <div className="order-2 lg:order-none">
            <PlannedJourneys />
          </div>
          <div className="order-3 lg:order-none">
            <TrackCard />
          </div>
          <div className="order-4 lg:order-none">
            <QuestionLinks />
          </div>
        </div>
        <aside className="contents lg:block lg:space-y-6" aria-label="Progress">
          <div className="order-1 lg:order-none">
            <ProgressCard now={now} />
          </div>
          <div className="order-5 lg:order-none">
            <AchievementsCard now={now} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="display text-2xl">{children}</h2>
      {action}
    </div>
  );
}

function SideTitle({ children }: { children: ReactNode }) {
  return <h2 className="display text-xl">{children}</h2>;
}

function SearchBox() {
  const [q, setQ] = useState('');
  const hits = useMemo(() => search(q), [q]);
  const listId = useId();
  return (
    <div className="relative w-full lg:max-w-sm">
      <label className="flex h-11 items-center gap-2 rounded-full border border-line-strong bg-card px-4 transition-colors focus-within:border-accent">
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
          }}
          placeholder="Search"
          aria-label="Search games, puzzles and skills"
          aria-controls={listId}
          className="num min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQ('');
            }}
            className="text-muted hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </label>
      {q.trim() && (
        <div
          id={listId}
          role="region"
          aria-label="Search results"
          className="absolute inset-x-0 top-12 z-20 overflow-hidden rounded-xl border border-line bg-card shadow-lg"
        >
          {hits.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted">No matches.</p>
          ) : (
            <ul className="divide-y divide-line">
              {hits.map((h) => (
                <li key={h.to}>
                  <Link
                    to={h.to}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-fg/5"
                  >
                    <span className="num w-14 shrink-0 text-[10px] tracking-wide text-muted uppercase">
                      {h.kind}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{h.title}</span>
                    <span className="hidden shrink-0 text-xs text-muted sm:inline">{h.detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** The interview-prep track, which today is the Desk ladder (role tracks arrive in Stage 6). */
function TrackCard() {
  const { desk } = useDesk();
  const solved = PUZZLES.filter((p) => desk.puzzles[p.id] === 'solved').length;
  const lessons = LESSONS.filter((l) => desk.lessons[l.id]).length;
  const code = CODE_PROBLEMS.filter((c) => desk.code[c.id]).length;
  const done = solved + lessons + code;
  const total = PUZZLES.length + LESSONS.length + CODE_PROBLEMS.length;
  const nextPuzzle = [...PUZZLES]
    .sort((a, b) => a.level - b.level)
    .find((p) => desk.puzzles[p.id] !== 'solved');
  const rows = [
    { label: 'Puzzles', n: solved, of: PUZZLES.length },
    { label: 'Lessons', n: lessons, of: LESSONS.length },
    { label: 'Code', n: code, of: CODE_PROBLEMS.length },
  ];
  return (
    <section aria-label="Your track">
      <SectionTitle
        action={
          <Link to="/desk" className="text-sm text-accent hover:underline">
            Open Desk
          </Link>
        }
      >
        Your track
      </SectionTitle>
      <Panel className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex items-baseline gap-3">
            <h3 className="text-base font-semibold">Interview prep</h3>
            <span className="num text-xs text-muted">
              {done}/{total} done
            </span>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-4">
            {rows.map((r) => (
              <div key={r.label}>
                <dt className="text-xs text-muted">{r.label}</dt>
                <dd className="num mt-1 text-sm">
                  {r.n}
                  <span className="text-muted">/{r.of}</span>
                </dd>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-fg/8">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(100 * r.n) / r.of}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        </div>
        {nextPuzzle && (
          <Link
            to={`/desk/puzzles/${nextPuzzle.id}`}
            className="group flex items-center gap-3 rounded-xl border border-line bg-well px-4 py-3 text-sm hover:border-line-strong sm:max-w-56"
          >
            <span className="min-w-0">
              <span className="block text-xs text-muted">Next puzzle</span>
              <span className="block truncate font-medium">{nextPuzzle.title}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </Panel>
    </section>
  );
}

function ProgressCard({ now }: { now: Date }) {
  const { progress } = useProgress();
  const lvl = levelFor(progress.xp);
  const info = streakInfo(progress, now);
  const done = Math.min(info.todayRounds, info.goal);
  return (
    <Panel aria-label="Level and streak">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted">Level</p>
          <p className="display mt-1 text-4xl">{lvl.level}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted">XP</p>
          <p className="num mt-2 text-lg">{progress.xp}</p>
        </div>
      </div>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-fg/8"
        role="progressbar"
        aria-label="XP to next level"
        aria-valuemin={0}
        aria-valuemax={lvl.needed}
        aria-valuenow={lvl.into}
      >
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${(100 * lvl.into) / lvl.needed}%` }}
        />
      </div>
      <p className="num mt-1.5 text-[11px] text-muted">
        {lvl.needed - lvl.into} XP to Lv {lvl.level + 1}
      </p>
      <div className="mt-4 flex items-center gap-3 border-t border-line pt-4" data-tour="goal">
        <div className="relative grid h-12 w-12 shrink-0 place-items-center">
          <GoalRing done={done} goal={info.goal} size={48} stroke={5} className="h-full w-full" />
          <span className="num absolute text-xs">
            {done}/{info.goal}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <Flame
              className={cn('h-4 w-4', info.todayMet ? 'text-accent' : 'text-muted')}
              aria-hidden
            />
            {info.days}-day streak
          </p>
          <p className="text-xs text-muted">
            {info.todayMet ? 'Safe today' : `${info.goal - done} rounds to keep it`}
          </p>
        </div>
        {info.freezeReady && (
          <Snowflake className="h-4 w-4 text-info" aria-label="Streak freeze ready" />
        )}
      </div>
    </Panel>
  );
}

function AchievementsCard({ now }: { now: Date }) {
  const { progress } = useProgress();
  const { desk } = useDesk();
  const all = achievements(progress, desk, now);
  const earned = all.filter((a) => a.earned);
  const next = all.find((a) => !a.earned);
  return (
    <Panel aria-label="Achievements">
      <div className="flex items-baseline justify-between">
        <SideTitle>Achievements</SideTitle>
        <span className="num text-xs text-muted">
          {earned.length}/{all.length}
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        {earned
          .slice(-3)
          .reverse()
          .map((a) => (
            <li key={a.id} className="flex items-center gap-3 text-sm">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-accent/10 text-accent">
                <Award className="h-3.5 w-3.5" aria-hidden />
              </span>
              <span className="font-medium">{a.name}</span>
            </li>
          ))}
        {next && (
          <li className="flex items-center gap-3 text-sm text-muted">
            <span className="grid h-7 w-7 place-items-center rounded-full border border-dashed border-line-strong">
              <Award className="h-3.5 w-3.5" aria-hidden />
            </span>
            <span>
              <span className="block text-fg/80">{next.name}</span>
              <span className="block text-xs">{next.text}</span>
            </span>
          </li>
        )}
      </ul>
    </Panel>
  );
}
