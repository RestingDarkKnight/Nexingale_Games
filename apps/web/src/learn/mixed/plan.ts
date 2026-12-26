/** The reader's plan for the trade: each chapter sets a part of it, and it stays on this device. */
import { useCallback, useSyncExternalStore } from 'react';

import { FIRST, type Plan } from './maths';

export const PLAN_KEY = 'nexingale.trade.v1';

const ALLOWED: { readonly [K in keyof Plan]: (v: unknown) => boolean } = {
  side: (v) => v === 'sell' || v === 'buy',
  wings: (v) => typeof v === 'boolean',
  lots: (v) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 30,
  orders: (v) => v === 'take' || v === 'wait',
  hedge: (v) => v === 'never' || v === 'weekly' || v === 'daily',
  exit: (v) => v === 'morning' || v === 'expiry',
};

export function readPlan(text: string | null): Plan {
  try {
    const v: unknown = JSON.parse(text ?? '{}');
    if (!v || typeof v !== 'object') return FIRST;
    const good = Object.entries(v).filter(([k, x]) => k in ALLOWED && ALLOWED[k as keyof Plan](x));
    return { ...FIRST, ...(Object.fromEntries(good) as Partial<Plan>) };
  } catch {
    return FIRST;
  }
}

let cache: Plan | null = null;
const listeners = new Set<() => void>();
const load = () => {
  try {
    return readPlan(localStorage.getItem(PLAN_KEY));
  } catch {
    return FIRST;
  }
};
const snapshot = () => (cache ??= load());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
/** For tests. */
export const resetPlanCache = () => {
  cache = null;
};

export function usePlan() {
  const plan = useSyncExternalStore(subscribe, snapshot);
  const set = useCallback((change: Partial<Plan>) => {
    cache = { ...snapshot(), ...change };
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(cache));
    } catch {
      // Storage can be full or blocked; the plan then lasts until the page closes.
    }
    for (const l of listeners) l();
  }, []);
  return { plan, set };
}
