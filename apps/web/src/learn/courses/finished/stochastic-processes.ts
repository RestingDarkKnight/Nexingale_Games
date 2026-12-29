/** Stochastic Processes and Simulation, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'processes/random-walk': {
    intro:
      'The simple random walk adds independent steps of plus or minus one. It is the discrete model behind Brownian motion. This lesson derives its distribution, its typical distance from the start, and the arcsine law for the time spent in the lead.',
    heads: {
      'Where is it after n steps?': 'Distribution after n steps',
      'It always comes back, but do not wait for it': 'Recurrence',
      'Example: always ahead, or always behind': 'Example: the arcsine law',
    },
    summary: [
      t`$S_n$ has mean $0$ and variance $n$, so its typical distance from the start is $\sqrt n$.`,
      t`$P(S_n=b)=\binom{n}{(n+b)/2}2^{-n}$ when $n+b$ is even.`,
      'In one dimension the walk returns to zero with probability one, but the mean return time is infinite.',
      'By the arcsine law, long periods in the lead or behind are more likely than an even split.',
    ],
    checks: [
      q(
        t`A fair walk takes $400$ steps. What is the standard deviation of its position?`,
        ['20', '400', '200', '10'],
        t`The variance is $n=400$, so the deviation is $20$.`,
      ),
      q(
        t`What is $P(S_4=2)$?`,
        [t`$\tfrac14$`, t`$\tfrac38$`, t`$\tfrac1{16}$`, t`$\tfrac12$`],
        t`Three steps up and one down: $\binom43/16=4/16$.`,
      ),
      q(
        'Two equal players toss a fair coin many times. Which split of time in the lead is the most likely?',
        [
          'One player leads almost all the time',
          'Each leads about half of the time',
          'All splits are equally likely',
        ],
        t`The arcsine density is highest near $0$ and $1$ and lowest at one half.`,
      ),
    ],
  },
  'processes/first-passage': {
    intro:
      'This lesson finds the probability that a random walk touches a level, and the time it takes. The main tool is the reflection principle, which pairs each path that touches the level with its mirror image.',
    heads: {
      'Example: touch or finish': 'Example: touching a barrier and ending above it',
      'When does it first arrive?': 'Distribution of the first passage time',
      '“It will come back”': 'Certain return, infinite waiting time',
    },
    summary: [
      t`Reflection: paths that touch $a$ and end at $b\le a$ match one to one with paths that end at $2a-b$.`,
      t`For a long fair walk $P(\text{touch }a)\approx2P(\text{end above }a)$.`,
      t`The probability of a first arrival at step $n$ falls like $n^{-3/2}$.`,
      'Every level is reached with probability one, but the mean time to reach it is infinite.',
    ],
    checks: [
      q(
        t`A fair walk ends above a level with probability $10\%$. About how likely is it that it touches the level on the way?`,
        ['20%', '10%', '5%', '100%'],
        'Reflection doubles the probability of ending above.',
      ),
      q(
        t`A path touches level $5$ and ends at $2$. Where does its reflected path end?`,
        ['8', '−2', '7', '3'],
        t`$2a-b=10-2=8$.`,
      ),
      q(
        t`What is the mean time for a fair walk to first reach level $1$?`,
        ['Infinite', '1', '2', '4'],
        t`The walk reaches $1$ with probability one, but the tail $n^{-3/2}$ is too heavy for a finite mean.`,
      ),
    ],
  },
  'processes/markov-chain': {
    intro:
      'In a Markov chain the next state depends only on the present state. This lesson defines the transition matrix, derives the n-step probabilities as a matrix power, and finds the mean time to an event by conditioning on the first step.',
    heads: {
      'Two steps, then many': 'The Chapman–Kolmogorov equations',
      'Example: five years of a bond': 'Example: five-year default probability',
      'Condition on the first step': 'Mean time to absorption',
    },
    summary: [
      t`$p_{ij}$ is the probability of moving from $i$ to $j$. Each row of $P$ adds to one.`,
      t`The $n$-step probabilities are the entries of $P^n$, and $\pi_n=\pi_0P^n$.`,
      'Mean times to an event solve linear equations found by conditioning on the first step.',
      'A process can often be made Markov by adding more information to the state.',
    ],
    checks: [
      q(
        t`$P=\begin{pmatrix}0.9&0.1\\0.5&0.5\end{pmatrix}$. Starting in state $1$, what is the probability of state $1$ after two steps?`,
        ['0.86', '0.81', '0.9', '0.45'],
        t`$0.9\times0.9+0.1\times0.5=0.86$.`,
      ),
      q(
        t`A state is left with probability $0.2$ at each step. What is the mean number of steps spent there?`,
        ['5', '2', '0.8', '20'],
        t`$m=1+0.8m$, so $m=5$.`,
      ),
      q(
        'What does the Markov property say?',
        [
          'Given the present, the past does not help to predict the future',
          'The steps are independent of each other',
          'Every state is equally likely',
        ],
        'The next state may depend strongly on the present one. It must not depend on how the chain got there.',
      ),
    ],
  },
  'processes/long-run': {
    intro:
      'Under mild conditions a Markov chain forgets its starting state. This lesson finds the stationary distribution, states the convergence theorem, and uses it in reverse to build the Metropolis algorithm.',
    heads: {
      'Calm and wild': 'The two-state chain',
      'Example: volatility over the long run': 'Example: long-run volatility with two regimes',
      'Building a chain to order': 'Detailed balance and the Metropolis algorithm',
    },
    swaps: [
      [
        'the method promised in topic 5.6',
        'the method promised in the lesson “Bayes Estimators and Loss Functions”',
      ],
      ['in the rating table of the last section', 'in the rating table of the last lesson'],
    ],
    summary: [
      t`A stationary distribution satisfies $\pi P=\pi$.`,
      t`A finite, irreducible and aperiodic chain converges to its unique $\pi$ from any start.`,
      t`The mean time between visits to state $j$ is $1/\pi_j$.`,
      t`Metropolis needs only the ratios $\pi_j/\pi_i$, so it can sample from unnormalised distributions.`,
    ],
    checks: [
      q(
        t`A chain leaves state A with probability $0.1$ and returns from B with probability $0.3$. What is the long-run share of time in A?`,
        ['75%', '25%', '90%', '50%'],
        t`Balance: $0.1\pi_A=0.3\pi_B$, so $\pi_A=0.3/0.4$.`,
      ),
      q(
        t`A state has stationary probability $0.05$. What is the mean time between visits?`,
        ['20 steps', '5 steps', '0.05 steps', '95 steps'],
        t`It is $1/\pi_j=20$.`,
      ),
      q(
        'Metropolis proposes a move to a state that is half as likely as the present one. With what probability is it accepted?',
        [t`$\tfrac12$`, '1', t`$\tfrac14$`, '0'],
        t`The rule is $\min(1,\pi_j/\pi_i)=\tfrac12$. Moves to more likely states are always accepted.`,
      ),
    ],
  },
  'processes/poisson-process': {
    intro:
      'The Poisson process models arrivals that are independent and equally likely at every moment. This lesson describes it in three equivalent ways, shows how to merge and split it, and explains the waiting-time paradox.',
    heads: {
      'Three pictures of one thing': 'Three equivalent descriptions',
      'Merge and split': 'Superposition and thinning',
      'Example: who comes first?': 'Example: buy and sell arrivals',
      'Example: why is the bus always late?': 'Example: the waiting-time paradox',
      'Real trades come in bursts': 'Real order flow is clustered',
    },
    summary: [
      t`Counts in separate intervals are independent, and the count over length $\tau$ is Poisson($\lambda\tau$).`,
      t`The gaps between arrivals are independent exponentials with rate $\lambda$.`,
      'Independent processes merge by adding rates. Random marking splits one into independent processes.',
      'A random moment is more likely to fall in a long gap than in a short one.',
    ],
    checks: [
      q(
        t`Orders arrive as a Poisson process at $6$ an hour. What is the probability of none in the next $10$ minutes?`,
        ['37%', '0%', '17%', '63%'],
        t`The mean count is $6\times\tfrac16=1$, and $e^{-1}=0.37$.`,
      ),
      q(
        t`Buys arrive at rate $4$ and sells at rate $1$, independently. What is the probability that the next order is a buy?`,
        ['80%', '75%', '50%', '96%'],
        t`$\lambda_1/(\lambda_1+\lambda_2)=4/5$.`,
      ),
      q(
        t`In a Poisson process with a mean gap of $10$ minutes, no arrival has come for $8$ minutes. What is the mean remaining wait?`,
        ['10 minutes', '2 minutes', '18 minutes', '5 minutes'],
        'Exponential gaps have no memory.',
      ),
    ],
  },
  'processes/generator': {
    intro:
      'In continuous time a Markov chain is described by its jump rates. This lesson defines the generator matrix, derives the equations that turn rates into probabilities, and applies them to a queue at the best price.',
    heads: {
      'From rates to chances': 'The Kolmogorov equations and the matrix exponential',
      'Example: regimes with rates': 'Example: calm and volatile regimes',
      'A queue at the best price': 'The M/M/1 queue',
      'Birth and death': 'Stationary distribution of the queue',
    },
    summary: [
      t`Off-diagonal entries $g_{ij}$ are jump rates, and each row of $G$ adds to zero.`,
      t`$P'(t)=P(t)G$, with solution $P(t)=e^{Gt}$. A stationary $\pi$ solves $\pi G=0$.`,
      t`A queue with arrival rate $\lambda$ and service rate $\mu>\lambda$ has mean length $\tfrac{\lambda}{\mu-\lambda}$.`,
      t`Little’s law: $L=\lambda W$ for any stable queue.`,
    ],
    checks: [
      q(
        t`A chain leaves a state at rate $0.5$ a day. How long does it stay there on average?`,
        ['2 days', '0.5 days', '1 day', '5 days'],
        t`The time is exponential with mean $1/0.5=2$.`,
      ),
      q(
        t`Orders join a queue at rate $9$ and leave at rate $10$. What is the mean number in the queue?`,
        ['9', '0.9', '1', '90'],
        t`$\lambda/(\mu-\lambda)=9/1=9$.`,
      ),
      q(
        t`On average $12$ orders wait, and $3$ join each second. What is the mean time in the queue?`,
        ['4 seconds', '36 seconds', '0.25 seconds'],
        t`Little’s law: $W=L/\lambda=12/3$.`,
      ),
    ],
  },
  'processes/martingale': {
    intro:
      'A martingale is a process whose best forecast is its present value. This lesson defines it, gives three standard examples, and proves that no betting strategy can turn a fair game into a favourable one.',
    heads: {
      'Example: three martingales in one walk': 'Example: three martingales of the random walk',
      'No system beats a fair game': 'The martingale transform',
      'Prices as martingales': 'Discounted prices as martingales',
    },
    swaps: [
      [
        'Topics 7.4 and 10.3 prove it.',
        'The lessons “The Radon–Nikodym Theorem” and “The Fundamental Theorems of Asset Pricing” prove it.',
      ],
      ['in part 8', 'in the lesson “Construction and Properties of Brownian Motion”'],
    ],
    summary: [
      t`$M$ is a martingale if $\E[M_{n+1}\mid\mathcal F_n]=M_n$. Its mean never changes.`,
      t`For the fair walk, $S_n$ and $S_n^2-n$ are both martingales.`,
      t`With stakes chosen from past information, the total gain $\sum H_k(M_{k+1}-M_k)$ is again a martingale.`,
      'Under risk-neutral probabilities, discounted prices are martingales.',
    ],
    checks: [
      q(
        t`$M$ is a martingale with $M_0=50$. What is $\E[M_{100}]$?`,
        ['50', '5000', '0', 'It depends on the variance'],
        'By the tower property the mean stays at its starting value.',
      ),
      q(
        t`Which process is a martingale for a fair walk $S_n$?`,
        [t`$S_n^2-n$`, t`$S_n^2$`, t`$S_n+n$`, t`$|S_n|$`],
        t`$\E[S_{n+1}^2\mid\mathcal F_n]=S_n^2+1$, so subtracting $n$ balances it. $S_n^2$ and $|S_n|$ are submartingales.`,
      ),
      q(
        'A trader raises the stake after every loss in a fair game with a limited number of rounds. What changes?',
        [
          'The distribution of the result, not its mean',
          'The mean becomes positive',
          'The mean becomes negative',
        ],
        'Many small wins are paid for by a rare large loss. The expected gain remains zero.',
      ),
    ],
  },
  'processes/stopping': {
    intro:
      'The optional stopping theorem says when a fair game stays fair even if you choose the moment to stop. This lesson states its conditions and uses it to find the probability that a target is reached before a stop, and the mean time taken.',
    heads: {
      'Optional stopping': 'The optional stopping theorem',
      'Target or stop first?': 'Exit probabilities and mean exit time',
      'Example: with an edge': 'Example: a biased walk',
      'The doubling trap': 'Why the doubling strategy fails',
    },
    swaps: [['(topic 7.5)', '(the lesson “The Law of the Iterated Logarithm”)']],
    summary: [
      'A stopping time is decided using only what is known so far.',
      t`If the conditions hold, $\E[M_\tau]=M_0$.`,
      t`A fair walk from $0$ reaches $b$ before $-a$ with probability $\tfrac a{a+b}$, after $ab$ steps on average.`,
      t`Doob’s inequality: for a non-negative martingale, $P(\max M\ge c)\le M_0/c$.`,
    ],
    checks: [
      q(
        t`A fair walk has a target $6$ above and a stop $2$ below. What is the probability of reaching the target first?`,
        ['25%', '75%', '33%', '50%'],
        t`$a/(a+b)=2/8$.`,
      ),
      q(
        'In the same walk, what is the mean number of steps until it stops?',
        ['12', '8', '4', '36'],
        t`$ab=2\times6=12$.`,
      ),
      q(
        'Which of these is a stopping time?',
        [
          'The first day the price closes above 100',
          'The day of the highest price this year',
          'The day before the largest fall',
        ],
        'The other two can only be recognised afterwards.',
      ),
    ],
  },
  'processes/random-numbers': {
    intro:
      'Simulation starts from pseudorandom uniform numbers. This lesson describes a linear congruential generator, then converts uniform numbers to other distributions by the inverse method, by rejection and by the Box–Muller transform.',
    heads: {
      'Example: a tiny one by hand': 'Example: a small generator',
      'Bad numbers cost real money': 'Poor generators',
      'From even to anything': 'From uniform to other distributions',
      'The inverse method': 'The inverse transform method',
      'Box and Muller: two normals from two evens': 'The Box–Muller transform',
    },
    swaps: [['(topic 2.4)', '(the lesson “Change of Variables”)']],
    summary: [
      'A generator is deterministic: the same seed gives the same sequence.',
      t`Inverse transform: if $U$ is uniform, $F^{-1}(U)$ has CDF $F$.`,
      t`Rejection: draw from $g$ and accept with probability $f(x)/(c\,g(x))$. The acceptance rate is $1/c$.`,
      'Box–Muller turns two independent uniforms into two independent standard normals.',
    ],
    checks: [
      q(
        t`$U$ is uniform on $(0,1)$. Which formula gives an exponential with rate $2$?`,
        [t`$-\tfrac12\ln U$`, t`$-2\ln U$`, t`$e^{-2U}$`, t`$2U$`],
        t`Solve $1-e^{-2x}=u$, and note that $1-U$ is uniform too.`,
      ),
      q(
        t`A rejection sampler has $c=1.25$. What share of proposals is accepted?`,
        ['80%', '25%', '75%', '100%'],
        t`The acceptance rate is $1/c=0.8$.`,
      ),
      q(
        t`For the generator $x_{n+1}=(5x_n+3)\bmod16$ with $x_0=2$, what is $x_1$?`,
        ['13', '3', '10', '5'],
        t`$5\times2+3=13$, which is below $16$.`,
      ),
    ],
  },
  'processes/simulating-prices': {
    intro:
      'This lesson simulates geometric Brownian motion without approximation, prices an option by averaging discounted payoffs, and measures the Monte Carlo error. It also separates random error from bias.',
    heads: {
      'One step of a price': 'The exact simulation step',
      'The error of a Monte Carlo price': 'Standard error of a Monte Carlo price',
      'Two kinds of error': 'Random error and bias',
      'Example: the price of an average': 'Example: an Asian call',
    },
    swaps: [
      [
        '(topics 2.6 and 10.4)',
        '(the lessons “The Lognormal Model of Share Prices” and “Geometric Brownian Motion”)',
      ],
      ['(topic 3.4)', '(the lesson “The Multivariate Normal and Cholesky Factorisation”)'],
    ],
    summary: [
      t`Exact step: $S_{t+\Delta t}=S_te^{(r-\sigma^2/2)\Delta t+\sigma\sqrt{\Delta t}\,Z}$.`,
      t`The price is the average of discounted payoffs, with standard error $s/\sqrt N$.`,
      t`The error rate $1/\sqrt N$ does not depend on the number of assets.`,
      'More paths reduce random error. They do not reduce bias from coarse time steps.',
    ],
    checks: [
      q(
        t`$N=10{,}000$ discounted payoffs have standard deviation $15$. What is the standard error of the price?`,
        ['0.15', '1.5', '0.0015', '15'],
        t`$15/\sqrt{10{,}000}=0.15$.`,
      ),
      q(
        'A barrier option is monitored continuously, but the simulation checks the price once a day. You use more and more paths. What happens?',
        [
          'The estimate settles at a wrong value',
          'The estimate converges to the true price',
          'The estimate never settles',
        ],
        'Touches between the checks are missed. That is a bias, and only finer steps or a correction remove it.',
      ),
      q(
        t`Why is the drift of the log price $r-\tfrac12\sigma^2$ and not $r$?`,
        [
          t`So that the mean of the price grows at rate $r$`,
          'Because options lose value with time',
          'To keep the price positive',
        ],
        t`$\E e^{\sigma\sqrt t Z}=e^{\sigma^2t/2}$, and the correction cancels it.`,
      ),
    ],
  },
  'processes/less-noise': {
    intro:
      'Monte Carlo errors fall slowly, so it pays to reduce the variance of each draw. This lesson derives antithetic variates and control variates, and introduces importance sampling and quasi-random numbers.',
    heads: {
      'Mirror draws': 'Antithetic variates',
      'Example: price an average with an average': 'Example: a control variate for an Asian call',
    },
    summary: [
      t`Antithetic variates pair $Z$ with $-Z$. They help when the payoff is monotone in $Z$.`,
      'A control variate corrects the estimate with a quantity whose mean is known.',
      t`With correlation $\rho$, the best control variate leaves $1-\rho^2$ of the variance.`,
      'Importance sampling draws more often where the payoff is and corrects with the likelihood ratio.',
    ],
    checks: [
      q(
        t`A control variate has correlation $0.9$ with the payoff. How many times as many plain paths is it worth?`,
        ['About 5.3', 'About 10', 'About 1.9', 'About 0.9'],
        t`$1/(1-0.81)=5.26$.`,
      ),
      q(
        'For which payoff do antithetic variates give no benefit?',
        [t`One that is the same for $Z$ and $-Z$`, 'A call', 'A forward'],
        'Then both members of the pair give the same number, so the second adds nothing.',
      ),
      q(
        'What must be known about a control variate?',
        ['Its exact mean', 'Its exact distribution', 'Its correlation with every asset'],
        'The correction is the difference between its simulated and its known mean. The coefficient can be estimated from the same paths.',
      ),
    ],
  },
};
