/** Part 6 of the syllabus. */
import type { Course } from '../course/types';

import { ARRIVALS } from './topics/arrivals';
import { CHAINS, RATES } from './topics/chains';
import { MARTINGALES } from './topics/martingales';
import { NUMBERS, PRICES } from './topics/simulate';
import { WALKS } from './topics/walks';

export const PROCESSES: Course = {
  id: 'processes',
  title: 'Random processes',
  parts: [
    { name: '6.1 Random walks', blurb: 'First passage, and the mirror trick.', sections: WALKS },
    { name: '6.2 Markov chains', blurb: 'Only today matters.', sections: CHAINS },
    { name: '6.3 Poisson process', blurb: 'Trades arriving at random.', sections: ARRIVALS },
    {
      name: '6.4 Continuous-time chains',
      blurb: 'Rates, and queues at the best price.',
      sections: RATES,
    },
    {
      name: '6.5 Martingales',
      blurb: 'Fair games, and why no system beats one.',
      sections: MARTINGALES,
    },
    { name: '6.6 Making random numbers', blurb: 'Chance from a machine.', sections: NUMBERS },
    {
      name: '6.7 Simulating prices',
      blurb: 'A thousand futures, and fewer if you are clever.',
      sections: PRICES,
    },
  ],
};
