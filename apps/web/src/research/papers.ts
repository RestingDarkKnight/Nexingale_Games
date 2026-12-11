/**
 * Research Lab (Prep, 11 Dec 2026): Nexingale's own breakdowns of the papers and books Pravir
 * shared. Every word here is written fresh for Nexingale; formulas are standard results stated in
 * the papers, and each paper links only to its public page (arXiv or DOI). No PDFs are hosted.
 * Check answers are verified in research/papers.test.ts.
 */
import { parseAnswer } from '@/desk/answer';

export type ResearchTopic = 'microstructure' | 'volatility' | 'pricing' | 'ml' | 'stochastic';

export const RESEARCH_TOPICS: readonly { id: ResearchTopic; label: string }[] = [
  { id: 'microstructure', label: 'Market microstructure' },
  { id: 'volatility', label: 'Volatility' },
  { id: 'pricing', label: 'Option pricing' },
  { id: 'ml', label: 'Machine learning' },
  { id: 'stochastic', label: 'Stochastic calculus' },
];

export interface IdeaCard {
  /** One line, shown large. */
  readonly big: string;
  readonly small?: string;
  /** A formula in mono. */
  readonly math?: string;
}

export interface Check {
  readonly prompt: string;
  readonly answer: number;
  readonly shown: string;
  readonly abs?: number;
  readonly why: string;
}

export interface Breakdown {
  /** The paper in one sentence. */
  readonly oneLine: string;
  /** Why a trader or quant should care. */
  readonly why: string;
  readonly ideas: readonly IdeaCard[];
  readonly checks: readonly Check[];
  /** Games or puzzles in the app that use the same idea. */
  readonly tryIt?: { readonly label: string; readonly to: string };
}

export interface Paper {
  readonly id: string;
  readonly title: string;
  readonly authors: string;
  readonly year: number;
  readonly venue?: string;
  readonly kind: 'paper' | 'book';
  readonly topic: ResearchTopic;
  /** 1 accessible, 2 graduate, 3 research level. */
  readonly level: 1 | 2 | 3;
  readonly url?: string;
  readonly breakdown?: Breakdown;
}

const arxiv = (id: string) => `https://arxiv.org/abs/${id}`;
const doi = (d: string) => `https://doi.org/${d}`;

