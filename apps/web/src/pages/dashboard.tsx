/**
 * Dashboard (editorial redesign, Stage 2, 11 Dec 2026). Two columns: what to do next on the left,
 * progression on the right. Every number comes from this device's own records; empty states say so.
 */
import {
  ArrowRight,
  Award,
  Bookmark,
  Check,
  Clock,
  Flame,
  Search,
  Snowflake,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { GoalRing } from '@/components/fx/goal-ring';
import { GameArt } from '@/components/art/game-art';
import { GamePreview } from '@/components/previews/previews';
import { GAME_ICONS } from '@/components/shell/game-icon';
import { buttonVariants } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { pickGreeting } from '@/content/greetings';
import { CODE_PROBLEMS } from '@/desk/code-problems';
import { LESSONS } from '@/desk/lessons';
import { PUZZLES } from '@/desk/puzzles';
import { useDesk } from '@/desk/store';
import { achievements } from '@/lib/achievements';
import { useBookmarks } from '@/lib/bookmarks';
import { DAILY_GAMES } from '@/lib/daily';
import { gameById, type GameInfo } from '@/lib/games';
import { dailyDone, suggestedGames } from '@/lib/next-activity';
import { levelFor, streakInfo, useProgress } from '@/lib/progress';
import { search } from '@/lib/search';
import { cn } from '@/lib/utils';

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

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
      {/* Phones get one column in reading order: featured game, progress, daily, then the rest. */}
      <div className="mt-8 flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="contents lg:block lg:min-w-0 lg:space-y-10">
          <div className="order-1 lg:order-none">
            <UpNext />
          </div>
          <div className="order-4 lg:order-none">
            <TrackCard />
          </div>
          <div className="order-5 lg:order-none">
            <Suggested />
          </div>
          <div className="order-6 lg:order-none">
            <Recent />
          </div>
        </div>
        <aside className="contents lg:block lg:space-y-6" aria-label="Progress and updates">
          <div className="order-2 lg:order-none">
            <ProgressCard now={now} />
          </div>
          <div className="order-3 lg:order-none">
            <DailyCard now={now} />
          </div>
          <div className="order-7 lg:order-none">
            <SavedCard />
          </div>
          <div className="order-8 lg:order-none">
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
          placeholder="Search games, puzzles"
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

/** Balloon Pop leads the dashboard (Pravir, 11 Dec 2026); dailies live in the Daily card. */
function UpNext() {
  const { progress } = useProgress();
  const g = progress.games['balloon_pop'];
  return (
    <motion.section
      aria-label="Featured game"
      data-slot="card"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid overflow-hidden rounded-2xl border border-line bg-card sm:grid-cols-[minmax(0,15rem)_1fr]"
    >
      <GameArt
        id="balloon_pop"
        label="Balloon Pop illustration"
        className="h-36 border-b border-line sm:h-auto sm:border-r sm:border-b-0"
      />
      <div className="flex flex-col justify-center gap-1 p-5 sm:p-6">
        <p className="num text-xs text-accent">Featured · Fun Zone</p>
        <h2 className="display text-3xl">Balloon Pop</h2>
        <p className="text-sm text-muted">Pump. Bank. Don’t pop.</p>
        <p className="num mt-1 flex items-center gap-3 text-xs text-muted">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden /> 2–6 min
          </span>
          {g && <span>Best {Number.isInteger(g.best) ? g.best : g.best.toFixed(2)}</span>}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Link
            to="/play/balloon_pop?mode=basic"
            className={cn(buttonVariants({ variant: 'primary', size: 'md' }))}
          >
            Play <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/play/balloon_pop?mode=trader" className="text-sm text-accent hover:underline">
            Trader Mode
          </Link>
        </div>
      </div>
    </motion.section>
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

function Suggested() {
  const { progress } = useProgress();
  const skip = 'balloon_pop';
  const games = suggestedGames(progress, skip);
  return (
    <section aria-label="Suggested games">
      <SectionTitle
        action={
          <Link to="/play" className="text-sm text-accent hover:underline">
            All games
          </Link>
        }
      >
        Try next
      </SectionTitle>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" data-tour="games">
        {games.map((g) => (
          <GameTile key={g.id} game={g} best={progress.games[g.id]?.best} />
        ))}
      </div>
    </section>
  );
}

function GameTile({ game, best }: { game: GameInfo; best: number | undefined }) {
  return (
    <article data-slot="card" className="overflow-hidden rounded-2xl border border-line bg-card">
      <Link to={`/play/${game.id}`} className="group block" aria-label={game.name}>
        <div className="border-b border-line bg-surface/60 p-2.5">
          <GamePreview id={game.id} />
        </div>
        <div className="p-4">
          <h3 className="display text-xl">{game.name}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted">{game.skills.join(' · ')}</p>
          <div className="num mt-3 flex items-center gap-3 text-xs text-muted">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden /> {game.minutes}
            </span>
            <span>{best === undefined ? 'Not played' : `Best ${fmt(best)}`}</span>
            <ArrowRight className="ml-auto h-4 w-4 text-accent transition-transform group-hover:translate-x-0.5" />
          </div>
        </div>
      </Link>
    </article>
  );
}

const DAILY_NAMES: Record<string, string> = { sudoku: 'Mini Sudoku', crowns: 'Crowns' };

function ago(iso: string, now: Date): string {
  const m = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function Recent() {
  const { progress } = useProgress();
  const now = new Date();
  const rows = (progress.history ?? []).slice(-5).reverse();
  return (
    <section aria-label="Recent activity">
      <SectionTitle>Recent activity</SectionTitle>
      <Panel className="p-0 sm:p-0">
        {rows.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted">Your finished rounds will show here.</p>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((r) => {
              const g = gameById(r.gameId);
              const Icon = g ? GAME_ICONS[g.id] : Award;
              return (
                <li
                  key={`${r.gameId}-${r.at}`}
                  className="flex items-center gap-3 px-5 py-3 text-sm"
                >
                  <Icon className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {g?.name ?? DAILY_NAMES[r.gameId] ?? r.gameId}
                    {r.daily && <span className="ml-2 text-xs font-normal text-muted">Daily</span>}
                  </span>
                  <span className="num w-16 text-right">{fmt(r.score)}</span>
                  <span className="num w-16 text-right text-xs text-muted">{ago(r.at, now)}</span>
                </li>
              );
            })}
          </ul>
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

function DailyCard({ now }: { now: Date }) {
  const done = DAILY_GAMES.filter((d) => dailyDone(d.id, now)).length;
  return (
    <Panel aria-label="Daily puzzles">
      <div className="flex items-baseline justify-between">
        <SideTitle>Daily</SideTitle>
        <span className="num text-xs text-muted">
          {done}/{DAILY_GAMES.length}
        </span>
      </div>
      <ul className="mt-3 space-y-1">
        {DAILY_GAMES.map((d) => {
          const ok = dailyDone(d.id, now);
          return (
            <li key={d.id}>
              <Link
                to={d.path}
                className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-fg/5"
              >
                <d.icon className="h-4 w-4 text-muted" strokeWidth={1.6} aria-hidden />
                <span className="flex-1">{d.name}</span>
                {ok ? (
                  <Check className="h-4 w-4 text-bid" aria-label="Done" />
                ) : (
                  <span className="num text-xs text-muted">{d.minutes}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function SavedCard() {
  const { list } = useBookmarks();
  const games = list.map((id) => gameById(id)).filter((g): g is GameInfo => !!g);
  return (
    <Panel aria-label="Saved games">
      <SideTitle>Saved</SideTitle>
      {games.length === 0 ? (
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
          <Bookmark className="h-3.5 w-3.5" aria-hidden /> Save a game from its page.
        </p>
      ) : (
        <ul className="mt-3 space-y-1">
          {games.map((g) => {
            const Icon = GAME_ICONS[g.id];
            return (
              <li key={g.id}>
                <Link
                  to={`/play/${g.id}`}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-fg/5"
                >
                  <Icon className="h-4 w-4 text-accent" strokeWidth={1.6} aria-hidden />
                  {g.name}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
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
