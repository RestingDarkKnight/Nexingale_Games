/**
 * The courses: every lesson of the syllabus under its textbook name, grouped into courses and
 * sections. A lesson points at a section that already exists (`part/section`), so the text, the
 * widgets and the reader's progress stay where they are. `catalogue.test.ts` checks that every
 * section is placed exactly once.
 */

/** How a lesson is studied. It decides what the page puts first. */
export type Style = 'concept' | 'proof' | 'lab' | 'desk' | 'case';

export const STYLES: Readonly<Record<Style, { readonly name: string; readonly how: string }>> = {
  concept: { name: 'Concept', how: 'Definition, worked example, then try it.' },
  proof: { name: 'Derivation', how: 'The result first, then you fill in the key lines.' },
  lab: { name: 'Lab', how: 'Run the experiment first, then explain what you saw.' },
  desk: { name: 'Trading desk', how: 'Make the trade first, then work out what it cost.' },
  case: { name: 'Case study', how: 'What happened, the numbers, and the lesson.' },
};

export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Lesson {
  /** `part/section`, as in the lesson's old address. */
  readonly ref: string;
  readonly title: string;
  readonly style: Style;
}
export interface CourseSection {
  readonly title: string;
  readonly blurb: string;
  readonly lessons: readonly Lesson[];
}
export interface CatalogueCourse {
  readonly id: string;
  readonly title: string;
  readonly track: string;
  readonly level: Level;
  readonly blurb: string;
  readonly needs: string;
  readonly sections: readonly CourseSection[];
}

type Row = readonly [id: string, title: string, style?: Style];
const s = (part: string, title: string, blurb: string, rows: readonly Row[]): CourseSection => ({
  title,
  blurb,
  lessons: rows.map(([id, name, style = 'concept']) => ({
    ref: id.includes('/') ? id : `${part}/${id}`,
    title: name,
    style,
  })),
});

export const TRACKS = ['Mathematics', 'Derivatives', 'Risk and data', 'Trading'] as const;

