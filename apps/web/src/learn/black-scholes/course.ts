/** Can you actually solve Black–Scholes? Fourteen sections: derive it, check it, break it. */
import type { Course } from '../course/types';

import { BREAK } from './sections/break';
import { CHECK } from './sections/check';
import { DERIVE } from './sections/derive';

export const BLACK_SCHOLES: Course = {
  id: 'black-scholes',
  title: 'Black–Scholes',
  parts: [
    {
      name: 'Derive it',
      blurb: 'From the contract to the formula. You fill in the key lines.',
      sections: DERIVE,
    },
    {
      name: 'Check it',
      blurb: 'The same price by a second road, then by code you write.',
      sections: CHECK,
    },
    {
      name: 'Break it',
      blurb: 'Jumps, wrong volatility and trading costs. Then a blank page.',
      sections: BREAK,
    },
  ],
};
