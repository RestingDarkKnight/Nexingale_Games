/** Part 2 of the syllabus. */
import type { Course } from '../course/types';

import { DISCRETE } from './topics/discrete';
import { DISCRETE_FAMILY } from './topics/discrete-family';
import { EXPECTATION } from './topics/expectation';

export const RANDOM_VARIABLES: Course = {
  id: 'random-variables',
  title: 'Random variables',
  parts: [
    {
      name: '2.1 Discrete variables',
      blurb: 'Turn outcomes into numbers and list their chances.',
      sections: DISCRETE,
    },
    {
      name: '2.2 Expectation and variance',
      blurb: 'The long-run average, the spread around it, and when both mislead.',
      sections: EXPECTATION,
    },
    {
      name: '2.3 The discrete family',
      blurb: 'Counting wins, waiting for one, and rare events.',
      sections: DISCRETE_FAMILY,
    },
  ],
};
