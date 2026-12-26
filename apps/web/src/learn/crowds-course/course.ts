/** Part 16 of the syllabus. */
import type { Course } from '../course/types';

import { AGAINST, CRASHES, HERDING } from './topics/herds';
import { EFFICIENT, VALUE } from './topics/value';

export const CROWDS: Course = {
  id: 'crowds-course',
  title: 'Crowds and value',
  parts: [
    { name: '16.1 Price and value', blurb: 'Two prices for one thing.', sections: VALUE },
    {
      name: '16.2 Are markets efficient?',
      blurb: 'The note on the pavement.',
      sections: EFFICIENT,
    },
    { name: '16.3 Herding', blurb: 'Clever people, wrong queue.', sections: HERDING },
    { name: '16.4 Power laws and crashes', blurb: 'The last grain.', sections: CRASHES },
    { name: '16.5 Thinking against the crowd', blurb: 'Right is not enough.', sections: AGAINST },
  ],
};
