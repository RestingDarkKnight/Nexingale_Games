/**
 * Game guides: the short instructions shown before a game, and its tutorial (one fixed trial
 * round, the same for every player). All on-screen tutorial words live here, so a copy pass only
 * touches this file.
 *
 * Keep it in step with the games: `guides.test.ts` fails when a playable game has no guide, and
 * bumping a guide's `version` (do it whenever the game's rules change) offers the tutorial again
 * to everyone who saw the old one.
 */
import type { GameId } from '@trading-arena/engine';

/** One beat of a tutorial. `scene` is a short line drawn big and monospace (cards, numbers, a grid). */
export type TutorialStep =
  | { readonly kind: 'show'; readonly text: string; readonly scene?: string }
  | {
      readonly kind: 'pick';
      readonly text: string;
      readonly scene?: string;
      readonly options: readonly string[];
      readonly answer: number;
      /** Shown after any pick, right or wrong. */
      readonly why: string;
    }
  | {
      readonly kind: 'number';
      readonly text: string;
      readonly scene?: string;
      readonly answer: number;
      /** Accepted if |typed − answer| ≤ tolerance. */
      readonly tolerance: number;
      readonly why: string;
    };

export interface GameGuide {
  /** Bump when the rules change: the tutorial is offered again. */
  readonly version: number;
  /** One to three short lines. The instructions screen shows nothing else. */
  readonly rules: readonly string[];
  readonly tutorial: readonly TutorialStep[];
}

export type GuideId = GameId | 'sudoku' | 'crowns';

