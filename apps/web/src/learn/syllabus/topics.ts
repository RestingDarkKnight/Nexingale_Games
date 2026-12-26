/**
 * The whole syllabus, from probability to market execution, in learning order (approved by Pravir,
 * 26 Dec 2026). A topic is live once `LIVE` says where it opens; the completion bar counts those.
 */
import type { SubjectId } from '../sources';

export interface SyllabusPart {
  readonly n: number;
  /** The part's address: /learn/<id>. */
  readonly id: string;
  readonly name: string;
  readonly shelf: SubjectId;
  /** Topic k is numbered n.k, from 1. */
  readonly topics: readonly string[];
}

/** Where each finished topic opens. Add a line here when a topic goes live. */
export const LIVE: Readonly<Record<string, string>> = {
  '0.1': '/learn/black-scholes',
  '1.1': '/learn/chance/experiments',
  '1.2': '/learn/chance/axioms',
  '1.3': '/learn/chance/ordered',
  '1.4': '/learn/chance/given',
  '1.5': '/learn/chance/bayes',
  '1.6': '/learn/chance/first-step',
  '2.1': '/learn/random-variables/pmf',
  '2.2': '/learn/random-variables/expectation',
  '2.3': '/learn/random-variables/binomial',
  '2.4': '/learn/random-variables/density',
  '2.5': '/learn/random-variables/exponential',
  '2.6': '/learn/random-variables/lognormal',
  '3.1': '/learn/several-variables/joint',
  '3.2': '/learn/several-variables/conditional-mean',
  '3.3': '/learn/several-variables/covariance',
  '3.4': '/learn/several-variables/covariance-matrix',
  '3.5': '/learn/several-variables/moment-generating',
  '3.6': '/learn/several-variables/copula',
  '4.1': '/learn/limits/chebyshev',
  '4.2': '/learn/limits/convergence',
  '4.3': '/learn/limits/large-numbers',
  '4.4': '/learn/limits/central-limit',
  '4.5': '/learn/limits/power-law',
  '5.1': '/learn/data/estimators',
  '5.2': '/learn/data/likelihood',
  '5.3': '/learn/data/confidence',
  '5.4': '/learn/data/testing',
  '5.5': '/learn/data/least-squares',
  '5.6': '/learn/data/prior-posterior',
  '5.7': '/learn/data/autocorrelation',
  '5.8': '/learn/data/arma',
  '5.9': '/learn/data/cointegration',
  '6.1': '/learn/processes/random-walk',
  '6.2': '/learn/processes/markov-chain',
  '6.3': '/learn/processes/poisson-process',
  '6.4': '/learn/processes/generator',
  '6.5': '/learn/processes/martingale',
  '6.6': '/learn/processes/random-numbers',
  '6.7': '/learn/processes/simulating-prices',
  '7.1': '/learn/rigour/measures',
  '7.2': '/learn/rigour/integral',
  '7.3': '/learn/rigour/information',
  '7.4': '/learn/rigour/change-of-measure',
  '7.5': '/learn/rigour/zero-one',
  '10.4': '/learn/black-scholes',
};

