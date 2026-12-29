/** Part 10 of the syllabus. Topic 10.4, Black-Scholes itself, is a course of its own. */
import type { Course } from '../course/types';

import { GRIDS, MONTE, REGRESS } from './topics/numerics';
import { AMERICAN, GAME, NEUTRAL } from './topics/theory';
import { LIMIT, MANY, ONE } from './topics/trees';

export const PRICING_OPTIONS: Course = {
  id: 'pricing-options',
  title: 'Pricing an option',
  parts: [
    { name: '10.1 One-step tree', blurb: 'Two futures, one price.', sections: ONE },
    { name: '10.2 Many-step tree', blurb: 'Work back from the end.', sections: MANY },
    { name: '10.3 From tree to Black–Scholes', blurb: 'Taking the limit.', sections: LIMIT },
    { name: '10.5 Risk-neutral pricing', blurb: 'The two theorems.', sections: NEUTRAL },
    { name: '10.6 American options', blurb: 'When should you stop?', sections: AMERICAN },
    {
      name: '10.7 Solving the equation on a grid',
      blurb: 'Without an explosion.',
      sections: GRIDS,
    },
    { name: '10.8 Monte Carlo pricing', blurb: 'Price by playing it out.', sections: MONTE },
    {
      name: '10.9 American options by simulation',
      blurb: 'Early exercise by regression.',
      sections: REGRESS,
    },
    {
      name: '10.10 Another route to the formula',
      blurb: 'You against Nature.',
      sections: GAME,
    },
  ],
};
