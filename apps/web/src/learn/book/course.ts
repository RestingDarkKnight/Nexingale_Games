/** Part 17 of the syllabus. */
import type { Course } from '../course/types';

import { FLOW, LIMIT, QUEUES, SIMULATE } from './topics/models';
import { ORDERS, ORGANISED, REAL } from './topics/rules';

export const BOOK: Course = {
  id: 'book',
  title: 'The order book',
  parts: [
    { name: '17.1 How a market is organised', blurb: 'Bell, dealer or list.', sections: ORGANISED },
    { name: '17.2 Orders and the book', blurb: 'Post, take, cancel.', sections: ORDERS },
    { name: '17.3 What real books look like', blurb: 'See through the bounce.', sections: REAL },
    { name: '17.4 Queues as Markov chains', blurb: 'Which side runs dry?', sections: QUEUES },
    { name: '17.5 Order flow that remembers', blurb: 'Fever and elephants.', sections: FLOW },
    { name: '17.6 The book in the limit', blurb: 'An angle and a curve.', sections: LIMIT },
    { name: '17.7 Simulating a book', blurb: 'Monkeys at keyboards.', sections: SIMULATE },
  ],
};
