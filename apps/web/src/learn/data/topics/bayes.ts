/** 5.6 Bayesian inference: a belief, moved by evidence. */
import type { Section } from '../../course/types';

const t = String.raw;

const posterior: Section = {
  id: 'prior-posterior',
  title: 'A belief, moved by evidence',
  plain:
    'Start with what you believe before you look. Weigh each possibility by how well it explains the data. What comes out is what you should believe now. With few data your first belief matters, and with many it hardly does.',
  sources: [
    { id: 'pishro-nik', at: '9.1.1 to 9.1.3' },
    { id: 'ruppert', at: '20.1 to 20.4' },
    { id: 'deep-learning', at: '5.6' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Prior and posterior',
      lines: [
        t`Treat the unknown $\theta$ as random, with a prior density $f(\theta)$. After data $x$ the posterior is`,
        {
          tex: t`f(\theta\mid x)=\frac{f(x\mid\theta)\,f(\theta)}{f(x)}\;\propto\;\text{likelihood}\times\text{prior}`,
        },
        t`$f(x)$ does not depend on $\theta$. It only makes the area one, so you can put it back at the end.`,
      ],
    },
    {
      kind: 'derive',
      id: 'beta-binomial',
      title: 'Is this trader good?',
      steps: [
        {
          say: t`The win rate $p$ is unknown. Say the prior is a beta density, with $a$ and $b$ to choose.`,
          tex: t`f(p)\propto p^{a-1}(1-p)^{b-1}`,
        },
        {
          say: t`You see $k$ wins in $n$ trades. Multiply by the likelihood.`,
          tex: t`f(p\mid k)\propto p^k(1-p)^{n-k}\cdot p^{a-1}(1-p)^{b-1}`,
        },
        {
          say: 'Collect powers. It is a beta again.',
          tex: t`p\mid k\;\sim\;\text{Beta}(a+k,\;b+n-k)`,
          ask: {
            prompt: 'Which beta is it?',
            options: [
              { tex: t`\text{Beta}(a+k,\;b+n-k)` },
              { tex: t`\text{Beta}(ak,\;b(n-k))`, no: 'Powers add when you multiply.' },
              { tex: t`\text{Beta}(k,\;n-k)`, no: 'The prior must stay in.' },
            ],
          },
        },
        {
          say: t`A Beta($a,b$) has mean $\tfrac a{a+b}$. So the prior acts like $a+b$ trades that you saw before.`,
          tex: t`\E[p\mid k]=\frac{a+k}{a+b+n}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: eight wins in ten',
      ask: [
        t`Most traders win about half the time. You take Beta($50,50$) as your prior. A new trader wins $8$ of $10$. What now? And after $800$ of $1000$?`,
      ],
      work: [
        t`$\tfrac{58}{110}=52.7\%$: hardly moved. After $800$ of $1000$: $\tfrac{850}{1100}=77\%$: convinced. With a flat prior, Beta($1,1$), ten trades would already give $75\%$.`,
      ],
    },
    { kind: 'widget', id: 'belief' },
    {
      kind: 'derive',
      id: 'normal-normal',
      title: 'Two sources, one number',
      steps: [
        {
          say: t`Prior $\theta\sim N(m_0,s_0^2)$. One measurement $x$ with error $s$. Multiply the exponentials.`,
          tex: t`f(\theta\mid x)\propto\exp\left(-\frac{(\theta-m_0)^2}{2s_0^2}-\frac{(x-\theta)^2}{2s^2}\right)`,
        },
        {
          say: t`A square in $\theta$, so it is normal. Match the coefficient of $\theta^2$ for the variance.`,
          tex: t`\frac1{s_1^2}=\frac1{s_0^2}+\frac1{s^2}`,
          ask: {
            prompt: 'What adds up?',
            options: [
              { tex: t`\text{one over the variances}` },
              { tex: t`\text{the variances}`, no: 'Then more evidence would make you less sure.' },
              { tex: t`\text{the deviations}`, no: 'Look at the coefficient of θ squared.' },
            ],
          },
        },
        {
          say: t`Match the coefficient of $\theta$ for the mean.`,
          tex: t`m_1=m_0+w(x-m_0),\qquad w=\frac{s_0^2}{s_0^2+s^2}`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Old belief, plus a part of the surprise. Repeat it each time a price arrives and you have the Kalman filter. A market maker does this all day: each trade is a noisy measurement of what the share is worth. Topic 17.3 builds on it.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Prior Beta($2,2$). You see $3$ heads in $3$ tosses. Posterior mean?`],
      work: [t`Beta($5,2$): $\tfrac57=71\%$, not the $100\%$ of maximum likelihood.`],
    },
    {
      ask: [
        t`An analyst’s target is ₹120 with an error of ₹20. Your own estimate is ₹100 with an error of ₹10, independent. What do you believe?`,
      ],
      work: [
        t`$w=\tfrac{100}{100+400}=0.2$, so $100+0.2\times20=104$, with an error of $\sqrt{0.8}\times10=8.9$.`,
      ],
    },
    {
      ask: [
        t`Defaults per year are Poisson($\lambda$), and the prior of $\lambda$ is gamma with shape $a$ and rate $b$. Find the posterior after counts $x_1,\dots,x_n$.`,
      ],
      work: [
        t`$\lambda^{\sum x}e^{-n\lambda}\cdot\lambda^{a-1}e^{-b\lambda}$: gamma with shape $a+\sum x$ and rate $b+n$. Mean $\tfrac{a+\sum x}{b+n}$.`,
      ],
    },
    {
      ask: [
        t`A portfolio of $100$ loans had no default in $5$ years. Estimate the yearly chance with a Beta($1,99$) prior.`,
      ],
      work: [
        t`$500$ loan-years, no events: Beta($1,599$), mean $\tfrac1{600}=0.17\%$. Counting alone gives zero, which nobody should use for a price.`,
      ],
    },
    {
      ask: [t`Does it matter whether you update after each trade or once after all of them?`],
      work: [
        'No, if the trades are independent given θ. The likelihood is a product, and today’s posterior is tomorrow’s prior.',
      ],
    },
  ],
};

const estimates: Section = {
  id: 'best-estimate',
  title: 'From a belief to a decision',
  plain:
    'A posterior is a whole curve. To act you need a number, and which number depends on what a mistake costs. The same machinery tells you how much to trust a measurement when you have many similar ones.',
  sources: [
    { id: 'pishro-nik', at: '9.1.4 to 9.1.8' },
    { id: 'ruppert', at: '20.5 to 20.7' },
  ],
  blocks: [
    {
      kind: 'result',
      title: 'Which number to report',
      lines: [
        t`Squared miss: the posterior mean. Size of the miss: the posterior median. All or nothing: the peak of the posterior (MAP).`,
        t`With a flat prior the MAP is the maximum likelihood estimate. With a normal prior on slopes it is ridge regression, and with a double exponential prior it is the lasso.`,
        t`A credible interval holds the chosen share of the posterior. Here you may say “the chance that $\theta$ is in it is $95\%$”. The price is that you had to state a prior.`,
      ],
    },
    {
      kind: 'derive',
      id: 'uneven-cost',
      title: 'When too low costs more than too high',
      steps: [
        {
          say: t`You must choose $q$ for an unknown $\theta$. Each unit that you are short costs $c_u$, each unit too many costs $c_o$. Raise $q$ by a little, $dq$.`,
          tex: t`\text{saves }c_u\,dq\text{ if }\theta>q,\quad\text{costs }c_o\,dq\text{ if }\theta<q`,
        },
        {
          say: 'At the best point the two balance.',
          tex: t`c_u\,P(\theta>q)=c_o\,P(\theta<q)`,
        },
        {
          say: t`So choose a quantile.`,
          tex: t`P(\theta<q)=\frac{c_u}{c_u+c_o}`,
          ask: {
            prompt: t`Being short costs $9$ times as much. Which quantile?`,
            options: [
              { tex: t`90\%` },
              { tex: t`10\%`, no: 'That leaves you short nine times out of ten.' },
              { tex: t`50\%`, no: 'That is right only if both mistakes cost the same.' },
            ],
          },
        },
      ],
    },
    {
      kind: 'head',
      title: 'Let the others set the prior',
    },
    {
      kind: 'text',
      lines: [
        t`Where does a prior come from? If you measure many similar things, from the group. Say $N$ funds have true alphas spread as $N(m,\tau^2)$, and each measured alpha has error $s$. Then the measured ones have variance $\tau^2+s^2$. You can see that variance and you know $s$, so you can work out $\tau^2$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the best fund of a hundred',
      ask: [
        t`A hundred funds have measured alphas with mean $0\%$ and deviation $5\%$. The error of each is $4\%$. The best shows $+12\%$. What do you expect of it?`,
      ],
      work: [
        t`$\tau^2=25-16=9$, so $w=\tfrac9{25}=0.36$. Expect $0.36\times12=4.3\%$, with an error of $\sqrt{0.64}\times3=2.4\%$.`,
        t`Two thirds of the shine was luck. This “empirical Bayes” step repairs the problem of the best of many ideas from topic 5.4, without any test.`,
      ],
    },
    { kind: 'widget', id: 'group' },
    {
      kind: 'text',
      lines: [
        t`In larger models the posterior has no formula. Then you draw from it. Metropolis’ method walks through the settings: propose a step, compute the ratio of posterior heights, and accept the step with chance $\min(1,\text{ratio})$. The unknown $f(x)$ cancels in the ratio. After many steps the places visited are a sample from the posterior. This is Markov chain Monte Carlo, and topic 6.3 explains why it works.`,
      ],
    },
    {
      kind: 'care',
      title: 'Priors that cannot learn',
      lines: [
        t`If the prior gives something zero chance, no evidence can bring it back. Before 2007 many models allowed no nationwide fall in house prices. Keep a little weight on what you think impossible.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Posterior Beta($5,2$). Find the mean and the MAP.`],
      work: [t`$\tfrac57=0.714$ and $\tfrac{a-1}{a+b-2}=\tfrac45=0.8$.`],
    },
    {
      ask: [
        t`Demand for cash is $N(100,20^2)$. Running out costs four times as much as holding too much. How much do you hold?`,
      ],
      work: [t`Quantile $\tfrac45$: $100+0.842\times20=116.8$.`],
    },
    {
      ask: [
        t`A prior $N(0,\tau^2)$ on a slope and normal errors with variance $\sigma^2$. Show that the MAP is ridge regression.`,
      ],
      work: [
        t`Minimise $\tfrac1{2\sigma^2}\sum(y_i-\beta x_i)^2+\tfrac{\beta^2}{2\tau^2}$, which is least squares plus a penalty $k\beta^2$ with $k=\tfrac{\sigma^2}{\tau^2}$.`,
      ],
    },
    {
      ask: [
        t`Measured alphas of a group have deviation $4\%$, and the error of each is $4\%$. What does that say?`,
      ],
      work: [
        t`$\tau^2=0$: all the differences are explained by noise. Expect the same of every fund, whatever its record.`,
      ],
    },
    {
      ask: [
        t`In Metropolis’ method the posterior height falls from $0.6$ to $0.15$ for a proposed step. What do you do?`,
      ],
      work: [
        t`Accept with chance $\tfrac{0.15}{0.6}=0.25$. Otherwise stay, and count the present place again.`,
      ],
    },
  ],
};

export const BAYES: readonly Section[] = [posterior, estimates];
