/**
 * Free lectures that go with each topic. We link to them and never copy their videos, notes or
 * problems. Each link was opened on 26 Dec 2026. A topic with no good match has no entry.
 */
export interface FreeCourse {
  readonly name: string;
  readonly by: string;
  readonly url: string;
}

const MIT_2013 =
  'https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/';
const MIT_2008 = 'https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/';

export const FREE_COURSES = {
  shiller: {
    name: 'Financial Markets',
    by: 'Robert Shiller, Yale',
    url: 'https://oyc.yale.edu/economics/econ-252',
  },
  mathfin: {
    name: 'Mathematical Finance',
    by: 'N. Selvaraju and Siddhartha Chakrabarty, IIT Guwahati',
    url: 'https://nptel.ac.in/courses/111103126',
  },
  dutta: {
    name: 'Probability and Stochastics for Finance',
    by: 'Joydeep Dutta, IIT Kanpur',
    url: 'https://nptel.ac.in/courses/111104089',
  },
  quantecon: {
    name: 'QuantEcon',
    by: 'Thomas Sargent and John Stachurski',
    url: 'https://quantecon.org/lectures/',
  },
  stat110: {
    name: 'Statistics 110',
    by: 'Joe Blitzstein, Harvard',
    url: 'https://stat110.hsites.harvard.edu/youtube',
  },
  mit: {
    name: 'Mathematics with Applications in Finance',
    by: 'Peter Kempthorne, Choongbum Lee and industry guests, MIT',
    url: MIT_2013,
  },
  lo: { name: 'Finance Theory I', by: 'Andrew Lo, MIT', url: MIT_2008 },
  portfolio: {
    name: 'Mathematical Portfolio Theory',
    by: 'Siddhartha Chakrabarty, IIT Guwahati',
    url: 'https://nptel.ac.in/courses/111103137',
  },
  tripathi: {
    name: 'Advanced Algorithmic Trading and Portfolio Management',
    by: 'Abhinava Tripathi, IIT Kanpur',
    url: 'https://nptel.ac.in/courses/110104169',
  },
  grzelak: {
    name: 'Computational Finance',
    by: 'Lech Grzelak',
    url: 'https://staff.fnwi.uva.nl/p.j.c.spreij/onderwijs/lisboa/videosGrzelak.pdf',
  },
  islr: {
    name: 'Statistical Learning',
    by: 'Trevor Hastie and Robert Tibshirani, Stanford',
    url: 'https://www.statlearning.com/resources',
  },
  deep: {
    name: 'Introduction to Deep Learning',
    by: 'Alexander Amini and Ava Amini, MIT',
    url: 'https://introtodeeplearning.com/2024/',
  },
  silver: {
    name: 'Reinforcement Learning',
    by: 'David Silver',
    url: 'https://davidstarsilver.wordpress.com/teaching/',
  },
  sornette: {
    name: 'TED',
    by: 'Didier Sornette',
    url: 'https://www.ted.com/talks/didier_sornette_how_we_can_predict_the_next_financial_crisis',
  },
  guild: {
    name: 'Quant Guild',
    by: 'Roman Paolucci',
    url: 'https://github.com/romanmichaelpaolucci/Quant-Guild-Library',
  },
} as const satisfies Record<string, FreeCourse>;

export type FreeCourseId = keyof typeof FREE_COURSES;

export interface Lecture {
  readonly course: FreeCourseId;
  readonly title: string;
  readonly url: string;
}

/** A lecture without a page of its own links to its course, which lists it by this title. */
const inside =
  (course: FreeCourseId) =>
  (title: string): Lecture => ({ course, title, url: FREE_COURSES[course].url });
const mathfin = inside('mathfin');
const dutta = inside('dutta');
const folio = inside('portfolio');
const tripathi = inside('tripathi');
const grzelak = inside('grzelak');
const islr = inside('islr');
const silver = inside('silver');
const video =
  (course: FreeCourseId) =>
  (id: string, title: string): Lecture => ({
    course,
    title,
    url: `https://www.youtube.com/watch?v=${id}`,
  });
