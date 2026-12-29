/** Part 13 of the syllabus. */
import type { Course } from '../course/types';

import { FAMILY, NUMERAIRE, PATH_OPTIONS } from './topics/exotics';
import { FOURIER, JUMPS, STOCHASTIC } from './topics/models';
import { FORWARD, RATE_OPTIONS, SABR_TOPIC, SHORT } from './topics/rates';

export const BEYOND: Course = {
  id: 'beyond',
  title: 'Beyond Black–Scholes',
  parts: [
    { name: '13.1 Jumps', blurb: 'The price can skip steps.', sections: JUMPS },
    { name: '13.2 Stochastic volatility', blurb: 'Heston’s model.', sections: STOCHASTIC },
    { name: '13.3 Fourier pricing', blurb: 'Price with waves.', sections: FOURIER },
    {
      name: '13.4 Barrier, lookback and Asian options',
      blurb: 'When the way matters.',
      sections: PATH_OPTIONS,
    },
    { name: '13.5 The exotic family', blurb: 'Take it apart first.', sections: FAMILY },
    { name: '13.6 Changing the numéraire', blurb: 'Pick your unit.', sections: NUMERAIRE },
    { name: '13.7 Short-rate models', blurb: 'One rate moves them all.', sections: SHORT },
    { name: '13.8 Forward-rate models', blurb: 'Move the whole curve.', sections: FORWARD },
    { name: '13.9 Rate options', blurb: 'Insurance against rates.', sections: RATE_OPTIONS },
    { name: '13.10 SABR', blurb: 'The smile in four letters.', sections: SABR_TOPIC },
  ],
};
