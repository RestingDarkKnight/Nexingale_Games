/** Measure Theory and Stochastic Calculus, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'rigour/measures': {
    intro:
      'Measure theory says exactly which sets can have a probability and how those probabilities add. This lesson defines sigma-algebras and probability measures, proves continuity of probability, and shows why an event of probability zero can still occur.',
    heads: {
      'Chances of limits': 'Continuity of probability',
      'Example: chance zero, and still possible': 'Example: events of probability zero',
      'Example: one number holds every coin toss':
        'Example: infinitely many tosses from one uniform number',
    },
    summary: [
      t`A sigma-algebra contains $\Omega$ and is closed under complements and countable unions.`,
      t`A probability measure is countably additive on disjoint events, with $P(\Omega)=1$.`,
      t`If $A_1\subset A_2\subset\dots$, then $P(\bigcup A_n)=\lim P(A_n)$.`,
      'An event of probability one is called almost sure. It need not be certain.',
    ],
    checks: [
      q(
        t`$\Omega=\{1,2,3,4\}$. What is the smallest sigma-algebra that contains $\{1\}$?`,
        [
          t`$\{\varnothing,\{1\},\{2,3,4\},\Omega\}$`,
          t`$\{\varnothing,\{1\},\Omega\}$`,
          'All 16 subsets',
          t`$\{\{1\}\}$`,
        ],
        t`It must hold the complement $\{2,3,4\}$, the empty set and $\Omega$, and nothing else is forced.`,
      ),
      q(
        t`$U$ is uniform on $[0,1]$. What is the probability that $U$ is a fraction?`,
        ['0', t`$\tfrac12$`, '1', 'It is undefined'],
        'The fractions are countable, so the probability is a countable sum of zeros.',
      ),
      q(
        'Why does the definition stop at countable unions?',
        [
          'Otherwise every interval would have probability zero',
          'Because infinite sets do not exist',
          'To make computation faster',
        ],
        'An interval is an uncountable union of single points, and each point has probability zero.',
      ),
    ],
  },
  'rigour/integral': {
    intro:
      'Expectation is defined as a Lebesgue integral, which treats discrete, continuous and mixed variables alike. This lesson gives the definition, the three convergence theorems, and an example where a limit and an expectation cannot be exchanged.',
    heads: {
      'May the limit go inside?': 'Exchanging limit and expectation',
      'Example: a limit that leaks': 'Example: a limit that cannot be exchanged',
      'Delta by moving a derivative inside': 'Delta by differentiating under the expectation',
    },
    swaps: [
      [
        'The doubling strategy of topic 6.5',
        'The doubling strategy of the lesson “Optional Stopping and Optimal Stopping”',
      ],
    ],
    summary: [
      t`For $X\ge0$, $\E X$ is the supremum of $\E Y$ over simple variables $Y\le X$.`,
      t`Monotone convergence: for $0\le X_1\le X_2\le\dots$, the limit may go inside.`,
      t`Dominated convergence: it may also go inside if $|X_n|\le Y$ with $\E Y$ finite.`,
      t`Fatou: for $X_n\ge0$, $\E[\liminf X_n]\le\liminf\E X_n$.`,
    ],
    checks: [
      q(
        t`$X_n=n$ when $U<\tfrac1n$ and $0$ otherwise. What are $\lim\E X_n$ and $\E[\lim X_n]$?`,
        ['1 and 0', '0 and 0', '1 and 1', '0 and 1'],
        t`Each mean is $n\cdot\tfrac1n=1$, but for almost every $U$ the sequence ends at $0$.`,
      ),
      q(
        'Why does dominated convergence not apply to that example?',
        [
          t`No single variable with finite mean bounds all the $X_n$`,
          t`The $X_n$ do not converge`,
          t`The $X_n$ are not random variables`,
        ],
        t`The smallest bound is about $1/U$, whose mean is infinite.`,
      ),
      q(
        t`Which theorem applies to $\sum_kX_k$ when all $X_k\ge0$?`,
        ['Monotone convergence', 'Dominated convergence only', 'None'],
        t`The partial sums increase, so $\E\sum X_k=\sum\E X_k$.`,
      ),
    ],
  },
  'rigour/information': {
    intro:
      'A filtration records what is known at each time. This lesson defines filtrations and adapted processes, gives the general definition of conditional expectation, proves the tower property, and explains look-ahead bias in backtests.',
    heads: {
      'Filtration, adapted': 'Filtrations and adapted processes',
      'Example: three tosses': 'Example: the filtration of three coin tosses',
      'Conditional expectation, in full': 'Conditional expectation given a sigma-algebra',
      'The tower rule, proved in general': 'Proof of the tower property',
      'The most common bug in backtests': 'Look-ahead bias',
    },
    swaps: [['as in topic 3.2', 'as in the lesson “Minimum Mean Squared Error Prediction”']],
    summary: [
      'A filtration is an increasing family of sigma-algebras: information is never lost.',
      t`A process is adapted if its value at time $n$ is known from $\mathcal F_n$.`,
      t`$\E[X\mid\mathcal G]$ is $\mathcal G$-measurable and has the same average as $X$ over every set in $\mathcal G$.`,
      t`Tower: if $\mathcal H\subseteq\mathcal G$, then $\E[\E[X\mid\mathcal G]\mid\mathcal H]=\E[X\mid\mathcal H]$.`,
    ],
    checks: [
      q(
        t`A coin is tossed three times. How many events does $\mathcal F_1$, the information after the first toss, contain?`,
        ['4', '2', '8', '256'],
        t`It has two blocks, so $2^2=4$ events: nothing, “first is H”, “first is T” and everything.`,
      ),
      q(
        'A backtest scales each price by the average of the whole sample. What is wrong?',
        [
          'The strategy is not adapted',
          'The strategy is not a martingale',
          'Nothing, if the sample is long',
        ],
        'The full-sample average uses future prices, which are not known at the time of the trade.',
      ),
      q(
        t`$X$ is already $\mathcal G$-measurable. What is $\E[X\mid\mathcal G]$?`,
        [t`$X$`, t`$\E X$`, '0'],
        t`It uses only known information and matches $X$ on every set.`,
      ),
    ],
  },
  'rigour/change-of-measure': {
    intro:
      'Changing the measure keeps the outcomes and changes their probabilities. This lesson defines the Radon–Nikodym derivative, uses it to price an option on a one-step tree, and shows how reweighting shifts the mean of a normal.',
    heads: {
      'Radon and Nikodym': 'The Radon–Nikodym theorem',
      'Example: one step of a price': 'Example: a one-step price model',
      'Moving a normal by reweighting': 'Shifting the mean of a normal',
      'Two currencies, two fair measures': 'Risk-neutral measures in two currencies',
    },
    swaps: [
      [
        'Siegel’s puzzle in topic 4.1',
        'Siegel’s puzzle in the lesson “Jensen’s Inequality and Chernoff Bounds”',
      ],
    ],
    summary: [
      t`If $Z\ge0$ and $\E Z=1$, then $\tilde P(A)=\E[Z\mathbf1_A]$ is a probability measure.`,
      t`$\tilde{\E}[X]=\E[ZX]$, where $Z=d\tilde P/dP$.`,
      'Equivalent measures agree on which events are impossible.',
      t`The weight $e^{-\theta X-\theta^2/2}$ turns $N(0,1)$ into $N(-\theta,1)$.`,
    ],
    checks: [
      q(
        t`A share at $100$ goes to $110$ with real probability $0.6$ or to $95$. Rates are zero. What is the risk-neutral probability of the rise?`,
        [t`$\tfrac13$`, '0.6', t`$\tfrac12$`, t`$\tfrac23$`],
        t`$110q+95(1-q)=100$ gives $q=5/15$.`,
      ),
      q(
        t`In that example, what is $Z$ on the rise?`,
        ['0.556', '1.8', '0.333', '1.667'],
        t`$Z=q/p=0.333/0.6=0.556$.`,
      ),
      q(
        'What does a change to an equivalent measure leave unchanged?',
        [
          'Which events have probability zero',
          'The mean of each variable',
          'The probability of each event',
        ],
        'All positive probabilities may change, but none may become zero.',
      ),
    ],
  },
  'rigour/zero-one': {
    intro:
      'For independent events, the probability that infinitely many of them occur is either zero or one. This lesson proves both Borel–Cantelli lemmas and states Kolmogorov’s zero–one law.',
    heads: {
      'Both Borel–Cantelli lemmas': 'Proof of the Borel–Cantelli lemmas',
      'Example: the longest run of heads': 'Example: the longest run of heads',
      'Kolmogorov’s zero-one law': 'Kolmogorov’s zero–one law',
      'Example: a random series': 'Example: the harmonic series with random signs',
    },
    summary: [
      t`First lemma: if $\sum P(A_n)$ is finite, then almost surely only finitely many $A_n$ occur.`,
      t`Second lemma: if the $A_n$ are independent and $\sum P(A_n)=\infty$, infinitely many occur almost surely.`,
      'The first lemma needs no independence. The second does.',
      t`An event that depends only on the far tail of independent variables has probability $0$ or $1$.`,
    ],
    checks: [
      q(
        t`Independent events have $P(A_n)=\tfrac1n$. How many occur?`,
        [
          'Infinitely many, almost surely',
          'Finitely many, almost surely',
          'Infinitely many with probability one half',
        ],
        t`$\sum\tfrac1n=\infty$ and the events are independent.`,
      ),
      q(
        'Which lemma needs independence?',
        ['The second', 'The first', 'Both', 'Neither'],
        t`If all $A_n$ are the same event of probability $\tfrac12$, the sum is infinite, yet infinitely many occur only with probability $\tfrac12$.`,
      ),
      q(
        'A fair coin is tossed about a million times. How long is the longest run of heads likely to be?',
        ['About 20', 'About 1000', 'About 6', 'About 500,000'],
        t`$\log_2(10^6)=19.9$.`,
      ),
    ],
  },
  'rigour/iterated-logarithm': {
    intro:
      'The law of the iterated logarithm gives the exact size of the largest fluctuations of a random walk. This lesson explains where the double logarithm comes from and why repeated testing of the same data leads to false discoveries.',
    heads: {
      'Why ln ln?': 'Where the double logarithm comes from',
      'Peeking at a test': 'Repeated significance testing',
    },
    summary: [
      t`Almost surely $\limsup S_n/\sqrt{2n\ln\ln n}=1$ and $\liminf=-1$.`,
      t`Three scales: $S_n/n\to0$, $S_n/\sqrt n$ has a normal limit, and $\sqrt{2n\ln\ln n}$ bounds the path.`,
      t`$S_n/\sqrt n$ exceeds any fixed level infinitely often.`,
      'A test applied after every observation will eventually reject a true hypothesis.',
    ],
    checks: [
      q(
        t`You test a fair coin at the $5\%$ level after every toss and stop at the first rejection. If you never give up, how often do you reject?`,
        ['Always, almost surely', '5% of the time', 'Never'],
        t`$S_n/\sqrt n$ crosses $1.96$ at some time with probability one.`,
      ),
      q(
        'Which normalisation gives a non-trivial limit in distribution?',
        [t`$S_n/\sqrt n$`, t`$S_n/n$`, t`$S_n/\sqrt{2n\ln\ln n}$`],
        t`It tends to $N(0,1)$. The other two tend to zero in probability.`,
      ),
      q(
        t`How can you keep a valid $5\%$ level?`,
        [
          'Fix the sample size before looking, or use a sequential test',
          'Look more often',
          'Stop as soon as the result is significant',
        ],
        t`Methods for repeated looks use wider limits so that the total error stays at $5\%$.`,
      ),
    ],
  },
  'ito/brownian-motion': {
    intro:
      'Brownian motion is the limit of random walks with ever smaller and faster steps. This lesson derives the scaling of the steps, defines the process, and lists the properties used throughout option pricing.',
    heads: {
      'How small must the steps be?': 'Brownian motion as a limit of random walks',
      'What follows at once': 'Properties of Brownian motion',
      'Example: two times, one path': 'Example: correlation between two times',
      'Example: on the desk, scaling risk': 'Example: the square-root-of-time rule',
    },
    summary: [
      t`$W_0=0$, paths are continuous, and $W_t-W_s\sim N(0,t-s)$ independently of the past.`,
      t`$\operatorname{Cov}(W_s,W_t)=\min(s,t)$.`,
      t`$W_t$, $W_t^2-t$ and $e^{\theta W_t-\theta^2t/2}$ are martingales.`,
      'The paths are continuous but have no derivative at any point.',
    ],
    checks: [
      q(
        t`What is the distribution of $W_9-W_5$?`,
        [t`$N(0,4)$`, t`$N(0,2)$`, t`$N(0,14)$`, t`$N(4,4)$`],
        t`The variance is the length of the interval, $9-5$.`,
      ),
      q(t`What is $\operatorname{Cov}(W_2,W_7)$?`, ['2', '7', '14', '5'], t`It is $\min(2,7)$.`),
      q(
        t`A one-day risk figure is ₹10 lakh. Under the square-root rule, what is it for $4$ days?`,
        ['₹20 lakh', '₹40 lakh', '₹10 lakh', '₹16 lakh'],
        t`$\sqrt4\times10=20$, assuming independent days of equal volatility.`,
      ),
    ],
  },
  'ito/running-maximum': {
    intro:
      'Barrier options, stop orders and default models depend on the maximum of a path. This lesson uses reflection to find the distribution of the running maximum of a Brownian motion and of the first time it reaches a level.',
    heads: {
      Reflection: 'The reflection principle',
      'With drift': 'The maximum with drift',
      'Example: on the desk, will the stop be hit?': 'Example: the probability of hitting a stop',
      'Example: the largest loss from a peak': 'Example: the largest loss below the start',
    },
    swaps: [['in topic 8.6', 'in the lesson “Girsanov’s Theorem”']],
    summary: [
      t`$\{\tau_a\le t\}=\{M_t\ge a\}$: the maximum and the hitting time carry the same information.`,
      t`Without drift, $P(M_t\ge a)=2P(W_t\ge a)$, so $M_t$ has the law of $|W_t|$.`,
      t`Every level is reached almost surely, but $\E\tau_a=\infty$.`,
      t`With drift $\mu<0$, the all-time maximum is exponential with rate $2|\mu|/\sigma^2$.`,
    ],
    checks: [
      q(
        t`$P(W_1\ge1)=0.159$. What is $P(\max_{t\le1}W_t\ge1)$?`,
        ['0.317', '0.159', '0.08', '0.841'],
        'Reflection doubles it.',
      ),
      q(
        t`A strategy has yearly drift $\mu=5\%$ and volatility $\sigma=10\%$. What is the probability that it is ever $10\%$ below its start?`,
        ['37%', '5%', '16%', '100%'],
        t`$e^{-2\mu a/\sigma^2}=e^{-2(0.05)(0.1)/0.01}=e^{-1}$.`,
      ),
      q(
        t`What is the mean time for a driftless Brownian motion to reach level $a>0$?`,
        ['Infinite', t`$a^2$`, t`$a$`, t`$2a$`],
        t`The density of $\tau_a$ falls like $t^{-3/2}$, which is too slow for a finite mean.`,
      ),
    ],
  },
  'ito/quadratic-variation': {
    intro:
      'Quadratic variation is the limit of the sum of squared increments. It is zero for a smooth path and equal to the elapsed time for Brownian motion. This lesson proves both and uses the result to measure volatility and detect jumps.',
    heads: {
      'For a smooth path, and for a Brownian one':
        'Quadratic variation of smooth and Brownian paths',
      'The multiplication table': 'Itô’s multiplication rules',
      'Example: the drift hides, the volatility does not':
        'Example: estimating volatility and drift',
      'Example: a jump': 'Example: quadratic variation with a jump',
      'On real data the limit breaks': 'Market noise at high frequency',
    },
    summary: [
      t`$[W]_T=T$, with no randomness left in the limit.`,
      t`The rules: $dW\,dW=dt$, $dW\,dt=0$ and $dt\,dt=0$.`,
      t`Frequent sampling reveals $\sigma^2$ but not the drift.`,
      'Bid–ask bounce adds to every squared return, so very fine sampling overstates volatility.',
    ],
    checks: [
      q(
        t`What is the quadratic variation of $3W_t$ over $[0,2]$?`,
        ['18', '6', '2', '9'],
        t`$\sigma^2T=9\times2$.`,
      ),
      q(
        t`What is the quadratic variation of $X_t=t^2$ over $[0,1]$?`,
        ['0', '1', t`$\tfrac13$`, '2'],
        'The path is smooth, so the sum of squares goes to zero.',
      ),
      q(
        t`A path has $\sigma^2T=0.04$ and one jump of size $0.1$. What is its quadratic variation?`,
        ['0.05', '0.04', '0.14', '0.01'],
        t`Add the squared jump: $0.04+0.01$.`,
      ),
    ],
  },
  'ito/ito-integral': {
    intro:
      'The Itô integral is the trading gain from a position that is chosen before each price move. This lesson defines it, derives its zero mean and the Itô isometry, and computes the integral of Brownian motion against itself.',
    heads: {
      'Mean zero, and a variance you can calculate': 'Zero mean and the Itô isometry',
      'The first integral: W against itself': 'Computing the integral of W dW',
      'It matters where you look': 'Itô and Stratonovich',
      'Example: a fixed plan': 'Example: a deterministic integrand',
      'Example: on the desk, buying what goes up': 'Example: a trend-following position',
    },
    summary: [
      t`$\int H\,dW$ is the limit of $\sum H_{t_i}(W_{t_{i+1}}-W_{t_i})$, with $H$ taken at the left end.`,
      t`It has mean zero and variance $\E\int H_t^2\,dt$.`,
      t`$\int_0^TW\,dW=\tfrac12(W_T^2-T)$.`,
      t`If $H$ is not random, the integral is normal.`,
    ],
    checks: [
      q(
        t`What is the variance of $\int_0^2 3\,dW$?`,
        ['18', '6', '9', '36'],
        t`$\int_0^29\,dt=18$.`,
      ),
      q(
        t`What is $\E\int_0^TW_t^2\,dW_t$?`,
        ['0', t`$T$`, t`$\tfrac{T^2}2$`, t`$T^3$`],
        'Every Itô integral with a square-integrable integrand has mean zero.',
      ),
      q(
        t`Why is $H$ taken at the left end of each interval?`,
        [
          'The position must be chosen before the price moves',
          'It makes the sum larger',
          'The limit is the same for any point',
        ],
        'Taking the right end would use the next price. For Brownian motion the choice changes the limit.',
      ),
    ],
  },
  'ito/itos-formula': {
    intro:
      'Itô’s lemma is the chain rule for functions of a stochastic process. It has an extra second-derivative term because squared increments do not vanish. This lesson derives it and works through ten examples.',
    heads: {
      'Itô’s formula from Taylor': 'Derivation from Taylor’s formula',
      'Itô’s formula, for an Itô process': 'Itô’s lemma for an Itô process',
      'Ten worked examples': 'Worked examples',
      'Examples 1 to 3: powers and exponentials': 'Examples 1 to 3: powers and exponentials',
      'Example 10: on the desk, a hedged option': 'Example 10: a delta-hedged option',
    },
    swaps: [
      ['This is the integral of the last section.', 'This is the integral of the last lesson.'],
      ['This solves the next topic’s equation.', 'This solves an equation of the next lesson.'],
    ],
    summary: [
      t`$df(W)=f'(W)\,dW+\tfrac12f''(W)\,dt$.`,
      t`For $dX=\mu\,dt+\sigma\,dW$: $df=f_t\,dt+f_x\,dX+\tfrac12\sigma^2f_{xx}\,dt$.`,
      t`Product rule: $d(XY)=X\,dY+Y\,dX+dX\,dY$.`,
      t`If $dS=\mu S\,dt+\sigma S\,dW$, then $d\ln S=(\mu-\tfrac12\sigma^2)\,dt+\sigma\,dW$.`,
    ],
    checks: [
      q(
        t`What is $d(W^4)$?`,
        [t`$4W^3\,dW+6W^2\,dt$`, t`$4W^3\,dW$`, t`$4W^3\,dW+12W^2\,dt$`, t`$4W^3\,dW+3W^2\,dt$`],
        t`$f'=4x^3$ and $\tfrac12f''=6x^2$.`,
      ),
      q(
        t`$dS=0.1S\,dt+0.2S\,dW$. What is the drift of $\ln S$?`,
        ['0.08', '0.1', '0.06', '0.12'],
        t`$\mu-\tfrac12\sigma^2=0.1-0.02$.`,
      ),
      q(
        t`Which process has no $dt$ term?`,
        [t`$W_t^2-t$`, t`$W_t^2$`, t`$e^{W_t}$`, t`$t\,W_t$`],
        t`$d(W^2)=2W\,dW+dt$, and subtracting $t$ removes the drift.`,
      ),
    ],
  },
  'ito/sdes': {
    intro:
      'A stochastic differential equation describes how a process moves over the next instant. This lesson solves geometric Brownian motion and the Ornstein–Uhlenbeck process, introduces the CIR process, and gives two numerical schemes.',
    heads: {
      'Geometric Brownian motion: shares': 'Geometric Brownian motion',
      'Ornstein–Uhlenbeck: a spring with noise': 'The Ornstein–Uhlenbeck process',
      'CIR: a spring that stays positive': 'The Cox–Ingersoll–Ross process',
      'Example: on the desk, a spread that comes back': 'Example: a mean-reverting spread',
      'Example: will the variance reach zero?': 'Example: checking the Feller condition',
      'When there is no formula: small steps': 'The Euler and Milstein schemes',
    },
    swaps: [['process of topic 5.7', 'process of the lesson “Autocorrelation and Stationarity”']],
    summary: [
      t`Geometric Brownian motion has the solution $S_0e^{(\mu-\sigma^2/2)t+\sigma W_t}$ and mean $S_0e^{\mu t}$.`,
      t`Ornstein–Uhlenbeck reverts to $\theta$ with half-life $\ln2/\kappa$ and long-run variance $\sigma^2/2\kappa$.`,
      t`CIR stays above zero when $2\kappa\theta\ge\xi^2$.`,
      t`Euler has path error of order $\sqrt h$. Milstein improves it to order $h$.`,
    ],
    checks: [
      q(
        t`An Ornstein–Uhlenbeck process has $\kappa=2$ a year. What is its half-life?`,
        ['About 0.35 years', '2 years', '0.5 years', '1.39 years'],
        t`$\ln2/2=0.347$.`,
      ),
      q(
        t`$dX=-X\,dt+2\,dW$. What is the long-run variance?`,
        ['2', '4', '1', 'Infinite'],
        t`$\sigma^2/(2\kappa)=4/2$.`,
      ),
      q(
        t`A CIR process has $\kappa=3$, $\theta=0.04$ and $\xi=0.4$. Does the Feller condition hold?`,
        [t`Yes, $0.24\ge0.16$`, t`No, $0.12<0.4$`, t`No, $0.24<0.4$`],
        t`Compare $2\kappa\theta=0.24$ with $\xi^2=0.16$.`,
      ),
    ],
  },
  'ito/girsanov': {
    intro:
      'Girsanov’s theorem changes the drift of a Brownian motion by changing the probability measure, and leaves the volatility as it is. This lesson proves it for a constant shift and uses it to reach the risk-neutral measure.',
    heads: {
      'Why it is true, for constant θ': 'Proof for constant θ',
      'Example: from the real world to the pricing world':
        'Example: the risk-neutral measure for a share',
      'The maximum of a walk with drift': 'The maximum of a Brownian motion with drift',
      'Example: counting in shares': 'Example: the share as numéraire',
    },
    swaps: [
      [
        'This is the formula of topic 8.1, and',
        'This is the formula of the lesson “Hitting Times and the Running Maximum”, and',
      ],
    ],
    summary: [
      t`With weight $Z_T=e^{-\theta W_T-\theta^2T/2}$, $\tilde W_t=W_t+\theta t$ is a Brownian motion under $\tilde P$.`,
      'The volatility does not change, because quadratic variation is a property of each path.',
      t`For a share, $\theta=(\mu-r)/\sigma$ gives drift $r$ under $\tilde P$.`,
      t`$N(d_2)$ is the risk-neutral probability of exercise. $N(d_1)$ is the same probability with the share as numéraire.`,
    ],
    checks: [
      q(
        t`$\mu=12\%$, $r=4\%$ and $\sigma=20\%$. Which $\theta$ gives the risk-neutral measure?`,
        ['0.4', '0.6', '0.08', '2.5'],
        t`$(0.12-0.04)/0.2=0.4$.`,
      ),
      q(
        'What happens to the volatility of a share under the risk-neutral measure?',
        ['It stays the same', 'It falls', t`It becomes $r$`],
        t`Equivalent measures agree on events of probability one, and the quadratic variation is $\sigma^2T$ with probability one.`,
      ),
      q(
        t`What is $\E[Z_T]$ under the original measure?`,
        ['1', '0', t`$e^{\theta^2T/2}$`, t`$\theta$`],
        t`$Z$ is a density, so its mean must be one.`,
      ),
    ],
  },
  'ito/feynman-kac': {
    intro:
      'The Feynman–Kac formula connects partial differential equations with expectations. This lesson proves it, solves two equations by averaging, and recovers the Black–Scholes equation from the risk-neutral price.',
    heads: {
      'Both directions with one idea': 'Proof of the formula',
      'Example: solve an equation by averaging': 'Example: solving a PDE by expectation',
      'Example: Black–Scholes, once more': 'Example: the Black–Scholes equation',
      'Example: on the desk, how long until the stop?': 'Example: mean exit time from an interval',
    },
    summary: [
      t`$u(t,x)=\E[e^{-r(T-t)}g(X_T)\mid X_t=x]$ solves $u_t+\mu u_x+\tfrac12\sigma^2u_{xx}-ru=0$.`,
      t`The proof: $e^{-rt}u(t,X_t)$ is a martingale, so its drift must vanish.`,
      'Grids suit one or two dimensions. Simulation suits many.',
      t`Mean exit times solve $\mu m'+\tfrac12\sigma^2m''=-1$ with zero at the boundary.`,
    ],
    checks: [
      q(
        t`Solve $u_t+\tfrac12u_{xx}=0$ with $u(T,x)=x$. What is $u(t,x)$?`,
        [t`$x$`, t`$x+(T-t)$`, t`$x^2$`, '0'],
        t`$\E[x+W_{T-t}]=x$.`,
      ),
      q(
        t`A driftless process with $\sigma=1$ starts midway between barriers $6$ apart. What is the mean time until it hits one?`,
        ['9', '6', '3', '36'],
        t`$x(b-x)/\sigma^2=3\times3$.`,
      ),
      q(
        t`In the pricing equation $u_t+rxu_x+\tfrac12\sigma^2x^2u_{xx}=ru$, where does the term $ru$ come from?`,
        ['Discounting', 'The drift of the share', 'Volatility'],
        t`It is produced by the factor $e^{-r(T-t)}$ in the expectation.`,
      ),
    ],
  },
  'ito/heat-equation': {
    intro:
      'The heat equation governs the spread of heat and the density of Brownian motion. This lesson derives it from a random walk, solves it with waves and with the normal density, and shows when a numerical grid is stable.',
    heads: {
      'Where it comes from': 'Derivation from a random walk',
      'Solving it with waves': 'Solution by Fourier modes',
      'What the solution tells you': 'Properties of the solution',
      'Example: a wall': 'Example: an absorbing barrier',
      'Example: on the desk, a grid that explodes': 'Example: stability of the explicit scheme',
      'Example: a bar with cold ends': 'Example: a bar with fixed end temperatures',
    },
    summary: [
      t`$u_t=\tfrac12u_{xx}$ with $u(0,x)=g(x)$ has the solution $u(t,x)=\E\,g(x+W_t)$.`,
      t`Short waves decay fastest: $\cos kx$ shrinks by $e^{-k^2t/2}$. That is why corners disappear at once.`,
      'The forward problem is stable. Running it backwards magnifies every small error.',
      t`The explicit scheme is stable only when $\Delta t\le\Delta x^2$.`,
    ],
    checks: [
      q(
        t`Compare how fast $\cos x$ and $\cos2x$ decay under $u_t=\tfrac12u_{xx}$.`,
        [
          'The second decays at four times the rate',
          'The second decays at twice the rate',
          'Both decay at the same rate',
        ],
        t`The rate is $k^2/2$.`,
      ),
      q(
        t`You halve $\Delta x$ in an explicit scheme at its stability limit. How many more time steps do you need?`,
        ['Four times as many', 'Twice as many', 'The same number'],
        t`$\Delta t\le\Delta x^2$, so the time step must be a quarter.`,
      ),
      q(
        t`What is the solution of $u_t=\tfrac12u_{xx}$ with $u(0,x)=x^2$?`,
        [t`$x^2+t$`, t`$x^2$`, t`$x^2-t$`, t`$x^2e^{-t/2}$`],
        t`$\E(x+W_t)^2=x^2+t$.`,
      ),
    ],
  },
  'ito/kolmogorov': {
    intro:
      'The density of a diffusion satisfies two partial differential equations, one in the starting point and one in the end point. This lesson derives the forward equation and uses it for stationary distributions and for Dupire’s formula.',
    heads: {
      'Example: where a spring settles': 'Example: the stationary Ornstein–Uhlenbeck density',
      'On the desk: volatility from all option prices': 'Dupire’s formula from call prices',
      'Example: a local volatility by hand': 'Example: computing a local volatility',
    },
    swaps: [['as in topic 8.5', 'as in the lesson “Stochastic Differential Equations”']],
    summary: [
      t`Backward equation: vary the start $(t,x)$ and hold the end fixed.`,
      t`Forward equation: vary the end $(T,y)$ and hold the start fixed. It is also called Fokker–Planck.`,
      t`Setting $p_T=0$ in the forward equation gives the stationary density.`,
      t`Dupire, with zero rates: $\sigma(T,K)^2=\dfrac{2C_T}{K^2C_{KK}}$.`,
    ],
    checks: [
      q(
        'You want the density of tomorrow’s price from today’s. Which equation do you solve?',
        ['The forward equation', 'The backward equation', 'Neither'],
        'It moves the end point forward from a known start.',
      ),
      q(
        t`What is the forward equation for $dX=\sigma\,dW$ with constant $\sigma$?`,
        [t`$p_T=\tfrac12\sigma^2p_{yy}$`, t`$p_T=-\sigma p_y$`, t`$p_T=\sigma^2p$`],
        'With no drift only the diffusion term is left, which is the heat equation.',
      ),
      q(
        t`Rates are zero, $K=100$, $C_T=4$ and $C_{KK}=0.02$. What is the local volatility?`,
        ['20%', '4%', '28%', '14%'],
        t`$\sigma^2=\tfrac{2\times4}{10{,}000\times0.02}=0.04$.`,
      ),
    ],
  },
};
