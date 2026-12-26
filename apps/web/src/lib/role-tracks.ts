/**
 * Role tracks for Prep (editorial redesign, 11 Dec 2026): Quant Trader, Quant Researcher and
 * Quant Developer. Each track is a short path of modules built only from content that already
 * exists in the app (Desk puzzles, lessons, code problems and games), so every progress number is
 * the player's own, read from this device.
 */
import type { GameId } from '@trading-arena/engine';

import { CODE_PROBLEMS } from '@/desk/code-problems';
import { LESSONS } from '@/desk/lessons';
import { PUZZLES, TOPICS, type Topic } from '@/desk/puzzles';
import type { DeskState } from '@/desk/store';

import { gameById } from './games';
import type { Progress } from './progress';

export type RoleId = 'trader' | 'researcher' | 'developer';

export type TrackItem =
  | { readonly kind: 'puzzles'; readonly topic: Topic }
  | { readonly kind: 'lesson'; readonly id: string }
  | { readonly kind: 'code'; readonly id: string }
  | { readonly kind: 'game'; readonly id: GameId; readonly path?: string; readonly label?: string };

export interface TrackModule {
  readonly title: string;
  readonly items: readonly TrackItem[];
}

export interface RoleTrack {
  readonly id: RoleId;
  readonly name: string;
  readonly blurb: string;
  readonly skills: readonly string[];
  readonly modules: readonly TrackModule[];
}

export const ROLE_TRACKS: readonly RoleTrack[] = [
  {
    id: 'trader',
    name: 'Quant Trader',
    blurb: 'Price fast, size bets, quote markets.',
    skills: ['Expected value', 'Market making', 'Bet sizing', 'Mental maths'],
    modules: [
      {
        title: 'Expected value',
        items: [
          { kind: 'lesson', id: 'expected-value' },
          { kind: 'puzzles', topic: 'expectation' },
        ],
      },
      {
        title: 'Odds under pressure',
        items: [
          { kind: 'lesson', id: 'bayes' },
          { kind: 'puzzles', topic: 'probability' },
          { kind: 'game', id: 'probability_arena' },
        ],
      },
      {
        title: 'Making markets',
        items: [
          { kind: 'lesson', id: 'bid-ask' },
          { kind: 'puzzles', topic: 'markets' },
          { kind: 'game', id: 'make_me_a_market' },
        ],
      },
      {
        title: 'Risk and sizing',
        items: [
          { kind: 'lesson', id: 'kelly' },
          { kind: 'lesson', id: 'drawdown' },
          { kind: 'lesson', id: 'value-at-risk' },
          {
            kind: 'game',
            id: 'balloon_pop',
            path: '/play/balloon_pop?mode=trader',
            label: 'Balloon Pop · Trader Mode',
          },
        ],
      },
      {
        title: 'Speed maths',
        items: [
          { kind: 'game', id: 'mental_math' },
          { kind: 'game', id: 'daily_number' },
        ],
      },
    ],
  },
  {
    id: 'researcher',
    name: 'Quant Researcher',
    blurb: 'Probability, proof and careful estimates.',
    skills: ['Probability', 'Combinatorics', 'Stopping rules', 'Estimation'],
    modules: [
      {
        title: 'Probability foundations',
        items: [
          { kind: 'lesson', id: 'bayes' },
          { kind: 'puzzles', topic: 'probability' },
        ],
      },
      { title: 'Counting', items: [{ kind: 'puzzles', topic: 'counting' }] },
      {
        title: 'Expectation and stopping',
        items: [
          { kind: 'lesson', id: 'expected-value' },
          { kind: 'puzzles', topic: 'expectation' },
        ],
      },
      {
        title: 'Logic and estimation',
        items: [
          { kind: 'puzzles', topic: 'logic' },
          { kind: 'game', id: 'guesstimate' },
        ],
      },
      {
        title: 'Testing an idea',
        items: [
          { kind: 'lesson', id: 'monte-carlo' },
          { kind: 'lesson', id: 'pairs-trading' },
          { kind: 'lesson', id: 'backtest-traps' },
          { kind: 'lesson', id: 'hit-rate' },
        ],
      },
    ],
  },
  {
    id: 'developer',
    name: 'Quant Developer',
    blurb: 'Clean code on market data.',
    skills: ['Market data', 'Algorithms', 'Probability', 'Speed'],
    modules: [
      {
        title: 'Market data basics',
        items: [
          { kind: 'code', id: 'mid-and-spread' },
          { kind: 'code', id: 'vwap' },
          { kind: 'code', id: 'moving-average' },
        ],
      },
      {
        title: 'Algorithms on prices',
        items: [
          { kind: 'code', id: 'one-trade' },
          { kind: 'code', id: 'drawdown' },
          { kind: 'code', id: 'sweep-book' },
        ],
      },
      {
        title: 'Probability for engineers',
        items: [
          { kind: 'puzzles', topic: 'counting' },
          { kind: 'puzzles', topic: 'logic' },
        ],
      },
      { title: 'Speed', items: [{ kind: 'game', id: 'mental_math' }] },
    ],
  },
];

export function roleTrack(id: string | undefined): RoleTrack | undefined {
  return ROLE_TRACKS.find((t) => t.id === id);
}

const isSolved = (desk: DeskState, id: string) =>
  desk.puzzles[id] === 'solved' || desk.puzzles[id] === 'hinted';

export interface ItemView {
  readonly label: string;
  readonly kind: string;
  readonly to: string;
  readonly done: number;
  readonly total: number;
}

/** How an item reads and how far the player is through it. A game counts once it is played. */
export function itemView(item: TrackItem, p: Progress, desk: DeskState): ItemView {
  switch (item.kind) {
    case 'puzzles': {
      const pack = PUZZLES.filter((x) => x.topic === item.topic);
      const label = TOPICS.find((t) => t.id === item.topic)?.label ?? item.topic;
      return {
        label: `${label} puzzles`,
        kind: 'Questions',
        to: `/desk/puzzles?topic=${item.topic}`,
        done: pack.filter((x) => isSolved(desk, x.id)).length,
        total: pack.length,
      };
    }
    case 'lesson': {
      const l = LESSONS.find((x) => x.id === item.id);
      return {
        label: l?.title ?? item.id,
        kind: 'Lesson',
        to: `/desk/learn/${item.id}`,
        done: desk.lessons[item.id] ? 1 : 0,
        total: 1,
      };
    }
    case 'code': {
      const c = CODE_PROBLEMS.find((x) => x.id === item.id);
      return {
        label: c?.title ?? item.id,
        kind: 'Code',
        to: `/desk/code/${item.id}`,
        done: desk.code[item.id] ? 1 : 0,
        total: 1,
      };
    }
    case 'game': {
      const g = gameById(item.id);
      return {
        label: item.label ?? g?.name ?? item.id,
        kind: 'Game',
        to: item.path ?? `/play/${item.id}`,
        done: p.games[item.id] ? 1 : 0,
        total: 1,
      };
    }
  }
}

export function moduleProgress(m: TrackModule, p: Progress, desk: DeskState) {
  return m.items.reduce(
    (a, it) => {
      const v = itemView(it, p, desk);
      return { done: a.done + v.done, total: a.total + v.total };
    },
    { done: 0, total: 0 },
  );
}

export function trackProgress(t: RoleTrack, p: Progress, desk: DeskState) {
  return t.modules.reduce(
    (a, m) => {
      const v = moduleProgress(m, p, desk);
      return { done: a.done + v.done, total: a.total + v.total };
    },
    { done: 0, total: 0 },
  );
}
