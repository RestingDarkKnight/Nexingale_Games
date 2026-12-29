import { describe, expect, it } from 'vitest';

import { bsCall } from '@/journeys/maths';

import { breakEvenMove, hedgeForLiving, leftover, minVarianceRatio } from '../hedging/maths';
import { shortfall } from '../hedging/policy';
import { CHANCE } from '../chance/course';
import { placed } from '../course/types';
import { HEDGE_STAGES } from '../hedging/stages';
import { RANDOM_VARIABLES } from '../random-variables/course';
import { LIMITS } from '../limits/course';
import { DATA } from '../data/course';
import { PROCESSES } from '../processes/course';
import { RIGOUR } from '../rigour/course';
import { ITO } from '../ito/course';
import { CONTRACTS } from '../contracts/course';
import { PRICING_OPTIONS } from '../pricing-options/course';
import { GREEKS } from '../greeks/course';
import { VOLATILITY_COURSE } from '../volatility-course/course';
import { BEYOND } from '../beyond/course';
import { RISK } from '../risk/course';
import { MACHINES } from '../machines/course';
import { CROWDS } from '../crowds-course/course';
import { BOOK } from '../book/course';
import { EXECUTION } from '../execution/course';
import { MIXED } from '../mixed/course';
import { SEVERAL_VARIABLES } from '../several-variables/course';
import { sourceOf } from '../sources';
import { dailyMove, ewmaVol, realisedVol, stormShare } from '../volatility/maths';
import { VOL_STAGES } from '../volatility/stages';
import { LADDERS, QUESTIONS } from './ladders';
import { isCorrect } from './quiz-page';
import type { Numeric } from './types';

const all = Object.entries(LADDERS).flatMap(([ladder, rungs]) =>
  rungs.flatMap((r) => r.questions.map((q) => ({ ladder, q }))),
);
/** Subject answers are typed by hand and checked here. Syllabus parts compute theirs in place. */
const COURSES = [
  CHANCE,
  RANDOM_VARIABLES,
  SEVERAL_VARIABLES,
  LIMITS,
  DATA,
  PROCESSES,
  RIGOUR,
  ITO,
  CONTRACTS,
  PRICING_OPTIONS,
  GREEKS,
  VOLATILITY_COURSE,
  BEYOND,
  RISK,
  MACHINES,
  CROWDS,
  BOOK,
  EXECUTION,
  MIXED,
];
const computed = new Set(COURSES.map((c) => c.id));
const numeric = all.flatMap(({ q }) => (q.kind === 'number' ? [q] : []));

const byHand = all.flatMap(({ ladder, q }) =>
  q.kind === 'number' && !computed.has(ladder) ? [q] : [],
);

/** Every numeric answer, worked out again: from the site's own maths where it has it. */
const WORKED: Readonly<Record<string, number>> = {
  'h-partial': (100 - 75) * (100 - 88),
  'h-ratio': minVarianceRatio(0.9, 3, 4),
  'h-shares': 200 * 0.35,
  'h-newdelta': 0.5 + 0.04 * 3,
  'h-day': 0.05 - (0.04 * 2 ** 2) / 2,
  'h-breakeven': breakEvenMove(400, 0.32),
  'h-bill': 50_000 * 0.001 * 12,
  'h-contracts': (0.8 * 8000) / 50,
  'h-gap': 100 * (22 - 4) - 50 * 20,
  'h-farmer': 100 * hedgeForLiving(30 / 100),
  'h-broken': (100 * leftover(0.64, 0.3, 2, 2.5)) / leftover(0, 0.3, 2, 2.5),
  'h-boss-delta': 500 * 0.4 - 100 * -0.3,
  'h-boss-move': breakEvenMove(250, 0.16),
  'h-boss-es': shortfall([-50, -30, -10, 0, 0, 5, 5, 10, 10, 20], 0.8),
  'h-boss-book': 20 - (100 * 0.02 * 5 ** 2) / 2,
  'v-daily': 100 * dailyMove(0.24),
  'v-yearly': 1.25 * Math.sqrt(252),
  'v-month': 500 * 0.2 * Math.sqrt(1 / 12),
  'v-ewma': 100 * Math.sqrt(0.94 * 0.01 ** 2 + 0.06 * 0.04 ** 2),
  'v-spell': 1 / (1 - 0.9),
  'v-invert': (100 * 4) / (0.4 * 100 * Math.sqrt(0.25)),
  'v-grow': 0.2 * 32 ** 0.1,
  'v-find-h': Math.log(0.4 / 0.2) / Math.log(16),
  'v-blend': 100 * Math.sqrt((200 * 0.1 ** 2 + 52 * 0.4 ** 2) / 252),
  'v-front': 0.2 * (1 / 16) ** (0.1 - 0.5),
  'v-boss-four': 100 * dailyMove(0.48) * 2,
  'v-boss-zigzag': 100 * realisedVol(Array.from({ length: 200 }, (_, i) => (i % 2 ? -0.02 : 0.02))),
  'v-boss-area': 0.5 * 3,
  'v-boss-share': 100 * stormShare(0.98, 0.92),
  'v-boss-vega': bsCall(100, 100, 0.25, 0.3).price - bsCall(100, 100, 0.25, 0.2).price,
};