const guild = video('guild');
const stat = video('stat110');
const deep = video('deep');
const shiller = (n: number, title: string): Lecture => ({
  course: 'shiller',
  title: `${String(n)}. ${title}`,
  url: `https://oyc.yale.edu/economics/econ-252-11/lecture-${String(n)}`,
});
const mit = (slug: string, title: string): Lecture => ({
  course: 'mit',
  title,
  url: `${MIT_2013}resources/lecture-${slug}/`,
});
const lo = (slug: string, title: string): Lecture => ({
  course: 'lo',
  title,
  url: `${MIT_2008}pages/video-lectures-and-slides/${slug}/`,
});
const quantecon = (page: string, title: string): Lecture => ({
  course: 'quantecon',
  title,
  url: `https://${page}.html`,
});
const intro = (page: string, title: string) => quantecon(`intro.quantecon.org/${page}`, title);
const python = (page: string, title: string) => quantecon(`python.quantecon.org/${page}`, title);
const chains = (page: string, title: string) =>
  quantecon(`continuous-time-mcs.quantecon.org/${page}`, title);

/** By topic number, best first. */
export const LECTURES: Readonly<Record<string, readonly Lecture[]>> = {
  '1.1': [stat('KbB0FjPg0mw', '1. Probability and Counting'), dutta('Basic Probability')],
  '1.2': [
    stat('FJd_1H3rZGg', '2. Story Proofs, Axioms of Probability'),
    stat('LZ5Wergp_PA', '3. Birthday Problem, Properties of Probability'),
  ],
  '1.3': [stat('KbB0FjPg0mw', '1. Probability and Counting')],
  '1.4': [
    stat('P7NE4WF8j-Q', '4. Conditional Probability'),
    stat('JzDvVgNDxo8', '5. Conditioning Continued, Law of Total Probability'),
  ],
  '1.5': [
    stat('fDcjhAKuhqQ', '6. Monty Hall, Simpson’s Paradox'),
    dutta('Interesting Problems In Probability'),
  ],
  '1.6': [
    stat('PNrqCdslGi4', '7. Gambler’s Ruin and Random Variables'),
    guild('YNvhjSr_nz0', 'Gambler’s Ruin Problem in Quant Trading'),
  ],
  '2.1': [
    stat('k2BB0p8byGA', '8. Random Variables and Their Distributions'),
    dutta('Random variables, distribution function and independence'),
  ],
  '2.2': [
    stat('LX2q356N2rU', '9. Expectation, Indicator Random Variables, Linearity'),
    stat('P1fSFvhPf7Q', '10. Expectation Continued'),
  ],
  '2.3': [
    stat('TD1N4hxqMzY', '11. The Poisson distribution'),
    intro('prob_dist', 'Probability Distributions'),
  ],
  '2.4': [stat('Tci---bVs60', '12. Discrete vs. Continuous, the Uniform')],
  '2.5': [
    stat('72QjzHnYvL0', '13. Normal distribution'),
    stat('bM6nFDjvEns', '16. Exponential Distribution'),
  ],
  '2.6': [stat('yXwPUAIvFyg', '22. Transformations and Convolutions')],
  '3.1': [
    stat('J70dP_AECzQ', '19. Joint, Conditional, and Marginal Distributions'),
    intro('bivariate_dist', 'Bivariate Distributions'),
  ],
  '3.2': [
    stat('gjBvCiRt8QA', '27. Conditional Expectation given an R.V.'),
    dutta('Conditional Expectation-I'),
    guild('-CPUbalMh14', 'Modeling with the Law of Total Expectation'),
  ],
  '3.3': [stat('IujCYxtpszU', '21. Covariance and Correlation')],
  '3.4': [
    python('multivariate_normal', 'Multivariate Normal Distribution'),
    stat('MF-XSJOsGqw', '30. Chi-Square, Student-t, Multivariate Normal'),
    mit('2-linear-algebra', '2. Linear Algebra'),
  ],
  '3.5': [
    stat('N8O6zd6vTZ8', '17. Moment Generating Functions'),
    stat('tVDdx6xUOcs', '18. MGFs Continued'),
  ],
  '4.1': [
    stat('UtXK_EQ3Pow', '28. Inequalities'),
    dutta('Chebyshev inequality, Borel-Cantelli Lemmas and related issues'),
  ],
  '4.2': [mit('3-probability-theory', '3. Probability Theory')],
  '4.3': [
    stat('OprNqnHsVIA', '29. Law of Large Numbers and Central Limit Theorem'),
    dutta('Law of Large Number and Central Limit Theorem'),
    guild('-4sf43SLL3A', 'Why Monte Carlo Simulation Works'),
  ],
  '4.4': [
    stat('OprNqnHsVIA', '29. Law of Large Numbers and Central Limit Theorem'),
    intro('lln_clt_intro', 'LLN and CLT'),
    guild('q2era-4pnic', 'Central Limit Theorem for Quant Finance'),
  ],
  '4.5': [
    intro('heavy_tails', 'Heavy-Tailed Distributions'),
    guild('-sE1kz-fypI', 'Modeling Tail Risk: A Quantitative Survival Guide'),
  ],
  '5.1': [intro('fitting_distributions', 'Fitting Distributions to Data')],
  '5.2': [intro('mle_intro', 'Maximum Likelihood Estimation')],
  '5.3': [stat('MF-XSJOsGqw', '30. Chi-Square, Student-t, Multivariate Normal')],
  '5.4': [
    python('wald_friedman', 'A Problem that Stumped Milton Friedman'),
    guild('czEyUZabE2U', 'Is Trading Luck or Skill? Quant Debunks Trading Gurus with Math'),
  ],
  '5.5': [
    mit('6-regression-analysis', '6. Regression Analysis'),
    python('ols', 'Linear Regression in Python'),
  ],
  '5.6': [
    intro('bayes_intro', 'Introduction to Bayesian Methods'),
    stat('UZjlBQbV1KU', '23. Beta distribution'),
  ],
  '5.7': [
    mit('8-time-series-analysis-i', '8. Time Series Analysis I'),
    guild('JwqjuUnR8OY', 'Time Series Analysis for Quant Finance'),
  ],
  '5.8': [
    mit('11-time-series-analysis-ii', '11. Time Series Analysis II'),
    intro('ar1_processes', 'AR(1) Processes'),
  ],
  '5.9': [mit('12-time-series-analysis-iii', '12. Time Series Analysis III')],
  '6.1': [
    mit('5-stochastic-processes-i', '5. Stochastic Processes I'),
    stat('PNrqCdslGi4', '7. Gambler’s Ruin and Random Variables'),
  ],
  '6.2': [
    stat('8AJPs3gvNlY', '31. Markov Chains'),
    intro('markov_chains_I', 'Markov Chains: Basic Concepts'),
    guild('k8oQfd6M5sA', 'Markov Chains for Quant Finance'),
  ],
  '6.3': [
    stat('Qjeswpm0cWY', '24. Gamma distribution and Poisson process'),
    chains('poisson', 'Poisson Processes'),
    guild('oug0vzbwISQ', 'Poisson Processes for Quant Finance'),
  ],
  '6.4': [
    chains('markov_prop', 'The Markov Property'),
    chains('generators', 'Semigroups and Generators'),
  ],
  '6.5': [dutta('Martingales'), mit('5-stochastic-processes-i', '5. Stochastic Processes I')],
  '6.7': [
    guild('J23tj13WOK8', 'Arithmetic and Geometric Brownian Motion Masterclass'),
    grzelak('Lecture 3/14: Option Pricing and Simulation in Python'),
  ],
  '7.1': [mathfin('Discrete Probability Spaces')],
  '7.2': [mathfin('General Probability Spaces, Expectations, Change of Measure')],
  '7.3': [
    mathfin('Filtrations and Conditional Expectations'),
    mathfin('Filtrations, Independence, Conditional Expectations'),
  ],
  '7.4': [mathfin('General Probability Spaces, Expectations, Change of Measure')],
  '7.5': [dutta('Chebyshev inequality, Borel-Cantelli Lemmas and related issues')],
  '8.1': [
    mathfin('Brownian Motion and its Properties'),
    dutta('Brownian Motion-I'),
    guild('jiAdz9W4aDI', 'Brownian Motion for Quant Finance'),
  ],
  '8.2': [mit('17-stochastic-processes-ii', '17. Stochastic Processes II')],
  '8.3': [
    mathfin('Itô Integral and its Properties'),
    dutta('Ito Integral-I'),
    guild('dUvZ8m3QpeI', 'Ito Integration Clearly and Visually Explained'),
  ],
  '8.4': [
    mit('18-ito-calculus', '18. Itō Calculus'),
    mathfin('Itô Formula, Itô Processes'),
    guild('TgBzqdN24fo', 'Ito’s Lemma Clearly and Visually Explained'),
  ],
  '8.5': [
    mit('21-stochastic-differential-equations', '21. Stochastic Differential Equations'),
    guild('qDAeSC40ZJE', 'Stochastic Differential Equations for Quant Finance'),
  ],
  '8.6': [
    dutta('Girsanav’s Theorem (Statement and proof)'),
    mathfin('Girsanov Theorem, Risk-Neutral Pricing of Derivatives, BSM Formula'),
  ],
  '8.8': [mit('21-stochastic-differential-equations', '21. Stochastic Differential Equations')],
  '8.9': [
    chains('kolmogorov_bwd', 'The Kolmogorov Backward Equation'),
    chains('kolmogorov_fwd', 'The Kolmogorov Forward Equation'),
  ],
  '9.1': [
    lo('present-value-relations', 'Present Value Relations'),
    mathfin('Interest Rates and Present Value'),
  ],
  '9.2': [
    lo('fixed-income-securities', 'Fixed-Income Securities'),
    folio('Interest rates and bonds; Duration'),
  ],
  '9.3': [mathfin('Price Yield Curve and Term Structure of Interest Rates')],
  '9.4': [
    shiller(15, 'Forward and Futures Markets'),
    lo('forward-and-futures-contracts', 'Forward and Futures Contracts'),
  ],
  '9.5': [mathfin('Introduction to Stocks, Futures & Forwards and Swaps')],
  '9.7': [
    shiller(17, 'Options Markets'),
    lo('options', 'Options'),
    guild('-lQdlJh8cCE', 'Ultimate Options Trading Crash Course'),
  ],
  '9.8': [mathfin('Bounds on Options')],
  '9.9': [lo('options', 'Options')],
  '10.1': [
    mathfin('Derivative Pricing in a Single Period Binomial Model'),
    dutta('The Binomial Model [Lox-Ross-Rubenstein Model]'),
  ],
  '10.2': [
    mathfin('Derivative Pricing in Multiperiod Binomial Model'),
    dutta('Binomial Method III (Multiperiod model)'),
  ],
  '10.4': [
    mathfin('Black-Scholes-Merton (BSM) Model, BSM Equation, BSM Formula'),
    guild('iMSUU_emIDQ', 'How to Derive the Black-Scholes Equation'),
    dutta('Black Scholes Formula I'),
  ],
  '10.5': [
    mit(
      '19-black-scholes-formula-risk-neutral-valuation',
      '19. Black-Scholes Formula, Risk-neutral Valuation',
    ),
    guild('wYpg0TGxvgM', 'Quant Explains Risk-Neutral Option Pricing'),
  ],
  '10.6': [mathfin('Actual and Risk-Neutral Probabilities, Markov Process, American Options')],
  '10.7': [guild('uzbveN8n34U', 'Finite Differences Option Pricing for Quant Finance')],
  '10.8': [
    intro('monte_carlo', 'Monte Carlo and Option Pricing'),
    grzelak('Lecture 9/14: Monte Carlo Simulation'),
    guild('2-VRYBKfoyE', 'How to Price Options with Monte Carlo Simulation'),
  ],
  '11.1': [
    mathfin('Greeks, Put-Call Parity, Change of Measure'),
    grzelak('Lecture 11/14: Hedging and Monte Carlo Greeks'),
  ],
  '11.2': [lo('forward-and-futures-contracts', 'Forward and Futures Contracts')],
  '11.3': [grzelak('Lecture 11/14: Hedging and Monte Carlo Greeks')],
  '12.1': [
    mit('9-volatility-modeling', '9. Volatility Modeling'),
    guild('iImtlBRcczA', 'Master Volatility with ARCH & GARCH Models'),
  ],
  '12.2': [
    grzelak('Lecture 4/14: Implied Volatility'),
    guild('8CB22YhioRw', 'Black-Scholes Implied Volatility in 3 Minutes'),
  ],
  '12.3': [guild('YH0tWpBaKGs', 'Trading with the Black-Scholes Implied Volatility Surface')],
  '12.5': [
    guild('24-wC8RI7BA', 'How Goldman Sachs Prices Variance Swaps'),
    guild('kmAE9ZhQ0jU', 'Volatility Risk Premium Explained: Implied vs Realized Volatility'),
  ],
  '12.6': [guild('Bru4Mkr601Q', 'Hidden Markov Models for Quant Finance')],
  '12.7': [guild('Cr7kBSPqD8A', 'How Markovian Lifting Solves the Rough Volatility Problem')],
  '13.1': [grzelak('Lecture 5/14: Jump Processes')],
  '13.2': [
    grzelak('Lecture 7/14: Stochastic Volatility Models'),
    guild('2-oAlnZV6hA', 'Heston Stochastic Volatility Model and Fast Fourier Transforms'),
  ],
  '13.3': [
    grzelak('Lecture 8/14: Fourier Transformation for Option Pricing'),
    guild('2-oAlnZV6hA', 'Heston Stochastic Volatility Model and Fast Fourier Transforms'),
  ],
  '13.4': [
    grzelak('Lecture 13/14: Exotic Derivatives'),
    mathfin('Derivative Pricing in Binomial Model and Path Dependent Options'),
  ],
  '13.5': [
    grzelak('Lecture 13/14: Exotic Derivatives'),
    guild('hsot26myYYM', 'How to Price Exotic Options'),
  ],
  '13.8': [
    mit(
      '24-hjm-model-for-interest-rates-and-credit',
      '24. HJM Model for Interest Rates and Credit',
    ),
  ],
  '14.1': [shiller(2, 'Risk and Financial Crises'), lo('risk-and-return', 'Risk and Return')],
  '14.2': [
    shiller(4, 'Portfolio Diversification and Supporting Financial Institutions'),
    lo('portfolio-theory', 'Portfolio Theory'),
    folio('Multi-asset portfolio and Efficient frontier'),
  ],
  '14.3': [
    lo('the-capm-and-apt', 'The CAPM and APT'),
    mit('15-factor-modeling', '15. Factor Modeling'),
    tripathi('Single and Multi-Index Models'),
  ],
  '14.4': [
    mit('7-value-at-risk-var-models', '7. Value At Risk (VAR) Models'),
    folio('Value-at-Risk and its properties'),
    tripathi('Introduction to Tail-Risk Measures: VaR and CVaR'),
  ],
  '14.8': [mit('23-quanto-credit-hedging', '23. Quanto Credit Hedging')],
  '14.9': [
    mit(
      '26-introduction-to-counterparty-credit-risk',
      '26. Introduction to Counterparty Credit Risk',
    ),
  ],
  '14.11': [
    folio('Portfolio performance analysis'),
    guild('NJ5PNfIQHrE', 'Stop Using the Sharpe Ratio Until You Watch This'),
    guild('sjq3toGtr0U', '3 Backtesting Pitfalls That Ruin Your Trading Strategy'),
  ],
  '14.12': [
    guild('7tvW3NvRnPk', 'How to Trade with the Kelly Criterion'),
    folio('Geometric Mean Return and Roy’s Safety-First Criterion'),
  ],
  '14.13': [shiller(12, 'Misbehavior, Crises, Regulation and Self Regulation')],
  '15.1': [islr('Chapter 2: Statistical Learning')],
  '15.3': [islr('Chapter 4: Classification')],
  '15.4': [islr('Chapter 8: Tree-Based Methods')],
  '15.5': [islr('Chapter 12: Unsupervised Learning')],
  '15.6': [
    deep('ErnWZxJovaM', '1. Intro to Deep Learning'),
    python('back_prop', 'Introduction to Artificial Neural Networks'),
    guild('n5acv8R-lN8', 'Neural Networks for Quant Finance'),
  ],
  '15.7': [deep('dqoEU9Ac3ek', '2. Deep Sequence Modeling')],
  '15.8': [deep('dqoEU9Ac3ek', '2. Deep Sequence Modeling')],
  '15.9': [
    silver('Lecture 1: Introduction to Reinforcement Learning'),
    silver('Lecture 5: Model-Free Control'),
    python('inventory_q', 'Inventory Management via Q-Learning'),
  ],
  '15.10': [deep('Dmm4UG-6jxA', '4. Deep Generative Modeling')],
  '16.1': [shiller(9, 'Corporate Stocks'), lo('equities', 'Equities')],
  '16.2': [shiller(7, 'Efficient Markets'), lo('efficient-markets', 'Efficient Markets')],
  '16.3': [shiller(11, 'Behavioral Finance and the Role of Psychology')],
  '16.4': [
    {
      course: 'sornette',
      title: 'How we can predict the next financial crisis',
      url: FREE_COURSES.sornette.url,
    },
  ],
  '16.5': [python('harrison_kreps', 'Heterogeneous Beliefs and Bubbles')],
  '17.1': [shiller(21, 'Exchanges, Brokers, Dealers, Clearinghouses')],
  '17.4': [chains('markov_prop', 'The Markov Property')],
  '17.5': [guild('BotPHbWFRUA', 'Hawkes Processes for Quant Finance')],
  '18.1': [guild('aVzFKwyzwM0', 'Quant Explains Algorithmic Market-Making')],
  '18.2': [guild('aVzFKwyzwM0', 'Quant Explains Algorithmic Market-Making')],
  '18.8': [guild('fzz22JNg9HE', 'Profitable vs Tradable: Why Most Strategies Fail Live')],
  '18.9': [shiller(12, 'Misbehavior, Crises, Regulation and Self Regulation')],
};

/** The lectures for a course section. `partName` is a topic as printed: `9.7 Options from zero`. */
export function lecturesFor(courseId: string, partName: string): readonly Lecture[] {
  const topic = courseId === 'black-scholes' ? '10.4' : /^\d+\.\d+(?= )/.exec(partName)?.[0];
  return (topic && LECTURES[topic]) || [];
}
