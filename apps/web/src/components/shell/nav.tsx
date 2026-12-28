/**
 * The site menu (Arcade redesign, 26 Dec 2026). Tablets and desktops get one row across the top; phones
 * get the tab bar plus a drawer with the full list. Learning and games stay separate groups there.
 */
import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';

import { GoalRing } from '@/components/fx/goal-ring';
import { BRAND } from '@/lib/brand';
import { levelFor, streakInfo, useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

import { ModeButton } from './mode-button';
import type { SectionId } from './tab-bar';

export type NavKey =
  | 'dashboard'
  | 'subjects'
  | 'prep'
  | 'daily'
  | 'boards'
  | 'games'
  | 'paths'
  | 'profile'
  | 'settings';

export interface NavItem {
  readonly key: NavKey;
  readonly label: string;
  readonly to: string;
  /** The tour stop this entry stands for (the phone tab bar uses the same ids). */
  readonly tour?: SectionId;
}

export const NAV_GROUPS: readonly { readonly label: string; readonly items: readonly NavItem[] }[] =
  [
    {
      label: 'Learn',
      items: [
        { key: 'dashboard', label: 'Home', to: '/' },
        { key: 'subjects', label: 'Courses', to: '/courses' },
        { key: 'prep', label: 'Prep', to: '/prep', tour: 'prep' },
        { key: 'paths', label: 'Learning Paths', to: '/desk' },
      ],
    },
    {
      label: 'Games',
      items: [
        { key: 'games', label: 'All games', to: '/games', tour: 'play' },
        { key: 'daily', label: 'Daily', to: '/daily', tour: 'daily' },
        { key: 'boards', label: 'Boards', to: '/leaderboard', tour: 'boards' },
      ],
    },
    {
      label: 'Account',
      items: [
        { key: 'profile', label: 'Profile', to: '/progress', tour: 'me' },
        { key: 'settings', label: 'Settings', to: '/settings' },
      ],
    },
  ];

/** The top row, in order, with the short names that fit it. */
const TOP_ITEMS = [
  { key: 'dashboard', short: 'Home', to: '/' },
  { key: 'subjects', short: 'Courses', to: '/courses' },
  { key: 'prep', short: 'Prep', to: '/prep', tour: 'prep' },
  { key: 'paths', short: 'Paths', to: '/desk' },
  { key: 'games', short: 'Games', to: '/games', tour: 'play' },
  { key: 'daily', short: 'Daily', to: '/daily', tour: 'daily' },
  { key: 'boards', short: 'Boards', to: '/leaderboard', tour: 'boards' },
] as const satisfies readonly { key: NavKey; short: string; to: string; tour?: SectionId }[];

/** Scroll stories run edge to edge and pin their own 3D view to the top of the screen. */
export const isStory = (pathname: string) =>
  pathname.startsWith('/journeys/') || /^\/learn\/(hedging|volatility)\/?$/.test(pathname);

/** Which menu entry the current URL belongs to. */
export function useNavKey(): NavKey | null {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  if (pathname === '/') {
    const t = params.get('track');
    return t === 'play' ? 'games' : t === 'prep' ? 'prep' : 'dashboard';
  }
  if (pathname.startsWith('/prep')) return 'prep';
  if (pathname.startsWith('/journeys')) return 'dashboard';
  if (pathname.startsWith('/learn') || pathname.startsWith('/courses')) return 'subjects';
  if (pathname.startsWith('/daily') || pathname.startsWith('/play/daily_number')) return 'daily';
  if (pathname.startsWith('/games') || pathname.startsWith('/play')) return 'games';
  if (pathname.startsWith('/leaderboard')) return 'boards';
  if (pathname.startsWith('/desk')) return 'paths';
  if (pathname.startsWith('/progress')) return 'profile';
  if (pathname.startsWith('/settings')) return 'settings';
  return null;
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

/** The whole menu as a list, for the phone drawer. */
export function DrawerNav({ onNavigate }: { onNavigate: () => void }) {
  const current = useNavKey();
  return (
    <nav aria-label="Main" className="flex flex-col gap-6">
      {NAV_GROUPS.map((g) => (
        <div key={g.label}>
          <p className="num mb-1 text-xs text-muted uppercase">{g.label}</p>
          <ul className="border-b border-line">
            {g.items.map((item) => (
              <li key={item.key} className="border-t border-line">
                <DrawerEntry item={item} on={item.key === current} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function DrawerEntry({
  item,
  on,
  onNavigate,
}: {
  item: NavItem;
  on: boolean;
  onNavigate: () => void;
}) {
  const cls = 'flex h-12 items-center justify-between text-lg font-medium';
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={on ? 'page' : undefined}
      className={cn(cls, on ? 'text-accent' : 'text-fg')}
    >
      {item.label}
    </Link>
  );
}

/** Today's streak and rounds, linking to the profile. Real local numbers only. */
export function StreakChip({ className }: { className?: string }) {
  const { progress } = useProgress();
  const info = streakInfo(progress, new Date());
  const today = Math.min(info.todayRounds, info.goal);
  return (
    <Link
      to="/progress"
      data-tour="goal"
      aria-label={`${info.days}-day streak, ${today} of ${info.goal} rounds today`}
      className={cn('flex min-h-11 items-center gap-2 text-muted hover:text-fg', className)}
    >
      <GoalRing done={today} goal={info.goal} size={20} />
      <span className="num text-xs whitespace-nowrap uppercase">{info.days}-day streak</span>
    </Link>
  );
}

/** Tablet and desktop: one row of links, the streak, and everything personal under the name. */
export function TopNav() {
  const { pathname } = useLocation();
  const current = useNavKey();
  return (
    <header
      data-slot="top-nav"
      className={cn(
        'z-30 hidden bg-ink md:block',
        // Prep opens on a lilac section; the bar joins it.
        pathname === '/prep' && 'lilac',
        !isStory(pathname) && 'sticky top-0',
      )}
    >
      <div className="grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center gap-6 px-[3.6%]">
        <Link
          to="/"
          aria-label={`${BRAND.name} home`}
          className="flex min-h-11 items-center gap-3 justify-self-start"
        >
          <Logo className="h-7 w-7" />
          {/* Home already says it in the headline. */}
          {pathname !== '/' && (
            <span className="display hidden text-base lg:inline">{BRAND.name}</span>
          )}
        </Link>
        <nav aria-label="Main">
          <ul className="flex gap-4 xl:gap-7">
            {TOP_ITEMS.map((item) => (
              <li key={item.key}>
                <Link
                  to={item.to}
                  aria-current={item.key === current ? 'page' : undefined}
                  data-tour={'tour' in item ? `section-${item.tour}` : undefined}
                  className={cn(
                    'flex h-11 items-center border-b-2 text-sm font-medium uppercase transition-colors',
                    item.key === current
                      ? 'border-fg'
                      : 'border-transparent hover:border-line-strong',
                  )}
                >
                  {item.short}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 justify-self-end">
          <StreakChip className="hidden lg:flex" />
          <ModeButton />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}

const ACCOUNT_KEYS: readonly NavKey[] = ['profile', 'settings'];

/** Profile (with achievements) and Settings, under the player's name. */
function AccountMenu() {
  const { pathname } = useLocation();
  const current = useNavKey();
  const { progress } = useProgress();
  // Open only on the page it was opened on, so following a link closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const items = NAV_GROUPS.flatMap((g) => g.items).filter((i) => ACCOUNT_KEYS.includes(i.key));

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (e.target instanceof Node && !box.current?.contains(e.target)) setOpenOn(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpenOn(null);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  return (
    <div ref={box} className="relative" data-tour="section-me">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpenOn(open ? null : pathname);
        }}
        className="flex h-11 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold whitespace-nowrap text-on-accent"
      >
        Guest, Lv {levelFor(progress.xp).level}
        <ChevronDown
          className={cn('h-4 w-4 transition-transform', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      <ul
        id={id}
        hidden={!open}
        className="lilac absolute top-13 right-0 w-60 rounded-2xl px-5 py-2"
      >
        {items.map((item) => (
          <li key={item.key} className="border-line not-first:border-t">
            <Link
              to={item.to}
              aria-current={item.key === current ? 'page' : undefined}
              onClick={() => {
                setOpenOn(null);
              }}
              className="flex h-12 items-center font-medium hover:underline"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
