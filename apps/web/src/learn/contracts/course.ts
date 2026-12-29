/** Part 9 of the syllabus. */
import type { Course } from '../course/types';

import { CURRENCY, FORWARDS, SWAPS } from './topics/forwards';
import { BONDS, CURVE, VALUE } from './topics/money';
import { BASICS, LIMITS, STRATEGIES } from './topics/options';

export const CONTRACTS: Course = {
  id: 'contracts',
  title: 'Markets and contracts',
  parts: [
    { name: '9.1 Time value of money', blurb: 'A rupee today, a rupee later.', sections: VALUE },
    { name: '9.2 Bonds', blurb: 'Prices, yields and how much they move.', sections: BONDS },
    { name: '9.3 Building a yield curve', blurb: 'One curve for all payments.', sections: CURVE },
    { name: '9.4 Forwards and futures', blurb: 'A price for later.', sections: FORWARDS },
    { name: '9.5 Rate agreements and swaps', blurb: 'Fixed for floating.', sections: SWAPS },
    { name: '9.6 Currency contracts', blurb: 'Two currencies, two rates.', sections: CURRENCY },
    { name: '9.7 Options from zero', blurb: 'The right, not the duty.', sections: BASICS },
    { name: '9.8 Limits on option prices', blurb: 'True in every model.', sections: LIMITS },
    { name: '9.9 Option strategies', blurb: 'Any payoff you like.', sections: STRATEGIES },
  ],
};
