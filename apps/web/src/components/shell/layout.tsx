import { Flame, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';

import { levelFor, streakInfo, useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-line py-6 text-center text-xs text-muted">
        Trading Arena practice build · scores are saved on this device · no real money, ever
      </footer>
    </div>
  );
}

function Header() {
  const { progress } = useProgress();
  const lvl = levelFor(progress.xp);
  const info = streakInfo(progress, new Date());
  const days = info.days;
  const link = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-lg px-3 py-1.5 text-sm transition-colors',
      isActive ? 'bg-white/8 text-fg' : 'text-muted hover:text-fg',
    );
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/75 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <Logo />
          <span>
            Trading <span className="text-accent">Arena</span>
          </span>
        </NavLink>
        <nav className="ml-2 hidden items-center gap-1 sm:flex" aria-label="Main">
          <NavLink to="/" end className={link}>
            Games
          </NavLink>
          <NavLink to="/progress" className={link}>
            Progress
          </NavLink>
          <NavLink to="/leaderboard" className={link}>
            Boards
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <NavLink
            to="/progress"
            className="num flex items-center gap-1.5 rounded-full border border-line bg-panel px-2.5 py-1 text-xs"
            aria-label={`Level ${lvl.level}, ${progress.xp} XP, ${days} day streak, ${Math.min(info.todayRounds, info.goal)} of ${info.goal} rounds today`}
          >
            <Zap className="h-3.5 w-3.5 text-accent" />
            <span>Lv {lvl.level}</span>
            <span className="text-line-strong">|</span>
            <Flame className={cn('h-3.5 w-3.5', info.todayMet ? 'text-ask' : 'text-muted')} />
            <span>{days}</span>
            <span className="text-muted">
              · {Math.min(info.todayRounds, info.goal)}/{info.goal}
            </span>
          </NavLink>
        </div>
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
        fill="rgb(163 230 53 / 0.12)"
        stroke="rgb(163 230 53 / 0.5)"
      />
      <path
        d="M7 15l3-4 3 2 4-6"
        fill="none"
        stroke="#a3e635"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
