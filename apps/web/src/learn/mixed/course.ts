/** The seventh subject: one trade from the first thought to the verdict, using the other six. */
import type { Course } from '../course/types';

import { AFTER } from './topics/after';
import { BEFORE } from './topics/before';

export const MIXED: Course = {
  id: 'mixed',
  title: 'One trade, end to end',
  parts: [
    { name: 'The idea', blurb: 'Crowds and volatility.', sections: BEFORE.idea },
    { name: 'The evidence', blurb: 'Data and learning machines.', sections: BEFORE.evidence },
    { name: 'The price', blurb: 'Pricing.', sections: BEFORE.value },
    { name: 'The size', blurb: 'Risk.', sections: BEFORE.size },
    { name: 'The order', blurb: 'The order book.', sections: AFTER.entry },
    { name: 'The hedge', blurb: 'Hedging.', sections: AFTER.hedge },
    { name: 'The night', blurb: 'All six at once.', sections: AFTER.night },
    { name: 'The verdict', blurb: 'Live it a thousand times.', sections: AFTER.verdict },
  ],
};