export const PARTS: readonly SyllabusPart[] = [
  {
    n: 0,
    id: 'opening',
    name: 'The opening challenge',
    shelf: 'pricing',
    topics: ['The full solution'],
  },
  {
    n: 1,
    id: 'chance',
    name: 'Chance and counting',
    shelf: 'foundations',
    topics: [
      'Sets and outcomes',
      'The rules of probability',
      'Counting',
      'Conditional probability',
      'Bayes’ rule',
      'Solving by recursion',
    ],
  },
  {
    n: 2,
    id: 'random-variables',
    name: 'Random variables',
    shelf: 'foundations',
    topics: [
      'Discrete variables',
      'Expectation and variance',
      'The discrete family',
      'Continuous variables',
      'The continuous family',
      'The lognormal',
    ],
  },
  {
    n: 3,
    id: 'several-variables',
    name: 'Several variables at once',
    shelf: 'foundations',
    topics: [
      'Joint distributions',
      'Conditional expectation',
      'Covariance and correlation',
      'Random vectors',
      'Generating functions',
      'Copulas',
    ],
  },
  {
    n: 4,
    id: 'limits',
    name: 'Bounds, limits and heavy tails',
    shelf: 'foundations',
    topics: [
      'Probability bounds',
      'Kinds of convergence',
      'Law of large numbers',
      'Central limit theorem',
      'When the bell curve fails',
    ],
  },
  {
    n: 5,
    id: 'data',
    name: 'Learning from data',
    shelf: 'foundations',
    topics: [
      'Estimators',
      'Maximum likelihood',
      'Confidence intervals',
      'Hypothesis tests',
      'Linear regression',
      'Bayesian inference',
      'Time series basics',
      'Forecasting models',
      'Cointegration',
    ],
  },
  {
    n: 6,
    id: 'processes',
    name: 'Random processes',
    shelf: 'foundations',
    topics: [
      'Random walks',
      'Markov chains',
      'Poisson process',
      'Continuous-time chains',
      'Martingales',
      'Making random numbers',
      'Simulating prices',
    ],
  },
  {
    n: 7,
    id: 'rigour',
    name: 'Probability made rigorous',
    shelf: 'foundations',
    topics: [
      'Measures and sigma-algebras',
      'Expectation as an integral',
      'Information',
      'Changing the measure',
      'Almost-sure results',
    ],
  },
  {
    n: 8,
    id: 'ito',
    name: 'Brownian motion and Itô calculus',
    shelf: 'foundations',
    topics: [
      'Brownian motion',
      'Quadratic variation',
      'The Itô integral',
      'Itô’s formula',
      'Stochastic differential equations',
      'Girsanov’s theorem',
      'Feynman–Kac',
      'The heat equation',
      'Kolmogorov equations',
    ],
  },
  {
    n: 9,
    id: 'contracts',
    name: 'Markets and contracts',
    shelf: 'pricing',
    topics: [
      'Time value of money',
      'Bonds',
      'Building a yield curve',
      'Forwards and futures',
      'Rate agreements and swaps',
      'Currency contracts',
      'Options from zero',
      'Limits on option prices',
      'Option strategies',
    ],
  },
  {
    n: 10,
    id: 'pricing-options',
    name: 'Pricing an option',
    shelf: 'pricing',
    topics: [
      'One-step tree',
      'Many-step tree',
      'From tree to Black–Scholes',
      'Black–Scholes, solved in full',
      'Risk-neutral pricing',
      'American options',
      'Solving the equation on a grid',
      'Monte Carlo pricing',
      'American options by simulation',
      'Another route to the formula',
    ],
  },
  {
    n: 11,
    id: 'greeks',
    name: 'Greeks and hedging',
    shelf: 'hedging',
    topics: [
      'Delta, gamma, theta, vega',
      'Hedging with futures',
      'Delta hedging in practice',
      'Costs and gaps',
      'Hedging in incomplete markets',
      'Who should hedge, and how much',
    ],
  },
  {
    n: 12,
    id: 'volatility-course',
    name: 'Volatility in depth',
    shelf: 'volatility',
    topics: [
      'Measuring volatility',
      'Implied volatility',
      'Smiles and surfaces',
      'Local volatility',
      'Trading volatility',
      'Regime switching',
      'Rough volatility',
    ],
  },
  {
    n: 13,
    id: 'beyond',
    name: 'Beyond Black–Scholes',
    shelf: 'pricing',
    topics: [
      'Jumps',
      'Stochastic volatility',
      'Fourier pricing',
      'Barrier, lookback and Asian options',
      'The exotic family',
      'Changing the numéraire',
      'Short-rate models',
      'Forward-rate models',
      'Rate options',
      'SABR',
    ],
  },
  {
    n: 14,
    id: 'risk',
    name: 'Risk and portfolios',
    shelf: 'hedging',
    topics: [
      'Kinds of risk',
      'Mean-variance portfolios',
      'Factor models',
      'Value at risk and expected shortfall',
      'Inside a VaR number',
      'Chance of default',
      'Credit of a whole portfolio',
      'Credit derivatives',
      'Counterparty risk',
      'Operational risk and capital',
      'Judging a strategy',
      'Bet sizing',
      'Famous blow-ups',
    ],
  },
  {
    n: 15,
    id: 'machines',
    name: 'Learning machines',
    shelf: 'learning-machines',
    topics: [
      'Learning from examples',
      'Preparing market data',
      'Curves and classes',
      'Trees and forests',
      'Finding structure',
      'Neural networks',
      'Sequence models',
      'Attention and transformers',
      'Reinforcement learning',
      'Making fake markets',
      'Networks for volatility',
      'Deep hedging',
    ],
  },
  {
    n: 16,
    id: 'crowds-course',
    name: 'Crowds and value',
    shelf: 'crowds',
    topics: [
      'Price and value',
      'Are markets efficient?',
      'Herding',
      'Power laws and crashes',
      'Thinking against the crowd',
    ],
  },
  {
    n: 17,
    id: 'book',
    name: 'The order book',
    shelf: 'order-book',
    topics: [
      'How a market is organised',
      'Orders and the book',
      'What real books look like',
      'Queues as Markov chains',
      'Order flow that remembers',
      'The book in the limit',
      'Simulating a book',
    ],
  },
  {
    n: 18,
    id: 'execution',
    name: 'Market making and execution',
    shelf: 'order-book',
    topics: [
      'Why there is a spread',
      'Quoting both sides',
      'Is market making profitable?',
      'Price impact',
      'Optimal execution',
      'Statistical arbitrage',
      'High-frequency options',
      'Building the system',
      'Fair and stable markets',
    ],
  },
];

export interface Topic {
  /** As printed: `1.4`. */
  readonly n: string;
  readonly name: string;
  readonly part: SyllabusPart;
  readonly to?: string;
}

export const topicsOf = (part: SyllabusPart): readonly Topic[] =>
  part.topics.map((name, i) => {
    const n = `${part.n}.${i + 1}`;
    const to = LIVE[n];
    return { n, name, part, ...(to ? { to } : {}) };
  });

export const TOPICS: readonly Topic[] = PARTS.flatMap(topicsOf);
export const LIVE_COUNT = TOPICS.filter((t) => t.to).length;
