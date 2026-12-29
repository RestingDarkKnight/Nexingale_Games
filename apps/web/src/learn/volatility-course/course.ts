/** Part 12 of the syllabus. */
import type { Course } from '../course/types';

import { LOCAL, REGIMES, ROUGH, TRADING } from './topics/models';
import { IMPLIED, MEASURE, SMILES } from './topics/smile';

export const VOLATILITY_COURSE: Course = {
  id: 'volatility-course',
  title: 'Volatility in depth',
  parts: [
    { name: '12.1 Measuring volatility', blurb: 'You can only estimate it.', sections: MEASURE },
    { name: '12.2 Implied volatility', blurb: 'Run the formula backwards.', sections: IMPLIED },
    { name: '12.3 Smiles and surfaces', blurb: 'What the market believes.', sections: SMILES },
    { name: '12.4 Local volatility', blurb: 'Fit every quote.', sections: LOCAL },
    { name: '12.5 Trading volatility', blurb: 'Buy volatility itself.', sections: TRADING },
    { name: '12.6 Regime switching', blurb: 'Two kinds of weather.', sections: REGIMES },
    { name: '12.7 Rough volatility', blurb: 'Rougher than random.', sections: ROUGH },
  ],
};
