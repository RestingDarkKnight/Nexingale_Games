/**
 * The hedging desk. You sold 100 calls and trade the stock to stay flat. Pure functions: the desk
 * simulates many futures, the game plays one of them week by week.
 */
import { SPOT, STRIKE, TRADING_DAYS, bsCall, gaussian, gbm, payoff, seeded } from './maths';

/** Calls sold. Each call is on one share. */
export const CALLS = 100;
/** Three months. */
export const DESK_DAYS = 63;

export interface DeskSettings {
  /** The volatility you sold the calls at. */
  readonly implied: number;
  /** The volatility that then happens. */
  readonly realised: number;
  /** Days between hedges; 0 means never hedge. */
  readonly every: number;
  /** Trading cost in basis points of the value traded. */
  readonly costBps: number;
}

export interface DeskRun {
  /** Stock price each day, DESK_DAYS + 1 values. */
  readonly prices: readonly number[];
  /** Shares held after each day's trading. */
  readonly shares: readonly number[];
  readonly costs: number;
  /** Final profit in rupees. */
  readonly pnl: number;
}

const tauAt = (day: number) => (DESK_DAYS - day) / TRADING_DAYS;

export function runDesk(set: DeskSettings, seed: number): DeskRun {
  const u = seeded(seed);
  const dt = 1 / TRADING_DAYS;
  const prices: number[] = [SPOT];
  for (let d = 1; d <= DESK_DAYS; d++) {
    prices.push(gbm(prices[d - 1] ?? SPOT, set.realised, dt, Math.sqrt(dt) * gaussian(u)));
  }
  let cash = CALLS * bsCall(SPOT, STRIKE, tauAt(0), set.implied).price;
  let held = 0;
  let costs = 0;
  const shares: number[] = [];
  const trade = (to: number, s: number) => {
    const fee = (Math.abs(to - held) * s * set.costBps) / 10_000;
    cash -= (to - held) * s + fee;
    costs += fee;
    held = to;
  };
  prices.forEach((s, d) => {
    if (d === DESK_DAYS) trade(0, s);
    else if (set.every > 0 && d % set.every === 0)
      trade(CALLS * bsCall(s, STRIKE, tauAt(d), set.implied).delta, s);
    shares.push(held);
  });
  const last = prices[DESK_DAYS] ?? SPOT;
  return { prices, shares, costs, pnl: cash - CALLS * payoff(last) };
}

export interface DeskStats {
  readonly pnls: readonly number[];
  readonly mean: number;
  readonly sd: number;
  /** One run in twenty is worse than this. */
  readonly bad: number;
  /** Premium taken minus what the calls were worth at the volatility that happened. */
  readonly edge: number;
}

export function deskStats(set: DeskSettings, runs = 400, seed = 1): DeskStats {
  const pnls = Array.from({ length: runs }, (_, i) => runDesk(set, seed * 7919 + i).pnl);
  const mean = pnls.reduce((a, b) => a + b, 0) / runs;
  const sd = Math.sqrt(pnls.reduce((a, b) => a + (b - mean) ** 2, 0) / (runs - 1));
  const sorted = [...pnls].sort((a, b) => a - b);
  const value = (vol: number) => bsCall(SPOT, STRIKE, tauAt(0), vol).price;
  return {
    pnls,
    mean,
    sd,
    bad: sorted[Math.floor(runs * 0.05)] ?? 0,
    edge: CALLS * (value(set.implied) - value(set.realised)),
  };
}

/* ---------- the game: twelve weekly hedges ---------- */

export const WEEKS = 12;
export const GAME_VOL = 0.3;
const WEEK = 5 / TRADING_DAYS;

/** Thirteen weekly prices, the first one today. */
export function weeklyPrices(seed: number): readonly number[] {
  const u = seeded(seed);
  const out = [SPOT];
  for (let w = 1; w <= WEEKS; w++) {
    out.push(gbm(out[w - 1] ?? SPOT, GAME_VOL, WEEK, Math.sqrt(WEEK) * gaussian(u)));
  }
  return out;
}

export const weeksLeft = (week: number) => (WEEKS - week) * WEEK;
export const robotShares = (week: number, s: number) =>
  CALLS * bsCall(s, STRIKE, weeksLeft(week), GAME_VOL).delta;

export interface GameResult {
  /** 0 to 100: the share of the avoidable risk that you removed. The final price does not matter. */
  readonly score: number;
  readonly you: number;
  readonly robot: number;
  readonly unhedged: number;
}

/** Scores the decisions, not the luck: how far each week's hedge was from flat, in rupees at risk. */
export function scoreGame(prices: readonly number[], held: readonly number[]): GameResult {
  const premium = CALLS * bsCall(SPOT, STRIKE, weeksLeft(0), GAME_VOL).price;
  const end = premium - CALLS * payoff(prices[WEEKS] ?? SPOT);
  let yours = 0;
  let none = 0;
  let you = end;
  let robot = end;
  for (let w = 0; w < WEEKS; w++) {
    const s = prices[w] ?? SPOT;
    const move = (prices[w + 1] ?? s) - s;
    const flat = robotShares(w, s);
    const h = held[w] ?? 0;
    yours += ((h - flat) * s) ** 2;
    none += (flat * s) ** 2;
    you += h * move;
    robot += flat * move;
  }
  const score = Math.round(100 * Math.max(0, 1 - Math.sqrt(yours / none)));
  return { score, you, robot, unhedged: end };
}
