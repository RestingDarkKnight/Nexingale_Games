import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';

import { BRAND } from '@/lib/brand';
import { cn } from '@/lib/utils';
import { WordLookup } from '@/words/word-lookup';

import { ModeButton } from './mode-button';
import { DrawerNav, isStory, Logo, StreakChip, TopNav } from './nav';
import { TabBar } from './tab-bar';
import { Tour } from './tour';

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  const inGame = pathname.startsWith('/play/') || pathname.startsWith('/daily/');
  // These pages run edge to edge and set their own padding.
  const bleed =
    ['/', '/games', '/prep', '/learn/black-scholes'].includes(pathname) ||
    pathname.startsWith('/courses/') ||
    isStory(pathname);
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <TopNav />
      <MobileBar />
      <main
        className={cn(
          'w-full flex-1',
          !bleed && 'mx-auto max-w-6xl px-4 sm:px-6 md:pb-16 lg:px-10',
          !bleed && (inGame ? 'pb-10' : 'pb-28'),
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
      <TabBar />
      <Tour />
      <WordLookup />
    </div>
  );
}

/** Phones only: the mark, the streak and the menu that opens the full nav as a drawer. */
function MobileBar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
  };
  return (
    <>
      <header className={cn('sticky top-0 z-30 bg-ink md:hidden', pathname === '/prep' && 'lilac')}>
        <div className="flex h-14 items-center gap-2 px-4">
          <Link to="/" aria-label={`${BRAND.name} home`} className="grid h-11 place-items-center">
            <Logo className="h-7 w-7" />
          </Link>
          <StreakChip className="ml-auto" />
          <ModeButton />
          <button
            type="button"
            onClick={() => {
              setOpen(true);
            }}
            className="h-10 rounded-xl bg-accent px-4 text-sm font-semibold text-on-accent"
            aria-label="Open menu"
            aria-expanded={open}
          >
            Menu
          </button>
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
              className="absolute inset-0 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
            />
            <motion.div
              className="absolute inset-y-0 right-0 flex w-[320px] max-w-[88vw] flex-col bg-panel px-5"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 40 }}
            >
              <div className="flex h-14 shrink-0 items-center justify-between">
                <span className="display text-lg">{BRAND.name}</span>
                <button
                  type="button"
                  onClick={close}
                  className="-mr-2 grid h-11 w-11 place-items-center rounded-xl"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="-mx-5 flex-1 overflow-y-auto px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                <DrawerNav onNavigate={close} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
