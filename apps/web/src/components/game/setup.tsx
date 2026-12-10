import { ArrowLeft, Play } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { GamePreview } from '@/components/previews/previews';
import { GAME_ICONS } from '@/components/shell/game-icon';
import { Button } from '@/components/ui/button';
import { Eyebrow, Panel } from '@/components/ui/panel';
import type { GameInfo } from '@/lib/games';
import { useProgress } from '@/lib/progress';

/** Game landing: title, rules, options and a big start button. */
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
      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <Panel className="space-y-3 text-[15px] leading-relaxed text-fg/90 lg:col-span-3">
          <Eyebrow>How it works</Eyebrow>
          {rules}
        </Panel>
        <Panel className="space-y-5 lg:col-span-2">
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
          <Button variant="primary" size="lg" shine className="w-full" onClick={onStart}>
            <Play className="h-4 w-4" /> {startLabel}
          </Button>
        </Panel>
      </div>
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
