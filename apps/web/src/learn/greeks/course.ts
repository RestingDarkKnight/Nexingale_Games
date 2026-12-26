/** Part 11 of the syllabus. */
import type { Course } from '../course/types';

import { COSTS, INCOMPLETE, WHO } from './topics/limits';
import { FUTURES, GREEK, PRACTICE } from './topics/slopes';

export const GREEKS: Course = {
  id: 'greeks',
  title: 'Greeks and hedging',
  parts: [
    { name: '11.1 Delta, gamma, theta, vega', blurb: 'Slopes of a price.', sections: GREEK },
    { name: '11.2 Hedging with futures', blurb: 'The best ratio.', sections: FUTURES },
    { name: '11.3 Delta hedging in practice', blurb: 'What a seller earns.', sections: PRACTICE },
    { name: '11.4 Costs and gaps', blurb: 'Two things left out.', sections: COSTS },
    {
      name: '11.5 Hedging in incomplete markets',
      blurb: 'No perfect hedge, no sure model.',
      sections: INCOMPLETE,
    },
    { name: '11.6 Who should hedge, and how much', blurb: 'Risk for whom?', sections: WHO },
  ],
};
