/**
 * An object that rolls down the page as you scroll (Pravir, 26 Dec 2026). Wrap the page in <Roll> and
 * leave a <RollStop> in each empty spot where the object should come to rest. It passes in front of
 * giant headlines and behind anything marked `relative z-10`: text, lists and buttons.
 */
import { useEffect, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { ROLL_KINDS, type RollKind } from './kinds';

export function Roll({
  kind,
  className,
  children,
}: {
  kind: RollKind;
  className?: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    const box = holder.current;
    if (!el || !box || !('WebGL2RenderingContext' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    // A canvas keeps its context for life, so each run gets a new one.
    const canvas = document.createElement('canvas');
    canvas.className = 'pointer-events-none fixed top-0 left-0 max-w-none will-change-transform';
    void import('./roller')
      .then(({ startRoll }) => {
        if (gone) return;
        box.append(canvas);
        stop = startRoll(el, canvas, kind);
      })
      .catch(() => {
        // No 3D on this device: the still stays.
        canvas.remove();
      });
    return () => {
      gone = true;
      stop?.();
      canvas.remove();
    };
  }, [kind]);
  return (
    <div ref={root} data-roll="still" className={cn('group/roll isolate', className)}>
      {children}
      <div ref={holder} aria-hidden />
    </div>
  );
}

/** A resting place. The first one on a page also shows the still. */
export function RollStop({ still, className }: { still?: RollKind; className?: string }) {
  return (
    <div aria-hidden data-roll-stop="" className={cn('pointer-events-none', className)}>
      {still && (
        <img
          src={ROLL_KINDS[still].still}
          alt=""
          className="h-full w-full object-contain group-data-[roll=live]/roll:invisible"
        />
      )}
    </div>
  );
}

/** Light falling across the floor behind the object. */
export function Beam() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 blur-[10px]">
        <div className="absolute inset-0 bg-panel-strong [clip-path:polygon(56%_40%,100%_56%,100%_84%,30%_101%,8%_101%,56%_80%)]" />
      </div>
    </div>
  );
}
