/** Part 14 of the syllabus. */
import type { Course } from '../course/types';

import { COUNTERPARTY, CREDIT_DERIVATIVES, CREDIT_POOL, DEFAULT } from './topics/default';
import { CAPITAL, INSIDE, VAR_ES } from './topics/measures';
import { FACTORS, KINDS, MEAN_VARIANCE } from './topics/portfolios';
import { BLOW_UPS, JUDGING, SIZING } from './topics/strategy';

export const RISK: Course = {
  id: 'risk',
  title: 'Risk and portfolios',
  parts: [
    { name: '14.1 Kinds of risk', blurb: 'Six ways to lose.', sections: KINDS },
    {
      name: '14.2 Mean-variance portfolios',
      blurb: 'The only free lunch.',
      sections: MEAN_VARIANCE,
    },
    { name: '14.3 Factor models', blurb: 'A few winds move many ships.', sections: FACTORS },
    {
      name: '14.4 Value at risk and expected shortfall',
      blurb: 'How bad is a bad day?',
      sections: VAR_ES,
    },
    { name: '14.5 Inside a VaR number', blurb: 'Who causes it?', sections: INSIDE },
    { name: '14.6 Chance of default', blurb: 'Will they pay?', sections: DEFAULT },
    {
      name: '14.7 Credit of a whole portfolio',
      blurb: 'One bad year for all.',
      sections: CREDIT_POOL,
    },
    {
      name: '14.8 Credit derivatives',
      blurb: 'Insurance and slices.',
      sections: CREDIT_DERIVATIVES,
    },
    { name: '14.9 Counterparty risk', blurb: 'CVA and its family.', sections: COUNTERPARTY },
    {
      name: '14.10 Operational risk and capital',
      blurb: 'Errors, and the price of safety.',
      sections: CAPITAL,
    },
    { name: '14.11 Judging a strategy', blurb: 'Skill or luck?', sections: JUDGING },
    { name: '14.12 Bet sizing', blurb: 'Kelly, and why half.', sections: SIZING },
    { name: '14.13 Famous blow-ups', blurb: 'What went wrong, in numbers.', sections: BLOW_UPS },
  ],
};
