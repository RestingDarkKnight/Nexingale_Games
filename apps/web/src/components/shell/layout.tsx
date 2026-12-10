import { Flame, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { GoalRing } from '@/components/fx/goal-ring';
import { BRAND } from '@/lib/brand';
import { levelFor, streakInfo, useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

import { SECTIONS, TabBar, useSection } from './tab-bar';
import { Tour } from './tour';

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  const inGame = pathname.startsWith('/play/') || pathname.startsWith('/daily/');
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main
        className={cn(
          'mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 sm:pb-16',
          inGame ? 'pb-10' : 'pb-28',
        )}
      >
        <Outlet />
      </main>
      <footer
        className={cn(
          'border-t border-line py-6 text-center text-xs text-muted',
          !inGame && 'mb-16 sm:mb-0',
        )}
      >
        No real money. Ever.
      </footer>
      <TabBar />
      <Tour />
    </div>
  );
}

function Header() {
  const { pathname } = useLocation();
  const { progress } = useProgress();
  const lvl = levelFor(progress.xp);
  const info = streakInfo(progress, new Date());
  const current = useSection();
  const today = Math.min(info.todayRounds, info.goal);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Logo />
          <span className="text-[15px]">{BRAND.name}</span>
        </Link>
        <nav className="ml-3 hidden items-center gap-0.5 sm:flex" aria-label="Main">
          {SECTIONS.map((s) => (
            <Link
              key={s.id}
              to={s.to}
              aria-current={s.id === current ? 'page' : undefined}
              data-tour={`section-${s.id}`}
              className={cn(
                'relative rounded-lg px-3 py-1.5 text-sm transition-colors',
                s.id === current ? 'text-fg' : 'text-muted hover:text-fg',
              )}
            >
              {s.id === current && (
                <motion.span
                  layoutId="nav-pill"
                  aria-hidden
                  className="absolute inset-0 -z-10 rounded-lg bg-white/8"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
              {s.label}
            </Link>
          ))}
        </nav>
        {/* Home already shows streak and level in the Today card: show stats once per screen. */}
        <Link
          to="/progress"
          hidden={pathname === '/'}
          className="num ml-auto flex items-center gap-2 rounded-full border border-line bg-panel py-1 pr-3 pl-1 text-xs transition-colors hover:border-line-strong"
          aria-label={`Level ${lvl.level}, ${progress.xp} XP, ${info.days} day streak, ${today} of ${info.goal} rounds today`}
        >
          <span className="relative grid place-items-center">
            <GoalRing done={today} goal={info.goal} size={24} />
            <Flame className={cn('absolute h-3 w-3', info.todayMet ? 'text-ask' : 'text-muted')} />
          </span>
          <span>{info.days}d</span>
          <span className="text-line-strong">|</span>
          <Zap className="h-3.5 w-3.5 text-accent" />
          <span>Lv {lvl.level}</span>
        </Link>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="6"
        fill="color-mix(in oklab, var(--color-accent) 12%, transparent)"
        stroke="color-mix(in oklab, var(--color-accent) 50%, transparent)"
      />
      <path
        d="M7 15l3-4 3 2 4-6"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
