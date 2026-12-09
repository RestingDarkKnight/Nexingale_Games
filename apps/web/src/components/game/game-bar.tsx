import { X } from 'lucide-react';
import type { ReactNode } from 'react';

import { TimerRing } from '@/components/fx/timer-ring';
import { Button } from '@/components/ui/button';

/** The strip above a running game: progress text, a countdown and a quit button. */
export function GameBar({
  children,
  msLeft,
  totalMs,
  timerLabel,
  onQuit,
}: {
  children: ReactNode;
  msLeft: number | null;
  totalMs: number;
  timerLabel?: string;
  onQuit: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      {msLeft !== null && (
        <TimerRing
          msLeft={msLeft}
          totalMs={totalMs}
          {...(timerLabel ? { label: timerLabel } : {})}
        />
      )}
      <div className="min-w-0 flex-1 text-sm text-muted">{children}</div>
      <Button variant="ghost" size="sm" onClick={onQuit} aria-label="Quit game">
        <X className="h-4 w-4" /> Quit
      </Button>
    </div>
  );
}