export const GUIDES: Partial<Record<GuideId, GameGuide>> = {
  make_me_a_market: {
    version: 1,
    rules: [
      'A hidden number: the sum of 5 cards (A = 1 … K = 13).',
      'Quote a bid and an ask. Traders hit you if you are wrong.',
      'One card flips each round. Tighten as you learn.',
    ],
    tutorial: [
      {
        kind: 'show',
        text: 'Five cards are face down. Their sum is the value.',
        scene: '🂠 🂠 🂠 🂠 🂠',
      },
      {
        kind: 'number',
        text: 'Average card is 7. Fair value with nothing shown?',
        scene: '🂠 🂠 🂠 🂠 🂠',
        answer: 35,
        tolerance: 0,
        why: '5 cards × 7 = 35.',
      },
      {
        kind: 'number',
        text: 'A 10 and a 4 flip. New fair value?',
        scene: '10 4 🂠 🂠 🂠',
        answer: 35,
        tolerance: 0,
        why: '10 + 4 + 3 × 7 = 35. Same as before.',
      },
      {
        kind: 'pick',
        text: 'Fair is 35. Which quote?',
        options: ['30 / 40', '34 / 36', '40 / 45'],
        answer: 1,
        why: 'Tight around fair earns the spread. 40 / 45 is all on one side.',
      },
      {
        kind: 'pick',
        text: 'Everyone keeps buying your ask. What next?',
        options: ['Lower both', 'Raise both', 'Do nothing'],
        answer: 1,
        why: 'Buyers may know the sum is high. Move up.',
      },
    ],
  },
  probability_arena: {
    version: 2,
    rules: [
      'Dice, cards and coins. Answer exactly.',
      'Roll or draw to explore, then answer.',
      'Fractions like 1/6 are fine.',
    ],
    tutorial: [
      {
        kind: 'show',
        text: 'Some questions come with dice or cards. Try them first.',
        scene: '⚀ ⚁ ⚂ ⚃ ⚄ ⚅',
      },
      {
        kind: 'pick',
        text: 'Roll one die. Chance of a 6?',
        scene: '⚅',
        options: ['1/6', '1/3', '1/2'],
        answer: 0,
        why: 'Six faces, one is a 6.',
      },
      {
        kind: 'pick',
        text: 'Roll two dice. Chance the sum is 7?',
        scene: '⚀⚅ ⚁⚄ ⚂⚃',
        options: ['1/12', '1/6', '7/36'],
        answer: 1,
        why: '6 of the 36 pairs sum to 7.',
      },
      {
        kind: 'pick',
        text: 'Draw one card. Chance it is a heart?',
        scene: '♥ ♠ ♦ ♣',
        options: ['1/4', '1/13', '1/2'],
        answer: 0,
        why: '13 hearts in 52 cards.',
      },
    ],
  },
  mental_math: {
    version: 2,
    rules: [
      'Answer as fast as you can.',
      'Right answers move on by themselves.',
      'Sums turn easy or tough at random.',
    ],
    tutorial: [
      {
        kind: 'number',
        text: 'Warm up.',
        scene: '25 × 4',
        answer: 100,
        tolerance: 0,
        why: 'Quarter of 400.',
      },
      {
        kind: 'number',
        text: 'Split it: 12 × 15 = 12 × 10 + 12 × 5.',
        scene: '12 × 15',
        answer: 180,
        tolerance: 0,
        why: '120 + 60 = 180.',
      },
      {
        kind: 'number',
        text: 'Percent: move to an easy base.',
        scene: '15% of 240',
        answer: 36,
        tolerance: 0,
        why: '10% = 24, 5% = 12. Total 36.',
      },
      { kind: 'show', text: 'Stuck? Skip. Speed beats perfection.', scene: '⏭' },
    ],
  },
  balloon_pop: {
    version: 1,
    rules: [
      'Each pump adds 10 points to the pot.',
      'Bank to keep the pot. Pop and it is gone.',
      'The pop point is hidden.',
    ],
    tutorial: [
      { kind: 'show', text: 'Pump to grow the pot.', scene: '🎈 +10 +10 +10' },
      {
        kind: 'pick',
        text: 'Pot is 30. Most balloons here pop after 8 pumps. Pump or bank?',
        scene: '🎈 30',
        options: ['Pump', 'Bank'],
        answer: 0,
        why: 'Only 3 pumps in. The risk is still low.',
      },
      {
        kind: 'pick',
        text: 'Pot is 90. Same balloon. Pump or bank?',
        scene: '🎈 90',
        options: ['Pump', 'Bank'],
        answer: 1,
        why: 'Past the usual pop point. Bank it.',
      },
      { kind: 'show', text: 'Score = everything you banked.', scene: '💰' },
    ],
  },
  daily_number: {
    version: 1,
    rules: [
      'Five tiles. One target.',
      'Join two tiles with + − × ÷.',
      'Hit the target in as few tiles as you can.',
    ],
    tutorial: [
      { kind: 'show', text: 'Target 24. Tiles below.', scene: '🎯 24   |  3  8  5  2  1' },
      {
        kind: 'pick',
        text: 'Which join makes 24 at once?',
        scene: '3  8  5  2  1',
        options: ['3 × 8', '5 × 2', '8 + 5'],
        answer: 0,
        why: '3 × 8 = 24. Two tiles: par.',
      },
      { kind: 'show', text: 'New puzzle each day. Same for everyone.', scene: '📅' },
    ],
  },
  higher_lower: {
    version: 1,
    rules: [
      'Next card higher or lower?',
      'Right calls build a multiplier.',
      'Cards do not come back. Count them.',
    ],
    tutorial: [
      {
        kind: 'pick',
        text: 'Card shows 3. Next one?',
        scene: '3♣',
        options: ['Higher', 'Lower'],
        answer: 0,
        why: 'Most cards are above 3.',
      },
      {
        kind: 'pick',
        text: 'Card shows Q. Next one?',
        scene: 'Q♦',
        options: ['Higher', 'Lower'],
        answer: 1,
        why: 'Only K and A beat a Q.',
      },
      {
        kind: 'pick',
        text: 'Card shows 8. All four K and A are gone. Next?',
        scene: '8♥   gone: K K K K A A A A',
        options: ['Higher', 'Lower'],
        answer: 1,
        why: 'Counting flipped a coin flip into an edge.',
      },
    ],
  },
  guesstimate: {
    version: 1,
    rules: [
      'Estimate the number. Slide or type.',
      'Close in ratio scores more.',
      'Levels climb from prices to multi-step guesstimates.',
    ],
    tutorial: [
      {
        kind: 'number',
        text: 'A plate of idli in a Mumbai café, in ₹?',
        scene: '🍽️',
        answer: 60,
        tolerance: 30,
        why: 'Within 2× scores. Spot on scores 100.',
      },
      {
        kind: 'show',
        text: 'Later levels split one big guess into steps.',
        scene: 'people × share × per day',
      },
      {
        kind: 'number',
        text: '1 crore people. 1 in 5 drink chai, 2 cups a day. Cups a day, in lakh?',
        scene: '100 L × 1/5 × 2',
        answer: 40,
        tolerance: 0,
        why: '100 lakh ÷ 5 × 2 = 40 lakh.',
      },
    ],
  },
  river_rail: {
    version: 3,
    rules: [
      'Build, link towns, then sell.',
      'Every action uses up a card.',
      'Score after the river era, then again after the railway era.',
    ],
    tutorial: [
      {
        kind: 'pick',
        text: 'Your map is empty. Which card can build a colliery in Chandrapur?',
        scene: '⛏ Chandrapur',
        options: ['Paithan town card', 'Colliery card', 'Tea garden card'],
        answer: 1,
        why: 'An industry card builds anywhere for your first building. Later it needs your network.',
      },
      {
        kind: 'pick',
        text: 'A mill needs 1 coal. Where can the coal come from?',
        scene: 'colliery ━━ mill',
        options: ['Any colliery', 'A linked colliery or market'],
        answer: 1,
        why: 'Coal travels by link. Iron goes anywhere.',
      },
      {
        kind: 'pick',
        text: 'A rival uses the last coal on your colliery. Is that good for you?',
        scene: '⛏ ● → ○',
        options: ['Yes', 'No'],
        answer: 0,
        why: 'An empty colliery scores, and your income goes up.',
      },
      {
        kind: 'pick',
        text: 'Your mill is built. What does it need to sell?',
        scene: 'mill ━━ Mumbai',
        options: ['Only a buyer', 'A linked buyer and tea'],
        answer: 1,
        why: 'Use a buyer’s tea for a bonus, or tea from a garden.',
      },
      {
        kind: 'pick',
        text: 'You spent ₹20 this round. Asha spent ₹5. Who goes first next round?',
        options: ['You', 'Asha'],
        answer: 1,
        why: 'Whoever spends least goes first.',
      },
      {
        kind: 'pick',
        text: 'The river era ends. Which mill stays on the map?',
        scene: 'mill I · mill II',
        options: ['The level I mill', 'The level II mill'],
        answer: 1,
        why: 'Level II and up stay, and score again in the railway era.',
      },
    ],
  },
  sudoku: {
    version: 1,
    rules: ['Fill every row, column and box with 1–6.', 'No repeats. One answer.'],
    tutorial: [
      {
        kind: 'number',
        text: 'This row is missing one digit.',
        scene: '1 2 3 _ 5 6',
        answer: 4,
        tolerance: 0,
        why: '1–6, each once.',
      },
      {
        kind: 'pick',
        text: 'Row has 1 2 5 6. Column has 3. Which fits?',
        scene: '1 2 _ 5 6 _',
        options: ['3', '4'],
        answer: 1,
        why: '3 is already in the column.',
      },
    ],
  },
  crowns: {
    version: 1,
    rules: ['One crown in every row, column and colour.', 'Crowns never touch, not even corners.'],
    tutorial: [
      {
        kind: 'pick',
        text: 'A crown sits in column 1. Can this row use column 1 too?',
        scene: '♛ · · ·\n? · · ·',
        options: ['Yes', 'No'],
        answer: 1,
        why: 'One crown per column.',
      },
      {
        kind: 'pick',
        text: 'Crown at top left. Which spot below is allowed?',
        scene: '♛ · · ·\nA B C ·',
        options: ['A', 'B', 'C'],
        answer: 2,
        why: 'A shares the column, B touches the corner.',
      },
      { kind: 'show', text: 'Tap once for ✕, twice for a crown.', scene: '· → ✕ → ♛' },
    ],
  },
};

export function guideFor(id: string): GameGuide | undefined {
  return GUIDES[id as GuideId];
}

/** Words for the instructions and tutorial screens. */
export const GUIDE_TEXT = {
  instructions: 'How to play',
  tryTutorial: 'Try tutorial',
  playNow: 'Play now',
  updated: 'Updated',
  tutorialTag: 'Trial round',
  check: 'Check',
  next: 'Next',
  done: 'Start playing',
  right: 'Right',
  notQuite: 'Not quite',
  answerLabel: 'Your answer',
  skip: 'Skip tutorial',
  howToPlay: 'Tutorial',
} as const;
