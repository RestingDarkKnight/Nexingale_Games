/** One unfinished game, kept on this device so a closed tab does not lose it. */
import { riverRail as rr } from '@trading-arena/engine';

import type { RiverRailSaved } from './river-rail-game';

const KEY = 'ta.riverrail.v1';

export interface SavedGame {
  readonly config: rr.RiverRailConfig;
  readonly saved: RiverRailSaved;
}

export function loadGame(): SavedGame | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const g = JSON.parse(raw) as SavedGame;
    // A game from other rules cannot be carried on.
    if (g.saved.session.engineVersion !== rr.RIVER_RAIL_ENGINE_VERSION) return null;
    if (!rr.riverRailConfigSchema.safeParse(g.config).success) return null;
    return g.saved.session.status === 'ACTIVE' ? g : null;
  } catch {
    return null;
  }
}

export function storeGame(g: SavedGame | null): void {
  try {
    if (g) localStorage.setItem(KEY, JSON.stringify(g));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be full or blocked; the game still plays.
  }
}
