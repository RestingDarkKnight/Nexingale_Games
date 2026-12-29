/** 5.1 Estimators: a rule for guessing, and how to judge it. */
import type { Section } from '../../course/types';

const t = String.raw;

const estimators: Section = {
  id: 'estimators',
  title: 'What makes a good guess?',
  plain:
    'So far you knew the odds. From here on you only have data, and must work back to the odds. A rule that turns data into a guess is called an estimator. Because the data are random, the guess is random too, and so you can study its luck.',
  sources: [{ id: 'pishro-nik', at: '8.2.1' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Estimator, bias, mean squared error',
      lines: [
        t`An estimator $\hat\theta=h(X_1,\dots,X_n)$ is a function of the data, used as a guess of an unknown $\theta$.`,
        {
          tex: t`\operatorname{bias}=\E\hat\theta-\theta,\qquad\operatorname{MSE}=\E\big[(\hat\theta-\theta)^2\big]`,
        },
        t`It is unbiased if the bias is $0$ for every $\theta$, and consistent if $\hat\theta\to\theta$ in probability as $n\to\infty$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'bias-variance',
      title: 'Two ways to be wrong',
      steps: [
        {
          say: t`Let $m=\E\hat\theta$. Add and take away $m$ inside the square.`,
          tex: t`\hat\theta-\theta=(\hat\theta-m)+(m-\theta)`,
        },
        {
          say: t`Square and take means. The second part is a constant, the bias.`,
          tex: t`\E[(\hat\theta-m)^2]+2(m-\theta)\E[\hat\theta-m]+(m-\theta)^2`,
          ask: {
            prompt: 'What happens to the middle term?',
            options: [
              { tex: t`\E[\hat\theta-m]=0` },
              {
                tex: t`2(m-\theta)m`,
                no: t`$m$ is the mean of $\hat\theta$, so the difference averages to zero.`,
              },
              {
                tex: t`2\operatorname{Var}\hat\theta`,
                no: t`There is no square in the middle term.`,
              },
            ],
          },
        },
        {
          say: 'What is left has two parts.',
          tex: t`\operatorname{MSE}=\operatorname{Var}\hat\theta+\operatorname{bias}^2`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a crooked rule that wins',
      ask: [
        t`You measure the mean daily return of a share, with error $\mathrm{se}$. Instead of $\bar X$ you report $c\bar X$ with $c<1$. When is that better?`,
      ],
      work: [
        t`$\operatorname{MSE}=c^2\mathrm{se}^2+(1-c)^2\mu^2$. Set the slope to zero:`,
        { tex: t`c^*=\frac{\mu^2}{\mu^2+\mathrm{se}^2}` },
        t`For a typical share $\mu=0.04\%$ a day and $\sigma=1.5\%$. One year gives $\mathrm{se}=\tfrac{1.5}{\sqrt{252}}=0.094\%$, so $c^*=0.15$. The honest average is mostly noise, and the best thing to do is to throw away $85\%$ of it. This is shrinkage, and it saves portfolios in topic 14.2.`,
      ],
    },
    { kind: 'widget', id: 'shrink' },
    {
      kind: 'example',
      title: 'Example: counting tanks',
      ask: [
        t`Order numbers run $1,2,\dots,N$. You see $k$ of them at random, and the largest is $m$. Estimate $N$.`,
      ],
      work: [
        t`$m$ itself is always too low. For draws without repeats $\E m=\tfrac{k(N+1)}{k+1}$. Solve for $N$: $\hat N=m\left(1+\tfrac1k\right)-1$, which is unbiased.`,
        t`You see $19,40,42,60$: $\hat N=60\times1.25-1=74$. In the Second World War this rule, used on serial numbers of captured tanks, gave a far better count than the spies did.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$X_1,\dots,X_n$ are even on $[0,\theta]$. Compare $2\bar X$ with $\tfrac{n+1}n\max X_i$. Both are unbiased. Which has the smaller variance?`,
      ],
      work: [
        t`$\operatorname{Var}(2\bar X)=\tfrac{\theta^2}{3n}$ and $\operatorname{Var}\left(\tfrac{n+1}n\max\right)=\tfrac{\theta^2}{n(n+2)}$. The second, by a factor of about $\tfrac n3$.`,
      ],
    },
    {
      ask: [
        t`$\hat\theta$ is unbiased for $\theta$ and not constant. Is $\hat\theta^2$ unbiased for $\theta^2$?`,
      ],
      work: [
        t`No. $\E\hat\theta^2=\theta^2+\operatorname{Var}\hat\theta$, always too high. Curves turn noise into bias, by Jensen.`,
      ],
    },
    {
      ask: [
        t`Two independent unbiased estimates have variances $4$ and $1$. Which mix has the least variance?`,
      ],
      work: [
        t`Weights go like $1/\text{variance}$: $0.2$ and $0.8$. The variance is $\tfrac1{1/4+1}=0.8$, better than either.`,
      ],
    },
    {
      ask: [t`$X_1$ alone is an estimator of $\mu$. Is it unbiased? Consistent?`],
      work: [t`Unbiased, but not consistent: more data do not change it.`],
    },
    {
      ask: [
        'You estimate the average return of funds from a list of the funds that exist today. Which way is the bias, and does more data help?',
      ],
      work: [
        'Too high: funds that failed are not on the list. This is survivorship bias. More data of the same kind only makes you surer of the wrong number.',
      ],
    },
  ],
};

const variance: Section = {
  id: 'sample-variance',
  title: 'Mean and variance from data',
  plain:
    'The average of the data estimates the mean, and you know how good it is. For the variance you must divide by one less than the number of data points. The reason is worth understanding once.',
  sources: [{ id: 'pishro-nik', at: '8.2.2' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Sample mean and sample variance',
      lines: [
        { tex: t`\bar X=\frac1n\sum_{i=1}^nX_i,\qquad S^2=\frac1{n-1}\sum_{i=1}^n(X_i-\bar X)^2` },
      ],
    },
    {
      kind: 'derive',
      id: 'n-minus-one',
      title: 'Why n − 1',
      steps: [
        {
          say: t`Take $\mu=0$ without loss. Open up the sum of squares around the sample mean.`,
          tex: t`\sum(X_i-\bar X)^2=\sum X_i^2-n\bar X^2`,
          why: t`$-2\bar X\sum X_i=-2n\bar X^2$, and $\sum\bar X^2=n\bar X^2$.`,
        },
        {
          say: 'Take means of both parts.',
          tex: t`\E\sum X_i^2=n\sigma^2,\qquad\E[n\bar X^2]=n\cdot\frac{\sigma^2}n=\sigma^2`,
          ask: {
            prompt: t`With $\mu=0$, what is $\E[\bar X^2]$?`,
            options: [
              { tex: t`\sigma^2/n` },
              { tex: t`\sigma^2`, no: t`That is $\E[X_1^2]$. The average varies less.` },
              { tex: '0', no: t`$\E\bar X=0$, but its square is never negative.` },
            ],
          },
        },
        {
          say: 'Subtract.',
          tex: t`\E\sum(X_i-\bar X)^2=(n-1)\sigma^2\;\Rightarrow\;\E S^2=\sigma^2`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`In words: the sample mean is the point closest to the data, closer than the true mean. So distances measured from it are a little too short, by exactly one observation’s worth. If you know $\mu$, divide by $n$.`,
        t`For daily returns the mean is so small that traders often take it as zero and divide by $n$. The bias from that is tiny, and the noise of estimating a mean is avoided.`,
      ],
    },
    { kind: 'widget', id: 'divide-by' },
    {
      kind: 'result',
      title: 'How exact are they?',
      lines: [
        {
          tex: t`\mathrm{se}(\bar X)=\frac\sigma{\sqrt n},\qquad\mathrm{se}(S^2)=\sigma^2\sqrt{\frac{\kappa-1}n}\ \text{(large }n)`,
        },
        t`Here $\kappa=\E(X-\mu)^4/\sigma^4$, which is $3$ for a normal. For normal data $\bar X$ and $S^2$ are independent and $(n-1)S^2/\sigma^2$ is chi-square with $n-1$ degrees of freedom.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: more looks, or a longer look?',
      ask: [
        t`You have ten years of prices. You can sample them daily or every minute. What does that do for the mean and for the volatility?`,
      ],
      work: [
        t`Mean: the average of all small returns is only $\tfrac{\text{last}-\text{first}}T$. Its error is $\tfrac\sigma{\sqrt T}$ whatever the sampling. With $\sigma=20\%$ and $T=10$ that is $6.3$ points a year, too much to tell a good share from a bad one.`,
        t`Volatility: the error is $\tfrac\sigma{\sqrt{2n}}$ with $n$ the number of returns, so looking more often helps, until the bouncing between bid and ask gets in the way.`,
        'That is why volatility is measured and expected return is argued about.',
      ],
    },
  ],
  problems: [
    {
      ask: [t`Data: $2,4,4,6$. Find $\bar X$, $S^2$ and the standard error of the mean.`],
      work: [t`$\bar X=4$, $S^2=\tfrac83=2.67$, error $\tfrac{1.63}2=0.82$.`],
    },
    {
      ask: [t`Is $S$ unbiased for $\sigma$?`],
      work: [
        t`No. The root is concave, so by Jensen $\E S<\sigma$. For $n=5$ normal data it is $6\%$ too low.`,
      ],
    },
    {
      ask: [
        t`How long a history do you need to know a mean return within $\pm2$ points a year (one standard error), if $\sigma=20\%$?`,
      ],
      work: [t`$\tfrac{20}{\sqrt T}=2$, so $T=100$ years.`],
    },
    {
      ask: [
        t`Which $c$ makes $c\sum(X_i-\bar X)^2$ the estimator of $\sigma^2$ with the least mean squared error, for normal data?`,
      ],
      hint: t`The sum has mean $(n-1)\sigma^2$ and variance $2(n-1)\sigma^4$.`,
      work: [
        t`Minimise $2c^2(n-1)+(c(n-1)-1)^2$: $c=\tfrac1{n+1}$. Unbiased is not the same as best.`,
      ],
    },
    {
      ask: [
        t`Daily returns have $\kappa=10$. By what factor is the error of the variance larger than the normal formula says?`,
      ],
      work: [t`$\sqrt{\tfrac{\kappa-1}{2}}=\sqrt{4.5}=2.1$.`],
    },
  ],
};

export const ESTIMATORS: readonly Section[] = [estimators, variance];
