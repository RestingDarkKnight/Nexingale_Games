/** Part 8 of the syllabus. */
import type { Course } from '../course/types';

import { BROWNIAN, VARIATION } from './topics/brownian';
import { FEYNMAN, HEAT, KOLMOGOROV } from './topics/densities';
import { EQUATIONS, GIRSANOV } from './topics/equations';
import { FORMULA, INTEGRAL } from './topics/integral';

export const ITO: Course = {
  id: 'ito',
  title: 'Brownian motion and Itô calculus',
  parts: [
    { name: '8.1 Brownian motion', blurb: 'A walk with tiny steps.', sections: BROWNIAN },
    {
      name: '8.2 Quadratic variation',
      blurb: 'Why ordinary calculus breaks.',
      sections: VARIATION,
    },
    { name: '8.3 The Itô integral', blurb: 'The profit of a strategy.', sections: INTEGRAL },
    { name: '8.4 Itô’s formula', blurb: 'Ten worked examples.', sections: FORMULA },
    {
      name: '8.5 Stochastic differential equations',
      blurb: 'Shares, springs and positive springs.',
      sections: EQUATIONS,
    },
    { name: '8.6 Girsanov’s theorem', blurb: 'Changing the drift.', sections: GIRSANOV },
    { name: '8.7 Feynman–Kac', blurb: 'From a mean to an equation and back.', sections: FEYNMAN },
    { name: '8.8 The heat equation', blurb: 'Solved from scratch.', sections: HEAT },
    { name: '8.9 Kolmogorov equations', blurb: 'How a density moves.', sections: KOLMOGOROV },
  ],
};
