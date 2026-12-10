import { ArrowLeft, ChevronDown, Play } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { GamePreview } from '@/components/previews/previews';
import { GAME_ICONS } from '@/components/shell/game-icon';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';
import { setupVariant } from '@/lib/theme';

/** Game landing: title, options and a big start button first, then the rules (folded on phones). */
export function Setup({
  game,
  rules,
  options,
  summary,
  onStart,
  startLabel = 'Start game',
  banner,
}: {
  game: GameInfo;
  rules: ReactNode;
  options: ReactNode;
  summary: ReactNode;
  onStart: () => void;
  startLabel?: string;
  /** Shown under the title, e.g. the Daily Challenge card. */
  banner?: ReactNode;
}) {
  const Icon = GAME_ICONS[game.id];
  const best = useProgress().progress.games[game.id];
  const variant = setupVariant();
  // jsdom has no matchMedia; read it defensively.
  const mm = (window as { matchMedia?: Window['matchMedia'] }).matchMedia;
  const wide = mm ? mm('(min-width: 1024px)').matches : false;
  const controls = (
    <>
      {options}
      <div className="num rounded-xl border border-line bg-black/20 p-3 text-xs leading-relaxed text-muted">
        {summary}
      </div>
      {best && (
        <p className="num text-xs text-muted">
          Played {best.plays}× · best{' '}
          {Number.isInteger(best.best) ? best.best : best.best.toFixed(2)}
        </p>
      )}
    </>
  );
  const start = (
    <Button variant="primary" size="lg" shine className="w-full" onClick={onStart}>
      <Play className="h-4 w-4" /> {startLabel}
    </Button>
  );
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pt-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> All games
      </Link>
      <div className="mt-5 grid items-center gap-4 md:grid-cols-[1fr_20rem]">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
            <Icon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{game.name}</h1>
            <p className="text-sm text-muted">{game.tagline}</p>
          </div>
        </div>
        <GamePreview id={game.id} />
      </div>
      {banner}
      {variant === 'classic' ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          <Panel className="space-y-3 text-[15px] leading-relaxed text-fg/90 lg:col-span-3">
            <Eyebrow>How it works</Eyebrow>
            {rules}
          </Panel>
          <Panel className="space-y-5 lg:col-span-2">
            {controls}
            {start}
          </Panel>
        </div>
      ) : variant === 'sticky' ? (
        <>
          <div className="mt-6 grid gap-4 pb-24 lg:grid-cols-5 lg:pb-0">
            <Panel className="space-y-3 text-[15px] leading-relaxed text-fg/90 lg:col-span-3">
              <Eyebrow>How it works</Eyebrow>
              {rules}
            </Panel>
            <Panel className="space-y-5 lg:col-span-2">
              {controls}
              <div className="hidden lg:block">{start}</div>
            </Panel>
          </div>
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/90 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
            <div className="mx-auto max-w-md">{start}</div>
          </div>
        </>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          <Panel className="space-y-5 lg:order-last lg:col-span-2">
            {controls}
            {start}
          </Panel>
          <Panel className="text-[15px] leading-relaxed text-fg/90 lg:col-span-3">
            <details open={wide} className="group space-y-3">
              <summary className="flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
                <Eyebrow>How it works</Eyebrow>
                <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-3 space-y-3">{rules}</div>
            </details>
          </Panel>
        </div>
      )}
    </motion.div>
  );
}

export function OptionGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Eyebrow>{label}</Eyebrow>
      {children}
    </div>
  );
}
