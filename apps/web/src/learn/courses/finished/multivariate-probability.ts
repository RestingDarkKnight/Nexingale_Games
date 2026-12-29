/** Multivariate Probability and Limit Theorems, finished: introductions, headings, summaries and check questions. */
import { q, t, type Finished } from './types';

export const FINISHED: Finished = {
  'several-variables/joint': {
    intro:
      'A joint distribution describes two random variables together. This lesson defines the joint mass function and the joint density, shows how to recover each variable alone, and explains why the marginals do not determine the joint.',
    heads: {
      'Marginals: read the edges': 'Marginal distributions',
      'Example: the edges hide the risk': 'Example: joint default of two loans',
      'A continuous pair': 'Jointly continuous variables',
      'Buy before you sell': 'A uniform density on a triangle',
    },
    summary: [
      t`The joint PMF is $p(x,y)=P(X=x,Y=y)$. A joint density gives probabilities as volumes.`,
      'Sum or integrate over one variable to get the marginal of the other.',
      'Many joint distributions share the same marginals, so the marginals alone say nothing about dependence.',
      t`Means of functions use the joint: $\E[g(X,Y)]=\iint g\,f\,dx\,dy$.`,
    ],
    checks: [
      q(
        t`$p(0,0)=0.4$, $p(0,1)=0.2$, $p(1,0)=0.1$, $p(1,1)=0.3$. What is $P(X=1)$?`,
        ['0.4', '0.3', '0.5', '0.6'],
        t`Add over $y$: $0.1+0.3=0.4$.`,
      ),
      q(
        t`Two events each have probability $0.2$. What is the largest possible probability that both occur?`,
        ['0.2', '0.04', '0.4', '1'],
        t`The intersection lies inside each event, so it cannot exceed $0.2$. The value $0.04$ holds only under independence.`,
      ),
      q(
        t`$(X,Y)$ is uniform on the triangle $0<x<y<1$. What is the density there?`,
        ['2', '1', t`$\tfrac12$`, t`$xy$`],
        t`The triangle has area $\tfrac12$, and the density must integrate to one.`,
      ),
    ],
  },
  'several-variables/conditional-distributions': {
    intro:
      'When one variable is observed, the distribution of the other changes. This lesson defines conditional distributions for discrete and continuous pairs, gives a test for independence, and works through a model whose parameter is itself random.',
    heads: {
      'Example: read a slice': 'Example: conditioning on one share',
      Independence: 'Independent random variables',
      'A rate that is itself random': 'An exponential variable with a random rate',
      'Mixing makes tails': 'Mixtures have heavier tails',
    },
    swaps: [
      ['from the last section', 'from the last lesson'],
      ['We showed in topic 2.3', 'We showed in the lesson “The Poisson Distribution”'],
    ],
    summary: [
      t`$f_{X\mid Y}(x\mid y)=f(x,y)/f_Y(y)$: take a slice of the joint and rescale it to total one.`,
      t`$X$ and $Y$ are independent when $f(x,y)=f_X(x)f_Y(y)$ for all $x,y$.`,
      'The region where the density is positive must be a rectangle for independence to be possible.',
      'Mixing distributions with different parameters gives heavier tails than any single one.',
    ],
    checks: [
      q(
        t`$p(0,0)=0.4$, $p(0,1)=0.2$, $p(1,0)=0.1$, $p(1,1)=0.3$. What is $P(X=1\mid Y=1)$?`,
        ['0.6', '0.3', '0.75', '0.4'],
        t`$P(Y=1)=0.2+0.3=0.5$, and $0.3/0.5=0.6$.`,
      ),
      q(
        t`$(X,Y)$ is uniform on the triangle $0<x<y<1$. Are $X$ and $Y$ independent?`,
        [
          'No, because the region is not a rectangle',
          'Yes, because the density is constant',
          'Yes, because both are uniform',
        ],
        t`Knowing $Y=0.1$ forces $X<0.1$. A constant density on a non-rectangular region still gives dependence.`,
      ),
      q(
        'A waiting time is exponential, but its rate varies from day to day. Compared with an exponential with a fixed rate, the mixture has',
        ['a heavier tail', 'a lighter tail', 'the same tail'],
        'Long waits come mostly from the low-rate days, so the tail falls more slowly than any one exponential fitted to the centre.',
      ),
    ],
  },
  'several-variables/conditional-mean': {
    intro:
      'The conditional expectation is the forecast of one variable once another is known. It is itself a random variable. This lesson proves the tower property and uses it for random sums and for prices on a tree.',
    heads: {
      'Example: one die, one clue': 'Example: a die known to be odd or even',
      'The tower rule': 'Proof of the tower property',
      'Rules for conditional expectation': 'Properties of conditional expectation',
      'Example: a random number of trades': 'Example: the mean of a random sum',
      'Example: a tree of prices': 'Example: backward induction on a price tree',
    },
    summary: [
      t`$\E[X\mid Y=y]$ is a number for each $y$. $\E[X\mid Y]$ is a function of the random $Y$.`,
      t`Tower property: $\E\big[\E[X\mid Y]\big]=\E X$.`,
      t`What is known can be taken out: $\E[h(Y)X\mid Y]=h(Y)\,\E[X\mid Y]$.`,
      t`A sum of $N$ independent terms with mean $\mu$, independent of $N$, has mean $\mu\,\E N$.`,
    ],
    checks: [
      q(
        t`A die shows $X$. You are told whether $X\ge5$. What is $\E[X\mid X\ge5]$?`,
        ['5.5', '5', '3.5', '6'],
        t`The values $5$ and $6$ are equally likely given the news, so the mean is $5.5$.`,
      ),
      q(
        'A shop has on average 40 customers a day. Each spends ₹250 on average, independently of the number of customers. What is the mean daily revenue?',
        ['₹10,000', '₹6,250', '₹290', 'It cannot be found without the variance'],
        t`$\E S=\mu\,\E N=250\times40=10{,}000$. The variance is not needed for the mean.`,
      ),
      q(
        t`What kind of object is $\E[X\mid Y]$?`,
        [
          t`A random variable that depends on $Y$`,
          'A fixed number',
          'A probability',
          t`A function of $X$`,
        ],
        t`Its value is known once $Y$ is known. Before that it is random, and its mean is $\E X$.`,
      ),
    ],
  },
  'several-variables/best-guess': {
    intro:
      'Among all forecasts that use the same information, the conditional mean has the smallest mean squared error. This lesson proves it, then derives the law of total variance, which splits risk into an explained and an unexplained part.',
    heads: {
      'Nothing beats the conditional mean': 'Optimality of the conditional mean',
      'Example: two kinds of day': 'Example: calm and volatile days',
      'Example: the total fee again': 'Example: the variance of a random sum',
      'Best for squares only': 'The result depends on the loss function',
    },
    swaps: [
      [
        'Part 7 takes this picture',
        'The lesson “Filtrations and Conditional Expectation” takes this picture',
      ],
    ],
    summary: [
      t`$\E[X\mid Y]$ minimises $\E[(X-h(Y))^2]$ over all functions $h$.`,
      t`The forecast error is uncorrelated with every function of $Y$.`,
      t`Law of total variance: $\operatorname{Var}X=\E[\operatorname{Var}(X\mid Y)]+\operatorname{Var}(\E[X\mid Y])$.`,
      'For absolute errors the best forecast is the conditional median instead.',
    ],
    checks: [
      q(
        t`Given $Y$, $X$ has variance $4$. The conditional mean $\E[X\mid Y]$ has variance $5$. What is $\operatorname{Var}X$?`,
        ['9', '1', '5', '20'],
        t`Add the unexplained and the explained part: $4+5=9$.`,
      ),
      q(
        t`$N$ is Poisson with mean $10$. Each claim has mean $2$ and variance $5$. What is the variance of the total?`,
        ['90', '50', '40', '70'],
        t`$\lambda(s^2+\mu^2)=10(5+4)=90$. The value $50$ leaves out the randomness of the number of claims.`,
      ),
      q(
        'You are penalised by the absolute size of the error. Which forecast is best?',
        ['The conditional median', 'The conditional mean', 'The conditional mode'],
        'The mean is best for squared errors. The median is best for absolute errors.',
      ),
    ],
  },
  'several-variables/covariance': {
    intro:
      'Covariance measures whether two variables tend to be above their means together, and correlation puts it on a scale from minus one to one. This lesson derives the variance of a sum and shows how far diversification can reduce risk.',
    heads: {
      'The variance of any sum': 'Variance of a sum and the bounds on correlation',
      'Example: two shares': 'Example: a two-asset portfolio',
      'Zero correlation is not independence': 'Uncorrelated does not mean independent',
      'The floor under diversification': 'The limit of diversification',
    },
    summary: [
      t`$\operatorname{Cov}(X,Y)=\E[XY]-\E X\,\E Y$ and $\rho=\operatorname{Cov}(X,Y)/(\sigma_X\sigma_Y)$, with $-1\le\rho\le1$.`,
      t`$\operatorname{Var}(X+Y)=\operatorname{Var}X+\operatorname{Var}Y+2\operatorname{Cov}(X,Y)$.`,
      'Correlation sees only linear dependence. Zero correlation does not imply independence.',
      t`With equal correlation $\rho>0$, the variance of a large portfolio cannot fall below $\rho\sigma^2$.`,
    ],
    checks: [
      q(
        t`$\sigma_X=3$, $\sigma_Y=4$ and $\rho=0.5$. What is $\operatorname{Var}(X+Y)$?`,
        ['37', '25', '49', '31'],
        t`$9+16+2(0.5)(3)(4)=37$.`,
      ),
      q(
        t`$X\sim N(0,1)$ and $Y=X^2$. Which statement is true?`,
        ['They are uncorrelated but dependent', 'They are independent', 'Their correlation is one'],
        t`$\operatorname{Cov}(X,X^2)=\E[X^3]=0$, although $X$ determines $Y$ completely.`,
      ),
      q(
        t`Many shares each have volatility $40\%$ and every pair has correlation $0.25$. What volatility remains in a very large equal portfolio?`,
        ['20%', '10%', '0%', '40%'],
        t`The floor is $\sqrt{\rho}\,\sigma=0.5\times40\%=20\%$.`,
      ),
    ],
  },
  'several-variables/two-bells': {
    intro:
      'The bivariate normal is the standard model for two related quantities. This lesson builds it from two independent normals, derives the conditional distribution, and explains regression to the mean.',
    heads: {
      'Everything from the construction': 'Conditional distribution and joint density',
      'Special to the normal': 'Zero correlation and independence',
      'Example: when both fall': 'Example: joint losses of two shares',
    },
    summary: [
      t`Build a pair with correlation $\rho$ as $X=Z_1$ and $Y=\rho Z_1+\sqrt{1-\rho^2}\,Z_2$.`,
      t`For standard variables, $Y\mid X=x$ is $N(\rho x,\,1-\rho^2)$.`,
      'For jointly normal variables, zero correlation does mean independence.',
      t`Since $|\rho|<1$, an extreme value of one is followed on average by a less extreme value of the other.`,
    ],
    checks: [
      q(
        t`$X$ and $Y$ are standard bivariate normal with $\rho=0.6$. You observe $X=2$. What is the mean of $Y$?`,
        ['1.2', '2', '0.6', '0'],
        t`The conditional mean is $\rho x=0.6\times2=1.2$.`,
      ),
      q(
        t`With $\rho=0.6$, what is the conditional standard deviation of $Y$ given $X$?`,
        ['0.8', '0.64', '0.4', '1'],
        t`$\sqrt{1-0.36}=0.8$. The value $0.64$ is the variance.`,
      ),
      q(
        t`$X$ and $Y$ are each normal and uncorrelated. Are they independent?`,
        ['Only if they are jointly normal', 'Always', 'Never'],
        'Normal marginals are not enough. The pair must be bivariate normal for zero correlation to imply independence.',
      ),
    ],
  },
  'several-variables/covariance-matrix': {
    intro:
      'The covariance matrix holds every variance and covariance of a set of variables. This lesson derives the variance of a portfolio as a quadratic form, and explains why a valid covariance matrix must be positive semidefinite.',
    heads: {
      'Portfolio risk in one line': 'Variance of a linear combination',
      'Example: three assets by hand': 'Example: a three-asset portfolio',
      'Positive semidefinite': 'Positive semidefinite matrix',
      'Example: an impossible table': 'Example: an invalid correlation matrix',
    },
    summary: [
      t`$\Sigma_{ij}=\operatorname{Cov}(X_i,X_j)$, with the variances on the diagonal. $\Sigma$ is symmetric.`,
      t`A portfolio $\mathbf w$ has mean $\mathbf w^\top\boldsymbol\mu$ and variance $\mathbf w^\top\Sigma\mathbf w$.`,
      t`$\operatorname{Cov}(A\mathbf X)=A\Sigma A^\top$ for any matrix $A$.`,
      'Every covariance matrix is positive semidefinite, and a table that is not cannot be right.',
    ],
    checks: [
      q(
        t`$\Sigma=\begin{pmatrix}4&1\\1&9\end{pmatrix}$ and $\mathbf w=(1,1)$. What is the portfolio variance?`,
        ['15', '13', '14', '6'],
        t`$4+9+2\times1=15$. The covariance counts twice.`,
      ),
      q(
        t`How many different covariances (not variances) are there among $10$ assets?`,
        ['45', '100', '90', '55'],
        t`There is one for each pair: $\binom{10}2=45$. Adding the $10$ variances gives $55$ numbers in the matrix.`,
      ),
      q(
        t`A “covariance matrix” gives some portfolio a variance of $-0.2$. What follows?`,
        [
          'The matrix is not a valid covariance matrix',
          'The portfolio is a perfect hedge',
          'The portfolio should be sold short',
        ],
        'A variance is never negative. Such tables arise when the entries were estimated separately.',
      ),
    ],
  },
  'several-variables/many-bells': {
    intro:
      'The multivariate normal is determined by a mean vector and a covariance matrix. This lesson shows how to simulate it with a Cholesky factorisation, how to find its principal components, and how to condition on part of it.',
    heads: {
      'Correlated draws': 'Simulating correlated normals',
      'Cholesky for two and three assets': 'Cholesky factorisation for two and three assets',
      'Turn the axes': 'Principal component analysis',
      'Example: two shares, two forces': 'Example: principal components of two shares',
      'Conditioning in blocks': 'Conditional distribution of a block',
    },
    swaps: [
      [
        'regression coefficients of topic 5.5',
        'regression coefficients of the lesson “Multiple Linear Regression”',
      ],
    ],
    summary: [
      t`$\mathbf X\sim N(\boldsymbol\mu,\Sigma)$ when every linear combination of its entries is normal.`,
      t`If $\Sigma=LL^\top$ and $\mathbf Z$ is standard normal, then $L\mathbf Z$ has covariance $\Sigma$.`,
      t`Principal components are uncorrelated portfolios whose variances are the eigenvalues of $\Sigma$.`,
      'Conditioning on some entries gives a normal with mean linear in what was observed.',
    ],
    checks: [
      q(
        t`You need two normals with correlation $\rho=0.8$ from independent $Z_1,Z_2$. With $X_1=Z_1$, what is $X_2$?`,
        [t`$0.8Z_1+0.6Z_2$`, t`$0.8Z_1+0.2Z_2$`, t`$0.8Z_1+Z_2$`, t`$0.6Z_1+0.8Z_2$`],
        t`The second weight is $\sqrt{1-0.64}=0.6$, which keeps the variance at one.`,
      ),
      q(
        t`Two shares have variance $1$ and correlation $0.5$. What share of the total variance does the first principal component explain?`,
        ['75%', '50%', '150%', '25%'],
        t`The eigenvalues are $1.5$ and $0.5$, and $1.5/2=75\%$.`,
      ),
      q(
        'What is the correlation between two different principal components?',
        ['Zero', 'One', 'The same as that of the assets'],
        t`The eigenvectors of $\Sigma$ are orthogonal and diagonalise it, so the components are uncorrelated.`,
      ),
    ],
  },
  'several-variables/moment-generating': {
    intro:
      'The moment generating function packs all moments of a distribution into one function. It turns sums of independent variables into products. This lesson derives both facts and uses them for sums, skewness and kurtosis.',
    heads: {
      'Why it makes moments': 'Moments and sums from the MGF',
      'Example: read off the sums': 'Example: sums of Poissons and of normals',
      'Cumulants, skew and kurtosis': 'Cumulants, skewness and kurtosis',
      'Example: how fast does the bell appear?': 'Example: kurtosis of monthly returns',
    },
    swaps: [
      ['In topic 2.1 the same', 'In the lesson “Functions of Random Variables” the same'],
      ['The limit of topic 2.3', 'The limit of the lesson “The Poisson Distribution”'],
    ],
    summary: [
      t`$M_X(s)=\E[e^{sX}]$, and its $n$th derivative at zero is $\E[X^n]$.`,
      t`For independent variables $M_{X+Y}=M_XM_Y$.`,
      t`If $M_X$ is finite near zero, it determines the distribution.`,
      t`Cumulants add for independent sums, so excess kurtosis falls like $1/n$ and skewness like $1/\sqrt n$.`,
    ],
    checks: [
      q(
        t`$M_X(s)=e^{2s+\frac92s^2}$. What is the distribution of $X$?`,
        [t`$N(2,9)$`, t`$N(2,4.5)$`, t`$N(9,2)$`, t`$N(4,9)$`],
        t`A normal has $M(s)=e^{\mu s+\sigma^2s^2/2}$, so $\mu=2$ and $\sigma^2=9$.`,
      ),
      q(
        t`$X$ and $Y$ are independent Poisson with means $3$ and $4$. What is $X+Y$?`,
        ['Poisson with mean 7', 'Poisson with mean 12', 'Normal with mean 7', 'Not Poisson'],
        t`The MGFs multiply: $e^{3(e^s-1)}e^{4(e^s-1)}=e^{7(e^s-1)}$.`,
      ),
      q(
        t`Independent daily returns have excess kurtosis $10$. What is it for the sum of $20$ days?`,
        ['0.5', '10', '200', '2.2'],
        t`The fourth cumulant grows like $n$ and $\sigma^4$ like $n^2$, so it is $10/20=0.5$.`,
      ),
    ],
  },
  'several-variables/characteristic': {
    intro:
      'The characteristic function uses complex exponentials, so it exists for every distribution, even one without a mean. This lesson gives its rules, inverts it to recover probabilities, and shows why averaging does not help with Cauchy data.',
    heads: {
      Rules: 'Properties of characteristic functions',
      'Run it backwards': 'The inversion formula',
      'Example: averaging does not help a Cauchy': 'Example: the average of Cauchy variables',
    },
    summary: [
      t`$\phi_X(u)=\E[e^{iuX}]$ exists for every $X$ and every real $u$, with $|\phi_X(u)|\le1$.`,
      t`Independent sums multiply: $\phi_{X+Y}=\phi_X\phi_Y$.`,
      t`The inversion formula recovers the density from $\phi$, so $\phi$ determines the distribution.`,
      'If characteristic functions converge to a continuous limit, the distributions converge.',
    ],
    checks: [
      q(
        t`What is $\phi_X(0)$ for any random variable $X$?`,
        ['1', '0', t`$\E X$`, 'It may not exist'],
        t`$\E[e^{0}]=1$.`,
      ),
      q(
        t`Why use $\phi$ instead of the moment generating function?`,
        [
          'It exists for every distribution',
          'It is always a real number',
          'It does not need independence for sums',
        ],
        t`$|e^{iuX}|=1$, so the mean is always finite. The MGF is infinite for heavy tails.`,
      ),
      q(
        t`$X_1,\dots,X_{100}$ are independent standard Cauchy. How does their average compare with a single one?`,
        [
          'It has the same distribution',
          'It is ten times less spread out',
          'It is close to normal',
        ],
        t`$\left(e^{-|u|/100}\right)^{100}=e^{-|u|}$. The law of large numbers needs a finite mean, which the Cauchy does not have.`,
      ),
    ],
  },
  'several-variables/copula': {
    intro:
      'A copula describes how variables depend on each other, separately from how each behaves alone. This lesson proves Sklar’s theorem for continuous variables, compares common copulas, and measures how often extremes occur together.',
    heads: {
      'Sklar’s theorem, for continuous variables': 'Sklar’s theorem for continuous variables',
      'Example: Clayton’s tail': 'Example: tail dependence of the Clayton copula',
    },
    swaps: [['In topic 2.4 we saw', 'In the lesson “Change of Variables” we saw']],
    summary: [
      t`A copula is the joint CDF of variables that are each uniform on $[0,1]$.`,
      t`Sklar: $F(x,y)=C(F_X(x),F_Y(y))$. Any marginals can be combined with any copula.`,
      t`Independence is $C(u,v)=uv$. Every copula lies between the two Fréchet bounds.`,
      t`The Gaussian copula with $\rho<1$ has no tail dependence. Student’s $t$ and Clayton copulas do.`,
    ],
    checks: [
      q(
        t`$X$ has a continuous CDF $F$. What is the distribution of $F(X)$?`,
        [t`Uniform on $[0,1]$`, 'Normal', t`The same as $X$`],
        t`$P(F(X)\le u)=P(X\le F^{-1}(u))=u$.`,
      ),
      q(
        'Which copula describes independent variables?',
        [t`$C(u,v)=uv$`, t`$C(u,v)=\min(u,v)$`, t`$C(u,v)=u+v$`, t`$C(u,v)=\max(u+v-1,0)$`],
        t`$P(U\le u,V\le v)=uv$. The minimum is perfect positive dependence and the maximum is perfect negative dependence.`,
      ),
      q(
        t`Two assets are joined by a Gaussian copula with $\rho=0.7$. As “a crash” is defined more and more strictly, what does $P(\text{B crashes}\mid\text{A crashes})$ do?`,
        ['It goes to zero', 'It goes to 0.7', 'It goes to one'],
        t`A Gaussian copula with $\rho<1$ has tail dependence zero. This is why it can understate joint crashes.`,
      ),
    ],
  },
  'several-variables/gaussian-copula': {
    intro:
      'The one-factor Gaussian copula was the market standard for pricing slices of loan pools before 2008. This lesson derives the loss distribution of a large pool and examines why the model failed.',
    heads: {
      'Losses in a very large pool': 'The loss distribution of a large pool',
      'Example: the same loans, two correlations': 'Example: the effect of correlation on losses',
      'Slicing the pool': 'Tranches',
      'What went wrong': 'Why the model failed',
    },
    summary: [
      t`Each loan has a score $X_i=\sqrt\rho\,M+\sqrt{1-\rho}\,\varepsilon_i$ and defaults when $X_i<N^{-1}(p)$.`,
      t`Given the common factor $M$, the defaults are independent, so a large pool’s loss depends only on $M$.`,
      t`The mean loss is $p$ for every $\rho$. Correlation changes the spread of losses, not their average.`,
      'Higher correlation moves risk from the equity tranche to the senior tranche.',
    ],
    checks: [
      q(
        t`The correlation $\rho$ rises while the default probability $p$ stays the same. What happens to the expected loss of the whole pool?`,
        ['It stays the same', 'It rises', 'It falls'],
        t`The mean of the default share is $p$. Correlation only makes very good and very bad outcomes more likely.`,
      ),
      q(
        'The correlation rises. Which tranche becomes riskier?',
        ['The senior tranche', 'The equity tranche', 'All of them equally'],
        'Senior tranches lose only when many loans fail together, which higher correlation makes more likely.',
      ),
      q(
        t`With $\rho=0$, what share of a very large pool with $p=5\%$ defaults?`,
        ['Very close to 5%', 'Anywhere between 0% and 100%', 'Exactly zero'],
        'Independent defaults average out by the law of large numbers.',
      ),
    ],
  },
  'limits/chebyshev': {
    intro:
      'These two inequalities bound the probability of extreme values using only the mean, or the mean and the variance. This lesson proves both, compares them with exact probabilities, and adds the union bound.',
    heads: {
      'Markov, then Chebyshev': 'Proof of Markov’s and Chebyshev’s inequalities',
      'Example: a promise about a fund': 'Example: bounding the loss of a fund',
    },
    swaps: [
      ['and topic 5.4 needs it', 'and the lesson “Multiple Testing and Data Snooping” needs it'],
    ],
    summary: [
      t`Markov: for $X\ge0$, $P(X\ge a)\le\E X/a$.`,
      t`Chebyshev: $P(|X-\mu|\ge k\sigma)\le1/k^2$ for every distribution with finite variance.`,
      t`Union bound: $P(\bigcup A_i)\le\sum P(A_i)$, with no independence needed.`,
      'The bounds are weak because they must hold for every shape. A normal assumption gives far smaller numbers, but it may be wrong.',
    ],
    checks: [
      q(
        t`A non-negative variable has mean $5$. What is the largest possible $P(X\ge50)$?`,
        ['10%', '1%', '5%', '50%'],
        t`Markov gives $5/50=10\%$.`,
      ),
      q(
        t`Chebyshev bounds the probability of a move of $4\sigma$ or more, in either direction, by`,
        [t`$\tfrac1{16}$`, t`$\tfrac14$`, t`$\tfrac18$`, '0.006%'],
        t`$1/k^2=1/16=6.25\%$. The tiny number holds only for a normal distribution.`,
      ),
      q(
        t`Twenty alarms each go off falsely with probability $0.2\%$ a day. What bounds the probability of at least one false alarm?`,
        ['4%, whatever their dependence', '4%, only if they are independent', '0.2%'],
        t`The union bound gives $20\times0.2\%=4\%$ and needs no independence.`,
      ),
    ],
  },
  'limits/jensen': {
    intro:
      'Jensen’s inequality says that a convex function of a random variable is worth more on average than the function of the average. This lesson proves it, applies it to options and growth, and then derives exponential tail bounds.',
    heads: {
      'Jensen’s inequality': 'Proof of Jensen’s inequality',
      'Example: three places where it earns or costs money':
        'Example: options, growth and volatility',
      'Exponential promises': 'Exponential tail bounds',
      'Example: can a good strategy look bad?': 'Example: a bound on a strategy’s win rate',
    },
    swaps: [
      [
        'This is Siegel’s paradox. Topic 7.4',
        'This is Siegel’s paradox. The lesson “The Radon–Nikodym Theorem”',
      ],
    ],
    summary: [
      t`For convex $g$, $\E[g(X)]\ge g(\E X)$. For concave $g$ the inequality is reversed.`,
      t`For small moves the gap is about $\tfrac12g''(\mu)\sigma^2$.`,
      t`Chernoff: $P(X\ge a)\le e^{-sa}M_X(s)$ for every $s>0$. Choose the best $s$.`,
      t`Hoeffding: an average of $n$ independent variables in $[0,1]$ satisfies $P(\bar X-\E\bar X\ge\varepsilon)\le e^{-2n\varepsilon^2}$.`,
    ],
    checks: [
      q(
        t`$X$ is $0$ or $10$ with equal probability. Compare $\E[X^2]$ with $(\E X)^2$.`,
        ['50 against 25', '25 against 25', '25 against 50', '100 against 25'],
        t`$\E[X^2]=\tfrac12\times100=50$ and $5^2=25$. The square is convex, so the first is larger.`,
      ),
      q(
        'Which statement about compound growth follows from Jensen?',
        [
          'The mean log return is at most the log of the mean gross return',
          'The mean log return equals the log of the mean gross return',
          'Volatility raises the mean log return',
        ],
        t`$\ln$ is concave, so $\E\ln(1+R)\le\ln(1+\E R)$. The gap is about $\tfrac12\sigma^2$.`,
      ),
      q(
        t`Hoeffding’s bound for $n$ observations is $1\%$. What is it, for the same $\varepsilon$, with $2n$ observations?`,
        ['0.01%', '0.5%', '0.7%', '1%'],
        t`Doubling $n$ squares the bound: $e^{-4n\varepsilon^2}=(0.01)^2=0.0001$.`,
      ),
    ],
  },
  'limits/convergence': {
    intro:
      'Random variables can converge in several senses. This lesson defines four of them, shows which imply which, and gives examples where a loss becomes rare but does not become harmless.',
    heads: {
      'Four kinds of convergence': 'Four modes of convergence',
      'Rare is not harmless': 'Convergence in probability without convergence in mean',
      'Borel and Cantelli': 'The Borel–Cantelli lemmas',
      'Example: same histogram, no convergence': 'Example: convergence in distribution only',
    },
    summary: [
      'In distribution: only the CDFs agree in the limit. It is the weakest mode.',
      t`In probability: $P(|X_n-X|>\varepsilon)\to0$ for every $\varepsilon>0$.`,
      'Mean-square and almost-sure convergence each imply convergence in probability. Neither implies the other.',
      t`Borel–Cantelli: if $\sum P(A_n)$ is finite, only finitely many $A_n$ occur. If it is infinite and the $A_n$ are independent, infinitely many do.`,
    ],
    checks: [
      q(
        t`$X_n=n$ with probability $\tfrac1n$ and $0$ otherwise. Which is true?`,
        [
          t`$X_n\to0$ in probability, but $\E X_n=1$ for every $n$`,
          t`$X_n\to0$ in mean square`,
          t`$X_n$ does not converge in probability`,
        ],
        t`$P(X_n\ne0)=\tfrac1n\to0$, while $\E X_n=n\cdot\tfrac1n=1$ and $\E X_n^2=n$.`,
      ),
      q(
        t`Independent events have $P(A_n)=\tfrac1{n^2}$. How many of them occur?`,
        ['Finitely many, with probability one', 'Infinitely many, with probability one', 'None'],
        t`$\sum\tfrac1{n^2}$ is finite, so the first Borel–Cantelli lemma applies.`,
      ),
      q(
        'Which mode of convergence is implied by all the others?',
        ['In distribution', 'In probability', 'Almost surely', 'In mean square'],
        'Each of the others implies convergence in probability, which implies convergence in distribution.',
      ),
    ],
  },
  'limits/limit-tools': {
    intro:
      'Slutsky’s theorem lets you replace an unknown quantity by a good estimate of it. The delta method carries the error of an estimate through a function. This lesson derives the standard errors of a volatility and of a Sharpe ratio.',
    heads: {
      'Two rules for limits': 'Continuous mapping and Slutsky’s theorem',
      'Example: how well do you know a volatility?': 'Example: the standard error of a volatility',
      'Example: the error of a Sharpe ratio': 'Example: the standard error of a Sharpe ratio',
    },
    summary: [
      t`If $X_n\to X$ in distribution and $Y_n\to c$, then $X_n+Y_n\to X+c$ and $X_nY_n\to cX$.`,
      t`Delta method: $\mathrm{se}(g(\hat\theta))\approx|g'(\theta)|\,\mathrm{se}(\hat\theta)$.`,
      t`With $n$ normal returns, $\mathrm{se}(\hat\sigma)\approx\sigma/\sqrt{2n}$.`,
      t`The error of a Sharpe ratio $S$ is about $\sqrt{(1+\tfrac12S^2)/n}$.`,
    ],
    checks: [
      q(
        t`A volatility of $16\%$ is estimated from $32$ normal returns. What is its standard error?`,
        ['2 points', '2.8 points', '0.5 points', '4 points'],
        t`$\sigma/\sqrt{2n}=16/\sqrt{64}=2$.`,
      ),
      q(
        t`$\hat\theta=4$ has standard error $0.2$. What is the standard error of $\sqrt{\hat\theta}$?`,
        ['0.05', '0.45', '0.1', '0.2'],
        t`$g'(4)=\tfrac1{2\sqrt4}=0.25$, and $0.25\times0.2=0.05$.`,
      ),
      q(
        t`Why may you use the sample deviation in place of $\sigma$ in a large-sample test?`,
        ['Slutsky’s theorem', 'Jensen’s inequality', 'The union bound'],
        t`The ratio $\sigma/S$ converges to one in probability, so multiplying by it does not change the limit.`,
      ),
    ],
  },
  'limits/large-numbers': {
    intro:
      'The law of large numbers says that the average of many independent observations settles at the mean. This lesson proves the weak law, states the strong one, and uses it for Monte Carlo integration.',
    heads: {
      'The weak law in three lines': 'Proof of the weak law',
      'Luck does not even out': 'The average settles, the total does not',
      'Example: averages as a calculator': 'Example: Monte Carlo integration',
      'Example: the histogram settles too': 'Example: why histograms work',
    },
    swaps: [['The Cauchy of topic 3.5', 'The Cauchy of the lesson “Characteristic Functions”']],
    summary: [
      t`The average of $n$ independent observations has variance $\sigma^2/n$.`,
      t`Weak law: $\bar X_n\to\mu$ in probability. Strong law: almost surely, if $\E|X|$ is finite.`,
      t`The law is about averages. The total deviation from the mean grows like $\sqrt n$.`,
      t`Monte Carlo errors shrink like $1/\sqrt n$: one more digit costs 100 times the work.`,
    ],
    checks: [
      q(
        'A fair coin has shown ten heads in a row. What does the law of large numbers say about the next toss?',
        [
          'Nothing: the probability of heads is still one half',
          'Tails is more likely, to restore the balance',
          'Heads is more likely',
        ],
        'The tosses are independent. The early excess is diluted by later tosses, not paid back.',
      ),
      q(
        t`A Monte Carlo estimate has an error of $0.04$ with $10{,}000$ draws. How many draws give an error of $0.01$?`,
        ['160,000', '40,000', '20,000', '1,000,000'],
        t`A quarter of the error needs $4^2=16$ times as many draws.`,
      ),
      q(
        'For which distribution do sample averages fail to settle?',
        ['The Cauchy', 'The exponential', 'The Poisson', 'The lognormal'],
        'The Cauchy has no finite mean. The others do, so the strong law holds.',
      ),
    ],
  },
  'limits/slow-win': {
    intro:
      'A small advantage becomes a nearly certain profit when it is repeated enough. This lesson derives how many independent bets that takes, applies it to a casino, a market maker and a fund, and shows how correlation spoils it.',
    heads: {
      'The chance to be ahead': 'Probability of a profit after n bets',
      'Example: one roulette table and a casino': 'Example: the house edge in roulette',
      'Are they really separate bets?': 'The effect of correlated bets',
    },
    swaps: [['(the next topic says why)', '(the lesson “The Central Limit Theorem” says why)']],
    summary: [
      t`After $n$ independent bets with edge $e$ and deviation $s$, the probability of being ahead is about $N\!\left(\tfrac es\sqrt n\right)$.`,
      t`The number of bets needed grows like $(s/e)^2$.`,
      t`With a yearly Sharpe ratio $S$, the probability of being ahead after $T$ years is $N(S\sqrt T)$.`,
      t`Correlated bets count as at most $n/(1+(n-1)\rho)$ independent ones.`,
    ],
    checks: [
      q(
        'The edge per bet is halved and the risk stays the same. How many bets are needed for the same confidence?',
        ['Four times as many', 'Twice as many', 'The same number', 'Half as many'],
        t`$n=(1.645\,s/e)^2$, so halving $e$ multiplies $n$ by four.`,
      ),
      q(
        t`A fund has a Sharpe ratio of $1$ a year. What is the probability that it is ahead after $4$ years?`,
        ['About 98%', 'About 84%', 'About 69%', '100%'],
        t`$N(1\times\sqrt4)=N(2)=97.7\%$.`,
      ),
      q(
        t`$1000$ bets have pairwise correlation $0.1$. About how many independent bets are they worth?`,
        ['10', '100', '1000', '900'],
        t`$1000/(1+999\times0.1)=9.9$. The limit for any number of bets is $1/\rho=10$.`,
      ),
    ],
  },
  'limits/central-limit': {
    intro:
      'The sum of many small independent effects is approximately normal, whatever the distribution of each effect. This lesson states the central limit theorem, proves it with characteristic functions, and explains when it applies.',
    heads: {
      'The proof': 'Proof with characteristic functions',
      'It does not need equal parts': 'Lindeberg’s version',
    },
    swaps: [
      [
        'By the continuity theorem of topic 3.5',
        'By the continuity theorem of the lesson “Characteristic Functions”',
      ],
    ],
    summary: [
      t`$(X_1+\dots+X_n-n\mu)/(\sigma\sqrt n)\to N(0,1)$ in distribution, if $\sigma^2$ is finite.`,
      'Only the mean and the variance of the terms matter in the limit.',
      'The terms need not have the same distribution, as long as none dominates.',
      'It fails with infinite variance, one dominant term or a strong common factor.',
    ],
    checks: [
      q(
        t`$100$ independent variables have mean $2$ and standard deviation $3$. What is the standard deviation of their sum?`,
        ['30', '300', '3', '0.3'],
        t`$\sigma\sqrt n=3\times10=30$. The value $0.3$ belongs to the average.`,
      ),
      q(
        'Which condition does the classical theorem need?',
        [
          'A finite variance',
          'A symmetric distribution',
          'A normal distribution',
          'A continuous distribution',
        ],
        'The terms may be skewed or discrete. They must have a finite variance.',
      ),
      q(
        t`$400$ independent trades have mean ₹1 and deviation ₹20. What is the probability that the total is positive?`,
        ['About 84%', 'About 52%', 'About 98%', 'About 69%'],
        t`The total has mean $400$ and deviation $20\times20=400$, so the probability is $N(1)=84\%$.`,
      ),
    ],
  },
  'limits/how-good': {
    intro:
      'The central limit theorem describes the limit, but real samples are finite. This lesson bounds the error of the normal approximation, introduces the continuity correction, and shows why the tails converge last.',
    heads: {
      'Berry and Esseen': 'The Berry–Esseen theorem',
      'Example: half a step': 'Example: the continuity correction',
      'The tail arrives last': 'The error in the tails',
      'Selling insurance': 'A skewed bet: small gains and rare losses',
      'What to remember': 'What the theorem does not promise',
    },
    summary: [
      t`Berry–Esseen: the largest error in the CDF is at most of order $1/\sqrt n$, and it grows with skewness.`,
      'For integer counts, start the normal area half a step earlier.',
      'The centre converges first. Far tails can be wrong by a large factor for a long time.',
      'If the probability you want is smaller than the possible error, the approximation says little about it.',
    ],
    checks: [
      q(
        t`You want $P(X\ge55)$ for a count $X$. Where should the normal approximation start?`,
        ['54.5', '55', '55.5', '54'],
        t`The bar of $55$ covers $54.5$ to $55.5$, and all of it belongs to the event.`,
      ),
      q(
        'The sample is made four times as large. What happens to the Berry–Esseen bound?',
        ['It halves', 'It falls to a quarter', 'It stays the same'],
        t`The bound is proportional to $1/\sqrt n$.`,
      ),
      q(
        'A strategy gains a little on most days and loses a lot on rare days. The normal approximation will',
        [
          'understate the probability of a very bad total',
          'overstate the probability of a very bad total',
          'be exact after 30 trades',
        ],
        'The sum is still skewed to the left, so bad totals are more common than under a symmetric curve.',
      ),
    ],
  },
  'limits/power-law': {
    intro:
      'In a power law the probability of exceeding a level falls like a fixed power of that level, so very large values are not rare enough to ignore. This lesson derives which moments exist and applies the Pareto distribution to wealth and market moves.',
    heads: {
      'Which averages exist?': 'Moments of the Pareto distribution',
      'Example: eighty and twenty': 'Example: the 80–20 rule',
    },
    summary: [
      t`$P(X>x)\approx Cx^{-\alpha}$. Doubling the level divides the probability by $2^\alpha$.`,
      t`The $k$th moment is finite only for $k<\alpha$.`,
      t`For a Pareto with $\alpha>1$, $\E[X\mid X>u]=\tfrac{\alpha}{\alpha-1}u$: the mean excess grows with the level.`,
      t`On logarithmic axes a power-law tail is a straight line with slope $-\alpha$.`,
    ],
    checks: [
      q(
        t`A loss has tail index $\alpha=3$. How much rarer is a loss above $2x$ than one above $x$?`,
        ['8 times', '2 times', '3 times', '6 times'],
        t`$2^{-3}=\tfrac18$.`,
      ),
      q(
        t`A Pareto variable has $\alpha=1.5$. Which statement is true?`,
        ['The mean is finite and the variance is infinite', 'Both are finite', 'Both are infinite'],
        t`Moments exist for orders below $\alpha$. The first does and the second does not.`,
      ),
      q(
        t`Losses are Pareto with $\alpha=3$. A loss exceeds ₹10 lakh. What is its expected size?`,
        ['₹15 lakh', '₹10 lakh', '₹20 lakh', '₹30 lakh'],
        t`$\tfrac{\alpha}{\alpha-1}u=\tfrac32\times10=15$.`,
      ),
    ],
  },
  'limits/stable': {
    intro:
      'When the variance is infinite, sums of independent variables converge to stable distributions instead of the normal. This lesson shows how fast such sums grow and how to estimate the tail index from data with Hill’s estimator.',
    heads: {
      'How do sums grow?': 'Scaling of sums with index α',
      'The general limit theorem': 'The generalised central limit theorem',
      'Measuring the tail': 'Estimating the tail index',
      'Choosing how many to keep': 'Choosing the threshold',
    },
    summary: [
      t`A sum of $n$ terms with tail index $\alpha<2$ grows like $n^{1/\alpha}$, faster than $\sqrt n$.`,
      t`The normal is the stable law with $\alpha=2$, and the Cauchy has $\alpha=1$.`,
      t`If $\alpha>2$ the sum tends to a normal, but its far tail keeps the power law of a single term.`,
      t`Hill’s estimator uses the $k$ largest values and has relative error $1/\sqrt k$.`,
    ],
    checks: [
      q(
        t`Terms have tail index $\alpha=1$. By what factor does the width of a sum grow when $n$ is multiplied by $4$?`,
        ['4', '2', '16', '1'],
        t`The width grows like $n^{1/\alpha}=n$, so averaging does not reduce the spread.`,
      ),
      q(
        t`Hill’s estimator gives $\hat\alpha=3$ from $k=100$ tail values. What is its standard error?`,
        ['0.3', '0.03', '0.1', '3'],
        t`$\hat\alpha/\sqrt k=3/10=0.3$.`,
      ),
      q(
        t`Returns have tail index about $3$. What limit do sums of independent copies have?`,
        ['The normal', 'A stable law with index 3', 'The Cauchy'],
        t`The variance is finite for $\alpha>2$, so the central limit theorem applies. Stable laws exist only for $\alpha\le2$.`,
      ),
    ],
  },
};
