/**
 * Left sidebar (editorial redesign, Stage 1, 11 Dec 2026). Fixed on desktop, collapsible to an icon
 * rail; the same list opens as a drawer on phones. Learning and games are separate groups
 * (Pravir, 25 Dec 2026), then Account. Entries whose page
 * is not built yet show "Soon" and are not links, so nothing leads to a mock page.
 */
import {
  Award,
  BookOpenCheck,
  CalendarDays,
  Flame,
  Gamepad2,
  GraduationCap,
  LibraryBig,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Trophy,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';

import { BRAND } from '@/lib/brand';
import { levelFor, streakInfo, useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

import type { SectionId } from './tab-bar';

export type NavKey =
  | 'dashboard'
  | 'subjects'
  | 'prep'
  | 'daily'
  | 'boards'
  | 'games'
  | 'paths'
  | 'achievements'
  | 'profile'
  | 'settings';

export interface NavItem {
  readonly key: NavKey;
  readonly label: string;
  readonly icon: LucideIcon;
  /** Missing = not built yet: shown as "Soon". */
  readonly to?: string;
  /** The tour stop this entry stands for (phone tab bar uses the same ids). */
  readonly tour?: SectionId;
}

export const NAV_GROUPS: readonly { readonly label: string; readonly items: readonly NavItem[] }[] =
  [
    {
      label: 'Learn',
      items: [
        { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, to: '/' },
        { key: 'subjects', label: 'Subjects', icon: LibraryBig, to: '/learn' },
        { key: 'prep', label: 'Prep', icon: BookOpenCheck, to: '/prep', tour: 'prep' },
        { key: 'paths', label: 'Learning Paths', icon: GraduationCap, to: '/desk' },
      ],
    },
    {
      label: 'Games',
      items: [
        { key: 'games', label: 'All games', icon: Gamepad2, to: '/games', tour: 'play' },
        { key: 'daily', label: 'Daily', icon: CalendarDays, to: '/daily', tour: 'daily' },
        { key: 'boards', label: 'Boards', icon: Trophy, to: '/leaderboard', tour: 'boards' },
      ],
    },
    {
      label: 'Account',
      items: [
        { key: 'profile', label: 'Profile', icon: UserRound, to: '/progress', tour: 'me' },
        { key: 'achievements', label: 'Achievements', icon: Award },
        { key: 'settings', label: 'Settings', icon: Settings, to: '/settings' },
      ],
    },
  ];

/** Which sidebar entry the current URL belongs to. */
export function useNavKey(): NavKey | null {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  if (pathname === '/') {
    const t = params.get('track');
    return t === 'play' ? 'games' : t === 'prep' ? 'prep' : 'dashboard';
  }
  if (pathname.startsWith('/prep')) return 'prep';
  if (pathname.startsWith('/journeys')) return 'dashboard';
  if (pathname.startsWith('/learn')) return 'subjects';
  if (pathname.startsWith('/daily') || pathname.startsWith('/play/daily_number')) return 'daily';
  if (pathname.startsWith('/games') || pathname.startsWith('/play')) return 'games';
  if (pathname.startsWith('/leaderboard')) return 'boards';
  if (pathname.startsWith('/desk')) return 'paths';
  if (pathname.startsWith('/progress')) return 'profile';
  if (pathname.startsWith('/settings')) return 'settings';
  return null;
}

// Collapsed state, saved per device and shared by every sidebar instance.
const COLLAPSE_KEY = 'nexingale.sidebar.collapsed';
const listeners = new Set<() => void>();
function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}
export function setSidebarCollapsed(v: boolean): void {
  try {
    window.localStorage.setItem(COLLAPSE_KEY, v ? '1' : '0');
  } catch {
    // storage blocked: lasts for this visit only
  }
  for (const l of listeners) l();
}
export function useSidebarCollapsed(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    readCollapsed,
    () => false,
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('h-6 w-6 shrink-0', className)} aria-hidden>
      <rect x="1" y="1" width="22" height="22" rx="5" fill="var(--color-accent)" />
      <path
        d="M6.5 15.5l3.5-4.5 3 2.5 4.5-6"
        fill="none"
        stroke="var(--color-on-accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * The nav list. `rail` = icons only (desktop collapsed, tablets). `onNavigate` closes the phone drawer.
 */
export function SidebarNav({
  rail = false,
  onNavigate,
  withTour = true,
}: {
  rail?: boolean;
  onNavigate?: () => void;
  withTour?: boolean;
}) {
  const current = useNavKey();
  return (
    <nav aria-label="Main" className="flex flex-col gap-5">
      {NAV_GROUPS.map((g, i) => (
        <div key={g.label} className={cn(!rail && i > 0 && 'border-t border-line pt-4')}>
          {rail ? (
            <div className="mx-auto mb-2 h-px w-6 bg-line" aria-hidden />
          ) : (
            <p className="mb-1.5 px-3 text-xs font-medium text-muted">{g.label}</p>
          )}
          <ul className="flex flex-col gap-0.5">
            {g.items.map((item) => (
              <li key={item.key}>
                <NavEntry
                  item={item}
                  on={item.key === current}
                  rail={rail}
                  onNavigate={onNavigate}
                  withTour={withTour}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function NavEntry({
  item,
  on,
  rail,
  onNavigate,
  withTour,
}: {
  item: NavItem;
  on: boolean;
  rail: boolean;
  onNavigate: (() => void) | undefined;
  withTour: boolean;
}) {
  const Icon = item.icon;
  const cls = cn(
    'group relative flex h-9 items-center gap-3 rounded-lg text-sm transition-colors',
    rail ? 'mx-auto w-10 justify-center' : 'px-3',
    on ? 'bg-surface font-medium text-fg' : 'text-fg/80 hover:bg-fg/5 hover:text-fg',
    !item.to && 'cursor-default text-muted hover:bg-transparent hover:text-muted',
  );
  const body = (
    <>
      {on && (
        <span
          aria-hidden
          className={cn(
            'absolute top-1.5 bottom-1.5 w-0.5 rounded-full bg-accent',
            rail ? '-left-2' : '-left-3',
          )}
        />
      )}
      <Icon
        className={cn('h-[18px] w-[18px] shrink-0', on ? 'text-accent' : 'text-muted')}
        strokeWidth={1.6}
        aria-hidden
      />
      {!rail && <span className="truncate">{item.label}</span>}
      {!rail && !item.to && (
        <span className="num ml-auto text-[10px] tracking-wide text-muted uppercase">Soon</span>
      )}
    </>
  );
  if (!item.to) {
    return (
      <span
        className={cls}
        title={rail ? `${item.label} (soon)` : undefined}
        aria-label={`${item.label} (soon)`}
        aria-disabled="true"
      >
        {body}
      </span>
    );
  }
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={on ? 'page' : undefined}
      aria-label={rail ? item.label : undefined}
      title={rail ? item.label : undefined}
      data-tour={withTour && item.tour ? `section-${item.tour}` : undefined}
      className={cls}
    >
      {body}
    </Link>
  );
}

/** Guest card at the foot of the sidebar: level, streak and plan. Real local numbers only. */
export function ProfileFooter({
  rail = false,
  onNavigate,
}: {
  rail?: boolean;
  onNavigate?: () => void;
}) {
  const { progress } = useProgress();
  const lvl = levelFor(progress.xp);
  const info = streakInfo(progress, new Date());
  const label = `Guest, level ${lvl.level}, ${info.days} day streak, free plan, progress saved on this device`;
  return (
    <Link
      to="/progress"
      onClick={onNavigate}
      aria-label={label}
      title={rail ? label : undefined}
      className={cn(
        'flex items-center gap-3 rounded-xl border border-line bg-card transition-colors hover:border-line-strong',
        rail ? 'mx-auto h-10 w-10 justify-center border-0 bg-transparent' : 'p-2.5',
      )}
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface text-muted">
        <UserRound className="h-4 w-4" strokeWidth={1.6} aria-hidden />
      </span>
      {!rail && (
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm font-medium">
            Guest
            <span className="num ml-auto flex items-center gap-1 text-xs font-normal text-muted">
              <Flame
                className={cn('h-3.5 w-3.5', info.todayMet ? 'text-accent' : 'text-muted')}
                aria-hidden
              />
              {info.days}d · Lv {lvl.level}
            </span>
          </span>
          <span className="num block truncate text-[11px] text-muted">Free · this device</span>
        </span>
      )}
    </Link>
  );
}

/** The desktop/tablet sidebar. Tablets always get the rail; desktops can collapse to it. */
export function Sidebar({ wide }: { wide: boolean }) {
  const collapsed = useSidebarCollapsed();
  const rail = !wide || collapsed;
  return (
    <aside
      data-slot="sidebar"
      data-rail={rail ? 'true' : 'false'}
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-sidebar md:flex',
        rail ? 'w-[68px] px-2' : 'w-[248px] px-4',
      )}
    >
      <div className={cn('flex h-16 items-center', rail ? 'justify-center' : 'gap-2.5 px-1')}>
        <Link to="/" className="flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
          <Logo />
          {!rail && (
            <span className="font-[family-name:var(--font-serif)] text-[26px] leading-none tracking-[-0.01em]">
              {BRAND.name}
            </span>
          )}
        </Link>
        {wide && !rail && (
          <button
            type="button"
            onClick={() => {
              setSidebarCollapsed(true);
            }}
            className="ml-auto grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-fg/5 hover:text-fg"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.6} />
          </button>
        )}
      </div>
      {wide && rail && (
        <button
          type="button"
          onClick={() => {
            setSidebarCollapsed(false);
          }}
          className="mx-auto mb-3 grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-fg/5 hover:text-fg"
          aria-label="Expand sidebar"
        >
          <PanelLeftOpen className="h-4 w-4" strokeWidth={1.6} />
        </button>
      )}
      <div className={cn('mt-2 flex-1 overflow-y-auto pb-4', rail ? '-mx-2 px-2' : '-mx-4 px-4')}>
        <SidebarNav rail={rail} />
      </div>
      <div className="border-t border-line py-3">
        <ProfileFooter rail={rail} />
      </div>
    </aside>
  );
}
