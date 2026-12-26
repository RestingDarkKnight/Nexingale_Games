/**
 * Games library.
 *   /games      = the Games section's front page: featured game, every game in ruled lists, dailies.
 *   /games/list = the same library as a dense table (TraderMath-style list view).
 * Progress shown is this device's own: a best score or solved count, never a made-up figure.
 */
import { ChevronDown, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { GameArt } from '@/components/art/game-art';
import { Roll, RollStop } from '@/components/roll/roll';
import { SplitHero } from '@/components/roll/split-hero';
import { RuledList, RuledRow } from '@/components/ui/ruled-list';
import {
  CATEGORIES,
  DIFFICULTY,
  FEATURED_ID,
  LIBRARY,
  NO_FILTER,
  TIME_BUCKETS,
  entryProgress,
  filterLibrary,
  isNew,
  type LibraryEntry,
  type LibraryFilter,
} from '@/lib/library';
import { useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

import { RecentRounds, SavedGames, TodayStrip } from './games-activity';

const catLabel = (e: LibraryEntry) => CATEGORIES.find((c) => c.id === e.category)?.label ?? '';

export function Dots({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span
      className="inline-flex items-center gap-1"
      role="img"
      aria-label={`Difficulty: ${DIFFICULTY[level - 1]}`}
    >
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn('h-1.5 w-1.5 rounded-full', i <= level ? 'bg-accent' : 'bg-fg/12')}
        />
      ))}
    </span>
  );
}

export function Badge({
  children,
  tone = 'accent',
}: {
  children: ReactNode;
  tone?: 'accent' | 'muted';
}) {
  return (
    <span
      className={cn(
        'num rounded-full border px-1.5 py-px text-[10px] tracking-wide uppercase',
        tone === 'accent' ? 'border-accent/30 text-accent' : 'border-line-strong text-muted',
      )}
    >
      {children}
    </span>
  );
}

function StatusBadge({ e, today }: { e: LibraryEntry; today: Date }) {
  if (e.status === 'soon') return <Badge tone="muted">Soon</Badge>;
  if (e.status === 'classic') return <Badge tone="muted">Classic</Badge>;
  if (isNew(e, today)) return <Badge>New</Badge>;
  return null;
}

function useFilter() {
  const [f, setF] = useState<LibraryFilter>(NO_FILTER);
  const set = (patch: Partial<LibraryFilter>) => {
    setF((x) => ({ ...x, ...patch }));
  };
  const reset = () => {
    setF(NO_FILTER);
  };
  return [f, set, reset] as const;
}

export function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string; label: string }[];
}) {
  const on = value !== 'all';
  return (
    <label
      className={cn(
        'relative inline-flex h-9 items-center rounded-full border pr-8 pl-3.5 text-sm transition-colors',
        on ? 'border-accent/40 bg-accent/8 text-accent' : 'border-line bg-card text-fg/80',
      )}
    >
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        className="cursor-pointer appearance-none bg-transparent outline-none [field-sizing:content]"
        aria-label={label}
      >
        <option value="all">{label}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 h-3.5 w-3.5" aria-hidden />
    </label>
  );
}

function Toolbar({
  f,
  set,
  reset,
}: {
  f: LibraryFilter;
  set: (p: Partial<LibraryFilter>) => void;
  reset: () => void;
}) {
  const any = f !== NO_FILTER && JSON.stringify(f) !== JSON.stringify(NO_FILTER);
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
        <Select
          label="Category"
          value={f.category}
          onChange={(v) => {
            set({ category: v as LibraryFilter['category'] });
          }}
          options={CATEGORIES.map((c) => ({ value: c.id, label: c.label }))}
        />
        <Select
          label="Difficulty"
          value={String(f.difficulty)}
          onChange={(v) => {
            set({ difficulty: v === 'all' ? 'all' : (Number(v) as 1 | 2 | 3) });
          }}
          options={DIFFICULTY.map((d, i) => ({ value: String(i + 1), label: d }))}
        />
        <Select
          label="Time"
          value={f.time}
          onChange={(v) => {
            set({ time: v as LibraryFilter['time'] });
          }}
          options={TIME_BUCKETS.map((b) => ({ value: b.id, label: b.label }))}
        />
        {any && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm text-muted hover:text-fg"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        )}
      </div>
    </div>
  );
}

