/** Statistical Inference and Time Series, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'data/estimators': {
    intro:
      'An estimator turns data into a guess of an unknown quantity. This lesson defines bias, consistency and mean squared error, and shows that a slightly biased estimator can be more accurate than an unbiased one.',
    heads: {
      'Two ways to be wrong': 'The bias–variance decomposition',
      'Example: a crooked rule that wins': 'Example: shrinking a sample mean',
      'Example: counting tanks': 'Example: the German tank problem',
    },
    summary: [
      'An estimator is a function of the data, so it is itself random.',
      t`$\operatorname{MSE}=\operatorname{Var}\hat\theta+\operatorname{bias}^2$.`,
      'A consistent estimator converges to the true value as the sample grows.',
      'When the noise is large, shrinking an estimate towards zero can lower its mean squared error.',
    ],
    checks: [
      q(
        t`An estimator has bias $3$ and variance $16$. What is its mean squared error?`,
        ['25', '19', '13', '7'],
        t`$16+3^2=25$.`,
      ),
      q(
        t`Estimator A is unbiased with variance $10$. Estimator B has bias $1$ and variance $4$. Which has the smaller mean squared error?`,
        ['B, with 5', 'A, with 10', 'They are equal'],
        t`B has $4+1=5$. Being unbiased is not enough to be the more accurate one.`,
      ),
      q(
        t`Serial numbers run $1,\dots,N$. You see $4$ of them, the largest being $80$. What is the unbiased estimate of $N$?`,
        ['99', '80', '100', '160'],
        t`$m\left(1+\tfrac1k\right)-1=80\times1.25-1=99$.`,
      ),
    ],
  },
  'data/sample-variance': {
    intro:
      'The sample mean and the sample variance are the two most used estimators. This lesson explains the divisor n − 1, gives the standard error of each estimator, and shows why a mean return is so much harder to measure than a volatility.',
    heads: {
      'Why n − 1': 'Unbiasedness of the sample variance',
      'How exact are they?': 'Standard errors',
      'Example: more looks, or a longer look?': 'Example: sampling frequency and sample length',
    },
    summary: [
      t`$S^2=\tfrac1{n-1}\sum(X_i-\bar X)^2$ is unbiased for $\sigma^2$.`,
      'Distances from the sample mean are a little too short, which costs one observation.',
      t`$\mathrm{se}(\bar X)=\sigma/\sqrt n$. For normal data $\mathrm{se}(S^2)=\sigma^2\sqrt{2/n}$ when $n$ is large.`,
      'Sampling more often improves the volatility estimate. Only a longer history improves the mean.',
    ],
    checks: [
      q(
        t`The data are $2,4,6$. What is $S^2$?`,
        ['4', '2.67', '8', '2'],
        t`The mean is $4$, the squared distances add to $8$, and $8/(3-1)=4$.`,
      ),
      q(
        'You switch from daily to minute data over the same ten years. What improves?',
        [
          'The estimate of the volatility',
          'The estimate of the mean return',
          'Both by the same factor',
        ],
        'The mean uses only the first and the last price, so its error depends on the length of the history alone.',
      ),
      q(
        t`A share has $\sigma=20\%$ a year. What is the standard error of its mean yearly return after $25$ years?`,
        ['4 points', '0.8 points', '20 points', '1 point'],
        t`$\sigma/\sqrt T=20/5=4$.`,
      ),
    ],
  },
  'data/likelihood': {
    intro:
      'Maximum likelihood chooses the parameter under which the observed data are most probable. This lesson derives the estimate for Poisson counts, introduces the Fisher information and its standard error, and shows a case where calculus fails.',
    heads: {
      'Orders per minute': 'Maximum likelihood for Poisson counts',
      'What the peak tells you': 'Large-sample theory and Fisher information',
      'Example: the error of a win rate': 'Example: the standard error of a win rate',
      'Example: when calculus fails': 'Example: a maximum at the boundary',
    },
    swaps: [
      [
        'Hill’s estimator from topic 4.5',
        'Hill’s estimator from the lesson “Stable Distributions”',
      ],
    ],
    summary: [
      'The likelihood is the probability of the data, read as a function of the parameter.',
      'Maximise the log-likelihood, which turns a product into a sum.',
      t`For large samples $\hat\theta\approx N\!\left(\theta,\tfrac1{nI(\theta)}\right)$, where $I$ is the Fisher information.`,
      t`The estimate of $g(\theta)$ is $g(\hat\theta)$.`,
    ],
    checks: [
      q(
        t`You count $3,5,4$ orders in three minutes. What is the maximum likelihood estimate of the Poisson rate per minute?`,
        ['4', '12', '5', '3'],
        t`The estimate is the sample mean, $12/3=4$.`,
      ),
      q(
        t`Data $2,7,5$ are uniform on $[0,\theta]$. What is the maximum likelihood estimate of $\theta$?`,
        ['7', '9.3', '4.7', '14'],
        t`$L=\theta^{-3}$ for $\theta\ge7$ and zero below. It decreases, so the smallest allowed value wins.`,
      ),
      q(
        'A sharper peak of the log-likelihood means',
        ['a smaller standard error', 'a larger standard error', 'a biased estimate'],
        t`Curvature is information, and the variance is about $1/(nI)$.`,
      ),
    ],
  },
  'data/fitting': {
    intro:
      'Most models have no closed formula for the best parameters. This lesson fits an exponentially weighted volatility model by computer, compares models with AIC and BIC, and lists what can go wrong in an optimisation.',
    heads: {
      'The score of a λ': 'The log-likelihood of an EWMA model',
      'Comparing models': 'Information criteria',
      'Example: is Student’s t worth it?': 'Example: normal or Student’s t returns',
      'When climbing goes wrong': 'Problems with numerical optimisation',
    },
    swaps: [
      ['Topic 12.4 does that', 'The lesson “Historical Volatility, EWMA and GARCH” does that'],
    ],
    summary: [
      t`EWMA: today’s variance is $\lambda v_{i-1}+(1-\lambda)u_{i-1}^2$. A larger $\lambda$ means a longer memory.`,
      t`Fit $\lambda$ by maximising a normal log-likelihood of each return given the past.`,
      t`$\mathrm{AIC}=2p-2\ell$ and $\mathrm{BIC}=p\ln n-2\ell$. The lowest value wins.`,
      'Start the optimiser from several points and check whether the peak is flat.',
    ],
    checks: [
      q(
        t`In an EWMA model with $\lambda=0.9$, yesterday’s variance was $4$ and yesterday’s squared return was $14$. What is today’s variance?`,
        ['5', '13', '4', '9'],
        t`$0.9\times4+0.1\times14=5$.`,
      ),
      q(
        t`Model A has $\ell=-100$ with $2$ parameters. Model B has $\ell=-99$ with $5$. Which does AIC prefer?`,
        ['A', 'B', 'Neither'],
        t`$\mathrm{AIC}_A=4+200=204$ and $\mathrm{AIC}_B=10+198=208$. The lower value wins.`,
      ),
      q(
        t`For a sample of $1000$, which criterion charges more for each parameter?`,
        ['BIC', 'AIC', 'They charge the same'],
        t`BIC charges $\ln1000=6.9$ for each parameter and AIC charges $2$.`,
      ),
    ],
  },
  'data/confidence': {
    intro:
      'A confidence interval gives a range for an unknown parameter together with the reliability of the method. This lesson derives intervals for a mean, a win rate and a variance, and explains what the 95% does and does not mean.',
    heads: {
      'Turn a statement inside out': 'Deriving the interval for a mean',
      'What the 95% means': 'Interpreting the confidence level',
      'Example: three years of a strategy': 'Example: a three-year backtest',
      'Example: a win rate': 'Example: a confidence interval for a win rate',
      'An interval for a variance': 'Confidence interval for a variance',
    },
    summary: [
      t`For a large sample the $95\%$ interval for a mean is $\bar X\pm1.96\,S/\sqrt n$.`,
      t`For small normal samples replace $1.96$ by the quantile of Student’s $t_{n-1}$.`,
      t`The $95\%$ describes the method over many samples, not one computed interval.`,
      'The interval for a variance uses the chi-square distribution and is not symmetric.',
    ],
    checks: [
      q(
        t`$n=100$, $\bar X=5$ and $S=10$. What is the $95\%$ interval for the mean?`,
        ['3.04 to 6.96', '4.80 to 5.20', '−14.6 to 24.6', '4 to 6'],
        t`The standard error is $10/\sqrt{100}=1$, so the interval is $5\pm1.96$.`,
      ),
      q(
        'You want an interval half as wide. How much more data do you need?',
        ['Four times as much', 'Twice as much', 'Half as much again'],
        t`The width falls like $1/\sqrt n$.`,
      ),
      q(
        'What does “95% confidence” mean?',
        [
          '95% of the intervals built this way contain the true value',
          'The true value is in this interval with probability 95%',
          '95% of the data lie in the interval',
        ],
        'The parameter is fixed and the interval is random. A probability for the parameter itself needs a Bayesian prior.',
      ),
    ],
  },
  'data/testing': {
    intro:
      'A hypothesis test asks how surprising the data would be if there were no effect. This lesson defines significance level, power and P-value, computes the sample size needed to detect an edge, and states the Neyman–Pearson lemma.',
    heads: {
      'The words of testing': 'Hypotheses, errors and P-value',
      'Example: does this strategy make money?': 'Example: testing a strategy’s mean profit',
      'How much data do you need?': 'Power and sample size',
      'Example: a year of a good strategy': 'Example: the power of a one-year test',
      'The best test': 'The Neyman–Pearson lemma and likelihood ratio tests',
      'What a P-value is not': 'Misreading a P-value',
    },
    summary: [
      t`A type I error rejects a true $H_0$. A type II error misses a real effect.`,
      t`The P-value is the probability, under $H_0$, of data at least as extreme as those observed.`,
      t`For $5\%$ one-sided and $80\%$ power you need about $(2.49\,s/e)^2$ observations.`,
      'Failing to reject is not proof that there is no effect.',
    ],
    checks: [
      q(
        t`$100$ trades have mean ₹4 and standard deviation ₹20. What is the $z$ statistic for $H_0:\mu=0$?`,
        ['2', '0.2', '4', '20'],
        t`The standard error is $20/\sqrt{100}=2$, so $z=4/2=2$.`,
      ),
      q(
        t`A P-value is $3\%$. What does it say?`,
        [
          t`If $H_0$ were true, data this extreme would occur 3% of the time`,
          t`$H_0$ is true with probability 3%`,
          'The effect is real with probability 97%',
        ],
        t`It is a probability of data given $H_0$, not of $H_0$ given data.`,
      ),
      q(
        t`The significance level is lowered from $5\%$ to $1\%$ with the same data. What happens to the power?`,
        ['It falls', 'It rises', 'It does not change'],
        'A stricter limit rejects less often, so it also misses more real effects.',
      ),
    ],
  },
  'data/many-tests': {
    intro:
      'If you test enough useless ideas, some will look excellent. This lesson computes how good the best of many random strategies appears, and presents the Bonferroni and Benjamini–Hochberg corrections and the use of fresh data.',
    heads: {
      'How good does the best useless idea look?': 'The expected maximum of many Sharpe ratios',
      'Three repairs': 'Corrections for multiple testing',
      'Example: a signal that survives': 'Example: comparing the corrections',
    },
    summary: [
      t`The best of $N$ random strategies has a high Sharpe ratio by chance, and it grows with $N$.`,
      t`Bonferroni: test each of $N$ hypotheses at level $\alpha/N$.`,
      'Benjamini–Hochberg controls the expected share of false discoveries among those accepted.',
      'Out-of-sample data can be used honestly only once.',
    ],
    checks: [
      q(
        t`You run $20$ independent tests at $5\%$, and no effect is real. What is the probability of at least one false positive?`,
        ['About 64%', '5%', '100%', 'About 36%'],
        t`$1-0.95^{20}=0.64$.`,
      ),
      q(
        t`With $50$ tests and an overall level of $5\%$, what P-value does Bonferroni require?`,
        ['Below 0.1%', 'Below 5%', 'Below 1%', 'Below 2.5%'],
        t`$0.05/50=0.001$.`,
      ),
      q(
        'Compared with Bonferroni, the Benjamini–Hochberg rule',
        [
          'accepts at least as many results',
          'accepts fewer results',
          'always accepts the same results',
        ],
        t`Its limit for the $i$th smallest P-value is $i\alpha/N$, which is never below $\alpha/N$.`,
      ),
    ],
  },
  'data/least-squares': {
    intro:
      'Simple linear regression fits the line with the smallest sum of squared errors. This lesson derives the slope and its standard error, relates the slope to correlation, and computes the beta of a share by hand.',
    heads: {
      'Least squares': 'Deriving the least squares estimates',
      'How sure is the slope?': 'Standard error of the slope and R²',
      'Example: beta by hand': 'Example: computing a beta',
      'There are two lines': 'Regressing y on x and x on y',
    },
    summary: [
      t`$\hat\beta_1=\dfrac{s_{xy}}{s_x^2}=r\,\dfrac{s_y}{s_x}$ and $\hat\beta_0=\bar y-\hat\beta_1\bar x$.`,
      t`The slope is more precise with more data, less noise and a wider spread of $x$.`,
      t`$R^2$ is the share of variance explained, and equals $r^2$ with one regressor.`,
      t`The regression of $y$ on $x$ and that of $x$ on $y$ are different lines.`,
    ],
    checks: [
      q(
        t`$r=0.6$, $s_y=30\%$ and $s_x=20\%$. What is the slope of $y$ on $x$?`,
        ['0.9', '0.4', '0.6', '1.5'],
        t`$r\,s_y/s_x=0.6\times1.5=0.9$.`,
      ),
      q(
        t`The correlation between a share and the index is $0.7$. What is $R^2$ for a regression of one on the other?`,
        ['0.49', '0.7', '0.84', '0.3'],
        t`$R^2=r^2=0.49$.`,
      ),
      q(
        t`You can choose the values of $x$ in an experiment. How do you make the slope most precise?`,
        ['Spread them widely', 'Keep them close together', 'It makes no difference'],
        t`$\mathrm{se}(\hat\beta_1)=s/\sqrt{\sum(x_i-\bar x)^2}$ falls as the spread grows.`,
      ),
    ],
  },
  'data/many-regressors': {
    intro:
      'Multiple regression explains one variable with several others. This lesson derives the matrix formula for the slopes, states the Gauss–Markov theorem, and describes collinearity, omitted variables and other common mistakes.',
    heads: {
      'The formula': 'The normal equations',
      'Gauss and Markov': 'The Gauss–Markov theorem',
      'Five ways to fool yourself': 'Common problems in regression',
      'Example: a bank share and two indices': 'Example: two correlated regressors',
    },
    swaps: [
      [
        'Topic 5.7 shows how two',
        'The lesson “Unit Roots and the Dickey–Fuller Test” shows how two',
      ],
      [
        'and topic 15.2 studies it',
        'and the lesson “Overfitting and the Bias–Variance Trade-Off” explains when it helps',
      ],
    ],
    summary: [
      t`$\hat{\boldsymbol\beta}=(X^\top X)^{-1}X^\top\mathbf y$, with covariance $\sigma^2(X^\top X)^{-1}$.`,
      'Each slope is the effect of one regressor with the others held fixed.',
      'Gauss–Markov: under its assumptions, least squares has the smallest variance among linear unbiased estimators.',
      t`Two regressors with correlation $\rho$ inflate the variance of each slope by $1/(1-\rho^2)$.`,
    ],
    checks: [
      q(
        t`Two regressors have correlation $0.8$. By what factor is the variance of each slope inflated?`,
        ['2.78', '1.25', '5', '1.67'],
        t`$1/(1-0.64)=2.78$. The standard error grows by the square root, $1.67$.`,
      ),
      q(
        'The errors have unequal variances. What is wrong with ordinary least squares?',
        ['The usual standard errors of the slopes', 'The slopes are biased', 'Nothing'],
        'The slopes stay unbiased, but the formula for their standard errors assumes equal variance.',
      ),
      q(
        t`You add a random, useless regressor. What happens to the in-sample $R^2$?`,
        ['It does not fall', 'It falls', 'It becomes zero'],
        t`The old fit is still available with a slope of zero, so the best fit cannot be worse. This is why $R^2$ alone does not justify a variable.`,
      ),
    ],
  },
  'data/prior-posterior': {
    intro:
      'Bayesian inference treats an unknown parameter as random. This lesson combines a prior with a likelihood to obtain a posterior, and works out the two classic conjugate cases: the beta–binomial and the normal–normal.',
    heads: {
      'Is this trader good?': 'The beta–binomial model',
      'Example: eight wins in ten': 'Example: a trader’s win rate',
      'Two sources, one number': 'The normal–normal model',
    },
    swaps: [
      [
        'Topic 17.3 builds on it',
        'The lesson “The Bid–Ask Spread and Adverse Selection” builds on it',
      ],
    ],
    summary: [
      t`Posterior $\propto$ likelihood $\times$ prior.`,
      t`A Beta($a,b$) prior with $k$ wins in $n$ trials gives a Beta($a+k,\,b+n-k$) posterior.`,
      t`For normals, the posterior mean is the prior mean plus a fraction $w=\tfrac{s_0^2}{s_0^2+s^2}$ of the surprise.`,
      'The prior matters with few data and hardly at all with many.',
    ],
    checks: [
      q(
        t`The prior is Beta($2,2$). You see $6$ wins in $6$ trades. What is the posterior mean of the win rate?`,
        ['80%', '100%', '50%', '75%'],
        t`$(2+6)/(4+6)=0.8$.`,
      ),
      q(
        t`A prior is $N(100,4)$ and a measurement of $106$ has error variance $4$. What is the posterior mean?`,
        ['103', '106', '100', '104'],
        t`Equal variances give $w=\tfrac12$, so the estimate moves halfway.`,
      ),
      q(
        'You collect far more data. What happens to the influence of the prior?',
        ['It fades', 'It grows', 'It stays the same'],
        'The likelihood sharpens with every observation while the prior stays fixed, unless the prior gave the truth zero probability.',
      ),
    ],
  },
  'data/best-estimate': {
    intro:
      'A posterior is a whole distribution, but a decision needs one number. This lesson shows how the loss function selects the mean, the median, the mode or another quantile, and how empirical Bayes shrinks many estimates at once.',
    heads: {
      'Which number to report': 'Bayes estimators for common losses',
      'When too low costs more than too high': 'Asymmetric loss and quantiles',
      'Let the others set the prior': 'Empirical Bayes',
      'Example: the best fund of a hundred': 'Example: shrinking the best of 100 funds',
      'Priors that cannot learn': 'Priors with zero probability',
    },
    swaps: [
      [
        'the best of many ideas from topic 5.4',
        'the best of many ideas from the lesson “Multiple Testing and Data Snooping”',
      ],
      [
        'and topic 6.3 explains why',
        'and the lesson “Stationary Distributions and Convergence” explains why',
      ],
    ],
    summary: [
      'Squared loss gives the posterior mean, absolute loss the median, and all-or-nothing loss the mode.',
      t`If being short costs $c_u$ and being over costs $c_o$, choose the quantile $c_u/(c_u+c_o)$.`,
      'Empirical Bayes estimates the prior from a group of similar measurements.',
      'A prior that gives zero probability to something can never learn it.',
    ],
    checks: [
      q(
        'Running out of stock costs ₹30 per unit. Each unsold unit costs ₹10. Which quantile of demand should you stock?',
        ['75%', '25%', '50%', '33%'],
        t`$c_u/(c_u+c_o)=30/40=75\%$.`,
      ),
      q(
        t`Measured alphas have variance $25$ and each has error variance $15$. By what factor should a measured alpha be shrunk towards the mean?`,
        ['0.4', '0.6', '0.25', '1'],
        t`The true spread is $25-15=10$, and $w=10/25=0.4$.`,
      ),
      q(
        'With a flat prior, the posterior mode is the same as',
        ['the maximum likelihood estimate', 'the posterior mean', 'zero'],
        'The posterior is then proportional to the likelihood, so both peak at the same point.',
      ),
    ],
  },
  'data/autocorrelation': {
    intro:
      'In a time series the order of the observations matters. This lesson defines stationarity and autocorrelation, derives the autocorrelation of an AR(1) process, and tests whether a series has any memory at all.',
    heads: {
      'Stationary series, autocorrelation': 'Stationarity and autocorrelation',
      'The simplest memory: AR(1)': 'The AR(1) process',
      'Is there any memory at all?': 'Testing for white noise: the Ljung–Box test',
      'Example: what daily returns remember':
        'Example: autocorrelation of returns and squared returns',
      'Fewer data than you think': 'Effective sample size',
    },
    swaps: [
      [
        'the subject of part 12',
        'the subject of the lesson “Historical Volatility, EWMA and GARCH”',
      ],
    ],
    summary: [
      'A weakly stationary series has a constant mean and variance, and covariances that depend only on the lag.',
      t`An AR(1) with coefficient $\phi$ has $\rho_k=\phi^k$ and half-life $\ln0.5/\ln\phi$.`,
      t`For white noise, sample autocorrelations lie within $\pm1.96/\sqrt n$ about $95\%$ of the time.`,
      'Daily returns have almost no autocorrelation. Their squares have a lot.',
    ],
    checks: [
      q(
        t`An AR(1) has $\phi=0.5$. What is its autocorrelation at lag $3$?`,
        ['0.125', '0.5', '1.5', '0.25'],
        t`$\rho_3=\phi^3=0.125$.`,
      ),
      q(
        t`You have $400$ observations. Beyond what size does a sample autocorrelation stand out at the $5\%$ level?`,
        ['0.098', '0.05', '0.196', '0.0049'],
        t`$1.96/\sqrt{400}=0.098$.`,
      ),
      q(
        t`$900$ observations of an AR(1) with $\phi=0.8$ are worth about how many independent ones for estimating the mean?`,
        ['100', '900', '180', '720'],
        t`$900\times\tfrac{1-0.8}{1+0.8}=100$.`,
      ),
    ],
  },
  'data/unit-roots': {
    intro:
      'A series with a unit root never returns to a fixed level, and many standard methods fail on it. This lesson explains the Dickey–Fuller test and shows how two unrelated random walks can appear strongly related.',
    heads: { 'Example: half-life from a test': 'Example: a unit root test on a spread' },
    summary: [
      t`With $\phi=1$ an AR(1) is a random walk: shocks are permanent and the variance grows with time.`,
      t`The Dickey–Fuller test regresses $\Delta X_t$ on $X_{t-1}$ and tests whether the slope is zero.`,
      t`Its critical value is about $-2.86$ at $5\%$, not the usual $-1.65$ or $-1.96$.`,
      t`Regressing one random walk on another often gives a high $R^2$ with no real relation.`,
    ],
    checks: [
      q(
        t`A Dickey–Fuller statistic is $-2.1$. What do you conclude at the $5\%$ level?`,
        ['A unit root cannot be rejected', 'The series is stationary', 'The series is white noise'],
        t`The limit is $-2.86$, and $-2.1$ is not below it. The usual limit of $-1.96$ does not apply.`,
      ),
      q(
        t`The regression gives $\hat\delta=-0.1$. What is $\hat\phi$, and about how long is the half-life?`,
        [
          '0.9, about 6.6 steps',
          '0.1, about 0.3 steps',
          '0.9, about 10 steps',
          '1.1, no half-life',
        ],
        t`$\phi=1+\delta=0.9$ and $\ln0.5/\ln0.9=6.6$.`,
      ),
      q(
        t`Two share prices regressed on each other give $R^2=0.8$. What should you check first?`,
        [
          'Whether the residual is stationary',
          'Whether the slope is above one',
          'Whether the prices are normal',
        ],
        'If the residual has a unit root, the relation is probably spurious.',
      ),
    ],
  },
  'data/arma': {
    intro:
      'ARMA models describe a stationary series by its own past values and past shocks. This lesson defines AR, MA and ARMA models, gives the condition for stationarity, and shows how to choose a model from two autocorrelation plots.',
    heads: {
      'AR, MA and ARMA': 'AR, MA and ARMA models',
      'An AR is an endless MA': 'Stationarity and invertibility',
      'Example: a cycle from two lags': 'Example: an AR(2) with complex roots',
      'Box and Jenkins': 'The Box–Jenkins method',
    },
    summary: [
      t`AR($p$) uses $p$ past values. MA($q$) uses $q$ past shocks.`,
      t`An AR process is stationary when all roots of $\phi(z)$ lie outside the unit circle.`,
      t`The partial autocorrelation of an AR($p$) stops after lag $p$. The autocorrelation of an MA($q$) stops after lag $q$.`,
      'After fitting, the residuals should be white noise.',
    ],
    checks: [
      q(
        t`The autocorrelation is clearly non-zero at lag $1$ and zero after that. The partial autocorrelation fades slowly. Which model fits?`,
        ['MA(1)', 'AR(1)', 'A random walk', 'White noise'],
        t`The autocorrelation of an MA($q$) stops after lag $q$.`,
      ),
      q(
        t`Is $X_t=1.2X_{t-1}+\varepsilon_t$ stationary?`,
        ['No', 'Yes', 'Only if the shocks are normal'],
        t`The root of $1-1.2z$ is $0.83$, inside the unit circle, so shocks grow instead of fading.`,
      ),
      q(
        t`What does the partial autocorrelation at lag $2$ measure?`,
        [
          t`The effect of $X_{t-2}$ once $X_{t-1}$ is known`,
          t`The correlation of $X_t$ and $X_{t-2}$`,
          'The square of the lag-one correlation',
        ],
        t`It is the last slope in the regression of $X_t$ on its two most recent values.`,
      ),
    ],
  },
  'data/forecasting': {
    intro:
      'ARIMA models extend ARMA to series that wander or have a season. This lesson defines ARIMA, SARIMA and SARIMAX, derives how forecast errors grow with the horizon, and links exponential smoothing to an exact model.',
    heads: {
      'ARIMA, SARIMA, SARIMAX': 'ARIMA, SARIMA and SARIMAX models',
      'How far ahead can you see?': 'Forecast error at horizon h',
      'Example: a seasonal series': 'Example: forecasting monthly electricity use',
      'Will it make money?': 'Forecasting returns in practice',
    },
    summary: [
      t`ARIMA($p,d,q$) applies an ARMA($p,q$) model to the $d$th differences.`,
      t`For a stationary series the forecast variance levels off. For a random walk it grows like $h$.`,
      'Exponential smoothing is the optimal forecast for an ARIMA(0,1,1).',
      'Daily share returns are barely predictable with these models, and costs often take the rest.',
    ],
    checks: [
      q(
        t`For a random walk with step deviation $2$, what is the standard deviation of the forecast error $9$ steps ahead?`,
        ['6', '18', '2', '36'],
        t`The variance is $h\sigma^2=9\times4=36$.`,
      ),
      q(
        t`An AR(1) with mean zero and $\phi=0.5$ now stands at $8$. What is the forecast three steps ahead?`,
        ['1', '8', '4', '0'],
        t`$\phi^3X_t=0.125\times8=1$.`,
      ),
      q(
        'Monthly sales grow steadily and peak each December. Which differences would you take first?',
        ['One ordinary and one seasonal at lag 12', 'Two ordinary differences', 'None'],
        'The ordinary difference removes the trend and the seasonal one removes the yearly pattern.',
      ),
    ],
  },
  'data/cointegration': {
    intro:
      'Two prices can each wander without limit and still stay close to each other. This lesson defines cointegration, derives it from a shared random walk, tests for it with the Engle–Granger method, and builds a pair trade.',
    heads: {
      'One shared walk': 'A common stochastic trend',
      'Testing for a leash': 'The Engle–Granger and Johansen tests',
      'Example: from a test to a trade': 'Example: a pair trade',
      'Leashes break': 'Cointegration can break down',
    },
    summary: [
      t`Two unit-root series are cointegrated if some combination $Y_t-\beta X_t$ is stationary.`,
      'Cointegration is about levels. Correlation is about changes. Neither implies the other.',
      'Engle–Granger: regress the levels, then run a Dickey–Fuller test on the residual, with a stricter limit.',
      'Testing many pairs produces false positives, so look for an economic reason first.',
    ],
    checks: [
      q(
        t`$Y_t-2X_t$ is stationary around $10$. Now $X=50$ and $Y=118$. Which trade expects the gap to close?`,
        [
          t`Sell one $Y$ and buy two $X$`,
          t`Buy one $Y$ and sell two $X$`,
          t`Sell one $Y$ and buy one $X$`,
        ],
        t`The spread is $118-100=18$, above its mean of $10$, so sell the spread.`,
      ),
      q(
        t`Two shares have a daily return correlation of $0.95$. Are they cointegrated?`,
        ['Not necessarily', 'Yes, always', 'No, never'],
        'Small differences in returns can accumulate, so the prices may drift apart for ever.',
      ),
      q(
        'Why is the Engle–Granger critical value stricter than the ordinary Dickey–Fuller one?',
        [
          'The slope was chosen to make the residual look stationary',
          'There are fewer observations',
          'The prices are not normal',
        ],
        t`Least squares picks the $\beta$ with the smallest residual, which biases the test towards finding cointegration.`,
      ),
    ],
  },
};
