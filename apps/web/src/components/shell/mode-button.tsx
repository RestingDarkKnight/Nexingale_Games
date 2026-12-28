import { Moon, Sun } from 'lucide-react';

import { setMode, useMode } from '@/lib/mode';
import { cn } from '@/lib/utils';

/** One tap between light and dark. The icon and the label name the mode you get. */
export function ModeButton({ className }: { className?: string }) {
  const next = useMode() === 'dark' ? 'light' : 'dark';
  const Icon = next === 'light' ? Sun : Moon;
  return (
    <button
      type="button"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={() => {
        setMode(next);
      }}
      className={cn(
        'grid h-11 w-11 shrink-0 place-items-center rounded-xl text-muted hover:text-fg',
        className,
      )}
    >
      <Icon className="h-5 w-5" aria-hidden />
    </button>
  );
}