function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="max-w-2xl">
      <h1 className="display text-4xl sm:text-5xl">{title}</h1>
      {children && <p className="mt-3 text-[15px] leading-relaxed text-muted">{children}</p>}
    </header>
  );
}

function Empty({ reset }: { reset: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong px-6 py-12 text-center">
      <p className="text-muted">No games match.</p>
      <button type="button" onClick={reset} className="mt-2 text-sm text-accent hover:underline">
        Clear filters
      </button>
    </div>
  );
}

/** Short names for the front page, where the giant headline already says "games". */
const TABS: readonly { id: LibraryFilter['category']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'public', label: 'Fun Zone' },
  { id: 'quant', label: 'Quant' },
  { id: 'trading', label: 'Trading' },
];

/** /games: the front page of the Games section. The balloon floats down it as it scrolls. */
export function GamesPage() {
  const [tab, setTab] = useState<LibraryFilter['category']>('all');
  const featured = LIBRARY.find((e) => e.id === FEATURED_ID);
  // The featured game is shown once, at the top.
  const rest = LIBRARY.filter((e) => e.id !== FEATURED_ID);
  const groups = CATEGORIES.filter((c) => tab === 'all' || tab === c.id);
  return (
    <Roll kind="balloon">
      <h1 className="sr-only">Games</h1>
      {featured && <Featured e={featured} />}
      <section
        aria-label="All games"
        className="lilac px-4 py-12 md:min-h-[42rem] md:px-[3.6%] md:py-14"
      >
        <div className="flex items-start justify-between gap-4 md:h-[21rem]">
          <div className="flex h-full flex-col justify-between gap-8">
            <h2 className="display text-[15vw] md:text-[8.2vw]">
              All <br className="md:hidden" />
              games
            </h2>
            <div className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-1">
              <div role="group" aria-label="Category" className="flex flex-wrap gap-x-6">
                {TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={tab === t.id}
                    onClick={() => {
                      setTab(t.id);
                    }}
                    className={cn(
                      'h-11 border-b-2 font-medium',
                      tab === t.id ? 'border-fg' : 'border-transparent hover:border-line-strong',
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <Link
                to="/games/list"
                className="inline-flex h-11 items-center text-muted underline underline-offset-4 hover:text-fg"
              >
                List view
              </Link>
            </div>
          </div>
          <RollStop className="h-40 w-24 shrink-0 md:mr-[8vw] md:h-[21rem] md:w-52" />
        </div>
        <div
          className={cn(
            'relative z-10 mt-10 grid gap-10',
            groups.length > 1 ? 'md:grid-cols-3' : 'md:max-w-2xl',
          )}
        >
          {groups.map((c) => (
            <section key={c.id} aria-label={c.label}>
              <h3 className="display mb-4 text-2xl md:text-[1.75rem]">
                {TABS.find((t) => t.id === c.id)?.label}
              </h3>
              <RuledList>
                {rest.map((e, i) =>
                  e.category === c.id ? <GameRow key={e.id} e={e} n={i + 1} /> : null,
                )}
              </RuledList>
            </section>
          ))}
        </div>
      </section>
      <div className="relative z-10 px-4 py-12 md:px-[3.6%] md:py-14">
        <TodayStrip />
      </div>
      <div className="grid gap-10 px-4 pb-32 md:grid-cols-[1fr_1fr_minmax(0,18rem)] md:px-[3.6%] md:pb-16">
        <RecentRounds />
        <SavedGames />
        <RollStop className="mx-auto h-56 w-32 md:h-[24rem] md:w-56" />
      </div>
    </Roll>
  );
}

function GameRow({ e, n }: { e: LibraryEntry; n: number }) {
  const meta =
    e.status === 'soon' ? 'Soon' : isNew(e, new Date()) ? `New, ${e.minutes}` : e.minutes;
  const open =
    e.status === 'soon' || !e.href
      ? {}
      : e.status === 'classic'
        ? { href: e.href }
        : { to: e.href };
  return (
    <RuledRow n={n} meta={meta} label={e.name} {...open}>
      <span className="md:text-xl">{e.name}</span>
    </RuledRow>
  );
}

function Featured({ e }: { e: LibraryEntry }) {
  const { progress } = useProgress();
  const prog = entryProgress(e, progress);
  const [top = e.name, bottom = ''] = e.name.split(' ');
  return (
    <SplitHero
      label="Featured game"
      kind="balloon"
      title={e.name}
      top={top}
      bottom={bottom}
      size="text-[15.4vw] md:text-[14.6vw]"
      stop="h-[min(58svh,34rem)] md:h-[min(84svh,60vw)]"
      meta={[
        'Featured',
        DIFFICULTY[e.difficulty - 1] ?? '',
        prog ? `${prog.label} ${prog.value}` : e.minutes,
      ]}
      text={e.description}
      action={e.href ? { to: e.href, label: 'Play now' } : null}
    />
  );
}

/** /games/list: the catalogue as a table. */
export function GamesCatalogPage() {
  const [f, set, reset] = useFilter();
  const list = filterLibrary(f);
  const { progress } = useProgress();
  const today = new Date();
  const live = LIBRARY.filter((e) => e.status === 'live').length;
  return (
    <div className="pt-8 sm:pt-12">
      <PageHead title="All games">
        {LIBRARY.length} games, {live} playable here.
      </PageHead>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {CATEGORIES.map((c) => {
          const n = LIBRARY.filter((e) => e.category === c.id);
          const first = n[0];
          const on = f.category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                set({ category: on ? 'all' : c.id });
              }}
              data-slot="card"
              className={cn(
                'overflow-hidden rounded-2xl border bg-card text-left transition-colors',
                on ? 'border-accent' : 'border-line hover:border-line-strong',
              )}
            >
              {first && <GameArt id={first.id} label="" className="h-24 border-b border-line" />}
              <span className="block p-4">
                <span className="display block text-xl">{c.label}</span>
                <span className="num text-xs text-muted">{n.length} entries</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <Toolbar f={f} set={set} reset={reset} />
        <Link to="/games" className="text-sm text-accent hover:underline">
          Front page
        </Link>
      </div>
      <div className="mt-5">
        {list.length === 0 ? (
          <Empty reset={reset} />
        ) : (
          <div data-slot="panel" className="overflow-hidden rounded-2xl border border-line bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="hidden px-3 py-3 font-medium md:table-cell">Category</th>
                  <th className="px-3 py-3 font-medium">Difficulty</th>
                  <th className="hidden px-3 py-3 font-medium sm:table-cell">Time</th>
                  <th className="px-5 py-3 text-right font-medium">You</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((e) => {
                  const prog = entryProgress(e, progress);
                  return (
                    <tr key={e.id} className={cn(e.status !== 'soon' && 'hover:bg-fg/[0.03]')}>
                      <td className="px-5 py-3.5">
                        <span className="flex items-center gap-2">
                          {e.status === 'soon' || !e.href ? (
                            <span className="text-fg/60">{e.name}</span>
                          ) : e.status === 'classic' ? (
                            <a href={e.href} className="font-medium hover:text-accent">
                              {e.name}
                            </a>
                          ) : (
                            <Link to={e.href} className="font-medium hover:text-accent">
                              {e.name}
                            </Link>
                          )}
                          <StatusBadge e={e} today={today} />
                        </span>
                      </td>
                      <td className="hidden px-3 py-3.5 text-muted md:table-cell">{catLabel(e)}</td>
                      <td className="px-3 py-3.5">
                        <Dots level={e.difficulty} />
                      </td>
                      <td className="num hidden px-3 py-3.5 text-xs text-muted sm:table-cell">
                        {e.minutes}
                      </td>
                      <td className="num px-5 py-3.5 text-right text-xs">
                        {prog ? (
                          <span>
                            <span className="text-muted">{prog.label} </span>
                            {prog.value}
                          </span>
                        ) : (
                          <span className="text-muted">–</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
