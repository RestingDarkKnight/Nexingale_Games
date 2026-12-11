/** Phone bottom navigation with a sliding indicator; hidden while a game is open. */
import { BookOpenCheck, CalendarDays, Gamepad2, Trophy, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useLocation, useSearchParams } from 'react-router';

import { savedTrack } from '@/lib/track';
import { cn } from '@/lib/utils';

export const SECTIONS = [
  { id: 'play', label: 'Play', to: '/?track=play', icon: Gamepad2 },
  { id: 'prep', label: 'Prep', to: '/?track=prep', icon: BookOpenCheck },
  { id: 'daily', label: 'Daily', to: '/daily', icon: CalendarDays },
  { id: 'boards', label: 'Boards', to: '/leaderboard', icon: Trophy },
  { id: 'me', label: 'Me', to: '/progress', icon: UserRound },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

/** Which section the current URL belongs to. */
export function useSection(): SectionId | null {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  if (pathname === '/') {
    const q = params.get('track');
    return q === 'prep' || q === 'play' ? q : savedTrack();
  }
  if (pathname.startsWith('/daily') || pathname.startsWith('/play/daily_number')) return 'daily';
  // The Desk (quant prep hub) lives under Prep.
  if (pathname.startsWith('/desk')) return 'prep';
  if (pathname.startsWith('/leaderboard')) return 'boards';
  if (pathname.startsWith('/progress')) return 'me';
  return null;
}

export function TabBar() {
  const { pathname } = useLocation();
  const current = useSection();
  if (pathname.startsWith('/play/') || pathname.startsWith('/daily/')) return null;
  return (
    <nav
      aria-label="Sections"
      data-slot="tab-bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {SECTIONS.map((s) => {
          const on = s.id === current;
          const Icon = s.icon;
          return (
            <li key={s.id}>
              <Link
                to={s.to}
                aria-current={on ? 'page' : undefined}
                data-slot="tab"
                data-tour={`section-${s.id}`}
                className={cn(
                  'relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                  on ? 'text-fg' : 'text-muted',
                )}
              >
                {on && (
                  <motion.span
                    layoutId="tab-indicator"
                    data-slot="tab-indicator"
                    aria-hidden
                    className="absolute top-0 h-0.5 w-8 rounded-full bg-accent shadow-[0_0_12px_color-mix(in_oklab,var(--color-accent)_80%,transparent)]"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
                <Icon className={cn('h-5 w-5', on && 'text-accent')} aria-hidden />
                {s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