describe('quiz ladders', () => {
  it('has five rungs of five questions, each worth more than the last', () => {
    for (const rungs of Object.values(LADDERS)) {
      expect(rungs.map((r) => r.questions.length)).toEqual([5, 5, 5, 5, 5]);
      expect(rungs.map((r) => r.points)).toEqual([10, 20, 30, 40, 50]);
      expect(rungs.at(-1)?.seconds).toBeGreaterThan(0);
    }
    expect(QUESTIONS.size).toBe(25 * Object.keys(LADDERS).length);
  });

  it('checks every numeric question', () => {
    expect(Object.keys(WORKED).sort()).toEqual(byHand.map((q) => q.id).sort());
  });

  it.each(numeric.map((q) => [q.id, q] as const))(
    '%s: the answer is what the maths says',
    (id, q) => {
      const worked = WORKED[id] ?? q.answer;
      expect(Math.abs(q.answer - worked)).toBeLessThanOrEqual(q.within / 3);
      // Typing the answer as we print it must count.
      expect(isCorrect(q.shown.replace(/^about /, ''), q)).toBe(true);
      expect(isCorrect(String(q.answer), q)).toBe(true);
      expect(isCorrect(String(q.answer + 3 * q.within), q)).toBe(false);
    },
  );

  it('gives the EWMA answer the story’s own estimator gives', () => {
    const est = ewmaVol([0.04, 0], 0.94, 0.01 * Math.sqrt(252));
    expect(est.some((v) => Math.abs((100 * v) / Math.sqrt(252) - 1.378) < 0.01)).toBe(true);
  });

  it('points to real stages and sources, with distinct options and a hint', () => {
    const stages: Record<string, Set<string>> = {
      hedging: new Set(HEDGE_STAGES.map((s) => s.id)),
      volatility: new Set(VOL_STAGES.map((s) => s.id)),
      ...Object.fromEntries(
        COURSES.map((c) => [c.id, new Set(placed(c).map((p) => p.section.id))]),
      ),
    };
    for (const { ladder, q } of all) {
      expect(stages[ladder]?.has(q.stage), q.id).toBe(true);
      expect(sourceOf(q.source.id).title).toBeTruthy();
      expect(q.source.at, q.id).toBeTruthy();
      expect(q.hint.length, q.id).toBeGreaterThan(10);
      if (q.kind === 'choice') expect(new Set(q.options).size, q.id).toBe(4);
    }
  });

  it('reads typed answers kindly', () => {
    const q = numeric.find((x) => x.id === 'v-daily') as Numeric;
    for (const t of ['1.5', '1.5%', ' 1.51 % ']) expect(isCorrect(t, q), t).toBe(true);
    for (const t of ['', 'abc', '0.015', '24']) expect(isCorrect(t, q), t).toBe(false);
    const loss = numeric.find((x) => x.id === 'h-boss-book') as Numeric;
    expect(isCorrect('−₹5', loss)).toBe(true);
    expect(isCorrect('5', loss)).toBe(false);
  });
});
