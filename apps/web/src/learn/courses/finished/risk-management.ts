/** Portfolio Theory and Risk Management, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'risk/kinds-of-risk': {
    intro:
      'Losses can come from market moves, defaults, illiquidity, funding, operations or legal problems. This lesson classifies financial risks, defines leverage, and shows how forced selling can turn a small fall into a large one.',
    heads: {
      'Why a fall makes people sell': 'Leverage and forced selling',
      'Example: one fall, two funds': 'Example: deleveraging in two funds',
      'Example: right, and broke': 'Example: funding risk',
      'Example: on the desk, name the risk': 'Example: classifying risks',
      'They arrive together': 'Risks are connected',
    },
    summary: [
      t`Leverage is assets divided by equity. A fall of $x$ in assets costs a fraction $\ell x$ of the equity.`,
      'A fund that must keep its leverage constant sells after a fall and buys after a rise.',
      'Funding risk: a correct position can be closed before it pays off.',
      'In a crisis market, credit and liquidity risks tend to occur together.',
    ],
    checks: [
      q(
        t`A fund has leverage $5$. Its assets fall by $8\%$. How much of its equity is lost?`,
        ['40%', '8%', '13%', '1.6%'],
        t`$\ell x=5\times8\%$.`,
      ),
      q(
        t`A fund has equity $20$ and assets $100$ at its limit of leverage $5$. It loses $4$. How much must it sell?`,
        ['16', '4', '20', '80'],
        t`Equity is $16$, so assets may be $80$, and it holds $96$.`,
      ),
      q(
        'A counterparty goes bankrupt while it owes you money on a swap. Which risk is this?',
        ['Credit risk', 'Market risk', 'Operational risk', 'Legal risk'],
        'The other side cannot pay what it owes.',
      ),
    ],
  },
  'risk/mean-variance': {
    intro:
      'Mean–variance analysis finds the portfolio with the lowest risk for each expected return. This lesson derives the efficient frontier, the tangency portfolio and the CAPM line, and shows how sensitive the weights are to estimation errors.',
    heads: {
      'Portfolio in two numbers': 'Portfolio mean and variance',
      'The calmest portfolio for a given return': 'Deriving the efficient frontier',
      'With a bank account: one risky mix for all': 'The tangency portfolio and the CAPM',
      'Example: the best mix by hand': 'Example: a two-asset tangency portfolio',
      'Example: check the line': 'Example: checking the CAPM relation',
      'Example: on the desk, how sure are you of the mean?':
        'Example: sensitivity to the expected return',
      'What helps in practice': 'Practical improvements',
    },
    summary: [
      t`$\mu_p=w^\top\mu$ and $\sigma_p^2=w^\top\Sigma w$. The frontier is a hyperbola in $(\sigma,\mu)$.`,
      t`With a riskless asset, everyone holds the same risky portfolio, $w\propto\Sigma^{-1}(\mu-r\mathbf1)$.`,
      t`At the optimum, $\mu_i-r=\beta_i(\mu_M-r)$.`,
      'Expected returns are estimated poorly, and the optimal weights react strongly to them.',
    ],
    checks: [
      q(
        t`Two uncorrelated assets have variances $0.04$ and $0.01$. What weight does the first have in the minimum-variance portfolio?`,
        ['20%', '80%', '50%', '33%'],
        t`The weights are proportional to $1/\sigma^2$: $25$ and $100$.`,
      ),
      q(
        t`The riskless rate is $5\%$, the market returns $11\%$, and a share has $\beta=1.5$. What does the CAPM give for its expected return?`,
        ['14%', '16.5%', '9%', '11%'],
        t`$5\%+1.5\times6\%$.`,
      ),
      q(
        t`You hold half of your money in a risky portfolio with volatility $20\%$ and half in the bank. What is your volatility?`,
        ['10%', '20%', '14.1%', '5%'],
        'Volatility scales with the weight of the risky portfolio.',
      ),
    ],
  },
  'risk/factor-models': {
    intro:
      'A factor model explains the returns of many assets with a few common sources of risk. This lesson derives the covariance matrix it implies, proves the arbitrage pricing relation, and finds factors with principal components.',
    heads: {
      'Where correlation comes from': 'Covariance implied by factors',
      'Arbitrage pricing: the mean must follow the loadings': 'Arbitrage pricing theory',
      'Example: find the free profit': 'Example: an arbitrage between two portfolios',
      'Example: two shares, one market': 'Example: correlation in a one-factor model',
      'Where do factors come from?': 'Finding the factors',
      'Example: ten interest rates, three moves': 'Example: principal components of interest rates',
      'Example: on the desk, take the wind out': 'Example: hedging the market factor',
      'Hundreds of factors': 'The factor zoo',
    },
    swaps: [['good, topic 5.4. Ask', 'good (see “Multiple Testing and Data Snooping”). Ask']],
    summary: [
      t`$R_i=\alpha_i+\sum_k\beta_{ik}F_k+\varepsilon_i$, with noise that is specific to each asset.`,
      t`The implied covariance is $\Sigma=B\Sigma_FB^\top+D$, with far fewer parameters.`,
      'Without arbitrage, expected returns are linear in the loadings.',
      'Three components, level, slope and curvature, explain most movements of a yield curve.',
    ],
    checks: [
      q(
        t`Two shares have betas $1$ and $0.5$, and the market variance is $0.04$. What is their covariance in a one-factor model?`,
        ['0.02', '0.04', '0.06', '0.01'],
        t`$\beta_1\beta_2\sigma_M^2=0.5\times0.04$.`,
      ),
      q(
        t`A share has $\beta=1$, market volatility is $15\%$ and its own noise is $20\%$. What is its total volatility?`,
        ['25%', '35%', '20%', '17.5%'],
        t`$\sqrt{0.0225+0.04}=0.25$.`,
      ),
      q(
        t`Two broad portfolios with betas $1$ and $2$ earn $4\%$ and $7\%$ above the riskless rate. Is there an arbitrage?`,
        [
          'Yes, since the reward per unit of beta differs',
          'No, the higher beta earns more',
          'It cannot be decided',
        ],
        t`Without arbitrage the second should earn $8\%$. Hold two of the first against one of the second.`,
      ),
    ],
  },
  'risk/value-at-risk': {
    intro:
      'Value at risk is a quantile of the loss distribution, and expected shortfall is the average loss beyond it. This lesson computes both, compares three estimation methods, and tests a VaR model against realised losses.',
    heads: {
      'VaR and ES': 'Value at risk and expected shortfall',
      'If losses are normal': 'VaR and ES for normal losses',
      'Example: one position': 'Example: VaR of a single position',
      'Three ways to get the losses': 'Three estimation methods',
      'Example: fat tails hide at 95%': 'Example: normal and Student’s t losses',
      'Example: VaR punishes a good idea': 'Example: VaR is not subadditive',
      'Is the number honest? Count the misses': 'Backtesting VaR',
      'Example: on the desk, a quiet model': 'Example: clustered exceptions',
      'What the number does not say': 'Limits of VaR',
    },
    summary: [
      t`$P(L>\text{VaR}_p)=1-p$ and $\text{ES}_p=\E[L\mid L>\text{VaR}_p]$.`,
      t`For normal losses the $99\%$ VaR is $2.33\sigma$ and the ES is $2.67\sigma$.`,
      t`VaR over $n$ independent days is $\sqrt n$ times the one-day VaR.`,
      'VaR can rise when portfolios are combined. ES cannot.',
    ],
    checks: [
      q(
        t`A position has a daily volatility of ₹10 lakh. What is its one-day $99\%$ VaR for normal losses?`,
        ['₹23.3 lakh', '₹16.4 lakh', '₹10 lakh', '₹26.7 lakh'],
        t`$2.326\times10$. The value $26.7$ is the expected shortfall.`,
      ),
      q(
        t`How many exceptions do you expect in $250$ days from a correct $99\%$ VaR model?`,
        ['2.5', '25', '0', '1'],
        t`$250\times1\%$.`,
      ),
      q(
        'The one-day VaR is ₹4 crore. What is the nine-day VaR under the square-root rule?',
        ['₹12 crore', '₹36 crore', '₹4 crore', '₹13.3 crore'],
        t`$\sqrt9\times4$.`,
      ),
    ],
  },
  'risk/inside-var': {
    intro:
      'A total risk number is useful only if it can be traced to its sources. This lesson splits VaR into components with Euler’s theorem, extends it to options with gamma, and estimates far tails with extreme value theory.',
    heads: {
      'Split the risk without a remainder': 'Component VaR: Euler’s theorem',
      'Example: two desks': 'Example: component VaR of two desks',
      'Options bend the loss': 'Delta–gamma VaR',
      'Example: a hedged book is not a safe book': 'Example: two books with gamma',
      'Example: a bond': 'Example: VaR of a bond position',
      'Beyond the data: extreme values': 'The generalised Pareto distribution',
      'Example: read the far tail': 'Example: estimating extreme quantiles',
      'Example: on the desk, who pays for the hedge?': 'Example: negative component VaR',
      'Three soft spots': 'Points to watch',
    },
    swaps: [
      [
        'level, slope and bend from topic 14.3, one',
        'level, slope and curvature from the lesson “Factor Models and Arbitrage Pricing”, one',
      ],
    ],
    summary: [
      'If risk scales with position size, it equals the sum of size times marginal risk.',
      t`The component of desk $i$ is $z\,\operatorname{Cov}(L_i,L)/\sigma_L$ for normal losses.`,
      'Negative gamma makes the true VaR larger than the delta VaR.',
      'Losses beyond a high threshold follow approximately a generalised Pareto distribution.',
    ],
    checks: [
      q(
        t`Two desks have volatilities $3$ and $4$ and are uncorrelated. What share of the total variance comes from the second?`,
        ['64%', '57%', '80%', '50%'],
        t`$16/(9+16)=0.64$.`,
      ),
      q(
        'A desk has a negative component VaR. What happens to the total VaR if it is closed?',
        ['It rises', 'It falls', 'It does not change'],
        'The desk hedges the others, so removing it increases the risk.',
      ),
      q(
        'A book has zero delta and negative gamma. What does the delta-normal VaR say?',
        ['Zero, although losses are possible', 'The correct loss', 'Too much'],
        'The linear approximation sees no risk, while any large move costs money.',
      ),
    ],
  },
  'risk/default': {
    intro:
      'Default probabilities can be read from history, from bond spreads, or from share prices. This lesson defines the hazard rate, links it to the credit spread, and derives the Merton model, in which equity is a call on the firm’s assets.',
    heads: {
      'Hazard rate, recovery': 'Hazard rate and recovery',
      'From hazard to survival, and to the spread': 'Survival probability and credit spread',
      'Example: read a spread': 'Example: default probability from a spread',
      'Merton: shares are a call on the company': 'The Merton model',
      'Example: find the hidden company': 'Example: solving for asset value and volatility',
      'Two sets of odds': 'Real and risk-neutral default probabilities',
      'Example: ratings that move': 'Example: a rating transition matrix',
      'Example: on the desk, shares against debt': 'Example: a debt-financed share buyback',
      'Where Merton fails': 'Limits of the Merton model',
    },
    swaps: [[t`with $V$ as unit, topic 13.6.`, t`with $V$ as unit (see “Change of Numéraire”).`]],
    summary: [
      t`With hazard rate $\lambda$, survival to time $t$ has probability $e^{-\int_0^t\lambda\,ds}$.`,
      t`The credit triangle: $s\approx\lambda(1-R)$.`,
      'Merton: equity is a call on the assets with strike equal to the debt, and lenders have sold a put.',
      'Default probabilities implied by prices are risk-neutral and usually exceed historical ones.',
    ],
    checks: [
      q(
        t`A spread is $2.4\%$ and recovery is $40\%$. What is the implied hazard rate?`,
        ['4% a year', '2.4% a year', '6% a year', '1.44% a year'],
        t`$\lambda=s/(1-R)=2.4/0.6$.`,
      ),
      q(
        t`The hazard rate is $5\%$ a year. What is the probability of default within four years?`,
        ['18.1%', '20%', '5%', '81.9%'],
        t`$1-e^{-0.2}=0.181$.`,
      ),
      q(
        'In the Merton model the asset volatility rises while the asset value stays the same. What happens?',
        ['Equity gains and debt loses', 'Equity loses and debt gains', 'Both lose'],
        'The call held by the owners is worth more, and so is the put sold by the lenders.',
      ),
    ],
  },
  'risk/credit-portfolio': {
    intro:
      'The risk of a loan portfolio comes from many defaults in the same year. This lesson uses the one-factor Vasicek model to compute expected loss and capital, and extends it to rating changes with CreditMetrics.',
    heads: {
      'The loss of a bad year in one line': 'Worst-case default rate and capital',
      'Example: a pool of ₹1,000 crore': 'Example: capital for a loan pool',
      'CreditMetrics: ratings from bell curves': 'Rating changes: the CreditMetrics approach',
      'Example: one bond over a year': 'Example: value distribution of one bond',
      'Example: together, how often?': 'Example: joint default probability',
      'Example: on the desk, one big name': 'Example: concentration risk',
      'What the formula leaves out': 'Limits of the model',
    },
    swaps: [
      ['In topic 3.6 we', 'In the lesson “The Gaussian Copula and the 2008 Crisis” we'],
      ['Recall topic 3.6. In', 'Recall the large-pool formula. In'],
    ],
    summary: [
      t`The $99.9\%$ default rate is $N\!\left(\dfrac{N^{-1}(p)+\sqrt\rho\,N^{-1}(0.999)}{\sqrt{1-\rho}}\right)$.`,
      'Expected loss is a cost and belongs in the price. Capital covers the unexpected part.',
      'Higher correlation leaves the expected loss unchanged and raises the capital.',
      'The large-pool formula ignores concentration in single borrowers.',
    ],
    checks: [
      q(
        t`A pool of ₹500 crore has default probability $3\%$ and recovery $40\%$. What is the expected loss?`,
        ['₹9 crore', '₹15 crore', '₹6 crore', '₹300 crore'],
        t`$500\times0.03\times0.6=9$.`,
      ),
      q(
        t`For $\rho=0$, what is the $99.9\%$ default rate of a very large pool?`,
        [t`$p$`, '0', '100%', t`$N^{-1}(p)$`],
        'Independent defaults average out, so the default rate is the same every year.',
      ),
      q(
        t`Two pools have the same size and default probability. One has $1000$ equal loans, the other a single borrower with half of the exposure. Which needs more capital?`,
        ['The second', 'The first', 'Both the same'],
        'One default would cost half of the pool. The large-pool formula misses this.',
      ),
    ],
  },
  'risk/credit-derivatives': {
    intro:
      'A credit default swap insures against the default of a borrower. This lesson derives its fair spread, explains how tranches of a loan pool share losses, and shows why slices of slices failed in 2008.',
    heads: {
      'Credit default swap, CDS': 'Credit default swap (CDS)',
      'The fair spread': 'The fair CDS spread',
      'Example: both legs': 'Example: valuing both legs',
      'Example: on the desk, a trade that moves': 'Example: marking a CDS to market',
      'Bond and swap must agree': 'The bond–CDS basis',
      'Securitisation: cutting a pool': 'Securitisation and tranches',
      'Example: correlation is the product': 'Example: tranche spreads and correlation',
      'Example: slices of slices': 'Example: a CDO of tranches',
      'Five things that went wrong': 'Why securitisation failed in 2008',
    },
    swaps: [['has a formula in this part.', 'has a formula in this course.']],
    summary: [
      t`The fair spread sets the premium leg equal to the protection leg, and is about $\lambda(1-R)$.`,
      'A bond plus protection on it is close to a riskless bond.',
      t`A tranche from $a$ to $d$ absorbs pool losses between $a$ and $d$.`,
      'Correlation shifts risk from the equity tranche to the senior tranche and leaves the pool’s expected loss unchanged.',
    ],
    checks: [
      q(
        t`A pool loses $5\%$. How much does the $3\%$–$7\%$ tranche lose?`,
        ['50% of its size', '5% of its size', '100% of its size', '2% of its size'],
        t`$(5-3)/(7-3)=50\%$.`,
      ),
      q(
        'You sold CDS protection and the spread widens. What happens to your position?',
        ['It loses value', 'It gains value', 'Nothing until a default'],
        'The protection you sold has become more expensive to buy back.',
      ),
      q(
        t`The hazard rate is $3\%$ and recovery $40\%$. About what is the fair CDS spread?`,
        ['1.8%', '3%', '1.2%', '5%'],
        t`$3\%\times0.6$.`,
      ),
    ],
  },
  'risk/counterparty': {
    intro:
      'In a derivative either side may owe money to the other, and the amount changes daily. This lesson defines exposure and expected exposure, derives the credit valuation adjustment, and explains netting, collateral and wrong-way risk.',
    heads: {
      'CVA in one sum': 'Deriving the CVA',
      'The hump of a swap': 'Exposure profile of a swap',
      'Example: a five-year swap': 'Example: CVA of a five-year swap',
      'Example: an option': 'Example: CVA of a bought option',
      'Example: on the desk, netting': 'Example: netting',
      'Wrong way': 'Wrong-way risk',
    },
    summary: [
      t`Exposure is $V_t^+$: you lose only if the contract is worth something to you.`,
      t`$\text{CVA}=(1-R)\sum\text{discounted }\text{EE}(t_i)\times P(\text{default in period }i)$.`,
      'The exposure of a swap peaks at about one third of its life.',
      'Netting and collateral reduce exposure. Wrong-way risk raises it.',
    ],
    checks: [
      q(
        t`With one client you have deals worth $+10$, $-6$ and $-1$. What is your exposure with netting?`,
        ['3', '10', '7', '17'],
        t`$\max(10-6-1,0)=3$. Without netting it would be $10$.`,
      ),
      q(
        t`You own an option worth ₹20 lakh, fully paid. The seller defaults with total probability $5\%$ over its life, and recovery is $40\%$. What is the CVA?`,
        ['₹0.6 lakh', '₹1 lakh', '₹0.4 lakh', '₹12 lakh'],
        t`$0.6\times20\times0.05=0.6$.`,
      ),
      q(
        'Which trade has wrong-way risk?',
        [
          'Buying a put on a bank from that bank',
          'Buying a put on a bank from another country’s bank',
          'Selling a call on an index',
        ],
        'The put gains value exactly when its seller is in trouble.',
      ),
    ],
  },
  'risk/risk-capital': {
    intro:
      'Banks hold capital against unexpected losses from all sources, including errors and fraud. This lesson models yearly operational losses, summarises the Basel rules, and measures desks and loans by their return on capital.',
    heads: {
      'A year of accidents': 'The compound Poisson loss model',
      'Example: ten accidents a year': 'Example: a yearly loss distribution',
      'The Basel rules on one page': 'The Basel rules',
      'Which desk should grow?': 'Marginal return on capital',
      'Example: the wrong yardstick': 'Example: comparing two desks',
      'Example: on the desk, price a loan': 'Example: pricing a loan with RAROC',
      'Controls that cost little': 'Simple controls',
      'A thousand-year number from ten years': 'Limits of the estimate',
    },
    swaps: [
      ['by the rule for conditional variance in topic 3.2.', 'by the law of total variance.'],
    ],
    summary: [
      'Economic capital is a high quantile of the yearly loss minus the expected loss.',
      'With heavy-tailed losses, the worst year is dominated by one single event.',
      'RAROC is income minus costs minus expected loss, divided by economic capital.',
      'A desk should grow if its income per unit of marginal risk exceeds the bank’s average.',
    ],
    checks: [
      q(
        'A loan of ₹200 crore brings ₹6 crore of income, ₹1 crore of costs and ₹2 crore of expected loss, on ₹15 crore of capital. What is the RAROC?',
        ['20%', '40%', '3%', '33%'],
        t`$(6-1-2)/15=20\%$.`,
      ),
      q(
        t`Accidents occur at rate $20$ a year with mean cost ₹5 lakh. What is the expected yearly loss?`,
        ['₹1 crore', '₹5 lakh', '₹25 lakh', '₹10 crore'],
        t`$20\times5=100$ lakh.`,
      ),
      q(
        'Which losses does economic capital cover?',
        ['Unexpected ones', 'Expected ones', 'All of them'],
        'Expected losses are a cost of business and are charged in the price.',
      ),
    ],
  },
  'risk/judging': {
    intro:
      'A back-test shows what a strategy would have earned, but luck and selection distort it. This lesson derives the error of a Sharpe ratio, the effect of trying many strategies, and typical drawdowns, and lists common mistakes in back-tests.',
    heads: {
      'Sharpe ratio': 'The Sharpe ratio',
      'How sure is a measured Sharpe ratio?': 'Standard error of a Sharpe ratio',
      'Example: life with a good strategy': 'Example: how often a good strategy loses',
      'The best of many worthless strategies': 'The best of many unskilled strategies',
      'Example: how deep, even with skill?': 'Example: typical maximum drawdowns',
      'Example: costs eat Sharpe ratios': 'Example: the effect of trading costs',
      'Seven sins of a back-test': 'Common mistakes in back-tests',
      'Example: on the desk, too smooth': 'Example: smoothed returns',
      'One number for two kinds of pain': 'Limits of the Sharpe ratio',
    },
    summary: [
      t`A yearly Sharpe ratio is about $\sqrt{252}\approx15.9$ times the daily one.`,
      t`Measured over $T$ years, its error is about $1/\sqrt T$.`,
      t`The best of $n$ worthless strategies shows a positive ratio that grows with $n$.`,
      'The Sharpe ratio ignores skew. Selling far-out options looks excellent until a crash.',
    ],
    checks: [
      q(
        t`A strategy earns $12\%$ with volatility $10\%$, and the riskless rate is $4\%$. What is its Sharpe ratio?`,
        ['0.8', '1.2', '3', '0.4'],
        t`$(12-4)/10$.`,
      ),
      q(
        t`A true Sharpe ratio is $1$. How likely is a loss over four years?`,
        ['2.3%', '16%', '25%', '0%'],
        t`$N(-1\times\sqrt4)=N(-2)$.`,
      ),
      q(
        t`A ratio of $1.5$ was measured over one year, for the best of $100$ strategies. What do you conclude?`,
        [
          'It is less than luck alone would give',
          'The strategy is very good',
          'The ratio is significant',
        ],
        t`The best of $100$ unskilled strategies shows about $2.5$ over one year.`,
      ),
    ],
  },
  'risk/bet-size': {
    intro:
      'Even with a favourable bet, the size of the stake decides between growth and ruin. This lesson derives the Kelly criterion for a simple bet and for a risky asset, and explains why most investors use a fraction of it.',
    heads: {
      'The size that grows fastest': 'Deriving the Kelly fraction',
      'Example: a coin at 55%': 'Example: a coin with a 55% chance',
      'The same for a share': 'Kelly sizing for a risky asset',
      'How deep will you fall?': 'Drawdowns under Kelly betting',
      'Example: the index': 'Example: Kelly sizing for an index',
      'Example: on the desk, selling insurance': 'Example: selling far-out options',
      'Why people bet half': 'Fractional Kelly',
    },
    swaps: [
      ['from topic 8.4.', 'from the lesson “Itô’s Lemma”.'],
      ['with drift, topic 8.1.', 'with drift (see “Hitting Times and the Running Maximum”).'],
    ],
    summary: [
      t`For a bet with odds $b$: $f^*=\dfrac{pb-q}b$.`,
      t`For an asset with excess return $m$ and volatility $s$: $f^*=m/s^2$.`,
      'Betting twice the Kelly fraction gives about zero extra growth. More leads to ruin.',
      'Half Kelly keeps three quarters of the growth and halves the volatility.',
    ],
    checks: [
      q(
        t`You win an even-money bet with probability $0.6$. What fraction does Kelly recommend?`,
        ['20%', '60%', '10%', '40%'],
        t`$p-q=0.6-0.4$.`,
      ),
      q(
        t`An asset has excess return $8\%$ and volatility $20\%$. What is the Kelly position?`,
        ['200% of wealth', '40% of wealth', '100% of wealth', '8% of wealth'],
        t`$0.08/0.04=2$.`,
      ),
      q(
        'You overestimate your edge by a factor of two and bet full Kelly. What is your extra growth, for a small edge?',
        ['About zero', 'Half of the maximum', 'Three quarters of the maximum'],
        'You bet twice the correct fraction, where the growth curve returns to zero.',
      ),
    ],
  },
  'risk/blow-ups': {
    intro:
      'Famous trading losses had simple causes: leverage, doubling up, lack of cash and weak controls. This lesson studies Barings, LTCM, Metallgesellschaft, Orange County and others, with a calculation for each.',
    heads: {
      'Doubling up: ruin by arithmetic': 'The doubling strategy and its ruin probability',
      'Example: a sure profit and 25 times leverage': 'Example: LTCM and leverage',
      'Example: a hedge that needs cash': 'Example: Metallgesellschaft',
      'Example: the county and the rates': 'Example: Orange County',
      'Example: on the desk, read the warning signs': 'Example: warning signs on a trading desk',
      'What to take home': 'Lessons for risk management',
      'Easy to say afterwards': 'Hindsight bias',
    },
    swaps: [
      [
        'It is optional stopping, topic 6.5, with a limit',
        'It is optional stopping (see “Optional Stopping and Optimal Stopping”) with a limit',
      ],
    ],
    summary: [
      'Doubling after each loss turns many small wins into one ruinous loss.',
      t`Leverage of $\ell$ is wiped out by a fall of $1/\ell$ in the assets.`,
      'A hedge that is right in value can fail through cash calls on the way.',
      'Question unusual profits as hard as losses, and separate trading from booking.',
    ],
    checks: [
      q(
        t`A fund runs $25$ times leverage. Which loss on its assets wipes out its equity?`,
        ['4%', '25%', '2.5%', '10%'],
        t`$1/25$.`,
      ),
      q(
        t`You double after every loss, starting with $1$. How much have you lost after $6$ losses in a row?`,
        ['63', '6', '32', '64'],
        t`$1+2+4+8+16+32=2^6-1$.`,
      ),
      q(
        'A desk that should do riskless arbitrage reports large profits and needs ever more margin cash. What is the most likely explanation?',
        [
          'It holds a one-sided position',
          'Its arbitrage is very good',
          'The exchange has made an error',
        ],
        'In true arbitrage, cash that goes out on one side comes back on the other.',
      ),
    ],
  },
};
