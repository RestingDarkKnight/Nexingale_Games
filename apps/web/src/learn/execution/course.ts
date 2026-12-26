/** Part 18 of the syllabus. */
import type { Course } from '../course/types';

import { ACCOUNT, IMPACT, QUOTING, SPREAD } from './topics/makers';
import { EXECUTE, FAIR, OPTIONS, PAIRS, SYSTEM } from './topics/traders';

export const EXECUTION: Course = {
  id: 'execution',
  title: 'Market making and execution',
  parts: [
    { name: '18.1 Why there is a spread', blurb: 'The price of not knowing.', sections: SPREAD },
    { name: '18.2 Quoting both sides', blurb: 'Earn, and lean.', sections: QUOTING },
    { name: '18.3 Is market making profitable?', blurb: 'Open the books.', sections: ACCOUNT },
    { name: '18.4 Price impact', blurb: 'Tracks in the snow.', sections: IMPACT },
    { name: '18.5 Optimal execution', blurb: 'Fast is dear.', sections: EXECUTE },
    { name: '18.6 Statistical arbitrage', blurb: 'Two dogs, one lead.', sections: PAIRS },
    { name: '18.7 High-frequency options', blurb: 'Quote a surface.', sections: OPTIONS },
    { name: '18.8 Building the system', blurb: 'Do not fool yourself.', sections: SYSTEM },
    { name: '18.9 Fair and stable markets', blurb: 'What we owe.', sections: FAIR },
  ],
};
