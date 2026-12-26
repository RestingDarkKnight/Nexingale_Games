/** Part 7 of the syllabus. */
import type { Course } from '../course/types';

import { ALMOST_SURE } from './topics/almost-sure';
import { CHANGE, INFORMATION } from './topics/information';
import { INTEGRAL, MEASURES } from './topics/measure';

export const RIGOUR: Course = {
  id: 'rigour',
  title: 'Probability made rigorous',
  parts: [
    {
      name: '7.1 Measures and sigma-algebras',
      blurb: 'Why chance zero is not impossible.',
      sections: MEASURES,
    },
    {
      name: '7.2 Expectation as an integral',
      blurb: 'And when a limit may go inside.',
      sections: INTEGRAL,
    },
    { name: '7.3 Information', blurb: 'What is known, and when.', sections: INFORMATION },
    { name: '7.4 Changing the measure', blurb: 'The same world, other odds.', sections: CHANGE },
    {
      name: '7.5 Almost-sure results',
      blurb: 'What every path does in the end.',
      sections: ALMOST_SURE,
    },
  ],
};
