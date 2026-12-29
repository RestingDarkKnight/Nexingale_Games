/** Greeks, Hedging and Volatility, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'greeks/the-greeks': {
    intro:
      'The Greeks measure how an option price reacts to the share price, time, volatility and the interest rate. This lesson derives them from the Black–Scholes formula, links them through the equation, and uses them to neutralise a book.',
    heads: {
      'The greeks': 'The Greeks',
      'Why is delta just the first number in the formula?': 'Deriving delta',
      'The others follow at once': 'Deriving gamma, vega, theta and rho',
      'They are not free of each other': 'The relation between theta and gamma',
      'Example: all five, by hand': 'Example: computing all five Greeks',
      'Example: a quick guess': 'Example: estimating a price change',
      'Example: on the desk, repair a book': 'Example: neutralising delta, gamma and vega',
      'Read them with care': 'Common misreadings',
    },
    swaps: [['equation of topic 10.4:', 'equation:']],
    summary: [
      t`$\Delta=N(d_1)$ for a call and $N(d_1)-1$ for a put.`,
      'Gamma and vega are the same for a call and a put with the same terms, and both are positive for a holder.',
      t`With small rates, a hedged option has $\Theta\approx-\tfrac12\sigma^2S^2\Gamma$.`,
      'Greeks add across a portfolio. Shares change only delta, so options are needed to change gamma and vega.',
    ],
    checks: [
      q(
        t`A call has $\Delta=0.5$ and $\Gamma=0.04$. The share rises by $2$. By about how much does the call rise?`,
        ['1.08', '1.00', '1.16', '0.58'],
        t`$\Delta\cdot2+\tfrac12\Gamma\cdot2^2=1+0.08$.`,
      ),
      q(
        'You hold options with positive gamma and hedge delta. What do you pay for this position?',
        ['Time decay', 'A negative delta', 'Nothing'],
        'Theta is negative when gamma is positive.',
      ),
      q(
        t`Your book has gamma $-600$. An option with gamma $0.03$ is available. How many do you buy to reach zero gamma?`,
        ['20,000', '200', '18', '2,000'],
        t`$600/0.03=20{,}000$. Afterwards adjust delta with shares.`,
      ),
    ],
  },
  'greeks/futures-hedge': {
    intro:
      'When no future exists on the exact asset, a related one must be used. This lesson derives the minimum-variance hedge ratio, measures the basis risk that remains, and applies the result to fuel, shares and long-dated contracts.',
    heads: {
      Basis: 'Basis and basis risk',
      'The minimum-variance ratio': 'Deriving the minimum-variance hedge ratio',
      'Example: jet fuel without a future': 'Example: cross-hedging jet fuel',
      'Example: on the desk, protect a share portfolio': 'Example: hedging a share portfolio',
      'Example: a long hedge with short contracts': 'Example: rolling a hedge, Metallgesellschaft',
    },
    summary: [
      t`$h^*=\rho\,\dfrac{\sigma_S}{\sigma_F}$, the regression slope of spot changes on futures changes.`,
      t`The risk that remains is $\sigma_S\sqrt{1-\rho^2}$.`,
      'To hedge a share portfolio, sell beta times its value in index futures.',
      'A hedge can be right in value and still fail through margin calls.',
    ],
    checks: [
      q(
        t`$\rho=0.8$, $\sigma_S=3$ and $\sigma_F=4$. What is the minimum-variance hedge ratio?`,
        ['0.6', '0.8', '1.07', '0.75'],
        t`$0.8\times\tfrac34=0.6$.`,
      ),
      q(
        'In the same hedge, what share of the standard deviation remains?',
        ['60%', '20%', '36%', '40%'],
        t`$\sqrt{1-0.64}=0.6$.`,
      ),
      q(
        t`A ₹10 crore portfolio has beta $0.9$. One index contract is worth ₹15 lakh. How many contracts remove the market risk?`,
        ['Sell 60', 'Sell 67', 'Buy 60', 'Sell 6'],
        t`$0.9\times1000/15=60$, with ₹10 crore equal to ₹1000 lakh.`,
      ),
    ],
  },
  'greeks/delta-hedging': {
    intro:
      'A delta-hedged option is a position on realised against implied volatility. This lesson derives the daily profit of the hedge, the size of the hedging error, and how it falls with the number of adjustments.',
    heads: {
      'One day in the life of a hedge': 'Daily profit of a hedged option',
      'Example: the move that breaks even': 'Example: the break-even daily move',
      'How often should you adjust?': 'Hedging error with n adjustments',
      'Example: check the rule': 'Example: weekly and daily hedging',
      'Example: on the desk, sold too cheap': 'Example: an option sold at too low a volatility',
      'Which volatility goes into the delta?': 'Choosing the hedging volatility',
    },
    swaps: [
      ['of topic 11.1', 'of the lesson “Delta, Gamma, Theta and Vega”'],
      [
        'adjust it for the smile, part 12.',
        'adjust it for the smile (see “Volatility Smiles and Surfaces”).',
      ],
    ],
    summary: [
      t`Over one step the hedged seller earns $\tfrac12\Gamma S^2\big(\sigma^2\delta t-(\delta S/S)^2\big)$.`,
      t`Over the life the profit is about $\int\tfrac12\Gamma S^2(\sigma^2-\sigma_r^2)\,dt$.`,
      t`The standard deviation of the hedging error falls like $1/\sqrt n$ with the number of adjustments.`,
      t`The break-even daily move is about the yearly volatility divided by $16$.`,
    ],
    checks: [
      q(
        t`An option is sold at $32\%$ volatility. About what daily move breaks even?`,
        ['2%', '1%', '3.2%', '5%'],
        t`$32/16=2$.`,
      ),
      q(
        'You hedge four times as often. What happens to the standard deviation of the hedging error?',
        ['It halves', 'It falls to a quarter', 'It does not change'],
        t`It is proportional to $1/\sqrt n$.`,
      ),
      q(
        t`A sold option has vega $0.4$ per point. Volatility realises $3$ points above the volatility at which you sold. About how much do you lose?`,
        ['1.2', '0.13', '3.4', '0'],
        t`Vega times the difference in volatility: $0.4\times3$.`,
      ),
    ],
  },
  'greeks/costs-and-gaps': {
    intro:
      'Trading costs limit how often a hedge can be adjusted, and price gaps defeat it entirely. This lesson derives the volatility adjustment for costs, the best no-trade zone, and the loss of a hedged seller when the price jumps.',
    heads: {
      'Charge for the costs': 'Leland’s volatility adjustment',
      'Example: what do costs add?': 'Example: the price of hedging costs',
      'Better: wait until it matters': 'The no-trade zone',
      'Example: how wide?': 'Example: width of the no-trade zone',
      Gaps: 'Gap risk',
      'A jump goes through the hedge': 'Loss from a jump',
      'Example: on the desk, bad news after the close': 'Example: an overnight gap',
    },
    swaps: [
      [', topic 11.3. Let that pay', ' (see “Delta Hedging and Hedging Error”). Let that pay'],
      ['Part 15 builds one.', 'The lesson “Deep Hedging” builds one.'],
    ],
    summary: [
      t`With proportional cost $\kappa$ and interval $\delta t$, charge $\hat\sigma^2=\sigma^2\left[1+\tfrac{2\kappa}\sigma\sqrt{\tfrac2{\pi\delta t}}\right]$.`,
      'It is better to trade when the hedge has drifted too far than at fixed times.',
      'The best zone width grows with the cube root of the cost.',
      'A hedged seller loses on a jump in either direction, most of all with short-dated options.',
    ],
    checks: [
      q(
        'Trading costs become eight times as high. How does the width of the no-trade zone change?',
        [
          'It doubles',
          'It becomes eight times as wide',
          'It does not change',
          'It becomes four times as wide',
        ],
        'The width is proportional to the cube root of the cost.',
      ),
      q(
        t`A hedged option seller faces an overnight gap. Which option loses the most on a $10\%$ gap?`,
        [
          'At the money with one week left',
          'At the money with one year left',
          'Far out of the money with ten years left',
        ],
        'Gamma at the money grows as expiry approaches.',
      ),
      q(
        'Why does more frequent hedging not protect against gaps?',
        [
          'There is no chance to trade during the jump',
          'It costs too much',
          'Gamma is zero at that moment',
        ],
        'The price moves from one level to another with no trades in between.',
      ),
    ],
  },
  'greeks/incomplete-markets': {
    intro:
      'In an incomplete market some risks cannot be hedged away. This lesson presents three approaches: minimising the squared error, planning for the worst drift, and using only observed option prices.',
    heads: {
      'Incomplete market': 'Incomplete markets',
      'Way 1: make the mean squared miss small': 'Approach 1: mean–variance hedging',
      'Example: three futures': 'Example: hedging in a trinomial market',
      'Way 2: assume the worst about the drift': 'Approach 2: robust hedging',
      'How much should an underfunded pension fund gamble?': 'An underfunded pension fund',
      'Example: naive against robust': 'Example: naive and robust plans',
      'Way 3: trust only prices': 'Approach 3: model-free bounds',
      'Example: solve one by hand': 'Example: bounds for a lookback option',
      'The other side: a hedge without a model': 'Superhedging duality',
      'Example: on the desk, model risk in one number': 'Example: measuring model risk',
    },
    swaps: [
      ['By topic 10.5 there', 'By the lesson “The Fundamental Theorems of Asset Pricing” there'],
      ['of topic 11.2 again', 'of the lesson “Minimum Variance Hedging with Futures” again'],
      [
        'price range of topic 10.5',
        'price range of the lesson “The Fundamental Theorems of Asset Pricing”',
      ],
      [
        'the butterflies of topic 9.9',
        'the butterflies of the lesson “Option Strategies and Payoff Diagrams”',
      ],
    ],
    summary: [
      'In an incomplete market there are many risk-neutral measures, so no-arbitrage gives only a range of prices.',
      t`Mean–variance hedging uses $h=\operatorname{Cov}(H,\Delta S)/\operatorname{Var}(\Delta S)$.`,
      'Robust hedging chooses the plan that is best under the worst model considered possible.',
      'The highest model-free price equals the cost of the cheapest hedge that never fails.',
    ],
    checks: [
      q(
        'In a complete market, what is the mean–variance hedge ratio?',
        ['Delta, with zero error', 'Zero', 'One'],
        'The payoff can be replicated, so the smallest squared error is zero.',
      ),
      q(
        t`$\operatorname{Cov}(H,\Delta S)=60$ and $\operatorname{Var}(\Delta S)=150$. How many shares do you hold?`,
        ['0.4', '2.5', '0.6', '90'],
        t`$60/150=0.4$.`,
      ),
      q(
        t`The model-free range for a claim is $8$ to $8.5$. A client buys it from you at $8.8$. What can you do?`,
        [
          'Hedge for 8.5 and keep 0.3 for certain',
          'Make a profit only if your model is right',
          'Nothing, the price is unfair',
        ],
        t`The cost of the hedge that never fails is $8.5$.`,
      ),
    ],
  },
  'greeks/who-should-hedge': {
    intro:
      'A hedge should stabilise what an income can buy, not only the income itself. This lesson derives how much of a crop a producer should sell forward, and applies the result to an exporter with costs in foreign currency.',
    heads: {
      'How much of the crop should be sold ahead?': 'Deriving the optimal hedge',
      'Hedge spending power, not money': 'Hedging purchasing power',
      'Example: the farmer’s numbers': 'Example: a farmer’s hedge ratio',
      'Example: life gets cheaper when the crop does well': 'Example: a hedge ratio above one',
      'Example: a future that is not fair': 'Example: a biased futures price',
      'Example: on the desk, an exporter': 'Example: an exporter with foreign costs',
      'What the small model leaves out': 'Limits of the model',
    },
    summary: [
      'Utility can depend on the state of the world, not only on wealth.',
      'If the cost of living rises with your income, a full hedge adds risk.',
      'Costs in the same currency as the income are already a hedge. Hedge the net exposure.',
      'If the futures price differs from the expected price, it can pay to leave some risk open.',
    ],
    checks: [
      q(
        t`A firm receives $8$ million dollars and pays $5$ million dollars at the same time. How much should it sell forward to remove its currency risk?`,
        ['3 million', '8 million', '5 million', '13 million'],
        'Only the net exposure is at risk.',
      ),
      q(
        'A producer’s cost of living moves one for one with the price of the crop, and the producer is very averse to risk. How much should be sold forward?',
        ['None', 'All of it', 'Half of it'],
        'The income already follows the cost of living.',
      ),
      q(
        'The futures price is below the expected spot price. Compared with a fair price, a producer sells',
        ['less', 'more', 'the same'],
        'Selling forward now costs an expected amount, so keeping some risk is rewarded.',
      ),
    ],
  },
  'volatility-course/measuring-volatility': {
    intro:
      'Volatility is not observed directly and must be estimated from returns. This lesson compares realised volatility, EWMA and GARCH(1,1), derives the GARCH forecast, and shows how the parameters are fitted.',
    heads: {
      'Realised volatility': 'Realised volatility',
      'Example: how sure can you be?': 'Example: the sampling error',
      'Two memories': 'EWMA and GARCH(1,1)',
      'What GARCH knows about tomorrow, and about next month': 'GARCH forecasts',
      'Example: after a wild day': 'Example: forecasts after a volatile day',
      'Three facts about real returns, and one short formula': 'Stylised facts of returns',
      'Where do the three numbers come from?': 'Estimation by maximum likelihood',
      'Example: on the desk, one number for the risk report':
        'Example: EWMA against a moving window',
      'Shares fall and shake at the same time': 'Asymmetric volatility',
    },
    swaps: [
      [
        'That is the whole problem of this topic.',
        'This is the main difficulty in measuring volatility.',
      ],
    ],
    summary: [
      t`Realised volatility from $n$ returns has a relative error of about $1/\sqrt{2n}$.`,
      t`EWMA: $v_{t+1}=\lambda v_t+(1-\lambda)r_t^2$. It has no long-run level.`,
      t`GARCH(1,1): $v_{t+1}=\omega+\alpha r_t^2+\beta v_t$, with long-run variance $\omega/(1-\alpha-\beta)$.`,
      t`GARCH forecasts return to the long-run variance by the factor $\alpha+\beta$ each day.`,
    ],
    checks: [
      q(
        t`$\omega=3\cdot10^{-6}$, $\alpha=0.07$ and $\beta=0.90$. What is the long-run daily volatility?`,
        ['1%', '0.17%', '3%', '10%'],
        t`$V=3\cdot10^{-6}/0.03=10^{-4}$, whose root is $0.01$.`,
      ),
      q(
        t`$\alpha+\beta=0.9$, and tomorrow’s variance is $10$ units above the long-run level. What is the expected excess three days after that?`,
        ['7.3', '9', '0', '2.7'],
        t`$10\times0.9^3=7.29$.`,
      ),
      q(
        t`EWMA with $\lambda=0.95$ has variance $1$, and today’s squared return is $9$. What is the new variance?`,
        ['1.4', '5', '1', '8.6'],
        t`$0.95\times1+0.05\times9=1.4$.`,
      ),
    ],
  },
  'volatility-course/implied-volatility': {
    intro:
      'The implied volatility is the volatility at which the Black–Scholes formula gives the market price. This lesson proves that it exists and is unique, and computes it with Newton’s method from a safe starting point.',
    heads: {
      'There is exactly one': 'Existence and uniqueness',
      'Example: by hand, at the money': 'Example: an option at the money',
      'Example: a bad start and a good one': 'Example: the choice of starting point',
      'Example: on the desk, which one is dear?': 'Example: comparing two options',
      'Not a forecast, not quite': 'Implied volatility as a forecast',
    },
    swaps: [
      [
        'and is free money by topic 9.8',
        'and allows an arbitrage by the lesson “Put–Call Parity and No-Arbitrage Bounds”',
      ],
      ['it is the smile of the next topic', 'it is the smile of the next lesson'],
    ],
    summary: [
      t`Implied volatility solves $C_{BS}(\sigma)=C_{\text{market}}$. It exists for any price inside the no-arbitrage bounds.`,
      'Vega is positive, so the solution is unique.',
      t`Newton: $\sigma_{n+1}=\sigma_n+\dfrac{C_{\text{market}}-C_{BS}(\sigma_n)}{\text{Vega}(\sigma_n)}$.`,
      t`At the money $C\approx0.4\,S\sigma\sqrt T$, which gives a quick first guess.`,
    ],
    checks: [
      q(
        t`$S=K=100$, $r=0$, one year, and the call costs $8$. About what is the implied volatility?`,
        ['20%', '8%', '32%', '3.2%'],
        t`$8\approx40\sigma$, so $\sigma\approx20\%$.`,
      ),
      q(
        t`At $\sigma=20\%$ the formula gives $4.60$ with vega $0.20$ per point. The market price is $5.00$. What is the next Newton step?`,
        ['22%', '20.4%', '18%', '28%'],
        t`The price is $0.40$ too low, and $0.40/0.20=2$ points.`,
      ),
      q(
        'How do the implied volatilities of a European put and call with the same strike and expiry compare?',
        ['They are equal', 'The put’s is higher', 'The call’s is higher'],
        'Put–call parity ties the two prices together without using volatility.',
      ),
    ],
  },
  'volatility-course/smiles-and-surfaces': {
    intro:
      'Implied volatility differs across strikes and expiries, which contradicts the Black–Scholes model. This lesson describes the smile and the surface, prices a digital option with the skew, and gives the no-arbitrage conditions.',
    heads: {
      'Smile, skew, surface': 'Smile, skew and surface',
      'A smile changes chances': 'Digital options and the skew',
      'Example: the price of a digital': 'Example: pricing a digital with a skew',
      'Two rules against free money': 'No-arbitrage conditions',
      'Example: a surface with a hole': 'Example: calendar arbitrage',
      'Example: on the desk, a hedge with a skew': 'Example: the minimum-variance delta',
    },
    swaps: [
      ['We use it in the rest of this part.', 'We use it in the next lessons too.'],
      [
        'that is where the next topic starts.',
        'the lesson “Local Volatility and Dupire’s Formula” starts there.',
      ],
    ],
    summary: [
      'For share indices, low strikes have higher implied volatility: a downward skew.',
      t`A digital call costs $e^{-rT}N(d_2)-\text{Vega}\cdot\sigma'(K)$, so a negative skew makes it dearer.`,
      t`No butterfly arbitrage: $C_{KK}\ge0$. No calendar arbitrage: total variance does not fall with $T$.`,
      'Black–Scholes is used as a language for quoting prices, not as a description of the market.',
    ],
    checks: [
      q(
        t`Implied volatility at the money is $20\%$ for one year. What is the lowest two-year volatility that avoids calendar arbitrage (zero rates)?`,
        ['14.1%', '20%', '10%', '28.3%'],
        t`$\sigma_2^2\cdot2\ge0.04$, so $\sigma_2\ge\sqrt{0.02}$.`,
      ),
      q(
        t`With a downward skew, how does the price of a digital call compare with the flat-volatility value $N(d_2)$ (zero rates)?`,
        ['It is higher', 'It is lower', 'It is equal'],
        t`The correction is $-\text{Vega}\cdot\sigma'(K)$, and $\sigma'(K)<0$.`,
      ),
      q(
        'The share usually falls when its volatility rises. How does the minimum-variance delta of a call compare with the Black–Scholes delta?',
        ['It is smaller', 'It is larger', 'It is the same'],
        'When the share rises, volatility tends to fall and takes away part of the gain.',
      ),
    ],
  },
  'volatility-course/trading-volatility': {
    intro:
      'A variance swap pays the difference between realised and agreed variance. This lesson shows that it can be replicated with a strip of options weighted by the inverse square of the strike, and studies the premium earned by sellers.',
    heads: {
      'Variance swap': 'Variance swaps',
      'Example: what it pays': 'Example: payoff of a variance swap',
      'Realised variance from one hedged payoff': 'Realised variance and the log contract',
      'The logarithm from plain options': 'Replicating the log contract with options',
      'Example: by hand, with five options': 'Example: a variance strike from five options',
      'Why the weight one over K squared?': 'Why the weights are 1/K²',
      'Example: on the desk, are index options dear?': 'Example: selling variance for a year',
      'Volatility is harder than its square': 'Volatility swaps',
    },
    swaps: [
      ['of topic 12.3', 'of the lesson “Volatility Smiles and Surfaces”'],
      ['Topic 13.1 has more on j', 'The lesson “Jump-Diffusion Models” has more on j'],
    ],
    summary: [
      t`The payoff is $N(\sigma_{\text{realised}}^2-K_{\text{var}})$, and the variance strike makes it worth zero at the start.`,
      t`$K_{\text{var}}=\dfrac2T\left[\int_0^F\dfrac{P(K)}{K^2}dK+\int_F^\infty\dfrac{C(K)}{K^2}dK\right]$ with zero rates.`,
      'The replication holds for any continuous path. Jumps cause an error.',
      'Sellers of variance gain in most months and lose heavily in a few.',
    ],
    checks: [
      q(
        t`The strike is $20$ and the vega notional is ₹2 lakh. Volatility realises $25$. What does the buyer receive?`,
        ['₹11.25 lakh', '₹10 lakh', '₹5 lakh', '₹22.5 lakh'],
        t`One variance point is worth $2/40=0.05$ lakh, and $(625-400)\times0.05=11.25$.`,
      ),
      q(
        'Why does the strip give low strikes a larger weight?',
        [
          t`The weights are proportional to $1/K^2$, which keeps the sensitivity to variance constant`,
          'Low strikes are cheaper',
          'The share usually falls',
        ],
        'Equal numbers of options would react more to volatility at high prices.',
      ),
      q(
        t`How does the fair strike of a volatility swap compare with $\sqrt{K_{\text{var}}}$?`,
        ['It is lower', 'It is higher', 'It is equal'],
        t`By Jensen’s inequality, $\E\sqrt V\le\sqrt{\E V}$.`,
      ),
    ],
  },
  'volatility-course/local-volatility': {
    intro:
      'A local volatility model lets volatility depend on the price and the date, and fits all option prices exactly. This lesson reads Dupire’s formula, relates local to implied volatility, and explains the model’s weakness.',
    heads: {
      'Local volatility model': 'The local volatility model',
      'Implied volatility is an average of local volatility':
        'Implied volatility as an average of local volatility',
      'Example: from terrain to smile': 'Example: implied volatility from local volatility',
      'Example: which way does the smile move?': 'Example: how the smile moves with the share',
      'Example: on the desk, a contract on tomorrow’s smile': 'Example: a cliquet',
      'Fitting is not explaining': 'Fit and explanation',
    },
    swaps: [
      [
        'Topic 8.9 found the ter',
        'The lesson “Kolmogorov Forward and Backward Equations” found the ter',
      ],
      [
        'The two rules of topic 12.3',
        'The two rules of the lesson “Volatility Smiles and Surfaces”',
      ],
      [
        'the one in topic 12.3 first',
        'the one in the lesson “Volatility Smiles and Surfaces” first',
      ],
    ],
    summary: [
      t`$dS=rS\,dt+\sigma(t,S)S\,dW$, with one source of noise, so the market stays complete.`,
      t`Dupire, with zero rates: $\sigma(T,K)^2=\dfrac{2C_T}{K^2C_{KK}}$.`,
      'For short expiries, implied volatility is about the average of local volatility between spot and strike.',
      'The model fits today’s surface exactly but predicts the wrong future smiles.',
    ],
    checks: [
      q(
        t`Local volatility is $20\%$ at $100$ and rises to $26\%$ at $90$, linearly. About what is the short-dated implied volatility at strike $90$ with the share at $100$?`,
        ['23%', '26%', '20%', '32%'],
        'It is the average along the way, or the local volatility halfway.',
      ),
      q(
        t`The slope of implied volatility at the money is $-0.2$ points per rupee. What is the slope of local volatility, for short expiries?`,
        ['−0.4', '−0.1', '−0.2', '0.4'],
        'The local skew is about twice as steep as the implied skew.',
      ),
      q(
        'Which product is most sensitive to the model’s wrong future smiles?',
        ['A cliquet', 'A European call', 'A forward'],
        'A cliquet depends on future short-dated options, while a European call is fitted exactly.',
      ),
    ],
  },
  'volatility-course/regime-switching': {
    intro:
      'A regime-switching model lets volatility jump between a calm and a volatile state that cannot be seen. This lesson derives its long-run behaviour and uses Bayes’ rule to estimate the current state from returns.',
    heads: {
      'Two-regime model': 'The two-regime model',
      'What the chain gives at once': 'Durations and long-run probabilities',
      'Example: fat tails from two bells': 'Example: kurtosis of a two-regime model',
      'Guess the mood from the returns': 'The filter',
      'Example: one bad day, one quiet day': 'Example: updating after two returns',
      'Example: on the desk, how much risk today?': 'Example: position size by regime',
      'Moods are made, not found': 'Overfitting regimes',
    },
    swaps: [
      ['From topic 6.2:', 'From the lesson “Markov Chains”:'],
      ['Part 16 comes back to', 'The lesson “Power Laws and Market Crashes” comes back to'],
    ],
    summary: [
      'A hidden Markov chain switches between two volatilities.',
      t`A state with stay probability $q$ lasts $1/(1-q)$ days on average.`,
      'Mixing two normals gives fat tails, although each state is normal.',
      'The filter predicts with the transition probabilities, then updates with Bayes’ rule.',
    ],
    checks: [
      q(
        t`The volatile state continues with probability $0.95$ each day. How long does it last on average?`,
        ['20 days', '5 days', '95 days', '1.05 days'],
        t`$1/(1-0.95)=20$.`,
      ),
      q(
        t`Calm continues with probability $0.99$ and volatile with $0.96$. What is the long-run share of volatile days?`,
        ['20%', '4%', '50%', '1%'],
        t`$\pi=0.01/(0.01+0.04)=0.2$.`,
      ),
      q(
        'A chart that colours past regimes uses all the data. Why is it misleading for trading?',
        [
          'It uses later returns that were not known at the time',
          'It uses too few states',
          'The colours are random',
        ],
        'A trader has only the filtered probability, which is less certain than the smoothed one.',
      ),
    ],
  },
  'volatility-course/rough-volatility': {
    intro:
      'Measured volatility is rougher than Brownian motion, with a Hurst exponent near 0.1. This lesson defines fractional Brownian motion, estimates the exponent, links it to the short-dated skew, and introduces path signatures.',
    heads: {
      'What does H do to the steps?': 'Correlation and roughness of the increments',
      'How the paper found it': 'Estimating H from data',
      'Example: read H off two numbers': 'Example: H from two lags',
      'Example: what it means for smiles': 'Example: roughness and the short-dated skew',
      'A better forecast': 'Forecasting with fractional Brownian motion',
      'Signatures: describe a path without a model': 'Path signatures',
      'Example: the order matters': 'Example: the order of moves',
      'Example: on the desk, a warning': 'Example: noise that looks like roughness',
    },
    swaps: [
      [
        'this sum settles at one, topic 8.1.',
        'this sum settles at one (see “Quadratic Variation”).',
      ],
    ],
    summary: [
      t`Fractional Brownian motion has $\E[(W^H_t-W^H_s)^2]=|t-s|^{2H}$. $H=\tfrac12$ is ordinary Brownian motion.`,
      t`For $H<\tfrac12$ increments are negatively correlated and the path is rougher.`,
      t`Log volatility of many indices has $H$ near $0.1$.`,
      t`Rough models produce the steep skew $T^{H-1/2}$ seen for short expiries.`,
    ],
    checks: [
      q(
        t`For $H=0.25$, by what factor does the variance of an increment grow when the time is multiplied by $16$?`,
        ['4', '16', '2', '8'],
        t`$16^{2H}=16^{0.5}=4$.`,
      ),
      q(
        t`How are successive increments related when $H<\tfrac12$?`,
        ['Negatively correlated', 'Positively correlated', 'Independent'],
        t`Their correlation is $2^{2H-1}-1$, which is negative for $H<\tfrac12$.`,
      ),
      q(
        t`Measurement noise in daily volatility estimates makes the estimated $H$`,
        ['too low', 'too high', 'unchanged'],
        'Independent errors add the same amount at every lag, which flattens the growth.',
      ),
    ],
  },
};
