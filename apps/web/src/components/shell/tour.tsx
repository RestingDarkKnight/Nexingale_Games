/**
 * First-visit platform tour: a spotlight walks through the stops the device has not seen yet.
 * Stops come from the nav registry (SECTIONS) plus in-page anchors, so new sections join the tour
 * by themselves. Targets are elements with `data-tour="<stop id>"`; the first visible one is used,
 * so the same stop works on the phone tab bar and the desktop header.
 */
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router';

import { Button } from '@/components/ui/button';
import { TOUR_ANCHORS, TOUR_SECTIONS, TOUR_TEXT } from '@/content/tour';
import { markTourSeen, useOnboarding } from '@/lib/onboarding';

import { SECTIONS } from './tab-bar';

export interface TourStep {
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

/** Every stop, in order: page anchors, then the sections as the nav lists them. */
export function tourSteps(): TourStep[] {
  return [
    ...Object.entries(TOUR_ANCHORS).map(([id, s]) => ({ id, ...s })),
    ...SECTIONS.map((s) => ({ id: `section-${s.id}`, ...TOUR_SECTIONS[s.id] })),
  ];
}

export const OPEN_TOUR_EVENT = 'nexingale:open-tour';

/** Opens the full tour from anywhere (the Me page's "Replay tour"). */
export function openTour() {
  window.dispatchEvent(new Event(OPEN_TOUR_EVENT));
}

function visibleTarget(id: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${id}"]`)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

export function Tour({ autoStart = true }: { autoStart?: boolean }) {
  const { pathname } = useLocation();
  const { unseenTour } = useOnboarding();
  const [steps, setSteps] = useState<TourStep[] | null>(null);
  const [i, setI] = useState(0);

  // Auto-start on Home with whatever is new to this device.
  useEffect(() => {
    if (!autoStart || pathname !== '/' || steps) return;
    const all = tourSteps();
    const fresh = new Set(unseenTour(all.map((s) => s.id)));
    if (fresh.size === 0) return;
    const t = setTimeout(() => {
      setSteps(all.filter((s) => fresh.has(s.id)));
      setI(0);
    }, 600);
    return () => {
      clearTimeout(t);
    };
  }, [autoStart, pathname, steps, unseenTour]);

  useEffect(() => {
    const open = () => {
      setSteps(tourSteps());
      setI(0);
    };
    window.addEventListener(OPEN_TOUR_EVENT, open);
    return () => {
      window.removeEventListener(OPEN_TOUR_EVENT, open);
    };
  }, []);

  const finish = useCallback(() => {
    markTourSeen(tourSteps().map((s) => s.id));
    setSteps(null);
  }, []);

  if (!steps || steps.length === 0) return null;
  const step = steps[Math.min(i, steps.length - 1)];
  if (!step) return null;
  return (
    <Spotlight
      key={step.id}
      step={step}
      index={i}
      total={steps.length}
      onBack={
        i > 0
          ? () => {
              setI(i - 1);
            }
          : undefined
      }
      onNext={
        i + 1 < steps.length
          ? () => {
              setI(i + 1);
            }
          : finish
      }
      onSkip={finish}
    />
  );
}

function Spotlight({
  step,
  index,
  total,
  onBack,
  onNext,
  onSkip,
}: {
  step: TourStep;
  index: number;
  total: number;
  onBack: (() => void) | undefined;
  onNext: () => void;
  onSkip: () => void;
}) {
  const [rect, setRect] = useState<DOMRect | null>(null);
  useLayoutEffect(() => {
    const el = visibleTarget(step.id);
    el?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
    const measure = () => {
      setRect(visibleTarget(step.id)?.getBoundingClientRect() ?? null);
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [step.id]);

  const pad = 6;
  const below = rect ? rect.top + rect.height / 2 < window.innerHeight / 2 : true;
  const last = index + 1 === total;
  return (
    <div
      className="fixed inset-0 z-[60]"
      role="dialog"
      aria-modal="true"
      aria-label={TOUR_TEXT.welcome}
    >
      {rect ? (
        <motion.div
          aria-hidden
          data-testid="tour-spotlight"
          className="pointer-events-none absolute rounded-xl ring-2 ring-accent"
          initial={false}
          animate={{
            left: rect.left - pad,
            top: rect.top - pad,
            width: rect.width + 2 * pad,
            height: rect.height + 2 * pad,
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          style={{ boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.62)' }}
        />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-black/60" />
      )}
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: below ? -6 : 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute inset-x-4 mx-auto max-w-xs rounded-2xl border border-line-strong bg-panel-strong p-4 shadow-2xl"
          style={
            rect
              ? below
                ? { top: Math.min(rect.bottom + 16, window.innerHeight - 180) }
                : { bottom: Math.min(window.innerHeight - rect.top + 16, window.innerHeight - 180) }
              : { top: '35%' }
          }
        >
          <div className="flex items-center justify-between">
            <p className="num text-[11px] tracking-[0.18em] text-muted uppercase">
              {index + 1} / {total}
            </p>
            <button type="button" className="text-xs text-muted hover:text-fg" onClick={onSkip}>
              {TOUR_TEXT.skip}
            </button>
          </div>
          <h2 className="mt-1 text-lg font-semibold">{step.title}</h2>
          <p className="mt-1 text-sm text-muted">{step.text}</p>
          <div className="mt-4 flex gap-2">
            {onBack && (
              <Button size="sm" variant="ghost" onClick={onBack}>
                {TOUR_TEXT.back}
              </Button>
            )}
            <Button size="sm" variant="primary" className="ml-auto" onClick={onNext}>
              {last ? TOUR_TEXT.done : TOUR_TEXT.next}
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
