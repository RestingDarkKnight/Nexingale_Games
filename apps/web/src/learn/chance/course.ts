/** Part 1 of the syllabus. Each finished topic is one part here, named as in the syllabus. */
import type { Course } from '../course/types';

import { BAYES } from './topics/bayes';
import { CONDITIONAL } from './topics/conditional';
import { COUNTING } from './topics/counting';
import { RECURSION } from './topics/recursion';
import { RULES } from './topics/rules';
import { SETS } from './topics/sets';

export const CHANCE: Course = {
  id: 'chance',
  title: 'Chance and counting',
  parts: [
    {
      name: '1.1 Sets and outcomes',
      blurb: 'Say what can happen before you ask how likely it is.',
      sections: SETS,
    },
    {
      name: '1.2 The rules of probability',
      blurb: 'Three axioms, and everything that follows from them.',
      sections: RULES,
    },
    {
      name: '1.3 Counting',
      blurb: 'How many ways, with and without order.',
      sections: COUNTING,
    },
    {
      name: '1.4 Conditional probability',
      blurb: 'What news does to a chance, and when it does nothing.',
      sections: CONDITIONAL,
    },
    {
      name: '1.5 Bayes’ rule',
      blurb: 'From “how likely is the evidence” to “how likely is the claim”.',
      sections: BAYES,
    },
    {
      name: '1.6 Solving by recursion',
      blurb: 'Look one step ahead and let the problem solve itself.',
      sections: RECURSION,
    },
  ],
};
