/** 5.2 Maximum likelihood: the parameters that make what you saw least surprising. */
import type { Section } from '../../course/types';

const t = String.raw;

const mle: Section = {
  id: 'likelihood',
  title: 'The least surprising world',
  plain:
    'Each possible setting of the odds gives the data you saw some chance. Choose the setting that gives them the largest one. This single idea fits nearly every model in this course, from coins to volatility.',
  sources: [{ id: 'pishro-nik', at: '8.2.3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Likelihood',
      lines: [
        t`For independent data with density or PMF $f(x;\theta)$, the likelihood is the chance of the data, read as a function of $\theta$:`,
        {
          tex: t`L(\theta)=\prod_{i=1}^nf(x_i;\theta),\qquad\ell(\theta)=\ln L=\sum_{i=1}^n\ln f(x_i;\theta)`,
        },
        t`The maximum likelihood estimate $\hat\theta$ is the $\theta$ where $\ell$ is largest.`,
      ],
    },
    {
      kind: 'derive',
      id: 'mle-poisson',
      title: 'Orders per minute',
      steps: [
        {
          say: t`You count $x_1,\dots,x_n$ orders in $n$ separate minutes. Take each as Poisson($\lambda$). Write the log-likelihood.`,
          tex: t`\ell(\lambda)=\sum_i\big(x_i\ln\lambda-\lambda-\ln x_i!\big)`,
        },
        {
          say: t`Differentiate with respect to $\lambda$. The factorials do not depend on it.`,
          tex: t`\ell'(\lambda)=\frac{\sum x_i}\lambda-n=0`,
          ask: {
            prompt: t`What is $\ell'(\lambda)$?`,
            options: [
              { tex: t`\tfrac1\lambda\sum x_i-n` },
              {
                tex: t`\sum x_i-n\lambda`,
                no: t`The derivative of $x\ln\lambda$ is $\tfrac x\lambda$.`,
              },
              { tex: t`\tfrac n\lambda-\sum x_i`, no: 'That is the exponential case.' },
            ],
          },
        },
        {
          say: 'Solve. The answer is the one you would have guessed.',
          tex: t`\hat\lambda=\bar x`,
        },
        {
          say: t`Check that it is a peak and not a valley.`,
          tex: t`\ell''(\lambda)=-\frac{\sum x_i}{\lambda^2}<0`,
        },
      ],
    },
    { kind: 'widget', id: 'peak' },
    {
      kind: 'result',
      title: 'What the peak tells you',
      lines: [
        t`Under mild conditions, for large $n$,`,
        {
          tex: t`\hat\theta\approx N\!\left(\theta,\ \frac1{nI(\theta)}\right),\qquad I(\theta)=-\E\!\left[\frac{\partial^2}{\partial\theta^2}\ln f(X;\theta)\right]`,
        },
        t`$I$ is the Fisher information. A sharp peak means a small error. No unbiased estimator can have a variance below $\tfrac1{nI}$ (the Cramér–Rao bound), so for large samples maximum likelihood is as good as it gets, if the model is right.`,
        t`Also, the estimate of $g(\theta)$ is $g(\hat\theta)$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the error of a win rate',
      ask: [t`$k$ wins in $n$ trades. Find $\hat p$ and its error from the likelihood.`],
      work: [
        t`$\ell=k\ln p+(n-k)\ln(1-p)$, so $\hat p=\tfrac kn$. One trade has $I(p)=\tfrac1p+\tfrac1{1-p}=\tfrac1{p(1-p)}$. The error is $\sqrt{\tfrac{p(1-p)}n}$, as you know.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: when calculus fails',
      ask: [t`Data are even on $[0,\theta]$. Find the estimate.`],
      work: [
        t`$L=\theta^{-n}$ if $\theta\ge\max x_i$, otherwise $0$. It falls in $\theta$, so take the smallest value allowed: $\hat\theta=\max x_i$. The maximum is at an edge and the derivative is never zero. Always sketch $L$ first.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Waiting times $x_1,\dots,x_n$ are exponential with rate $\lambda$. Find $\hat\lambda$ and its error.`,
      ],
      work: [
        t`$\ell=n\ln\lambda-\lambda\sum x_i$, $\hat\lambda=\tfrac1{\bar x}$. $I=\tfrac1{\lambda^2}$, so the error is $\tfrac\lambda{\sqrt n}$.`,
      ],
    },
    {
      ask: [t`Find the estimates of $\mu$ and $\sigma^2$ for normal data.`],
      work: [
        t`$\ell=-\tfrac n2\ln\sigma^2-\tfrac1{2\sigma^2}\sum(x_i-\mu)^2$. $\hat\mu=\bar x$ and $\hat\sigma^2=\tfrac1n\sum(x_i-\bar x)^2$, with $n$ and not $n-1$. Maximum likelihood can be biased.`,
      ],
    },
    {
      ask: [t`Tail data above $1$ have density $\alpha x^{-\alpha-1}$. Find $\hat\alpha$.`],
      work: [
        t`$\ell=n\ln\alpha-(\alpha+1)\sum\ln x_i$, so $\hat\alpha=\tfrac n{\sum\ln x_i}$. This is Hill’s estimator from topic 4.5.`,
      ],
    },
    {
      ask: [
        t`Trades arrive as a Poisson process with rate $\lambda$. You were asleep, and know only that in $10$ of $50$ minutes there was no trade. Estimate $\lambda$.`,
      ],
      work: [
        t`The number of empty minutes is binomial with $p=e^{-\lambda}$. $\hat p=0.2$, so $\hat\lambda=-\ln0.2=1.61$.`,
      ],
    },
    {
      ask: [
        t`A coin shows $3$ heads in $3$ tosses. What is $\hat p$? Why is this a problem, and which topic repairs it?`,
      ],
      work: [
        t`$\hat p=1$: tails is called impossible. With few data the peak can be an absurd place. A prior belief repairs it, in topic 5.6.`,
      ],
    },
  ],
};

const fits: Section = {
  id: 'fitting',
  title: 'Fitting a model of volatility',
  plain:
    'In real use there is no formula for the peak. You write a function that scores any setting of the model on your data, and let a computer climb. Here is the whole job on the model that most risk desks use.',
  sources: [
    { id: 'hull', at: '23.5' },
    { id: 'ruppert', at: '5.9, 5.12, 5.14' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`The exponentially weighted model says that today’s variance is a mix of yesterday’s variance and yesterday’s squared return $u$:`,
        { tex: t`v_i=\lambda v_{i-1}+(1-\lambda)u_{i-1}^2` },
        t`How fast should it forget? That is, what is $\lambda$?`,
      ],
    },
    {
      kind: 'derive',
      id: 'ewma-likelihood',
      title: 'The score of a λ',
      steps: [
        {
          say: t`Given the past, take $u_i$ as normal with mean $0$ and variance $v_i$.`,
          tex: t`f(u_i)=\frac1{\sqrt{2\pi v_i}}e^{-u_i^2/(2v_i)}`,
        },
        {
          say: 'The days are not independent. But a joint density is always a chain of conditional ones.',
          tex: t`L=\prod_if(u_i\mid u_1,\dots,u_{i-1})`,
          ask: {
            prompt: 'Volatility links the days. How can the likelihood still be a product?',
            options: [
              { tex: t`\text{Each factor is conditional on the past}` },
              {
                tex: t`\text{Because the }u_i\text{ are independent}`,
                no: 'They are not: a wild day makes the next one wilder.',
              },
              {
                tex: t`\text{Because the }v_i\text{ are known constants}`,
                no: t`They depend on the past returns and on $\lambda$.`,
              },
            ],
          },
        },
        {
          say: 'Take logs, and drop what does not change with λ. This is the function to climb:',
          tex: t`\ell(\lambda)=\tfrac12\sum_i\left(-\ln v_i-\frac{u_i^2}{v_i}\right)`,
        },
        {
          say: 'Read it. The first term punishes a forecast that is too high, the second one that is too low.',
          tex: t`\text{for one day the best }v\text{ is }u^2`,
          why: t`$\tfrac{d}{dv}\left(-\ln v-\tfrac{u^2}v\right)=-\tfrac1v+\tfrac{u^2}{v^2}=0$ at $v=u^2$.`,
        },
      ],
    },
    { kind: 'widget', id: 'fit-lambda' },
    {
      kind: 'text',
      lines: [
        t`The bank J.P. Morgan published $\lambda=0.94$ for daily data in the 1990s, and it is still a common default. GARCH adds a pull towards a long-run level, with three parameters instead of one, and is fitted in the same way. Topic 12.4 does that.`,
      ],
    },
    {
      kind: 'result',
      title: 'Comparing models',
      lines: [
        t`More parameters always give a higher peak. Charge for them. With $p$ parameters and $n$ data points:`,
        { tex: t`\mathrm{AIC}=2p-2\ell,\qquad\mathrm{BIC}=p\ln n-2\ell` },
        t`Choose the model with the lowest value. BIC charges more, and tends to pick smaller models.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: is Student’s t worth it?',
      ask: [
        t`On $1000$ daily returns a normal has $\ell=-1480$ with $2$ parameters and a Student $t$ has $\ell=-1405$ with $3$. Compare.`,
      ],
      work: [
        t`AIC: $2964$ against $2816$. BIC: $2973.8$ against $2830.7$. Student wins by far. A difference of ten is already strong evidence.`,
      ],
    },
    {
      kind: 'care',
      title: 'When climbing goes wrong',
      lines: [
        'The climb can stop on a small hill, so start from several places. If two settings give nearly the same score, the ridge is flat and neither is known. And the peak says which setting is best within the model, never that the model is right. Plot what is left over.',
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Yesterday’s variance forecast was $(1\%)^2$ and yesterday’s return $-3\%$. With $\lambda=0.94$, what is today’s volatility?`,
      ],
      work: [t`$0.94(1)+0.06(9)=1.48$, so $1.22\%$.`],
    },
    {
      ask: [
        t`How many days does a shock take to lose half its weight, for $\lambda=0.94$ and $\lambda=0.99$?`,
      ],
      work: [t`$\tfrac{\ln0.5}{\ln\lambda}$: $11$ days and $69$ days.`],
    },
    {
      ask: [
        t`For one day with return $2\%$, compare the scores of the forecasts $v=(1\%)^2$ and $v=(4\%)^2$.`,
      ],
      work: [
        t`In units of %: $\tfrac12(-\ln1-4)=-2$ and $\tfrac12(-\ln16-\tfrac4{16})=-1.51$. Too low by a factor of two hurts more than too high by a factor of two.`,
      ],
    },
    {
      ask: [t`Why do you add logs of densities rather than multiply densities on a computer?`],
      work: [
        t`A thousand factors of about $0.01$ make $10^{-2000}$, far below the smallest number a computer can hold. The sum of the logs is about $-4600$, which is harmless.`,
      ],
    },
    {
      ask: [
        t`Model A has $\ell=-520$ with $1$ parameter, model B has $\ell=-517$ with $3$, on $n=250$. What do AIC and BIC choose?`,
      ],
      work: [
        t`AIC: $1042$ against $1040$, so B. BIC: $1045.5$ against $1050.6$, so A. When they disagree, the evidence is thin. Test on fresh data.`,
      ],
    },
  ],
};

export const LIKELIHOOD: readonly Section[] = [mle, fits];
