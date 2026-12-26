/**
 * Every book and paper behind the learning pages: one entry each, so a source tag is only an id and
 * a place in the text. Words, drawings, code and problems here are Nexingale's own; a source says
 * where the idea can be read in full. Links go to the public page, never to a copy.
 */
export type SubjectId =
  | 'foundations'
  | 'pricing'
  | 'volatility'
  | 'hedging'
  | 'order-book'
  | 'learning-machines'
  | 'crowds'
  | 'mixed';

export interface Source {
  readonly title: string;
  /** What the tag shows. */
  readonly short: string;
  readonly authors: string;
  readonly year: number;
  readonly kind: 'book' | 'paper' | 'thesis';
  readonly url?: string;
  /** The subjects that draw on it, now or later. */
  readonly subjects: readonly SubjectId[];
}

const arxiv = (id: string) => `https://arxiv.org/abs/${id}`;
const doi = (d: string) => `https://doi.org/${d}`;

export const SOURCES = {
  hull: {
    title: 'Options, Futures, and Other Derivatives, 11th global edition',
    short: 'Hull',
    authors: 'John C. Hull',
    year: 2021,
    kind: 'book',
    url: 'https://www-2.rotman.utoronto.ca/~hull/ofodnew/index.html',
    subjects: ['pricing', 'volatility', 'hedging', 'mixed'],
  },
  natenberg: {
    title: 'Option Volatility and Pricing, 2nd edition',
    short: 'Natenberg',
    authors: 'Sheldon Natenberg',
    year: 2014,
    kind: 'book',
    url: 'https://www.mhprofessional.com/9780071818780-usa-option-volatility-and-pricing-second-edition-group',
    subjects: ['pricing', 'volatility', 'hedging', 'mixed'],
  },
  'hilpisch-rl': {
    title: 'Reinforcement Learning for Finance',
    short: 'Hilpisch, RL',
    authors: 'Yves Hilpisch',
    year: 2024,
    kind: 'book',
    url: 'https://www.oreilly.com/library/view/reinforcement-learning-for/9781098169169/',
    subjects: ['hedging', 'learning-machines'],
  },
  'deep-hedging': {
    title: 'Deep Hedging',
    short: 'Deep Hedging',
    authors: 'Hans Buehler, Lukas Gonon, Josef Teichmann, Ben Wood',
    year: 2018,
    kind: 'paper',
    url: arxiv('1802.03042'),
    subjects: ['hedging', 'learning-machines'],
  },
  'min-max': {
    title: 'Robust hedging of path-dependent options using a min-max algorithm',
    short: 'Banerjee, Iyer & Jain',
    authors: 'Purba Banerjee, Srikanth Iyer, Shashi Jain',
    year: 2025,
    kind: 'paper',
    url: arxiv('2511.00781'),
    subjects: ['hedging'],
  },
  incomplete: {
    title: 'Robust Hedging in Incomplete Markets',
    short: 'Shen, Pelsser & Schotman',
    authors: 'Sally Shen, Antoon Pelsser, Peter Schotman',
    year: 2013,
    kind: 'paper',
    url: 'https://cris.maastrichtuniversity.nl/en/publications/robust-hedging-in-incomplete-markets/',
    subjects: ['hedging'],
  },
  vuletic: {
    title: 'Multi-asset financial markets: mathematical modelling and data-driven approaches',
    short: 'Vuletić',
    authors: 'Milena Vuletić',
    year: 2025,
    kind: 'paper',
    subjects: ['learning-machines'],
  },
  'cao-chen-hull': {
    title: 'A neural network approach to understanding implied volatility movements',
    short: 'Cao, Chen & Hull',
    authors: 'Jay Cao, Jacky Chen, John Hull',
    year: 2020,
    kind: 'paper',
    url: doi('10.1080/14697688.2020.1750679'),
    subjects: ['volatility', 'learning-machines'],
  },
  attention: {
    title: 'Attention Is All You Need',
    short: 'Vaswani et al.',
    authors: 'Ashish Vaswani and seven others',
    year: 2017,
    kind: 'paper',
    url: arxiv('1706.03762'),
    subjects: ['learning-machines'],
  },
  d2l: {
    title: 'Dive into Deep Learning',
    short: 'Zhang et al.',
    authors: 'Aston Zhang, Zachary C. Lipton, Mu Li, Alexander J. Smola',
    year: 2023,
    kind: 'book',
    url: 'https://d2l.ai/',
    subjects: ['learning-machines'],
  },
  islp: {
    title: 'An Introduction to Statistical Learning, with Applications in Python',
    short: 'James et al.',
    authors: 'Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani, Jonathan Taylor',
    year: 2023,
    kind: 'book',
    subjects: ['learning-machines'],
  },
  tasche: {
    title: 'Capital Allocation to Business Units and Sub-Portfolios: the Euler Principle',
    short: 'Tasche',
    authors: 'Dirk Tasche',
    year: 2008,
    kind: 'paper',
    url: 'https://arxiv.org/abs/0708.2542',
    subjects: ['mixed'],
  },
  'dolinsky-soner': {
    title: 'Martingale optimal transport and robust hedging in continuous time',
    short: 'Dolinsky & Soner',
    authors: 'Yan Dolinsky, H. Mete Soner',
    year: 2014,
    kind: 'paper',
    url: 'https://doi.org/10.1007/s00440-013-0531-y',
    subjects: ['hedging'],
  },
  'state-dependent': {
    title: 'Optimal Hedging When Preferences Are State Dependent',
    short: 'Briys & Schlesinger',
    authors: 'Eric Briys, Harris Schlesinger',
    year: 1993,
    kind: 'paper',
    url: 'https://ideas.repec.org/a/wly/jfutmk/v13y1993i5p441-451.html',
    subjects: ['hedging'],
  },
  rough: {
    title: 'Volatility is rough',
    short: 'Volatility is Rough',
    authors: 'Jim Gatheral, Thibault Jaisson, Mathieu Rosenbaum',
    year: 2014,
    kind: 'paper',
    url: arxiv('1410.3394'),
    subjects: ['volatility'],
  },
  signatures: {
    title:
      'Volatility Modeling with Rough Paths: A Signature-Based Alternative to Classical Expansions',
    short: 'Alòs et al.',
    authors: 'Elisa Alòs, Òscar Burés, Rafael de Santiago, Josep Vives',
    year: 2025,
    kind: 'paper',
    url: arxiv('2507.23392'),
    subjects: ['volatility'],
  },
  'markov-switching': {
    title: 'Volatility modelling in a Markov-switching environment',
    short: 'Behme',
    authors: 'Anita Behme',
    year: 2025,
    kind: 'paper',
    url: doi('10.1007/s00780-025-00567-3'),
    subjects: ['volatility'],
  },
  'shreve-1': {
    title: 'Stochastic Calculus for Finance I: The Binomial Asset Pricing Model',
    short: 'Shreve I',
    authors: 'Steven E. Shreve',
    year: 2004,
    kind: 'book',
    subjects: ['pricing'],
  },
  'shreve-2': {
    title: 'Stochastic Calculus for Finance II: Continuous-Time Models',
    short: 'Shreve II',
    authors: 'Steven E. Shreve',
    year: 2004,
    kind: 'book',
    subjects: ['pricing'],
  },
  oosterlee: {
    title: 'Mathematical Modeling and Computation in Finance',
    short: 'Oosterlee & Grzelak',
    authors: 'Cornelis W. Oosterlee, Lech A. Grzelak',
    year: 2019,
    kind: 'book',
    subjects: ['pricing', 'volatility'],
  },
  'black-scholes': {
    title: 'The Pricing of Options and Corporate Liabilities',
    short: 'Black & Scholes',
    authors: 'Fischer Black, Myron Scholes',
    year: 1973,
    kind: 'paper',
    url: doi('10.1086/260062'),
    subjects: ['pricing'],
  },
  'merton-jumps': {
    title: 'Option pricing when underlying stock returns are discontinuous',
    short: 'Merton',
    authors: 'Robert C. Merton',
    year: 1976,
    kind: 'paper',
    url: doi('10.1016/0304-405X(76)90022-2'),
    subjects: ['pricing'],
  },
  leland: {
    title: 'Option Pricing and Replication with Transactions Costs',
    short: 'Leland',
    authors: 'Hayne E. Leland',
    year: 1985,
    kind: 'paper',
    url: doi('10.1111/j.1540-6261.1985.tb02383.x'),
    subjects: ['pricing', 'hedging'],
  },
  'pishro-nik': {
    title: 'Introduction to Probability, Statistics, and Random Processes',
    short: 'Pishro-Nik',
    authors: 'Hossein Pishro-Nik',
    year: 2014,
    kind: 'book',
    url: 'https://www.probabilitycourse.com/',
    subjects: ['foundations'],
  },
  ruppert: {
    title: 'Statistics and Data Analysis for Financial Engineering, 2nd edition',
    short: 'Ruppert & Matteson',
    authors: 'David Ruppert, David S. Matteson',
    year: 2015,
    kind: 'book',
    url: 'https://doi.org/10.1007/978-1-4939-2614-5',
    subjects: ['foundations', 'mixed'],
  },
  tsay: {
    title: 'Analysis of Financial Time Series, 1st edition',
    short: 'Tsay',
    authors: 'Ruey S. Tsay',
    year: 2002,
    kind: 'book',
    url: doi('10.1002/0471264105'),
    subjects: ['foundations', 'volatility'],
  },
  bilokon: {
    title: 'Option Pricing as a Dynamic Nash Equilibrium',
    short: 'Bilokon',
    authors: 'Paul Bilokon',
    year: 2025,
    kind: 'paper',
    subjects: ['pricing'],
  },
  evans: {
    title: 'An Introduction to Stochastic Differential Equations',
    short: 'Evans',
    authors: 'Lawrence C. Evans',
    year: 2013,
    kind: 'book',
    subjects: ['pricing'],
    url: 'https://bookstore.ams.org/MBK/82',
  },
  manjunath: {
    title: 'Probability theory',
    short: 'Krishnapur',
    authors: 'Manjunath Krishnapur',
    year: 2024,
    kind: 'book',
    subjects: ['pricing'],
  },
  'carr-madan': {
    title: 'Option valuation using the fast Fourier transform',
    short: 'Carr & Madan',
    authors: 'Peter Carr, Dilip B. Madan',
    year: 1999,
    kind: 'paper',
    subjects: ['pricing'],
  },
  'trades-quotes': {
    title: 'Trades, Quotes and Prices',
    short: 'Trades, Quotes and Prices',
    authors: 'Jean-Philippe Bouchaud, Julius Bonart, Jonathan Donier, Martin Gould',
    year: 2018,
    kind: 'book',
    subjects: ['order-book', 'mixed'],
  },
  aldridge: {
    title: 'High-Frequency Trading, 1st edition',
    short: 'Aldridge',
    authors: 'Irene Aldridge',
    year: 2009,
    kind: 'book',
    subjects: ['order-book'],
  },
  'avellaneda-stoikov': {
    title: 'High-frequency trading in a limit order book',
    short: 'Avellaneda & Stoikov',
    authors: 'Marco Avellaneda, Sasha Stoikov',
    year: 2008,
    kind: 'paper',
    url: doi('10.1080/14697680701381228'),
    subjects: ['order-book'],
  },
  'glosten-milgrom': {
    title:
      'Bid, ask and transaction prices in a specialist market with heterogeneously informed traders',
    short: 'Glosten & Milgrom',
    authors: 'Lawrence R. Glosten, Paul R. Milgrom',
    year: 1985,
    kind: 'paper',
    url: doi('10.1016/0304-405X(85)90044-3'),
    subjects: ['order-book'],
  },
  'cont-stoikov-talreja': {
    title: 'A stochastic model for order book dynamics',
    short: 'Cont, Stoikov & Talreja',
    authors: 'Rama Cont, Sasha Stoikov, Rishi Talreja',
    year: 2010,
    kind: 'paper',
    subjects: ['order-book'],
  },
  'hf-market-making': {
    title: 'Optimal high-frequency market making',
    short: 'Fushimi et al.',
    authors: 'Takahiro Fushimi, Christian González Rojas, Molly Herman',
    year: 2018,
    kind: 'paper',
    subjects: ['order-book'],
  },
  'hf-options': {
    title: 'High-frequency options trading with portfolio optimization',
    short: 'Bhatia',
    authors: 'Sid Bhatia',
    year: 2024,
    kind: 'paper',
    url: arxiv('2408.08866'),
    subjects: ['learning-machines'],
  },
  'deep-learning': {
    title: 'Deep Learning',
    short: 'Goodfellow et al.',
    authors: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville',
    year: 2016,
    kind: 'book',
    url: 'https://www.deeplearningbook.org/',
    subjects: ['learning-machines'],
  },
  'hilpisch-py': {
    title: 'Python for Algorithmic Trading',
    short: 'Hilpisch, Python',
    authors: 'Yves Hilpisch',
    year: 2020,
    kind: 'book',
    subjects: ['learning-machines'],
  },
  'power-laws': {
    title: 'Power Laws in the Stock Market',
    short: 'Morar',
    authors: 'Daniela Morar',
    year: 2009,
    kind: 'thesis',
    subjects: ['crowds'],
  },
  smith: {
    title: 'The Wealth of Nations',
    short: 'Smith',
    authors: 'Adam Smith',
    year: 1776,
    kind: 'book',
    subjects: ['crowds'],
  },
  bhansali: {
    title: 'Non-Consensus Investing',
    short: 'Bhansali',
    authors: 'Rupal J. Bhansali',
    year: 2019,
    kind: 'book',
    subjects: ['crowds'],
  },
  'hedge-fund': {
    title: 'The Option Trader’s Hedge Fund',
    short: 'Chen & Sebastian',
    authors: 'Dennis A. Chen, Mark Sebastian',
    year: 2012,
    kind: 'book',
    subjects: ['crowds', 'mixed'],
  },
  'cont-de-larrard': {
    title: 'Order book dynamics in liquid markets: limit theorems and diffusion approximations',
    short: 'Cont & de Larrard',
    authors: 'Rama Cont, Adrien de Larrard',
    year: 2012,
    kind: 'paper',
    url: arxiv('1202.6412'),
    subjects: ['order-book'],
  },
  'lob-survey': {
    title: 'Limit order books',
    short: 'Gould et al.',
    authors: 'Martin Gould, Mason Porter, Stacy Williams, Mark McDonald, Daniel Fenn, Sam Howison',
    year: 2013,
    kind: 'paper',
    url: doi('10.1080/14697688.2013.803148'),
    subjects: ['order-book'],
  },
  krause: {
    title: 'An Introduction to Market Microstructure Theory',
    short: 'Krause',
    authors: 'Andreas Krause',
    year: 2005,
    kind: 'book',
    subjects: ['order-book'],
  },
  'almgren-chriss': {
    title: 'Optimal execution of portfolio transactions',
    short: 'Almgren & Chriss',
    authors: 'Robert Almgren, Neil Chriss',
    year: 2000,
    kind: 'paper',
    url: doi('10.21314/JOR.2001.041'),
    subjects: ['order-book'],
  },
  markowitz: {
    title: 'Portfolio Selection',
    short: 'Markowitz',
    authors: 'Harry Markowitz',
    year: 1952,
    kind: 'paper',
    url: doi('10.1111/j.1540-6261.1952.tb01525.x'),
    subjects: ['mixed'],
  },
  demiguel: {
    title: 'Optimal Versus Naive Diversification: How Inefficient is the 1/N Portfolio Strategy?',
    short: 'DeMiguel, Garlappi & Uppal',
    authors: 'Victor DeMiguel, Lorenzo Garlappi, Raman Uppal',
    year: 2009,
    kind: 'paper',
    url: 'https://ideas.repec.org/a/oup/rfinst/v22y2009i5p1915-1953.html',
    subjects: ['mixed'],
  },
  thorp: {
    title: 'The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market',
    short: 'Thorp',
    authors: 'Edward O. Thorp',
    year: 2006,
    kind: 'paper',
    subjects: ['mixed'],
  },
  perold: {
    title: 'The Implementation Shortfall: Paper Versus Reality',
    short: 'Perold',
    authors: 'André F. Perold',
    year: 1988,
    kind: 'paper',
    subjects: ['order-book'],
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export interface SourceRef {
  readonly id: SourceId;
  /** Chapter or section, as printed. */
  readonly at?: string;
}

export const sourceOf = (id: SourceId): Source => SOURCES[id];
export const tagText = (r: SourceRef) => sourceOf(r.id).short + (r.at ? `, ${r.at}` : '');
