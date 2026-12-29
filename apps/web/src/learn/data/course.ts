/** Part 5 of the syllabus. */
import type { Course } from '../course/types';

import { ARMA } from './topics/arma';
import { BAYES } from './topics/bayes';
import { COINTEGRATION } from './topics/cointegration';
import { ESTIMATORS } from './topics/estimators';
import { INTERVALS } from './topics/intervals';
import { LIKELIHOOD } from './topics/likelihood';
import { REGRESSION } from './topics/regression';
import { SERIES } from './topics/series';
import { TESTS } from './topics/tests';

export const DATA: Course = {
  id: 'data',
  title: 'Learning from data',
  parts: [
    { name: '5.1 Estimators', blurb: 'What makes a guess a good one.', sections: ESTIMATORS },
    {
      name: '5.2 Maximum likelihood',
      blurb: 'The idea that fits nearly every model, with a full worked fit.',
      sections: LIKELIHOOD,
    },
    { name: '5.3 Confidence intervals', blurb: 'How sure a backtest can be.', sections: INTERVALS },
    {
      name: '5.4 Hypothesis tests',
      blurb: 'Could it be luck? And what if you tried a hundred ideas?',
      sections: TESTS,
    },
    {
      name: '5.5 Linear regression',
      blurb: 'The best line, the best plane, and five ways to fool yourself.',
      sections: REGRESSION,
    },
    { name: '5.6 Bayesian inference', blurb: 'A belief, moved by evidence.', sections: BAYES },
    {
      name: '5.7 Time series basics',
      blurb: 'Data with a memory, and prices that never come back.',
      sections: SERIES,
    },
    {
      name: '5.8 Forecasting models',
      blurb: 'AR, MA, ARMA, ARIMA, SARIMA and SARIMAX.',
      sections: ARMA,
    },
    {
      name: '5.9 Cointegration',
      blurb: 'Two prices that wander together.',
      sections: COINTEGRATION,
    },
  ],
};
