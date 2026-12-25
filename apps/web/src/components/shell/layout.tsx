import { Flame, Menu, X, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { GoalRing } from '@/components/fx/goal-ring';
import { BRAND } from '@/lib/brand';
import { levelFor, streakInfo, useProgress } from '@/lib/progress';
import { cn } from '@/lib/utils';
import { WordLookup } from '@/words/word-lookup';

import { Logo, ProfileFooter, Sidebar, SidebarNav, useSidebarCollapsed } from './sidebar';
import { TabBar } from './tab-bar';
import { Tour } from './tour';

const WIDE = '(min-width: 1024px)';

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => {
        m.removeEventListener('change', cb);
      };
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  const inGame = pathname.startsWith('/play/') || pathname.startsWith('/daily/');
  // Scroll stories run edge to edge and set their own padding.
  const inJourney =
    pathname.startsWith('/journeys/') || /^\/learn\/(hedging|volatility)\/?$/.test(pathname);
  const wide = useMedia(WIDE);
  const collapsed = useSidebarCollapsed();
  const rail = !wide || collapsed;
  return (
    <div className="min-h-dvh">
      <Sidebar wide={wide} />
      <div
        className={cn(
          'flex min-h-dvh flex-col transition-[padding] duration-200',
          rail ? 'md:pl-[68px]' : 'md:pl-[248px]',
        )}
      >
        <MobileBar />
        <main
          className={cn(
            'w-full flex-1',
            !inJourney && 'mx-auto max-w-6xl px-4 sm:px-6 md:pb-16 lg:px-10',
            !inJourney && (inGame ? 'pb-10' : 'pb-28'),
          )}
        >
          <Outlet />
        </main>
        <footer
          className={cn(
            'border-t border-line py-6 text-center text-xs text-muted',
            !inGame && 'mb-16 md:mb-0',
          )}
        >
          No real money. Ever.
        </footer>
      </div>
      <TabBar />
      <Tour />
      <WordLookup />
    </div>
  );
}

/** Phones only: brand, today's streak chip and the menu that opens the full nav as a drawer. */
function MobileBar() {
  const { pathname } = useLocation();
  const { progress } = useProgress();
  const [open, setOpen] = useState(false);
  const lvl = levelFor(progress.xp);
  const info = streakInfo(progress, new Date());
  const today = Math.min(info.todayRounds, info.goal);
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-ink/85 backdrop-blur-xl md:hidden">
        <div className="flex h-14 items-center gap-2 px-4">
          <button
            type="button"
            onClick={() => {
              setOpen(true);
            }}
            className="-ml-1.5 grid h-9 w-9 place-items-center rounded-md text-fg hover:bg-fg/5"
            aria-label="Open menu"
            aria-expanded={open}
          >
            <Menu className="h-5 w-5" strokeWidth={1.6} />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <Logo className="h-5 w-5" />
            <span className="font-[family-name:var(--font-serif)] text-[22px] leading-none">
              {BRAND.name}
            </span>
          </Link>
          {/* Home already shows streak and level: show stats once per screen. */}
          <Link
            to="/progress"
            hidden={pathname === '/'}
            className="num ml-auto flex items-center gap-2 rounded-full border border-line bg-card py-1 pr-3 pl-1 text-xs"
            aria-label={`Level ${lvl.level}, ${progress.xp} XP, ${info.days} day streak, ${today} of ${info.goal} rounds today`}
          >
            <span className="relative grid place-items-center">
              <GoalRing done={today} goal={info.goal} size={24} />
              <Flame
                className={cn('absolute h-3 w-3', info.todayMet ? 'text-accent' : 'text-muted')}
              />
            </span>
            <span>{info.days}d</span>
            <span className="text-line-strong">|</span>
            <Zap className="h-3.5 w-3.5 text-accent" />
            <span>Lv {lvl.level}</span>
          </Link>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <motion.button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-fg/30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setOpen(false);
              }}
            />
            <motion.div
              className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col border-r border-line bg-sidebar px-4"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 40 }}
            >
              <div className="flex h-14 items-center gap-2.5 px-1">
                <Logo />
                <span className="font-[family-name:var(--font-serif)] text-[24px] leading-none">
                  {BRAND.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                  }}
                  className="ml-auto grid h-8 w-8 place-items-center rounded-md text-muted hover:bg-fg/5"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="-mx-4 mt-2 flex-1 overflow-y-auto px-4 pb-4">
                <SidebarNav
                  withTour={false}
                  onNavigate={() => {
                    setOpen(false);
                  }}
                />
              </div>
              <div className="border-t border-line py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <ProfileFooter
                  onNavigate={() => {
                    setOpen(false);
                  }}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