export const CATALOGUE: readonly CatalogueCourse[] = [
  {
    id: 'probability',
    title: 'Probability Theory',
    track: 'Mathematics',
    level: 'Beginner',
    blurb:
      'Sample spaces to the lognormal share price: the rules, the standard distributions and the problems that interviews ask.',
    needs: 'School algebra. Calculus is used from section 7.',
    sections: [
      s('chance', 'Sample Spaces and Sets', 'Outcomes, events and the algebra that joins them.', [
        ['experiments', 'Sample Spaces and Events'],
        ['sets', 'Set Operations and De Morgan’s Laws'],
        ['sizes', 'Cardinality and Countable Sets', 'proof'],
      ]),
      s(
        'chance',
        'Axioms of Probability',
        'Kolmogorov’s three rules and the models built on them.',
        [
          ['axioms', 'The Axioms of Probability', 'proof'],
          ['discrete-models', 'Discrete Probability Models'],
          ['continuous-models', 'Continuous Probability Models'],
        ],
      ),
      s('chance', 'Combinatorics', 'Ordered and unordered selections, and how to count them.', [
        ['ordered', 'Permutations and Ordered Sampling'],
        ['unordered', 'Combinations and the Binomial Coefficient'],
        ['sharing', 'Multinomials and Stars and Bars'],
      ]),
      s('chance', 'Conditional Probability and Bayes’ Theorem', 'How evidence changes a chance.', [
        ['given', 'Conditional Probability'],
        ['independence', 'Independence'],
        ['total', 'The Law of Total Probability'],
        ['bayes', 'Bayes’ Theorem', 'proof'],
        ['odds', 'Bayes’ Theorem in Odds Form'],
        ['puzzles', 'Classic Conditional Probability Puzzles', 'lab'],
      ]),
      s('chance', 'Recursion and Gambler’s Ruin', 'Condition on the first step and solve.', [
        ['first-step', 'First-Step Analysis'],
        ['recurrences', 'Linear Recurrence Relations', 'proof'],
        ['ruin', 'The Gambler’s Ruin Problem', 'lab'],
      ]),
      s(
        'random-variables',
        'Discrete Random Variables',
        'Mass functions, moments and the named family.',
        [
          ['pmf', 'Probability Mass Functions'],
          ['functions', 'Functions of Random Variables'],
          ['expectation', 'Expectation and Linearity'],
          ['variance', 'Variance and Standard Deviation'],
          ['fair-price', 'Expected Value and the St Petersburg Paradox', 'lab'],
          ['binomial', 'Bernoulli and Binomial Distributions'],
          ['geometric', 'Geometric Distribution and Waiting Times'],
          ['poisson', 'The Poisson Distribution', 'proof'],
        ],
      ),
      s('random-variables', 'Continuous Random Variables', 'Densities and the continuous family.', [
        ['density', 'Probability Density Functions'],
        ['change-of-variable', 'Change of Variables', 'proof'],
        ['mixed', 'Mixed Distributions'],
        ['exponential', 'Uniform and Exponential Distributions'],
        ['normal', 'The Normal Distribution'],
        ['gamma', 'Gamma, Chi-Squared and Student’s t Distributions'],
      ]),
      s('random-variables', 'The Lognormal Distribution', 'From returns to share prices.', [
        ['lognormal', 'The Lognormal Distribution'],
        ['share-price', 'The Lognormal Model of Share Prices'],
        ['average-payoff', 'Expected Payoff of a Call Option', 'proof'],
      ]),
    ],
  },
  {
    id: 'multivariate-probability',
    title: 'Multivariate Probability and Limit Theorems',
    track: 'Mathematics',
    level: 'Intermediate',
    blurb: 'Several variables at once, how they depend on each other, and what averages do.',
    needs: 'Probability Theory.',
    sections: [
      s('several-variables', 'Joint Distributions', 'Describing two quantities together.', [
        ['joint', 'Joint and Marginal Distributions'],
        ['conditional-distributions', 'Conditional Distributions'],
        ['conditional-mean', 'Conditional Expectation and the Tower Property', 'proof'],
        ['best-guess', 'Minimum Mean Squared Error Prediction', 'proof'],
      ]),
      s(
        'several-variables',
        'Covariance and the Multivariate Normal',
        'Dependence in numbers and in matrices.',
        [
          ['covariance', 'Covariance and Correlation'],
          ['two-bells', 'The Bivariate Normal Distribution'],
          ['covariance-matrix', 'Covariance Matrices'],
          ['many-bells', 'The Multivariate Normal and Cholesky Factorisation', 'lab'],
        ],
      ),
      s(
        'several-variables',
        'Generating Functions and Copulas',
        'Transforms, and dependence apart from shape.',
        [
          ['moment-generating', 'Moment Generating Functions', 'proof'],
          ['characteristic', 'Characteristic Functions', 'proof'],
          ['copula', 'Copulas and Sklar’s Theorem'],
          ['gaussian-copula', 'The Gaussian Copula and the 2008 Crisis', 'case'],
        ],
      ),
      s('limits', 'Inequalities and Convergence', 'Bounds, and what a limit means for chance.', [
        ['chebyshev', 'Markov and Chebyshev Inequalities', 'proof'],
        ['jensen', 'Jensen’s Inequality and Chernoff Bounds', 'proof'],
        ['convergence', 'Modes of Convergence'],
        ['limit-tools', 'Slutsky’s Theorem and the Delta Method', 'proof'],
      ]),
      s('limits', 'Limit Theorems and Heavy Tails', 'Why averages settle, and when they do not.', [
        ['large-numbers', 'The Law of Large Numbers', 'lab'],
        ['slow-win', 'The Law of Large Numbers and the House Edge', 'lab'],
        ['central-limit', 'The Central Limit Theorem', 'lab'],
        ['how-good', 'Accuracy of the Normal Approximation', 'lab'],
        ['power-law', 'Power Laws and Heavy Tails'],
        ['stable', 'Stable Distributions'],
      ]),
    ],
  },
  {
    id: 'statistics',
    title: 'Statistical Inference and Time Series',
    track: 'Mathematics',
    level: 'Intermediate',
    blurb: 'Estimate, test, regress and forecast, with market data in mind.',
    needs: 'Probability Theory.',
    sections: [
      s('data', 'Estimation', 'From a sample to a number, with its error.', [
        ['estimators', 'Estimators, Bias and Mean Squared Error'],
        ['sample-variance', 'Sample Mean and Sample Variance', 'proof'],
        ['likelihood', 'Maximum Likelihood Estimation', 'proof'],
        ['fitting', 'Fitting Volatility Models by Maximum Likelihood', 'lab'],
      ]),
      s(
        'data',
        'Confidence and Testing',
        'Confidence intervals, hypothesis tests and data snooping.',
        [
          ['confidence', 'Confidence Intervals'],
          ['testing', 'Hypothesis Testing'],
          ['many-tests', 'Multiple Testing and Data Snooping', 'lab'],
        ],
      ),
      s('data', 'Regression', 'Explaining one variable with others.', [
        ['least-squares', 'Simple Linear Regression', 'proof'],
        ['many-regressors', 'Multiple Linear Regression'],
      ]),
      s('data', 'Bayesian Inference', 'A prior, some data, a posterior.', [
        ['prior-posterior', 'Prior and Posterior Distributions'],
        ['best-estimate', 'Bayes Estimators and Loss Functions'],
      ]),
      s(
        'data',
        'Time Series Analysis',
        'Autocorrelation, unit roots, ARMA models and cointegration.',
        [
          ['autocorrelation', 'Autocorrelation and Stationarity'],
          ['unit-roots', 'Unit Roots and the Dickey–Fuller Test', 'lab'],
          ['arma', 'AR and MA Models'],
          ['forecasting', 'Forecasting with ARIMA'],
          ['cointegration', 'Cointegration', 'lab'],
        ],
      ),
    ],
  },
  {
    id: 'stochastic-processes',
    title: 'Stochastic Processes and Simulation',
    track: 'Mathematics',
    level: 'Intermediate',
    blurb: 'Walks, chains, arrivals and fair games, then how to simulate them.',
    needs: 'Probability Theory.',
    sections: [
      s(
        'processes',
        'Random Walks and Markov Chains',
        'Processes in discrete time, and where they settle.',
        [
          ['random-walk', 'Simple Random Walks'],
          ['first-passage', 'First Passage and the Reflection Principle', 'proof'],
          ['markov-chain', 'Markov Chains'],
          ['long-run', 'Stationary Distributions and Convergence', 'lab'],
        ],
      ),
      s('processes', 'Continuous-Time Processes', 'Events that come at any moment.', [
        ['poisson-process', 'The Poisson Process', 'lab'],
        ['generator', 'Continuous-Time Markov Chains'],
      ]),
      s('processes', 'Martingales', 'Fair games, optional stopping and optimal stopping.', [
        ['martingale', 'Martingales'],
        ['stopping', 'Optional Stopping and Optimal Stopping', 'lab'],
      ]),
      s(
        'processes',
        'Monte Carlo Simulation',
        'Random number generation, estimates and variance reduction.',
        [
          ['random-numbers', 'Random Number Generation', 'lab'],
          ['simulating-prices', 'Simulating Geometric Brownian Motion', 'lab'],
          ['less-noise', 'Variance Reduction', 'lab'],
        ],
      ),
    ],
  },
  {
    id: 'stochastic-calculus',
    title: 'Measure Theory and Stochastic Calculus',
    track: 'Mathematics',
    level: 'Advanced',
    blurb:
      'The rigorous base, Brownian motion, Itô’s lemma, Girsanov and the equations behind prices.',
    needs: 'Stochastic Processes and Simulation, and a first calculus course.',
    sections: [
      s(
        'rigour',
        'Measure-Theoretic Probability',
        'Sigma-algebras, integration, conditional expectation and change of measure.',
        [
          ['measures', 'Sigma-Algebras and Probability Measures', 'proof'],
          ['integral', 'The Lebesgue Integral and Expectation', 'proof'],
          ['information', 'Filtrations and Conditional Expectation'],
          ['change-of-measure', 'The Radon–Nikodym Theorem', 'proof'],
          ['zero-one', 'The Borel–Cantelli Lemmas', 'proof'],
          ['iterated-logarithm', 'The Law of the Iterated Logarithm', 'lab'],
        ],
      ),
      s('ito', 'Brownian Motion', 'Definition, path properties and hitting times.', [
        ['brownian-motion', 'Construction and Properties of Brownian Motion', 'lab'],
        ['running-maximum', 'Hitting Times and the Running Maximum', 'proof'],
        ['quadratic-variation', 'Quadratic Variation', 'lab'],
      ]),
      s('ito', 'Itô Calculus', 'Integrals and the chain rule for random paths.', [
        ['ito-integral', 'The Itô Integral'],
        ['itos-formula', 'Itô’s Lemma', 'proof'],
        ['sdes', 'Stochastic Differential Equations', 'lab'],
        ['girsanov', 'Girsanov’s Theorem', 'proof'],
      ]),
      s('ito', 'Links to Partial Differential Equations', 'From paths to equations and back.', [
        ['feynman-kac', 'The Feynman–Kac Formula', 'proof'],
        ['heat-equation', 'The Heat Equation', 'proof'],
        ['kolmogorov', 'Kolmogorov Forward and Backward Equations', 'proof'],
      ]),
    ],
  },
  {
    id: 'financial-markets',
    title: 'Financial Markets and Derivatives',
    track: 'Derivatives',
    level: 'Beginner',
    blurb: 'Bonds, rates, forwards, swaps, currencies and options, from zero.',
    needs: 'School algebra.',
    sections: [
      s('contracts', 'Fixed Income', 'Interest rates, bonds, duration and the yield curve.', [
        ['time-value', 'Time Value of Money'],
        ['bond-prices', 'Bond Pricing and Yield to Maturity'],
        ['duration', 'Duration and Convexity', 'proof'],
        ['yield-curve', 'Bootstrapping the Yield Curve', 'lab'],
      ]),
      s('contracts', 'Forwards, Futures and Swaps', 'Prices agreed today for later.', [
        ['forwards-and-futures', 'Forward and Futures Pricing'],
        ['swaps', 'Forward Rate Agreements and Interest Rate Swaps'],
        ['currency', 'Currency Forwards and Covered Interest Parity'],
      ]),
      s('contracts', 'Options', 'Payoffs, strategies and no-arbitrage bounds.', [
        ['options-from-zero', 'Call and Put Options'],
        ['option-limits', 'Put–Call Parity and No-Arbitrage Bounds', 'proof'],
        ['strategies', 'Option Strategies and Payoff Diagrams', 'desk'],
      ]),
    ],
  },
  {
    id: 'option-pricing',
    title: 'Option Pricing and the Black–Scholes Model',
    track: 'Derivatives',
    level: 'Intermediate',
    blurb: 'Trees, the full Black–Scholes solution line by line, and the numerical methods.',
    needs: 'Financial Markets and Derivatives. Stochastic Calculus helps from section 2.',
    sections: [
      s(
        'pricing-options',
        'Binomial Trees',
        'Replication and risk-neutral pricing in discrete time.',
        [
          ['one-step', 'The One-Period Binomial Model'],
          ['many-steps', 'The Multi-Period Binomial Model'],
          ['tree-to-formula', 'Convergence to Black–Scholes', 'proof'],
        ],
      ),
      s('black-scholes', 'Deriving Black–Scholes', 'Every line, from the model to the formula.', [
        ['question', 'The European Call Pricing Problem'],
        ['movement', 'Geometric Brownian Motion'],
        ['ito', 'Itô’s Lemma for the Option Price', 'proof'],
        ['hedge', 'Delta Hedging and the Black–Scholes Equation', 'proof'],
        ['heat', 'Reduction to the Heat Equation', 'proof'],
        ['kernel', 'The Heat Kernel', 'proof'],
        ['integral', 'Evaluating the Pricing Integral', 'proof'],
        ['verify', 'Verifying the Solution', 'proof'],
      ]),
      s(
        'black-scholes',
        'Checking Black–Scholes',
        'The same price as an expectation and by simulation.',
        [
          ['average', 'The Price as a Discounted Expectation', 'proof'],
          ['simulate', 'Monte Carlo Verification', 'lab'],
        ],
      ),
      s('black-scholes', 'Limits of Black–Scholes', 'What happens when the assumptions fail.', [
        ['jumps', 'Jumps in the Share Price', 'lab'],
        ['volatility', 'Misspecified Volatility', 'lab'],
        ['costs', 'Transaction Costs', 'lab'],
        ['blank-page', 'Self-Test: The Full Derivation', 'proof'],
      ]),
      s(
        'pricing-options',
        'Risk-Neutral Pricing',
        'The fundamental theorems and American options.',
        [
          ['risk-neutral', 'The Fundamental Theorems of Asset Pricing', 'proof'],
          ['american-options', 'American Options'],
          ['pricing-game', 'Game-Theoretic Option Pricing', 'proof'],
        ],
      ),
      s('pricing-options', 'Numerical Methods', 'Finite differences and Monte Carlo methods.', [
        ['grids', 'Finite Difference Methods', 'lab'],
        ['monte-carlo-pricing', 'Monte Carlo Option Pricing', 'lab'],
        ['longstaff-schwartz', 'The Longstaff–Schwartz Method', 'lab'],
      ]),
    ],
  },
  {
    id: 'volatility-and-hedging',
    title: 'Greeks, Hedging and Volatility',
    track: 'Derivatives',
    level: 'Advanced',
    blurb: 'Run an option position: measure it, hedge it, and trade volatility itself.',
    needs: 'Option Pricing and the Black–Scholes Model.',
    sections: [
      s('greeks', 'Greeks and Delta Hedging', 'The sensitivities, and what a hedge earns.', [
        ['the-greeks', 'Delta, Gamma, Theta and Vega'],
        ['futures-hedge', 'Minimum Variance Hedging with Futures', 'proof'],
        ['delta-hedging', 'Delta Hedging and Hedging Error', 'desk'],
      ]),
      s('greeks', 'Hedging in Practice', 'Costs, gaps and hedges that cannot be perfect.', [
        ['costs-and-gaps', 'Transaction Costs and Gap Risk', 'desk'],
        ['incomplete-markets', 'Incomplete Markets and Model Uncertainty'],
        ['who-should-hedge', 'Corporate Hedging Policy', 'case'],
      ]),
      s(
        'volatility-course',
        'Implied Volatility',
        'The smile, the surface and trading volatility.',
        [
          ['measuring-volatility', 'Historical Volatility, EWMA and GARCH', 'lab'],
          ['implied-volatility', 'Implied Volatility'],
          ['smiles-and-surfaces', 'Volatility Smiles and Surfaces'],
          ['trading-volatility', 'Variance Swaps and Volatility Trading', 'desk'],
        ],
      ),
      s('volatility-course', 'Volatility Models', 'Models that fit the whole surface.', [
        ['local-volatility', 'Local Volatility and Dupire’s Formula', 'proof'],
        ['regime-switching', 'Regime-Switching Models', 'lab'],
        ['rough-volatility', 'Rough Volatility', 'lab'],
      ]),
    ],
  },
  {
    id: 'exotics-and-rates',
    title: 'Exotic Options and Interest Rate Models',
    track: 'Derivatives',
    level: 'Advanced',
    blurb:
      'Jumps, stochastic volatility, path-dependent payoffs and models of the whole yield curve.',
    needs: 'Greeks, Hedging and Volatility, and Stochastic Calculus.',
    sections: [
      s(
        'beyond',
        'Models Beyond Black–Scholes',
        'Jumps, stochastic volatility and Fourier pricing.',
        [
          ['jumps', 'Jump-Diffusion Models', 'lab'],
          ['stochastic-volatility', 'Stochastic Volatility and the Heston Model', 'lab'],
          ['fourier-pricing', 'Fourier Methods for Option Pricing', 'proof'],
        ],
      ),
      s('beyond', 'Exotic Options', 'Payoffs that look at the whole path.', [
        ['path-options', 'Barrier, Lookback and Asian Options', 'lab'],
        ['exotic-family', 'Decomposing Exotic Payoffs'],
        ['numeraire', 'Change of Numéraire', 'proof'],
      ]),
      s('beyond', 'Interest Rate Models', 'From one short rate to the whole curve.', [
        ['short-rate-models', 'Short-Rate Models: Vasicek and CIR', 'proof'],
        ['forward-rate-models', 'The HJM and LIBOR Market Models', 'proof'],
        ['rate-options', 'Caps, Floors and Swaptions'],
        ['sabr', 'The SABR Model', 'lab'],
      ]),
    ],
  },
  {
    id: 'risk-management',
    title: 'Portfolio Theory and Risk Management',
    track: 'Risk and data',
    level: 'Intermediate',
    blurb: 'Build a portfolio, measure what it can lose, and size the bet.',
    needs: 'Probability Theory. Statistical Inference helps.',
    sections: [
      s('risk', 'Portfolio Theory', 'Risk types, optimal portfolios and factor models.', [
        ['kinds-of-risk', 'Types of Financial Risk'],
        ['mean-variance', 'Mean–Variance Optimisation', 'lab'],
        ['factor-models', 'Factor Models and Arbitrage Pricing'],
      ]),
      s('risk', 'Market Risk', 'Value at risk, expected shortfall and extreme losses.', [
        ['value-at-risk', 'Value at Risk and Expected Shortfall'],
        ['inside-var', 'Risk Decomposition and Extreme Value Theory', 'proof'],
      ]),
      s(
        'risk',
        'Credit and Operational Risk',
        'Default, credit portfolios, counterparty risk and capital.',
        [
          ['default', 'Default Probability and the Merton Model'],
          ['credit-portfolio', 'Portfolio Credit Risk and the Vasicek Model', 'lab'],
          ['credit-derivatives', 'Credit Default Swaps and CDOs'],
          ['counterparty', 'Counterparty Risk and CVA'],
          ['risk-capital', 'Operational Risk and Regulatory Capital'],
        ],
      ),
      s('risk', 'Strategy Evaluation and Bet Sizing', 'Skill, luck and how much to bet.', [
        ['judging', 'The Sharpe Ratio and Backtest Overfitting', 'lab'],
        ['bet-size', 'The Kelly Criterion', 'lab'],
        ['blow-ups', 'Case Studies: Barings, LTCM and Others', 'case'],
      ]),
    ],
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning for Finance',
    track: 'Risk and data',
    level: 'Advanced',
    blurb: 'From the bias–variance trade-off to transformers and deep hedging, on noisy data.',
    needs: 'Statistical Inference and Time Series.',
    sections: [
      s('machines', 'Supervised Learning', 'Validation, clean data, classification and trees.', [
        ['learning', 'Overfitting and the Bias–Variance Trade-Off', 'lab'],
        ['market-data', 'Feature Engineering and Data Leakage'],
        ['classes', 'Logistic Regression and Classification'],
        ['trees', 'Decision Trees, Random Forests and Boosting', 'lab'],
      ]),
      s('machines', 'Unsupervised Learning', 'Structure without labels.', [
        ['structure', 'Principal Component Analysis and Clustering', 'lab'],
      ]),
      s('machines', 'Deep Learning', 'Networks, sequences and attention.', [
        ['networks', 'Neural Networks and Backpropagation', 'proof'],
        ['sequences', 'Recurrent Networks and LSTMs'],
        ['attention', 'Attention and Transformers', 'proof'],
      ]),
      s(
        'machines',
        'Applications in Finance',
        'Reinforcement learning, synthetic data and hedging.',
        [
          ['reward', 'Reinforcement Learning', 'lab'],
          ['fake-markets', 'Generative Models for Market Data', 'lab'],
          ['vol-networks', 'Neural Networks for Implied Volatility', 'lab'],
          ['deep-hedging', 'Deep Hedging', 'desk'],
        ],
      ),
    ],
  },
  {
    id: 'behavioural-finance',
    title: 'Market Efficiency and Behavioural Finance',
    track: 'Risk and data',
    level: 'Beginner',
    blurb: 'What a price means, why crowds go wrong, and how crashes build.',
    needs: 'Nothing.',
    sections: [
      s(
        'crowds-course',
        'Value and Efficiency',
        'Valuation by cash flows and the efficient market hypothesis.',
        [
          ['value', 'Price, Value and Discounted Cash Flows'],
          ['efficient', 'The Efficient Market Hypothesis'],
        ],
      ),
      s('crowds-course', 'Crowds and Crashes', 'Herding, crashes and contrarian investing.', [
        ['herding', 'Herding and Information Cascades', 'lab'],
        ['crashes', 'Power Laws and Market Crashes', 'case'],
        ['against', 'Contrarian and Non-Consensus Investing', 'case'],
      ]),
    ],
  },
  {
    id: 'market-microstructure',
    title: 'Market Microstructure, Market Making and Execution',
    track: 'Trading',
    level: 'Advanced',
    blurb: 'The limit order book, quoting both sides, price impact and optimal execution.',
    needs: 'Probability Theory. Stochastic Processes for sections 2 and 4.',
    sections: [
      s('book', 'The Limit Order Book', 'Market designs, order types and the measured spread.', [
        ['organised', 'Market Structures: Auctions, Dealers and Order Books', 'desk'],
        ['orders', 'Limit Orders, Market Orders and the Order Book', 'desk'],
        ['real-books', 'Bid–Ask Bounce and Realised Volatility', 'lab'],
      ]),
      s('book', 'Order Book Models', 'Queues, clustered order flow and simulation.', [
        ['queues', 'Queue Dynamics as Markov Chains', 'lab'],
        ['order-flow', 'Hawkes Processes and Order Flow Memory', 'lab'],
        ['limit', 'Diffusion Limits of the Order Book', 'proof'],
        ['simulate', 'Zero-Intelligence Order Book Simulation', 'lab'],
      ]),
      s('execution', 'Market Making', 'The spread, optimal quotes and the profit that is left.', [
        ['spread', 'The Bid–Ask Spread and Adverse Selection'],
        ['quoting', 'The Avellaneda–Stoikov Model', 'desk'],
        ['account', 'Market Making Profit and Loss', 'desk'],
      ]),
      s('execution', 'Execution', 'The cost of large orders and the best schedule for them.', [
        ['impact', 'Price Impact and the Square-Root Law', 'lab'],
        ['optimal-execution', 'Optimal Execution: The Almgren–Chriss Model', 'proof'],
      ]),
      s('execution', 'Trading Systems', 'Strategies, back-tests, risk controls and rules.', [
        ['stat-arb', 'Statistical Arbitrage and Pairs Trading', 'lab'],
        ['fast-options', 'High-Frequency Options Trading'],
        ['system', 'Trading System Design and Risk Controls'],
        ['fair', 'Market Regulation and Fairness', 'case'],
      ]),
    ],
  },
  {
    id: 'trade-capstone',
    title: 'Capstone: An Earnings Volatility Trade',
    track: 'Trading',
    level: 'Advanced',
    blurb: 'One trade from idea to verdict. Your choices stay with you to the end.',
    needs: 'Greeks, Hedging and Volatility, and Market Microstructure.',
    sections: [
      s('mixed', 'Before the Trade', 'The idea, the evidence, the value and the size.', [
        ['idea', 'Trade Idea: Implied Volatility Before Earnings', 'desk'],
        ['evidence', 'Testing the Edge on Historical Data', 'desk'],
        ['value', 'Valuing the Straddle', 'desk'],
        ['size', 'Position Sizing', 'desk'],
      ]),
      s('mixed', 'After the Trade', 'Execution, hedging, attribution and evaluation.', [
        ['entry', 'Execution and Implementation Shortfall', 'desk'],
        ['hedge', 'Hedging the Position', 'desk'],
        ['night', 'The Volatility Crush and P&L Attribution', 'desk'],
        ['verdict', 'Evaluating the Result', 'desk'],
      ]),
    ],
  },
];

export const lessonsOf = (c: CatalogueCourse): readonly Lesson[] =>
  c.sections.flatMap((x) => x.lessons);
