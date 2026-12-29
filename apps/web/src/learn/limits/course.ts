/** Part 4 of the syllabus. */
import type { Course } from '../course/types';

import { BELL } from './topics/bell';
import { BOUNDS } from './topics/bounds';
import { CONVERGENCE } from './topics/convergence';
import { HEAVY } from './topics/heavy';
import { LONG_RUN } from './topics/long-run';

export const LIMITS: Course = {
  id: 'limits',
  title: 'Bounds, limits and heavy tails',
  parts: [
    {
      name: '4.1 Probability bounds',
      blurb: 'What you can promise when you know almost nothing.',
      sections: BOUNDS,
    },
    {
      name: '4.2 Kinds of convergence',
      blurb: 'Rare is not the same as harmless.',
      sections: CONVERGENCE,
    },
    {
      name: '4.3 Law of large numbers',
      blurb: 'Why an edge wins, and how slowly.',
      sections: LONG_RUN,
    },
    {
      name: '4.4 Central limit theorem',
      blurb: 'Where the bell comes from, with the proof, and how good it is.',
      sections: BELL,
    },
    {
      name: '4.5 When the bell curve fails',
      blurb: 'Power laws, stable laws and how to measure a tail.',
      sections: HEAVY,
    },
  ],
};
