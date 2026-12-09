import type { GameId } from '@trading-arena/engine';
import {
  Balloon,
  Calculator,
  ChartCandlestick,
  Dices,
  Percent,
  Scale,
  Telescope,
  type LucideIcon,
} from 'lucide-react';

export const GAME_ICONS: Record<GameId, LucideIcon> = {
  make_me_a_market: ChartCandlestick,
  probability_arena: Dices,
  mental_math: Calculator,
  etf_arbitrage: Scale,
  fermi_estimation: Telescope,
  balloon_pop: Balloon,
  beat_the_odds: Percent,
};
