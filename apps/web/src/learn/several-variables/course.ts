/** Part 3 of the syllabus. */
import type { Course } from '../course/types';

import { CONDITIONAL_MEAN } from './topics/conditional-mean';
import { COPULAS } from './topics/copulas';
import { COVARIANCE } from './topics/covariance';
import { GENERATING } from './topics/generating';
import { JOINT } from './topics/joint';
import { VECTORS } from './topics/vectors';

export const SEVERAL_VARIABLES: Course = {
  id: 'several-variables',
  title: 'Several variables at once',
  parts: [
    {
      name: '3.1 Joint distributions',
      blurb: 'Everything about a pair, and what one says about the other.',
      sections: JOINT,
    },
    {
      name: '3.2 Conditional expectation',
      blurb: 'The best forecast, given what you know.',
      sections: CONDITIONAL_MEAN,
    },
    {
      name: '3.3 Covariance and correlation',
      blurb: 'How two things move together, and what that does to risk.',
      sections: COVARIANCE,
    },
    {
      name: '3.4 Random vectors',
      blurb: 'Many assets, one matrix.',
      sections: VECTORS,
    },
    {
      name: '3.5 Generating functions',
      blurb: 'A whole distribution packed into one function.',
      sections: GENERATING,
    },
    {
      name: '3.6 Copulas',
      blurb: 'The glue between variables, and how it failed in 2008.',
      sections: COPULAS,
    },
  ],
};
