/** Part 15 of the syllabus. */
import type { Course } from '../course/types';

import { DEEP, FAKE, REWARD, SURFACE } from './topics/acting';
import { CLASSES, LEARNING, PREPARING } from './topics/basics';
import { ATTENTION, NETWORKS, SEQUENCES, STRUCTURE, TREES } from './topics/models';

export const MACHINES: Course = {
  id: 'machines',
  title: 'Learning machines',
  parts: [
    { name: '15.1 Learning from examples', blurb: 'Not by heart.', sections: LEARNING },
    { name: '15.2 Preparing market data', blurb: 'Hide the future.', sections: PREPARING },
    { name: '15.3 Curves and classes', blurb: 'Draw the border.', sections: CLASSES },
    { name: '15.4 Trees and forests', blurb: 'A crowd of questions.', sections: TREES },
    { name: '15.5 Finding structure', blurb: 'Families in the data.', sections: STRUCTURE },
    { name: '15.6 Neural networks', blurb: 'Backpropagation by hand.', sections: NETWORKS },
    { name: '15.7 Sequence models', blurb: 'Machines with a memory.', sections: SEQUENCES },
    { name: '15.8 Attention and transformers', blurb: 'Up to GPT.', sections: ATTENTION },
    { name: '15.9 Reinforcement learning', blurb: 'Learn from pay.', sections: REWARD },
    { name: '15.10 Making fake markets', blurb: 'Days that never were.', sections: FAKE },
    { name: '15.11 Networks for volatility', blurb: 'How the smile moves.', sections: SURFACE },
    { name: '15.12 Deep hedging', blurb: 'Train your own hedger.', sections: DEEP },
  ],
};
