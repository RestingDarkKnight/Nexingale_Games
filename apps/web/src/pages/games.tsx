/**
 * Games library (editorial redesign, Stage 3, 11 Dec 2026).
 *   /play  = "Explore the Games": featured game, filters, illustrated three-column cards.
 *   /games = the same library as a dense catalogue table (TraderMath-style list view).
 * Progress shown is this device's own: a best score or solved count, never a made-up figure.
 */
import { ArrowRight, ChevronDown, Clock, ExternalLink, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { GameArt } from '@/components/art/game-art';
import { buttonVariants } from '@/components/ui/button';
import { useDesk } from '@/desk/store';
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

function Badge({ children, tone = 'accent' }: { children: ReactNode; tone?: 'accent' | 'muted' }) {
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

/** Wraps an entry in the right kind of link: in-app, classic site, or none (soon). */
function EntryLink({
  e,
  className,
  children,
}: {
  e: LibraryEntry;
  className?: string;
  children: ReactNode;
}) {
  if (e.status === 'soon' || !e.href)
    return (
      <div className={className} aria-disabled="true">
        {children}
      </div>
    );
  if (e.status === 'classic')
    return (
      <a href={e.href} className={className} aria-label={`${e.name}: classic version`}>
        {children}
      </a>
    );
  return (
    <Link to={e.href} className={className} aria-label={e.name}>
      {children}
    </Link>
  );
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

function Select({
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
        className="cursor-pointer appearance-none bg-transparent outline-none"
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
      <label className="flex h-10 flex-1 items-center gap-2 rounded-full border border-line-strong bg-card px-4 focus-within:border-accent md:max-w-md">
        <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        <input
          type="search"
          value={f.q}
          onChange={(e) => {
            set({ q: e.target.value });
          }}
          placeholder="Search games"
          aria-label="Search games"
          className="num min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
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

/** /play: Explore the Games. */
export function ExploreGamesPage() {
  const [f, set, reset] = useFilter();
  const list = filterLibrary(f);
  const featured = LIBRARY.find((e) => e.id === FEATURED_ID);
  const filtering = JSON.stringify(f) !== JSON.stringify(NO_FILTER);
  const groups = CATEGORIES.map((c) => ({ ...c, items: list.filter((e) => e.category === c.id) }));
  return (
    <div className="pt-8 sm:pt-12">
      <PageHead title="Explore the Games">
        Train your intuition, sharpen your mathematics and learn to think like a trader.
      </PageHead>
      {featured && !filtering && <Featured e={featured} />}
      <div className="mt-8">
        <Toolbar f={f} set={set} reset={reset} />
      </div>
      <div className="mt-8 space-y-12" data-tour="games">
        {list.length === 0 && <Empty reset={reset} />}
        {groups
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <section key={g.id} aria-label={g.label}>
              <div className="mb-4 flex items-baseline gap-3 border-b border-line pb-2">
                <h2 className="display text-2xl">{g.label}</h2>
                <span className="num text-xs text-muted">{g.items.length}</span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((e, i) => (
                  <GameCard key={e.id} e={e} index={i} />
                ))}
              </div>
            </section>
          ))}
      </div>
    </div>
  );
}

function Featured({ e }: { e: LibraryEntry }) {
  const { progress } = useProgress();
  const { desk } = useDesk();
  const prog = entryProgress(e, progress, desk);
  return (
    <motion.section
      aria-label="Featured game"
      data-slot="card"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-8 grid overflow-hidden rounded-2xl border border-line bg-card md:grid-cols-[minmax(0,1.1fr)_1fr]"
    >
      <GameArt id={e.id} label={`${e.name} illustration`} className="h-48 md:h-auto md:min-h-64" />
      <div className="flex flex-col justify-center p-6 sm:p-8">
        <p className="num text-xs text-accent">Featured · {catLabel(e)}</p>
        <h2 className="display mt-2 text-3xl sm:text-4xl">{e.name}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{e.description}</p>
        <div className="num mt-4 flex items-center gap-4 text-xs text-muted">
          <Dots level={e.difficulty} />
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden /> {e.minutes}
          </span>
          {prog && (
            <span>
              {prog.label} {prog.value}
            </span>
          )}
        </div>
        {e.href && (
          <Link
            to={e.href}
            className={cn(buttonVariants({ variant: 'primary', size: 'md' }), 'mt-6 self-start')}
          >
            Play now <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </motion.section>
  );
}

function GameCard({ e, index }: { e: LibraryEntry; index: number }) {
  const { progress } = useProgress();
  const { desk } = useDesk();
  const prog = entryProgress(e, progress, desk);
  const today = new Date();
  const soon = e.status === 'soon';
  return (
    <motion.article
      data-slot="card"
      aria-label={e.name}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.03 * index, duration: 0.25 }}
      className={cn(
        'group overflow-hidden rounded-2xl border border-line bg-card transition-colors',
        !soon && 'hover:border-line-strong',
      )}
    >
      <EntryLink e={e} className="flex h-full flex-col">
        <GameArt
          id={e.id}
          label={`${e.name} illustration`}
          className={cn('h-36 border-b border-line', soon && 'opacity-60')}
        />
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-2">
            <p className="num text-[11px] text-muted">{catLabel(e)}</p>
            <span className="ml-auto">
              <StatusBadge e={e} today={today} />
            </span>
          </div>
          <h3 className={cn('display mt-1.5 text-[22px] leading-tight', soon && 'text-fg/70')}>
            {e.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{e.description}</p>
          <div className="num mt-auto flex items-center gap-3 pt-4 text-xs text-muted">
            <Dots level={e.difficulty} />
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden />
              <span className="sr-only">Takes </span>
              {e.minutes}
            </span>
            {prog && (
              <span>
                {prog.label} <span className="text-fg">{prog.value}</span>
              </span>
            )}
            {!soon &&
              (e.status === 'classic' ? (
                <ExternalLink className="ml-auto h-3.5 w-3.5" aria-hidden />
              ) : (
                <span className="ml-auto inline-flex items-center gap-1 font-sans text-sm text-accent">
                  Play
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              ))}
          </div>
        </div>
      </EntryLink>
    </motion.article>
  );
}

/** /games: the catalogue as a table. */
export function GamesCatalogPage() {
  const [f, set, reset] = useFilter();
  const list = filterLibrary(f);
  const { progress } = useProgress();
  const { desk } = useDesk();
  const today = new Date();
  const live = LIBRARY.filter((e) => e.status === 'live').length;
  return (
    <div className="pt-8 sm:pt-12">
      <PageHead title="Games">
        {LIBRARY.length} games and practice packs, {live} playable here.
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
      <div className="mt-8">
        <Toolbar f={f} set={set} reset={reset} />
      </div>
      <div className="mt-5" data-tour="games">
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
                  const prog = entryProgress(e, progress, desk);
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
