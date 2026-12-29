import { useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * A step counter for card previews that advances every `ms` while the card is on screen.
 * Off screen, with reduced motion, or when `still` is set, it stays at 0 and costs nothing.
 */
export function useTicker(ms: number, still = false): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { margin: '-10% 0px' });
  const reduce = useReducedMotion();
  const live = inView && !reduce && !still;
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!live) return undefined;
    const id = setInterval(() => {
      setStep((s) => s + 1);
    }, ms);
    return () => {
      clearInterval(id);
    };
  }, [live, ms]);
  return [ref, step];
}
