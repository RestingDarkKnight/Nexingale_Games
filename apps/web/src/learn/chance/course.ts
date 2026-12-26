/** Part 1 of the syllabus. Each finished topic is one part here, named as in the syllabus. */
import type { Course } from '../course/types';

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
  ],
};