export const PAPERS: readonly Paper[] = [
  {
    id: 'avellaneda-stoikov',
    title: 'High-frequency trading in a limit order book',
    authors: 'Marco Avellaneda, Sasha Stoikov',
    year: 2008,
    venue: 'Quantitative Finance',
    kind: 'paper',
    topic: 'microstructure',
    level: 2,
    url: doi('10.1080/14697680701381228'),
    breakdown: {
      oneLine: 'How a market maker should set bid and ask quotes when holding inventory is risky.',
      why: 'It is the standard starting model for every market-making desk and interview.',
      ideas: [
        { big: 'Two risks: holding stock, and not getting filled.' },
        {
          big: 'First, shift your fair value away from your inventory.',
          math: 'r = s − q·γ·σ²·(T − t)',
          small: 'Long stock (q > 0)? Your reservation price drops, so you sell more easily.',
        },
        {
          big: 'Orders hit you less often the further you quote.',
          math: 'λ(δ) = A·e^(−kδ)',
        },
        {
          big: 'Then quote a spread around r, not around the mid.',
          math: 'δa + δb = γσ²(T − t) + (2/γ)·ln(1 + γ/k)',
          small: 'More risk aversion or volatility means a wider spread.',
        },
      ],
      checks: [
        {
          prompt:
            'Mid s = 100, inventory q = 2, γ = 0.1, σ² = 4, T − t = 1. What is the reservation price r?',
          answer: 99.2,
          shown: '99.2',
          abs: 0.001,
          why: 'r = 100 − 2 × 0.1 × 4 × 1 = 99.2. Long inventory pulls your quotes down.',
        },
        {
          prompt: 'Same γ, σ², T − t, and k = 1.5. What is the total spread δa + δb (2 d.p.)?',
          answer: 1.69,
          shown: '1.69',
          abs: 0.01,
          why: '0.1 × 4 × 1 = 0.4, plus (2/0.1) × ln(1 + 0.1/1.5) ≈ 20 × 0.0645 = 1.29. Total ≈ 1.69.',
        },
      ],
      tryIt: { label: 'Make Me a Market', to: '/play/make_me_a_market' },
    },
  },
  {
    id: 'cont-de-larrard',
    title: 'Order book dynamics in liquid markets: limit theorems and diffusion approximations',
    authors: 'Rama Cont, Adrien de Larrard',
    year: 2012,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'microstructure',
    level: 3,
    url: arxiv('1202.6412'),
    breakdown: {
      oneLine:
        'Treat the best bid and ask queues as random processes, and the price moves when one empties.',
      why: 'It links queue sizes you can see on screen to the odds of the next price move.',
      ideas: [
        { big: 'Watch two numbers: the bid queue x and the ask queue y.' },
        {
          big: 'The price ticks up when the ask queue empties first.',
          small: 'Ticks down when the bid queue empties first.',
        },
        {
          big: 'With many small orders, the queues behave like a 2D Brownian motion.',
          small: 'A heavy-traffic limit: fast order flow, viewed over seconds, not milliseconds.',
        },
        {
          big: 'Uncorrelated queues give a clean uptick probability.',
          math: 'p_up(x, y) = (2/π)·arctan(x / y)',
          small: 'A bigger bid than ask makes an uptick more likely.',
        },
      ],
      checks: [
        {
          prompt: 'Bid queue = ask queue = 500 shares, ρ = 0. Probability the next move is up?',
          answer: 0.5,
          shown: '0.5',
          why: '(2/π) × arctan(1) = (2/π) × π/4 = 1/2. Balanced book, fair coin.',
        },
        {
          prompt: 'Bid queue 300, ask queue 100, ρ = 0. Probability the next move is up (3 d.p.)?',
          answer: 0.795,
          shown: '0.795',
          abs: 0.002,
          why: '(2/π) × arctan(3) ≈ 0.6366 × 1.249 ≈ 0.795. The thin ask side breaks first.',
        },
      ],
    },
  },
  {
    id: 'gould-lob',
    title: 'Limit order books',
    authors:
      'Martin D. Gould, Mason A. Porter, Stacy Williams, Mark McDonald, Daniel J. Fenn, Sam D. Howison',
    year: 2013,
    venue: 'Quantitative Finance',
    kind: 'paper',
    topic: 'microstructure',
    level: 1,
    url: doi('10.1080/14697688.2013.803148'),
    breakdown: {
      oneLine: 'A survey of how limit order books work and what their data look like.',
      why: 'The vocabulary every microstructure paper assumes you know.',
      ideas: [
        { big: 'A limit order book is every resting order to buy or sell.' },
        {
          big: 'Best bid, best ask, and the gap between them.',
          math: 'mid = (bid + ask)/2   spread = ask − bid',
        },
        {
          big: 'Price first, then time: the oldest order at a price fills first.',
          small: 'So queue position is worth money.',
        },
        {
          big: 'Prices live on a grid: the tick size.',
          small: 'Large-tick stocks have long queues and a one-tick spread most of the time.',
        },
        {
          big: 'Real books show stylised facts.',
          small:
            'Heavy-tailed order sizes, long memory in order signs, depth that peaks away from the best price.',
        },
      ],
      checks: [
        {
          prompt: 'Best bid 99.5, best ask 100.5. Relative spread (spread ÷ mid), as a percent?',
          answer: 0.01,
          shown: '1%',
          why: 'Spread 1, mid 100, so 1/100 = 1%.',
        },
        {
          prompt: 'Tick size ₹0.05 and the spread is ₹0.15. How many ticks wide is it?',
          answer: 3,
          shown: '3',
          why: '0.15 ÷ 0.05 = 3 ticks.',
        },
      ],
    },
  },
  {
    id: 'carr-madan-fft',
    title: 'Option valuation using the fast Fourier transform',
    authors: 'Peter Carr, Dilip B. Madan',
    year: 1999,
    venue: 'Journal of Computational Finance',
    kind: 'paper',
    topic: 'pricing',
    level: 3,
    breakdown: {
      oneLine:
        'If you know a model’s characteristic function, you can price calls at every strike at once with an FFT.',
      why: 'It made Heston and jump models fast enough to calibrate every day.',
      ideas: [
        {
          big: 'Many models give the characteristic function, not the density.',
          math: 'φ_T(u) = E[e^(iu·ln S_T)]',
        },
        {
          big: 'A call price is not integrable in log-strike k, so damp it.',
          math: 'c_T(k) = e^(αk)·C_T(k),  α > 0',
        },
        {
          big: 'The damped price has a closed-form Fourier transform.',
          math: 'ψ_T(v) = e^(−rT)·φ_T(v − (α+1)i) / (α² + α − v² + i(2α+1)v)',
        },
        {
          big: 'One FFT returns N strikes in N·log N steps.',
          math: 'λ·η = 2π / N',
          small:
            'Fine strike spacing λ forces coarse integration spacing η. That is the trade-off.',
        },
      ],
      checks: [
        {
          prompt: 'N = 4096 and η = 0.25. What log-strike spacing λ does λη = 2π/N give (4 d.p.)?',
          answer: 0.00614,
          shown: '0.0061',
          abs: 0.0001,
          why: 'λ = 2π / (4096 × 0.25) = 2π / 1024 ≈ 0.0061.',
        },
        {
          prompt: 'For N = 1024, how many times fewer steps is N·log₂N than N²?',
          answer: 102.4,
          shown: '102.4',
          abs: 0.1,
          why: 'N² / (N·log₂N) = N / log₂N = 1024 / 10 = 102.4.',
        },
      ],
    },
  },
  {
    id: 'svi-arbitrage-free',
    title: 'Arbitrage-free SVI volatility surfaces',
    authors: 'Jim Gatheral, Antoine Jacquier',
    year: 2014,
    venue: 'Quantitative Finance',
    kind: 'paper',
    topic: 'volatility',
    level: 3,
    url: arxiv('1204.0646'),
    breakdown: {
      oneLine:
        'A simple formula for the volatility smile, with rules that rule out static arbitrage.',
      why: 'SVI is how many desks draw the implied volatility smile.',
      ideas: [
        {
          big: 'Work in total implied variance.',
          math: 'w(k, T) = σ_BS(k, T)² · T',
        },
        {
          big: 'Raw SVI: five numbers draw a whole smile.',
          math: 'w(k) = a + b·(ρ(k − m) + √((k − m)² + σ²))',
        },
        {
          big: 'No calendar arbitrage: total variance never falls with maturity.',
          math: '∂w/∂T ≥ 0',
        },
        {
          big: 'No butterfly arbitrage: the implied density stays positive.',
        },
        {
          big: 'Surface SVI (SSVI) gives easy sufficient conditions.',
          math: 'θφ(θ)(1 + |ρ|) < 4   and   θφ(θ)²(1 + |ρ|) ≤ 4',
        },
      ],
      checks: [
        {
          prompt: 'Implied vol 20% at a 3-month maturity (T = 0.25). Total implied variance w?',
          answer: 0.01,
          shown: '0.01',
          why: 'w = 0.2² × 0.25 = 0.04 × 0.25 = 0.01.',
        },
        {
          prompt: 'Raw SVI with a = 0.01, b = 0.1, σ = 0.2. What is w at k = m?',
          answer: 0.03,
          shown: '0.03',
          why: 'At k = m the ρ term is 0 and the root is σ, so w = 0.01 + 0.1 × 0.2 = 0.03.',
        },
      ],
    },
  },
  {
    id: 'story-of-garch',
    title: 'The story of GARCH: a personal odyssey',
    authors: 'Tim Bollerslev',
    year: 2022,
    venue: 'Journal of Econometrics',
    kind: 'paper',
    topic: 'volatility',
    level: 1,
    breakdown: {
      oneLine: 'How the GARCH volatility model was born, and why it is still everywhere.',
      why: 'Volatility clusters. GARCH is the first model every quant fits to it.',
      ideas: [
        { big: 'Calm days follow calm days. Wild days follow wild days.' },
        {
          big: 'GARCH(1,1): today’s variance from yesterday’s shock and yesterday’s variance.',
          math: 'σ²ₜ = ω + α·ε²ₜ₋₁ + β·σ²ₜ₋₁',
        },
        {
          big: 'α + β is persistence. Below 1, shocks fade.',
          math: 'long-run variance = ω / (1 − α − β)',
        },
        {
          big: 'Today, intraday data give realised volatility to check it against.',
        },
      ],
      checks: [
        {
          prompt:
            'ω = 0.000002, α = 0.08, β = 0.90. What is the long-run daily volatility (as a percent)?',
          answer: 0.01,
          shown: '1%',
          why: 'Variance = 0.000002 / 0.02 = 0.0001. Volatility = √0.0001 = 1% a day.',
        },
        {
          prompt: 'With α + β = 0.98, after how many days has a shock’s effect halved (1 d.p.)?',
          answer: 34.3,
          shown: '34.3',
          abs: 0.3,
          why: 'Solve 0.98ⁿ = 0.5: n = ln 0.5 / ln 0.98 ≈ 34.3 days.',
        },
      ],
    },
  },
  {
    id: 'bilokon-nash',
    title:
      'Option pricing as a dynamic Nash equilibrium: a game-theoretic derivation of Black–Scholes',
    authors: 'Paul Bilokon',
    year: 2025,
    venue: 'Preprint',
    kind: 'paper',
    topic: 'pricing',
    level: 2,
    breakdown: {
      oneLine: 'Black–Scholes falls out of a zero-sum game between a hedger and Nature.',
      why: 'A fresh way to see why the risk-neutral price is the only fair one.',
      ideas: [
        { big: 'One step: the stock goes to u·S or d·S.' },
        {
          big: 'The hedger holds Δ shares and B in cash to copy the option.',
          math: 'Δ = (V_u − V_d) / (S(u − d))',
        },
        {
          big: 'Nature’s equilibrium mix of up and down is the risk-neutral probability.',
          math: 'q = (R − d) / (u − d)',
        },
        {
          big: 'Price = discounted expectation under q.',
          math: 'V = (q·V_u + (1 − q)·V_d) / R',
          small: 'In continuous time the same game gives the Black–Scholes equation.',
        },
      ],
      checks: [
        {
          prompt: 'S = 100, u = 1.2, d = 0.8, R = 1 (no interest). Risk-neutral q?',
          answer: 0.5,
          shown: '0.5',
          why: 'q = (1 − 0.8) / (1.2 − 0.8) = 0.2 / 0.4 = 0.5.',
        },
        {
          prompt: 'Same tree. Price of a call struck at 100?',
          answer: 10,
          shown: '10',
          why: 'Payoffs 20 and 0. V = (0.5 × 20 + 0.5 × 0) / 1 = 10.',
        },
      ],
      tryIt: { label: 'Expected value puzzles', to: '/desk/puzzles?topic=expectation' },
    },
  },
  {
    id: 'deep-lob-forecasting',
    title: 'Deep limit order book forecasting: a microstructural guide',
    authors: 'Antonio Briola, Silvia Bartolucci, Tomaso Aste',
    year: 2024,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'ml',
    level: 2,
    url: arxiv('2403.09267'),
    breakdown: {
      oneLine:
        'Deep nets can forecast mid-price moves, but good accuracy is not the same as a tradeable signal.',
      why: 'The trap every ML-for-trading project falls into, measured properly.',
      ideas: [
        { big: 'Task: predict whether the mid-price goes up, down or stays.' },
        {
          big: 'How predictable a stock is depends on its microstructure.',
          small: 'Tick size and queue depth matter more than the model.',
        },
        {
          big: 'Classification scores can look great and still lose money.',
          small: 'You pay the spread to act on a forecast.',
        },
        {
          big: 'Judge a model by trades it gets right, not labels it gets right.',
          small: 'The authors release LOBFrame, open code to test this.',
        },
      ],
      checks: [
        {
          prompt:
            'Your model calls 1-tick mid moves right 60% of the time. Acting costs the full 2-tick spread. Expected P&L per trade, in ticks?',
          answer: -1.8,
          shown: '−1.8',
          abs: 0.001,
          why: 'Edge = 0.6 × 1 − 0.4 × 1 = 0.2 ticks. Minus 2 ticks of spread = −1.8.',
        },
        {
          prompt:
            'Now mid moves are 3 ticks and acting still costs 2. What hit rate breaks even (3 d.p.)?',
          answer: 5 / 6,
          shown: '0.833',
          abs: 0.002,
          why: 'Edge = 3 × (2p − 1). Set it to 2: p = 5/6 ≈ 0.833. Big moves on a tight book are where forecasts pay.',
        },
      ],
    },
  },
  // Reading list: breakdowns to come.
  {
    id: 'cont-degond-xuan',
    title: 'A mathematical framework for modelling order book dynamics',
    authors: 'Rama Cont, Pierre Degond, Lifan Xuan',
    year: 2023,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'microstructure',
    level: 3,
    url: arxiv('2302.01169'),
  },
  {
    id: 'jax-lob',
    title:
      'JAX-LOB: a GPU-accelerated limit order book simulator for large-scale reinforcement learning',
    authors: 'Sascha Frey, Kang Li, Peer Nagy, et al.',
    year: 2023,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'ml',
    level: 2,
    url: arxiv('2308.13289'),
  },
  {
    id: 'optimal-hf-mm',
    title: 'Optimal high-frequency market making',
    authors: 'Takahiro Fushimi, Christian González Rojas, Molly Herman',
    year: 2018,
    venue: 'Stanford project report',
    kind: 'paper',
    topic: 'microstructure',
    level: 1,
  },
  {
    id: 'neural-hmm-order-flow',
    title:
      'Neural hidden Markov model with adaptive granularity attention for high-frequency order flow',
    authors: 'Tianzuo Hu',
    year: 2026,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'ml',
    level: 3,
    url: arxiv('2603.20456'),
  },
  {
    id: 'alphacrafter',
    title:
      'AlphaCrafter: a full-stack multi-agent framework for cross-sectional quantitative trading',
    authors: 'Yishuo Yuan, Jiayi Sheng, Sirui Zeng, Jiaqi Wang, Jiaheng Liu',
    year: 2026,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'ml',
    level: 2,
    url: arxiv('2605.05580'),
  },
  {
    id: 'hf-options-trading',
    title: 'High-frequency options trading with portfolio optimization',
    authors: 'Sid Bhatia',
    year: 2024,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'pricing',
    level: 1,
    url: arxiv('2408.08866'),
  },
  {
    id: 'roper-arb-free',
    title: 'Arbitrage free implied volatility surfaces',
    authors: 'Michael Roper',
    year: 2010,
    venue: 'Working paper',
    kind: 'paper',
    topic: 'volatility',
    level: 3,
  },
  {
    id: 'deep-local-vol',
    title: 'Deep local volatility',
    authors: 'Marc Chataigner, Stéphane Crépey, Matthew Dixon',
    year: 2020,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'volatility',
    level: 3,
    url: arxiv('2007.10462'),
  },
  {
    id: 'nn-implied-vol',
    title: 'A neural network approach to understanding implied volatility movements',
    authors: 'Jay Cao, Jacky Chen, John Hull',
    year: 2019,
    venue: 'Working paper',
    kind: 'paper',
    topic: 'volatility',
    level: 2,
  },
  {
    id: 'gan-iv-surface',
    title:
      'GAN-enhanced implied volatility surface reconstruction for option pricing error mitigation',
    authors: 'Yao Ge, Ying Wang, Jingyi Liu, Jiyuan Wang',
    year: 2025,
    venue: 'IEEE Access',
    kind: 'paper',
    topic: 'volatility',
    level: 2,
    url: doi('10.1109/ACCESS.2025.3619553'),
  },
  {
    id: 'conic-option-pricing',
    title: 'Conic option pricing',
    authors: 'Dilip B. Madan (with Wim Schoutens)',
    year: 2017,
    venue: 'Conference talk',
    kind: 'paper',
    topic: 'pricing',
    level: 3,
  },
  {
    id: 'fractional-diffusion',
    title: 'Fractional diffusion models of option prices in markets with jumps',
    authors: 'Álvaro Cartea, Diego del-Castillo-Negrete',
    year: 2007,
    venue: 'Physica A',
    kind: 'paper',
    topic: 'pricing',
    level: 3,
  },
  {
    id: 'illiquid-fractional',
    title: 'Option pricing in illiquid markets: a fractional jump–diffusion approach',
    authors: 'Donatien Hainaut, Nikolai Leonenko',
    year: 2021,
    venue: 'Journal of Computational and Applied Mathematics',
    kind: 'paper',
    topic: 'pricing',
    level: 3,
  },
  {
    id: 'inverse-vol-fractional',
    title:
      'An inverse problem for calibrating the volatility in a time-fractional jump-diffusion model',
    authors: 'Wenxiu Gong, Yesen Sun, Lu Yang',
    year: 2027,
    venue: 'Journal of Computational and Applied Mathematics',
    kind: 'paper',
    topic: 'volatility',
    level: 3,
  },
  {
    id: 'mot-robust-hedging',
    title: 'Martingale optimal transport and robust hedging in continuous time',
    authors: 'Yan Dolinsky, H. Mete Soner',
    year: 2014,
    venue: 'Probability Theory and Related Fields',
    kind: 'paper',
    topic: 'stochastic',
    level: 3,
    url: doi('10.1007/s00440-013-0531-y'),
  },
  {
    id: 'deeponet',
    title:
      'DeepONet: learning nonlinear operators via the universal approximation theorem of operators',
    authors: 'Lu Lu, Pengzhan Jin, George Em Karniadakis',
    year: 2019,
    venue: 'arXiv preprint',
    kind: 'paper',
    topic: 'ml',
    level: 3,
    url: arxiv('1910.03193'),
  },
  {
    id: 'vuletic-thesis',
    title: 'Multi-asset financial markets: mathematical modelling and data-driven approaches',
    authors: 'Milena Vuletić',
    year: 2025,
    venue: 'DPhil thesis, University of Oxford',
    kind: 'paper',
    topic: 'ml',
    level: 3,
  },
  // Books
  {
    id: 'hull-ofod',
    title: 'Options, Futures, and Other Derivatives',
    authors: 'John C. Hull',
    year: 2021,
    venue: '11th edition',
    kind: 'book',
    topic: 'pricing',
    level: 1,
  },
  {
    id: 'evans-sde',
    title: 'An Introduction to Stochastic Differential Equations',
    authors: 'Lawrence C. Evans',
    year: 2004,
    venue: 'Lecture notes, version 1.2',
    kind: 'book',
    topic: 'stochastic',
    level: 2,
  },
  {
    id: 'oosterlee-grzelak',
    title: 'Mathematical Modeling and Computation in Finance',
    authors: 'Cornelis W. Oosterlee, Lech A. Grzelak',
    year: 2019,
    kind: 'book',
    topic: 'pricing',
    level: 2,
  },
  {
    id: 'krause-microstructure',
    title: 'An Introduction to Market Microstructure Theory',
    authors: 'Andreas Krause',
    year: 2005,
    venue: 'Lecture notes',
    kind: 'book',
    topic: 'microstructure',
    level: 1,
  },
  {
    id: 'aldridge-hft',
    title:
      'High-Frequency Trading: A Practical Guide to Algorithmic Strategies and Trading Systems',
    authors: 'Irene Aldridge',
    year: 2009,
    kind: 'book',
    topic: 'microstructure',
    level: 1,
  },
  {
    id: 'hilpisch-pyalgo',
    title: 'Python for Algorithmic Trading',
    authors: 'Yves Hilpisch',
    year: 2020,
    kind: 'book',
    topic: 'ml',
    level: 1,
  },
  {
    id: 'donadio-hft-systems',
    title: 'Developing High-Frequency Trading Systems',
    authors: 'Sebastien Donadio, Sourav Ghosh, Romain Rossier',
    year: 2022,
    kind: 'book',
    topic: 'microstructure',
    level: 1,
  },
];

export function paperById(id: string | undefined): Paper | undefined {
  return PAPERS.find((p) => p.id === id);
}

export const BREAKDOWNS = PAPERS.filter((p) => p.breakdown);

/**
 * A check is right within its own `abs` when it has one (so 100 is not 99.2), otherwise within
 * 1.5% like the Desk puzzles.
 */
export function checkRight(raw: string, c: Pick<Check, 'answer' | 'abs'>): boolean {
  const v = parseAnswer(raw);
  if (!Number.isFinite(v)) return false;
  const tol = c.abs ?? (Number.isInteger(c.answer) ? 1e-9 : Math.abs(c.answer) * 0.015);
  return Math.abs(v - c.answer) <= tol + 1e-12;
}
