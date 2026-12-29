/** Option Pricing and the Black–Scholes Model, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'pricing-options/one-step': {
    intro:
      'In the one-period binomial model a share moves to one of two prices. An option can then be replicated with shares and a loan, which fixes its price. This lesson derives the replicating portfolio and the risk-neutral probability.',
    heads: {
      'One-step tree': 'The one-period binomial model',
      'Copy the option': 'The replicating portfolio',
      'When is the tree free of free money?': 'The no-arbitrage condition',
      'Example: a call by hand': 'Example: pricing and hedging a call',
      'Example: but a rise is almost certain!': 'Example: why the real probability does not matter',
      'Example: on the desk, a wrong quote': 'Example: arbitrage from a mispriced call',
    },
    swaps: [['That is the rest of this part.', 'That is the rest of this course.']],
    summary: [
      t`The hedge ratio is $\Delta=\dfrac{V_u-V_d}{(u-d)S}$.`,
      t`The price is $\dfrac{qV_u+(1-q)V_d}R$ with $q=\dfrac{R-d}{u-d}$.`,
      t`There is no arbitrage exactly when $d<R<u$.`,
      'The real probability of a rise does not enter the price.',
    ],
    checks: [
      q(
        t`$u=1.1$, $d=0.9$ and $R=1$. What is the risk-neutral probability of a rise?`,
        ['0.5', '0.9', '0.1', 'It depends on the real probability'],
        t`$q=(1-0.9)/(1.1-0.9)=0.5$.`,
      ),
      q(
        t`$S=100$ moves to $110$ or $90$. How many shares replicate a call with strike $100$?`,
        ['0.5', '1', '0.1', '0.55'],
        t`The call pays $10$ or $0$, so $\Delta=10/20$.`,
      ),
      q(
        t`$R=1.05$, $u=1.04$ and $d=0.9$. What is wrong with this model?`,
        [
          'Cash always beats the share, so there is an arbitrage',
          'Nothing',
          'The option price would be negative',
        ],
        t`$R>u$: sell the share short, lend the money and make a riskless profit.`,
      ),
    ],
  },
  'pricing-options/many-steps': {
    intro:
      'A multi-period tree is a chain of one-period trees, solved backwards from expiry. This lesson prices European, path-dependent and American options this way, and introduces state prices.',
    heads: {
      'Example: two steps': 'Example: a two-period call',
      'Straight to the end': 'The price as a discounted risk-neutral mean',
      'Example: a payoff that remembers': 'Example: a lookback option',
      'Example: the right to stop early': 'Example: an American put',
    },
    swaps: [['in part 15', 'in the lesson “Reinforcement Learning”']],
    summary: [
      'Work backwards: at each node, discount the risk-neutral mean of the two later values.',
      t`For a European option $V_0=\dfrac1{R^n}\sum_k\binom nkq^k(1-q)^{n-k}V(S_0u^kd^{n-k})$.`,
      'Path-dependent payoffs need the paths, not only the final nodes.',
      'For an American option take the larger of the exercise value and the value of waiting at each node.',
    ],
    checks: [
      q(
        t`A two-period tree has $q=0.5$ and $R=1$. A payoff is $8$, $2$, $0$ after two, one and no rises. What is its price?`,
        ['3', '5', '3.33', '2.5'],
        t`$0.25(8)+0.5(2)+0.25(0)=3$.`,
      ),
      q(
        t`In a recombining tree with $n$ steps, how many different final prices are there?`,
        [t`$n+1$`, t`$2^n$`, t`$n$`, t`$n^2$`],
        t`The price depends only on the number of rises, from $0$ to $n$.`,
      ),
      q(
        t`At a node, exercising a put gives $15$ and waiting is worth $11.43$. What is the American value there?`,
        ['15', '11.43', '26.43', '13.2'],
        'The holder chooses the larger of the two.',
      ),
    ],
  },
  'pricing-options/tree-to-formula': {
    intro:
      'As the time steps of a binomial tree shrink, its price converges to the Black–Scholes formula. This lesson chooses the step size, proves the convergence with the central limit theorem, and measures the error.',
    heads: {
      'How large must a step be?': 'Calibrating the tree and taking the limit',
      'Example: how fast?': 'Example: speed of convergence',
      'Example: the equation is in the tree too':
        'Example: the Black–Scholes equation from the tree',
      'Example: on the desk, dividends': 'Example: a dividend yield in the tree',
    },
    summary: [
      t`Choose $u=e^{\sigma\sqrt h}$ and $d=1/u$ so that the variance of the log price is $\sigma^2$ per year.`,
      'By the central limit theorem the log price becomes normal, which gives the Black–Scholes formula.',
      t`The error falls like $1/n$ and alternates in sign between odd and even $n$.`,
      t`With a dividend yield, the risk-neutral growth rate falls from $r$ to $r-q$.`,
    ],
    checks: [
      q(
        t`$\sigma=20\%$ and each step is a quarter of a year. What is $u=e^{\sigma\sqrt h}$?`,
        ['1.105', '1.051', '1.2', '1.22'],
        t`$e^{0.2\times0.5}=e^{0.1}=1.105$.`,
      ),
      q(
        t`A $50$-step tree has an error of $0.04$. About what is the error with $200$ steps?`,
        ['0.01', '0.02', '0.04', '0.0025'],
        t`The error is proportional to $1/n$.`,
      ),
      q(
        'How can you cancel most of the odd–even oscillation?',
        [t`Average the prices with $n$ and $n+1$ steps`, 'Use fewer steps', 'Raise the volatility'],
        'The two errors have opposite signs and similar size.',
      ),
    ],
  },
  'black-scholes/question': {
    intro:
      'A European call gives the right to buy a share at a fixed price on a fixed date. This lesson states the pricing problem and the assumptions of the model, and finds the range of prices allowed by no-arbitrage alone.',
    heads: {
      'What we assume': 'Assumptions of the model',
      'The band, with no model at all': 'Model-free bounds',
      'Put–call parity, and the lower edge of the band': 'Put–call parity and the bounds on a call',
    },
    swaps: [
      [
        'Part 3 breaks three of them on purpose.',
        'The section “Limits of Black–Scholes” drops three of them on purpose.',
      ],
      ['Broken in', 'Dropped in the lesson'],
      ['Sections 2 and 3', 'The share price model and Itô’s lemma'],
      ['Section 4', 'The delta hedge'],
      ['Problem 4.2', 'Delta Hedging (problem on dividends)'],
      ['11 and 12', 'Jumps in the Share Price; Misspecified Volatility'],
      ['13', 'Transaction Costs'],
    ],
    summary: [
      t`The payoff at expiry is $\max(S_T-K,0)$. The problem is to find the value before expiry.`,
      'The model assumes constant volatility and interest rate, continuous trading, no costs and no jumps.',
      t`Put–call parity: $C-P=S-Ke^{-r(T-t)}$, with no model needed.`,
      t`Without any model, $\max(S-Ke^{-r(T-t)},0)\le C\le S$.`,
    ],
    checks: [
      q(
        t`$S=120$ and the discounted strike is $100$. What is the lowest possible price of the European call?`,
        ['20', '0', '120', '100'],
        t`$C\ge S-Ke^{-r(T-t)}=20$.`,
      ),
      q(
        'Why can a call never cost more than the share?',
        [
          'The share gives at least as much in every outcome',
          'Because volatility is finite',
          'Because the strike is positive',
        ],
        'Owning the share is always at least as good as the right to buy it for a positive price.',
      ),
      q(
        'Which assumption is needed for put–call parity?',
        ['No arbitrage', 'Constant volatility', 'Lognormal prices', 'Continuous hedging'],
        'It compares two portfolios with identical payoffs at expiry.',
      ),
    ],
  },
  'black-scholes/movement': {
    intro:
      'The model assumes that share returns follow a Brownian motion with drift. This lesson defines geometric Brownian motion, compares the size of drift and noise over one day, and shows why squared increments are not negligible.',
    heads: {
      'Example: how big is one day?': 'Example: drift and noise over one day',
      'The square that stops being random': 'Quadratic variation',
      'Why (dW)² = dt': 'Deriving (dW)² = dt',
      'What we took on trust': 'What has not been proved',
    },
    summary: [
      t`$dS=\mu S\,dt+\sigma S\,dW$: percentage changes have the same distribution at every price.`,
      t`A Brownian increment over $\Delta t$ has standard deviation $\sqrt{\Delta t}$.`,
      t`Over short times noise dominates drift, because $\sqrt{\Delta t}\gg\Delta t$.`,
      t`The sum of squared increments over $[0,t]$ tends to $t$, written $(dW)^2=dt$.`,
    ],
    checks: [
      q(
        t`A share has volatility $32\%$ a year. About how large is a typical daily move, with $256$ trading days?`,
        ['2%', '0.125%', '32%', '5%'],
        t`$32\%/\sqrt{256}=2\%$.`,
      ),
      q(
        t`What is the standard deviation of $W_{4}-W_{0}$?`,
        ['2', '4', '1', '16'],
        t`The variance is $4$.`,
      ),
      q(
        t`As the time step shrinks, what does $\sum|\Delta W|$ do?`,
        ['It grows without limit', t`It tends to $t$`, 'It tends to zero'],
        t`There are $n$ terms of size about $1/\sqrt n$, so the sum grows like $\sqrt n$.`,
      ),
    ],
  },
  'black-scholes/ito': {
    intro:
      'Itô’s lemma gives the change of a function of the share price and time. This lesson derives it for an option price and uses it to solve for the lognormal distribution of the share at expiry.',
    heads: {
      'Itô’s lemma for a function of the share price': 'Derivation of Itô’s lemma',
      'First use: where the share can end up': 'Application: the distribution of the share price',
      'Solving for the price at expiry': 'Solving for the share price at expiry',
      'Example: average against typical': 'Example: mean and median of the share price',
      'What we took on trust': 'What has not been proved',
    },
    swaps: [
      ['the rules from section 2', 'the rules from the last lesson'],
      ['as section 6 will show', 'as the lesson “The Heat Kernel” will show'],
      ['Section 7 uses it twice.', 'The lesson “Evaluating the Pricing Integral” uses it twice.'],
    ],
    summary: [
      t`$dV=\left(V_t+\mu SV_S+\tfrac12\sigma^2S^2V_{SS}\right)dt+\sigma SV_S\,dW$.`,
      t`The same $dW$ drives the share and the option, which makes hedging possible.`,
      t`$S_T=S\exp\!\left[(\mu-\tfrac12\sigma^2)(T-t)+\sigma\sqrt{T-t}\,Z\right]$ is lognormal.`,
      t`The mean of $S_T$ grows at rate $\mu$, the median at $\mu-\tfrac12\sigma^2$.`,
    ],
    checks: [
      q(
        t`For $V=S^2$, what is the $dW$ term of $dV$?`,
        [t`$2\sigma S^2\,dW$`, t`$\sigma S^2\,dW$`, t`$2S\,dW$`, t`$\sigma^2S^2\,dW$`],
        t`It is $\sigma S\,V_S=\sigma S\cdot2S$.`,
      ),
      q(
        t`$\mu=8\%$ and $\sigma=20\%$. At what rate does the median price grow?`,
        ['6%', '8%', '10%', '4%'],
        t`$\mu-\tfrac12\sigma^2=0.08-0.02$.`,
      ),
      q(
        'Which term of Itô’s lemma is missing from the ordinary chain rule?',
        [t`$\tfrac12\sigma^2S^2V_{SS}\,dt$`, t`$V_t\,dt$`, t`$\mu SV_S\,dt$`, t`$\sigma SV_S\,dW$`],
        t`It comes from $(dS)^2=\sigma^2S^2\,dt$.`,
      ),
    ],
  },
  'black-scholes/hedge': {
    intro:
      'An option combined with the right number of shares carries no risk for an instant, so it must earn the interest rate. This lesson turns that argument into the Black–Scholes equation, and then repeats it with a self-financing portfolio.',
    heads: {
      'From a hedge to an equation': 'Deriving the equation from a hedged portfolio',
      'The careful version': 'The self-financing argument',
      'A gap in the argument above': 'A gap in the first argument',
      'Copying the option with shares and cash': 'Replication with shares and cash',
    },
    summary: [
      t`Holding $\Delta=V_S$ shares against the option removes the $dW$ term.`,
      t`A riskless portfolio must earn $r$, which gives $V_t+\tfrac12\sigma^2S^2V_{SS}+rSV_S-rV=0$.`,
      t`The drift $\mu$ cancels and does not appear in the equation.`,
      t`The equation is the same for every payoff that depends on $S$ and $t$. The payoff enters as the final condition.`,
    ],
    checks: [
      q(
        t`You are short a call with $V_S=0.6$. Which share position hedges it?`,
        ['Long 0.6 shares', 'Short 0.6 shares', 'Long 1 share', 'Long 0.4 shares'],
        t`The short call loses $0.6$ for each rupee the share rises, and $0.6$ shares gain that much.`,
      ),
      q(
        t`Is $V=S$ a solution of the Black–Scholes equation?`,
        ['Yes', 'No', t`Only if $r=0$`],
        t`$V_t=0$, $V_{SS}=0$ and $rS\cdot1-rS=0$.`,
      ),
      q(
        t`Two investors disagree about $\mu$ but agree on $\sigma$ and $r$. Do they agree on the option price?`,
        ['Yes', 'No', 'Only for calls at the money'],
        t`The hedge removes the direction of the share, so $\mu$ does not appear.`,
      ),
    ],
  },
  'black-scholes/heat': {
    intro:
      'With logarithmic prices and time measured in units of variance, the Black–Scholes equation becomes the heat equation. This lesson carries out the change of variables in three steps.',
    heads: {
      'Move 1: better units': 'Step 1: logarithmic price and rescaled time',
      'Move 2: clear the extra terms': 'Step 2: removing the lower-order terms',
      'Move 3: the starting temperature': 'Step 3: the initial condition',
      'The same problem in new clothes': 'The transformed problem',
    },
    summary: [
      t`Substitute $x=\ln(S/K)$, $\tau=\tfrac12\sigma^2(T-t)$ and $C=Kv$ to get constant coefficients.`,
      t`Only one parameter is left: $k=2r/\sigma^2$.`,
      t`The factor $e^{\alpha x+\beta\tau}$ with $\alpha=-\tfrac12(k-1)$ and $\beta=-\tfrac14(k+1)^2$ removes the remaining terms.`,
      t`The result is $u_\tau=u_{xx}$, and the option payoff becomes its initial condition.`,
    ],
    checks: [
      q(
        t`$r=4\%$ and $\sigma=20\%$. What is $k$?`,
        ['2', '0.4', '1', '0.2'],
        t`$2\times0.04/0.04=2$.`,
      ),
      q(
        'Why does the logarithm of the price give constant coefficients?',
        [
          t`$S\,\partial_S$ becomes $\partial_x$`,
          'It makes the payoff linear',
          'It removes the interest rate',
        ],
        t`With $x=\ln(S/K)$, $S\,V_S=V_x$, so the factors of $S$ disappear.`,
      ),
      q(
        t`What does $\tau=0$ correspond to?`,
        ['Expiry', 'Today', 'An infinite time to expiry'],
        t`$\tau$ measures the time left, so the payoff becomes an initial condition.`,
      ),
    ],
  },
  'black-scholes/kernel': {
    intro:
      'The heat kernel is the solution of the heat equation that starts from a single point. This lesson derives it from a scaling argument and writes the solution for any initial condition as an average against a normal density.',
    heads: {
      'Finding the bell': 'Deriving the heat kernel',
      'Example: the answer before the formula': 'Example: numerical integration',
      'What we took on trust': 'Convergence and uniqueness',
    },
    swaps: [
      [
        'Hold on to that number. No closed formula was used to get it. The next section has to reproduce it.',
        'No closed formula was used to get this number. The next lesson has to reproduce it.',
      ],
      ['by section 1', 'by the lesson “The European Call Pricing Problem”'],
      ['needed in section 3', 'needed in the lesson “Itô’s Lemma for the Option Price”'],
    ],
    summary: [
      t`The kernel is $\dfrac1{2\sqrt{\pi\tau}}e^{-(x-s)^2/4\tau}$, a normal density with mean $s$ and variance $2\tau$.`,
      'The equation is linear, so solutions can be added.',
      'The general solution is the initial condition averaged against the kernel.',
      t`Averaging removes corners: the solution is smooth for every $\tau>0$.`,
    ],
    checks: [
      q(
        t`What is the variance of the heat kernel of $u_\tau=u_{xx}$ at time $\tau$?`,
        [t`$2\tau$`, t`$\tau$`, t`$\tau^2$`, t`$4\tau$`],
        t`Compare $e^{-(x-s)^2/4\tau}$ with $e^{-(x-s)^2/2v}$: $v=2\tau$.`,
      ),
      q(
        t`What is $\int_{-\infty}^\infty G(x-s,\tau)\,ds$ for every $\tau>0$?`,
        ['1', t`$\sqrt\tau$`, '0', t`$2\tau$`],
        'Total heat is conserved, and a density has area one.',
      ),
      q(
        t`The initial condition is the constant $5$. What is $u(x,\tau)$?`,
        ['5', t`$5e^{-\tau}$`, '0', t`$5\tau$`],
        'The average of a constant is that constant.',
      ),
    ],
  },
  'black-scholes/integral': {
    intro:
      'This lesson evaluates the integral for the call by completing the square twice, reverses the changes of variable, and arrives at the Black–Scholes formula. It then prices a one-year option by hand.',
    heads: {
      'The normal distribution function': 'The normal distribution function',
      'Two completed squares': 'Completing the square',
      'Undo the disguise': 'Reversing the change of variables',
      'Example: our option, at last': 'Example: a one-year call at the money',
    },
    swaps: [
      ['in section 6. You have just solved Black–Scholes.', 'in the lesson “The Heat Kernel”.'],
      ['matching parity in section 1', 'matching put–call parity'],
    ],
    summary: [
      t`$C=S\,N(d_1)-Ke^{-r(T-t)}N(d_2)$.`,
      t`$d_1=\dfrac{\ln(S/K)+(r+\frac12\sigma^2)(T-t)}{\sigma\sqrt{T-t}}$ and $d_2=d_1-\sigma\sqrt{T-t}$.`,
      t`The put follows from parity: $P=Ke^{-r(T-t)}N(-d_2)-S\,N(-d_1)$.`,
      t`For $S=K=100$, $r=5\%$, $\sigma=20\%$ and one year, the call costs $10.45$.`,
    ],
    checks: [
      q(
        t`$S=K$, $r=0$, $\sigma=20\%$ and one year. What is $d_1$?`,
        ['0.1', '0.2', '0', '0.35'],
        t`$d_1=\tfrac12\sigma\sqrt T=0.1$.`,
      ),
      q(
        t`$d_1=0.35$, $\sigma=30\%$ and $T-t=0.25$. What is $d_2$?`,
        ['0.20', '0.05', '0.50', '0.275'],
        t`$d_2=0.35-0.3\times0.5=0.20$.`,
      ),
      q(
        t`As $\sigma\to0$ with $S>Ke^{-rT}$, what does the call price tend to?`,
        [t`$S-Ke^{-rT}$`, '0', t`$S$`, t`$S-K$`],
        t`Both $d_1$ and $d_2$ go to $+\infty$, so both normal probabilities become one.`,
      ),
    ],
  },
  'black-scholes/verify': {
    intro:
      'A solution should be checked by substituting it back. This lesson differentiates the Black–Scholes formula, finds the delta, gamma and theta of a call, and confirms that the equation and the final condition hold.',
    heads: {
      'The identity that does the work': 'A useful identity',
      'The slopes of the price': 'Delta, gamma and theta',
      'The equation balances': 'Substituting into the equation',
      'Example: the numbers balance too': 'Example: a numerical check',
    },
    swaps: [['Section 12 asks', 'The lesson “Misspecified Volatility” asks']],
    summary: [
      t`The identity $S\varphi(d_1)=Ke^{-r\theta}\varphi(d_2)$ makes most terms cancel.`,
      t`$\Delta=N(d_1)$ and $\Gamma=\dfrac{\varphi(d_1)}{S\sigma\sqrt\theta}$.`,
      'The theta, gamma, delta and discount terms add up to zero.',
      t`As $t\to T$ the formula tends to $\max(S-K,0)$.`,
    ],
    checks: [
      q(
        t`What is the delta of a call when $N(d_1)=0.64$, and that of the put with the same strike and expiry?`,
        ['0.64 and −0.36', '0.64 and −0.64', '0.64 and 0.36', '0.36 and −0.64'],
        t`By parity $\Delta_P=\Delta_C-1$.`,
      ),
      q(
        'How does the gamma of a put compare with that of a call with the same strike and expiry?',
        ['They are equal', 'The put’s gamma is negative', 'The put’s gamma is larger'],
        t`Parity differs from the call by a straight line in $S$, whose second derivative is zero.`,
      ),
      q(
        'Why must the final condition be checked as well as the equation?',
        [
          'Many functions solve the equation, and the payoff selects one',
          'Because the equation holds only at expiry',
          'It need not be checked',
        ],
        'The share itself and a bank deposit are solutions too.',
      ),
    ],
  },
  'black-scholes/average': {
    intro:
      'The Black–Scholes price is also the discounted mean of the payoff when the share is assumed to grow at the interest rate. This lesson proves it, derives the formula a second time, and explains the change of probability.',
    heads: {
      'The risk-neutral world': 'The risk-neutral measure',
      'From the equation to an average': 'From the equation to an expectation',
      'The formula again, by averaging': 'Second derivation of the formula',
      'Why the pretence is allowed': 'Why the change of growth rate is justified',
      'Moving between worlds': 'The change of measure',
      'A common mistake': 'Risk-neutral and real probabilities',
    },
    swaps: [
      ['From section 3 with', 'From the lesson “Itô’s Lemma for the Option Price” with'],
      ['on the hedge from section 4', 'on the delta hedge'],
    ],
    summary: [
      t`$C=e^{-r(T-t)}\,\mathbb E^{\mathbb Q}[\max(S_T-K,0)]$, where the share grows at rate $r$.`,
      t`$N(d_2)$ is the risk-neutral probability of exercise.`,
      t`The likelihood ratio changes the growth rate from $\mu$ to $r$ and leaves the volatility unchanged.`,
      'Risk-neutral probabilities are pricing weights, not forecasts.',
    ],
    checks: [
      q(
        t`Under the risk-neutral measure, what is the mean of $S_T$ for a share at $100$, with $r=5\%$ and one year?`,
        ['105.13', '100', '112.75', '103.05'],
        t`$100e^{0.05}=105.13$, whatever the real growth rate is.`,
      ),
      q(
        t`A digital pays $1$ if $S_T>K$. What is its price?`,
        [t`$e^{-r(T-t)}N(d_2)$`, t`$N(d_1)$`, t`$N(d_2)$`, t`$e^{-r(T-t)}N(d_1)$`],
        t`Discount the risk-neutral probability of ending above $K$.`,
      ),
      q(
        t`A share grows at $\mu>r$. How does the real probability of ending above $K$ compare with $N(d_2)$?`,
        ['It is higher', 'It is lower', 'It is the same'],
        'The faster growth moves the real distribution to the right.',
      ),
    ],
  },
  'black-scholes/simulate': {
    intro:
      'Simulation checks the formula without using it. This lesson computes the Black–Scholes price in code, estimates it by Monte Carlo with its standard error, and then simulates the delta hedge itself.',
    heads: {
      'First, the formula': 'Coding the formula',
      'Then, the dice': 'The Monte Carlo estimate',
      'How wrong can it be?': 'The standard error',
      'The error of an average': 'Standard error of a sample mean',
      'Last, the hedge itself': 'Simulating the delta hedge',
      'What agreement proves': 'What the agreement shows',
    },
    swaps: [
      [
        'The boldest claim was in section 4:',
        'The lesson “Delta Hedging and the Black–Scholes Equation” made a strong claim:',
      ],
      ['That is what Part 3 attacks.', 'The next section tests that assumption.'],
    ],
    summary: [
      t`Simulate $S_T$ with drift $r$, average the payoff and discount it.`,
      t`The standard error is $s/\sqrt n$, and about $95\%$ of runs lie within two standard errors.`,
      'A simulated delta hedge ends close to the option’s payoff, and closer with more frequent trading.',
      'Agreement confirms the algebra. It does not confirm the assumptions about the market.',
    ],
    checks: [
      q(
        t`The payoff deviation is $14.7$. How many paths give a standard error of about $0.05$?`,
        ['About 86,000', 'About 300', 'About 4,300', 'About 860,000'],
        t`$(14.7/0.05)^2=294^2=86{,}436$.`,
      ),
      q(
        t`A run gives $10.40$ with standard error $0.05$, and the formula gives $10.45$. What do you conclude?`,
        ['They agree within the error', 'The formula is wrong', 'The simulation has a bug'],
        'The difference is one standard error.',
      ),
      q(
        t`You simulate with the real drift $\mu$ instead of $r$ and discount at $r$. What do you get?`,
        ['A wrong option price', 'The right price with more noise', 'The right price'],
        'The price is a discounted mean only under the risk-neutral measure.',
      ),
    ],
  },
  'black-scholes/jumps': {
    intro:
      'Delta hedging assumes that the share moves continuously. This lesson shows that a hedged seller loses on every jump, whatever its direction, and derives Merton’s price for a share that can jump.',
    heads: {
      'What a jump does to a perfect hedge': 'The effect of a jump on a delta hedge',
      'Example: a 20% fall overnight': 'Example: an overnight fall of 20%',
      'Merton’s repair': 'Merton’s model',
      'Jump–diffusion': 'Jump diffusion',
      'A price with jumps in it': 'Merton’s pricing formula',
      'What this repair assumes': 'Assumptions of Merton’s model',
    },
    summary: [
      'The price curve of a call is convex, so a delta-hedged seller loses on any jump.',
      'No frequency of trading helps, because there is no chance to trade during a jump.',
      'Merton’s price is a Poisson-weighted average of Black–Scholes prices.',
      'Jumps make implied volatility higher for low strikes, most of all for short expiries.',
    ],
    checks: [
      q(
        'A seller of a call holds the delta hedge. The share suddenly jumps up. What happens?',
        ['The seller loses', 'The seller gains', 'Nothing, the hedge is perfect'],
        'The call gains more than its tangent, which is what the hedge follows.',
      ),
      q(
        t`On average $0.5$ jumps occur a year. What is the probability of no jump in one year?`,
        ['61%', '50%', '39%', '95%'],
        t`$e^{-0.5}=0.607$.`,
      ),
      q(
        t`Why does the drift contain $-\lambda\kappa$?`,
        [
          'To offset the average effect of the jumps',
          'To make jumps less frequent',
          'To lower the volatility',
        ],
        t`Under the pricing measure the share must still grow at $r$ on average.`,
      ),
    ],
  },
  'black-scholes/volatility': {
    intro:
      'Volatility is the one input that cannot be observed. This lesson derives an exact formula for the profit of a seller who prices and hedges with one volatility while the share moves with another.',
    heads: {
      'Where the profit comes from': 'Deriving the hedging profit',
      'The hedger’s profit': 'Profit of a delta hedger',
      'Example: a stormy year': 'Example: selling at 20% and realising 30%',
      'What the market does about it': 'How the market uses the formula',
    },
    swaps: [
      ['Follow section 3 again.', 'Follow the derivation of the lognormal price again.'],
      ['(section 7, problem 2)', '(a problem in the lesson “Evaluating the Pricing Integral”)'],
    ],
    summary: [
      t`The profit accumulates at rate $\tfrac12S^2\Gamma(\sigma_i^2-\sigma_r^2)$.`,
      'Sell above the volatility that occurs and the hedged position gains on every path.',
      'The amount depends on the path: it is largest when the share stays near the strike.',
      'Traders quote prices as implied volatilities, a different one for each strike and expiry.',
    ],
    checks: [
      q(
        t`You sell a call at $25\%$ implied volatility and hedge. The share realises $20\%$. What happens?`,
        ['You make a profit', 'You make a loss', 'You break even'],
        t`$\sigma_i>\sigma_r$ and $\Gamma>0$, so every increment is positive.`,
      ),
      q(
        'In the same trade, the share moves far from the strike early on. The profit is then',
        ['small', 'large', 'negative'],
        'Gamma is small away from the strike, so little is earned.',
      ),
      q(
        'Which quantity decides the sign of the hedged profit for a sold call?',
        ['Implied minus realised variance', 'The direction of the share', 'The interest rate'],
        'The delta hedge removes the direction to first order.',
      ),
    ],
  },
  'black-scholes/costs': {
    intro:
      'With trading costs, continuous hedging would be infinitely expensive. This lesson derives the expected cost of hedging at fixed intervals and Leland’s adjusted volatility.',
    heads: {
      'The bill for staying hedged': 'The expected cost of hedging',
      'Leland’s volatility': 'Leland’s adjusted volatility',
      'Example: daily hedging at 10 paise per ₹100': 'Example: daily hedging at a cost of 0.1%',
      'Where the repair itself breaks': 'Limits of Leland’s formula',
    },
    swaps: [
      ['as the derivation in section 4 did', 'as the derivation of the equation did'],
      ['the infinitely long path in section 2', 'the infinite length of a Brownian path'],
    ],
    summary: [
      t`The cost per unit of time grows like $1/\sqrt{\Delta t}$, so it has no limit as $\Delta t\to0$.`,
      t`A seller charges at the volatility $\hat\sigma^2=\sigma^2\left(1+\tfrac{2c}\sigma\sqrt{\tfrac2{\pi\Delta t}}\right)$.`,
      'More frequent hedging reduces the random error and raises the cost.',
      'The formula leaves out the cost of the first and last trades.',
    ],
    checks: [
      q(
        'You hedge four times as often. By what factor does the expected trading cost change?',
        ['2', '4', '16', '1'],
        t`The cost is proportional to $1/\sqrt{\Delta t}$.`,
      ),
      q(
        'A buyer of the option who hedges has the same costs. Which volatility suits the buyer’s price?',
        [t`One below $\sigma$`, t`One above $\sigma$`, t`Exactly $\sigma$`],
        'Costs reduce what the buyer can earn, so the buyer should pay less. This creates a gap between bid and ask.',
      ),
      q(
        'What does continuous hedging cost when each trade has a proportional fee?',
        ['An unlimited amount', 'Nothing', 'The fee times the initial delta'],
        'The hedge follows a path of infinite length.',
      ),
    ],
  },
  'black-scholes/blank-page': {
    intro:
      'This self-test asks you to reproduce the whole argument from memory. Put the steps of the derivation in order, then write it out on paper and answer the questions an interviewer would ask.',
    heads: { 'Say it out loud': 'Oral questions' },
    summary: [
      t`Model: $dS=\mu S\,dt+\sigma S\,dW$. Itô’s lemma gives $dV$.`,
      t`Hedge with $V_S$ shares. The riskless portfolio earns $r$, which gives the equation.`,
      'Change variables to the heat equation and average the payoff against the kernel.',
      t`Complete the square, undo the substitutions and read off $C=SN(d_1)-Ke^{-r(T-t)}N(d_2)$.`,
    ],
    checks: [
      q(
        t`Which step removes $\mu$ from the problem?`,
        [
          t`Choosing $\Delta=V_S$`,
          t`Substituting $x=\ln(S/K)$`,
          'Completing the square',
          'Discounting',
        ],
        t`The hedge cancels $\sigma SV_S\,dW$ and $\mu SV_S\,dt$ together.`,
      ),
      q(
        'Where does the payoff enter the derivation?',
        [
          'As the final condition, which becomes the initial condition of the heat equation',
          'In Itô’s lemma',
          'In the hedge ratio',
        ],
        'The equation is the same for all payoffs.',
      ),
      q(
        'Which order is correct?',
        [
          'Itô’s lemma, hedge, equation, heat equation, integral',
          'Hedge, Itô’s lemma, heat equation, equation, integral',
          'Equation, hedge, integral, Itô’s lemma, heat equation',
        ],
        t`You need $dV$ to see what to hedge, and the equation before you can simplify it.`,
      ),
    ],
  },
  'pricing-options/risk-neutral': {
    intro:
      'The two fundamental theorems link arbitrage and hedging to risk-neutral measures. This lesson states them, proves the easier direction, shows where the hedge comes from, and studies a market with many risk-neutral measures.',
    heads: {
      'Arbitrage, risk-neutral measure': 'Arbitrage and risk-neutral measures',
      'The easy half of the first theorem': 'Proof that a risk-neutral measure excludes arbitrage',
      'Where the hedge comes from': 'Hedging from martingale representation',
      'Example: three futures, many fair odds': 'Example: a trinomial market',
      'Example: one reward for one risk': 'Example: the market price of risk',
      'Example: on the desk, what cannot be hedged': 'Example: stochastic volatility',
    },
    summary: [
      'First theorem: there is no arbitrage if and only if a risk-neutral measure exists.',
      'Second theorem: every claim can be hedged if and only if that measure is unique.',
      t`A price without arbitrage is $V_t=\tilde{\E}[e^{-r(T-t)}V_T\mid\mathcal F_t]$.`,
      'Assets driven by the same noise must have the same Sharpe ratio.',
    ],
    checks: [
      q(
        'A market has exactly one risk-neutral measure. What follows?',
        ['Every payoff can be hedged', 'Some payoffs cannot be hedged', 'There is an arbitrage'],
        'This is the second fundamental theorem: the market is complete.',
      ),
      q(
        t`A share at $100$ goes to $130$, $100$ or $70$ with zero rates. Which prices of a call with strike $100$ are free of arbitrage?`,
        ['Between 0 and 15', 'Exactly 10', 'Between 0 and 30', 'Exactly 15'],
        t`The martingale condition gives $a=c$, so the price is $30a$ with $0<a<\tfrac12$.`,
      ),
      q(
        t`Two assets are driven by the same Brownian motion. A has $\mu=10\%$ and $\sigma=20\%$, B has $\sigma=40\%$, and $r=2\%$. What must $\mu_B$ be?`,
        ['18%', '20%', '16%', '10%'],
        t`The Sharpe ratio is $0.4$, so $\mu_B=2\%+0.4\times40\%$.`,
      ),
    ],
  },
  'pricing-options/american-options': {
    intro:
      'An American option can be exercised at any time, so its price is the value of the best exercise rule. This lesson formulates the problem as optimal stopping and solves it exactly for a perpetual put.',
    heads: {
      'American option as optimal stopping': 'American options as optimal stopping problems',
      'Two zones': 'The continuation and exercise regions',
      'A put that never expires, solved in full': 'The perpetual American put',
      'Example: numbers': 'Example: boundary and value of a perpetual put',
      'Example: on the desk, a call before a dividend':
        'Example: exercising a call before a dividend',
    },
    summary: [
      t`$V_t=\max_\tau\tilde{\E}_t[e^{-r(\tau-t)}g(S_\tau)]$ over all stopping times $\tau$.`,
      t`In the continuation region the Black–Scholes equation holds. In the exercise region $V=g$.`,
      'At the exercise boundary both the value and its slope match the payoff (smooth pasting).',
      t`For a perpetual put the boundary is $b=\dfrac{\gamma K}{1+\gamma}$ with $\gamma=2r/\sigma^2$.`,
    ],
    checks: [
      q(
        t`$r=8\%$ and $\sigma=40\%$. At which price should a perpetual put with strike $100$ be exercised?`,
        ['50', '80', '100', '71.4'],
        t`$\gamma=0.16/0.16=1$, so $b=100/2=50$.`,
      ),
      q(
        t`How does an American put compare with the European put with the same terms, for $r>0$?`,
        ['It is worth more', 'It is worth the same', 'It is worth less'],
        'Early exercise has value when the share is low enough, because the strike then earns interest.',
      ),
      q(
        'What does smooth pasting mean for a put?',
        [
          'The slope of the value at the boundary is −1',
          'The value at the boundary is zero',
          'The gamma at the boundary is zero',
        ],
        t`The payoff $K-S$ has slope $-1$, and at the best boundary the value joins it without a corner.`,
      ),
    ],
  },
  'pricing-options/pricing-game': {
    intro:
      'The option price can also be found as the equilibrium of a game between a hedger and an adversarial market. This lesson derives the binomial price this way and extends it to uncertain volatility.',
    heads: {
      'One step, as a game': 'The one-period game',
      'Let Nature choose the volatility too': 'The Black–Scholes–Barenblatt equation',
      'Example: on the desk, a safe price for a butterfly': 'Example: safe prices for a butterfly',
      'What the game adds, and what it does not': 'What the game approach adds',
    },
    swaps: [
      [
        'Topics 11.5 and 15.12 go on from he',
        'The lessons “Incomplete Markets and Model Uncertainty” and “Deep Hedging” go on from he',
      ],
    ],
    summary: [
      'The hedger chooses the shares, and the market chooses the probabilities to do the most harm.',
      'In a complete market the equilibrium price equals the replication price.',
      'With volatility in a range, the worst case uses high volatility where gamma is positive and low where it is negative.',
      'The seller’s safe price and the buyer’s safe price differ, which gives a range.',
    ],
    checks: [
      q(
        t`You have sold an option with positive gamma, and volatility lies between $15\%$ and $25\%$. Which is the worst for you?`,
        ['25%', '15%', '20%'],
        'Movement costs a seller with positive option gamma, so more volatility hurts.',
      ),
      q(
        'Why is pricing a butterfly with one constant volatility not enough for a safe price?',
        ['Its gamma changes sign with the share price', 'It has no gamma', 'It has no expiry'],
        'The harmful volatility is low near the middle strike and high near the wings.',
      ),
      q(
        'What does the game approach give in a complete market?',
        ['The same price as replication', 'A lower price', 'A range of prices'],
        'A perfect hedge leaves nothing for the opponent to exploit.',
      ),
    ],
  },
  'pricing-options/grids': {
    intro:
      'Finite difference methods solve the pricing equation on a grid of prices and times. This lesson derives the explicit, implicit and Crank–Nicolson schemes, explains stability, and adds boundary conditions and early exercise.',
    heads: {
      'Finite differences': 'Finite difference approximations',
      'The explicit scheme is a tree': 'The explicit scheme',
      'The implicit scheme, and the one in the middle': 'Implicit and Crank–Nicolson schemes',
      'Example: one step by hand': 'Example: one explicit step',
      'Example: edges': 'Example: boundary conditions',
      'Example: on the desk, an American put': 'Example: an American put on a grid',
    },
    summary: [
      'The explicit scheme computes each value from three known ones. It is stable only for small time steps.',
      'The implicit scheme solves a tridiagonal system at each step and is always stable.',
      'Crank–Nicolson averages the two and has a second-order error in time.',
      'For an American option, take the maximum with the payoff after each step.',
    ],
    checks: [
      q(
        'You double the number of price steps in an explicit scheme at the limit of stability. How does the total work change?',
        ['It rises about 8 times', 'It rises 2 times', 'It rises 4 times', 'It stays the same'],
        'Twice as many prices times four times as many time steps.',
      ),
      q(
        t`A value on a grid is $V_{i-1}=4$, $V_i=6$, $V_{i+1}=9$ with $\Delta S=1$. What is the gamma?`,
        ['1', '2.5', '5', '0.5'],
        t`$9-12+4=1$.`,
      ),
      q(
        'Where should a knock-out barrier lie on the grid?',
        ['Exactly on a grid line', 'Midway between two lines', 'Anywhere'],
        'A barrier between nodes is moved to the nearest one in effect, which gives a wrong price.',
      ),
    ],
  },
  'pricing-options/monte-carlo-pricing': {
    intro:
      'Monte Carlo pricing averages discounted payoffs over simulated paths. It handles path dependence and many assets. This lesson prices an Asian option, reduces the variance with a control variate, and estimates the Greeks.',
    heads: {
      'The recipe': 'The Monte Carlo method',
      'Example: an average has no formula': 'Example: an Asian call',
      'Correct with something you know': 'A geometric control variate',
      'Example: barriers between the steps': 'Example: discrete monitoring of a barrier',
      'Greeks from the same paths': 'Estimating the Greeks',
      'Example: on the desk, a basket': 'Example: a basket option',
    },
    swaps: [
      [
        'Good for calls, wrong for payoffs that jump (topic 7.2).',
        'Good for calls, wrong for payoffs that jump (see “The Lebesgue Integral and Expectation”).',
      ],
      ['(topic 3.3)', '(the lesson “The Multivariate Normal and Cholesky Factorisation”)'],
    ],
    summary: [
      'Simulate under the risk-neutral measure, discount the payoffs, and report the mean with its standard error.',
      'An arithmetic Asian option has no simple formula. The geometric one does and serves as a control variate.',
      'Random error falls with more paths. Bias from time steps does not.',
      'Greeks can be found by bumping with common random numbers, pathwise, or by likelihood ratios.',
    ],
    checks: [
      q(
        'An arithmetic Asian call is cheaper than a European call with the same strike. Why?',
        [
          'The average is less volatile than the final price',
          'It has no time value',
          'The average is always below the final price',
        ],
        'Averaging reduces the volatility, and the mean of the average grows less than that of the final price.',
      ),
      q(
        t`You price at $S+\epsilon$ and $S-\epsilon$ to find delta. Which random numbers should you use?`,
        ['The same for both', 'Independent ones', 'It does not matter'],
        t`Common numbers make the noise cancel in the difference. Otherwise it is divided by $\epsilon$.`,
      ),
      q(
        t`A control variate has correlation $0.9996$ with the payoff. What share of the variance is left?`,
        ['About 0.08%', 'About 0.04%', 'About 4%', 'About 2%'],
        t`$1-0.9996^2=0.0008$.`,
      ),
    ],
  },
  'pricing-options/longstaff-schwartz': {
    intro:
      'The Longstaff–Schwartz method prices early exercise by simulation. It estimates the value of waiting with a regression across paths. This lesson derives the method and applies it to eight paths by hand.',
    heads: {
      'The method': 'The regression method',
      'Example: eight paths by hand': 'Example: an American put on eight paths',
      'Example: on the desk, a callable note': 'Example: a callable note on three shares',
      'Example: how good is it?': 'Example: accuracy of the method',
    },
    swaps: [
      ['(topic 3.2)', '(the lesson “Minimum Mean Squared Error Prediction”)'],
      ['In part 15', 'In the lesson “Reinforcement Learning”'],
    ],
    summary: [
      'The value of waiting is a conditional expectation, estimated by regressing later cash flows on today’s price.',
      'Work backwards: exercise where the payoff exceeds the fitted value of waiting.',
      'Use the fit only for the decision. The cash flows themselves come from the paths.',
      'To avoid bias, find the rule on one set of paths and price with another.',
    ],
    checks: [
      q(
        'Why is it wrong to exercise each path at its own best date?',
        [
          'It uses information about the future',
          'It takes too long',
          'It underestimates the price',
        ],
        'That rule is not a stopping time, and it gives a price that is too high.',
      ),
      q(
        'Which paths enter the regression at an exercise date?',
        ['Those where the option is in the money', 'All paths', 'Those that end in the money'],
        'The decision matters only there, and the fit is better on the relevant region.',
      ),
      q(
        'The exercise rule is estimated on one set of paths and applied to a fresh set. How does the price compare with the true one, on average?',
        ['It is too low', 'It is too high', 'It is exactly right'],
        'Any rule that is not optimal gives less than the best value.',
      ),
    ],
  },
};
