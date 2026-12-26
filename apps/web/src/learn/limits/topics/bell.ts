/** 4.4 Central limit theorem: where the bell comes from, and how good it is. */
import type { Section } from '../../course/types';
import { N, atLeast, insurerBeyond } from '../maths';

const t = String.raw;
const f = (x: number, d = 2) => x.toFixed(d);

const clt: Section = {
  id: 'central-limit',
  title: 'Where the bell curve comes from',
  plain:
    'Add many small independent effects of any shape. The total has the shape of a bell. All details of the parts are washed out, except two numbers: the mean and the variance.',
  sources: [
    { id: 'pishro-nik', at: '7.1.2' },
    { id: 'manjunath', at: 'ch. 6' },
  ],
  blocks: [
    {
      kind: 'result',
      title: 'Central limit theorem',
      lines: [
        t`Let $X_1,X_2,\dots$ be independent with the same distribution, mean $\mu$ and finite variance $\sigma^2>0$. Then`,
        {
          tex: t`Z_n=\frac{X_1+\dots+X_n-n\mu}{\sigma\sqrt n}\;\longrightarrow\;N(0,1)\quad\text{in distribution}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'clt-proof',
      title: 'The proof',
      steps: [
        {
          say: t`Take $\mu=0$ and $\sigma=1$, by shifting and scaling. Write the characteristic function of $Z_n$, using independence.`,
          tex: t`\phi_{Z_n}(u)=\E\Big[e^{iu(X_1+\dots+X_n)/\sqrt n}\Big]=\phi\!\left(\frac u{\sqrt n}\right)^n`,
          ask: {
            prompt: t`Which function appears when you split the mean of the product?`,
            options: [
              { tex: t`\phi(u/\sqrt n)^n` },
              { tex: t`\phi(u)^n`, no: t`Each $X_i$ is divided by $\sqrt n$.` },
              { tex: t`n\,\phi(u/\sqrt n)`, no: 'Independent sums multiply their functions.' },
            ],
          },
        },
        {
          say: t`$\tfrac u{\sqrt n}$ is small, so only the start of the series matters. Here $\E X=0$ and $\E X^2=1$.`,
          tex: t`\phi(v)=1-\tfrac{v^2}2+o(v^2)`,
          why: t`$o(v^2)$ stands for something that is small even after division by $v^2$. This is where the finite variance is used. Skewness and everything higher sit inside this term.`,
        },
        {
          say: t`Put $v=\tfrac u{\sqrt n}$.`,
          tex: t`\phi_{Z_n}(u)=\left(1-\frac{u^2}{2n}+o\!\left(\tfrac1n\right)\right)^n`,
        },
        {
          say: t`Use $\left(1+\tfrac cn\right)^n\to e^c$.`,
          tex: t`\phi_{Z_n}(u)\to e^{-u^2/2}`,
          ask: {
            prompt: 'What is the limit?',
            options: [
              { tex: t`e^{-u^2/2}` },
              { tex: t`1`, no: t`Each factor goes to $1$, but there are $n$ of them.` },
              { tex: t`e^{-u^2}`, no: t`$c=-\tfrac{u^2}2$.` },
            ],
          },
        },
        {
          say: t`That is the characteristic function of $N(0,1)$. By the continuity theorem of topic 3.5 the distributions converge.`,
          tex: t`P(Z_n\le x)\to N(x)`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Why a bell and not another shape? Because it is the only shape with finite variance that adding does not change. If $Z_n$ settles at all, then $Z_{2n}$, which is two copies of $Z_n$ added and divided by $\sqrt2$, must settle at the same thing.`,
      ],
    },
    { kind: 'widget', id: 'to-bell' },
    {
      kind: 'example',
      title: 'Example: the sum of a hundred dice',
      ask: [t`Roll $100$ dice. How likely is a total above $380$?`],
      work: [
        t`Mean $350$, variance $100\times\tfrac{35}{12}=291.7$, deviation $17.1$. $P\approx1-N\left(\tfrac{380.5-350}{17.1}\right)=1-N(1.79)=0.037$.`,
      ],
    },
    {
      kind: 'result',
      title: 'It does not need equal parts',
      lines: [
        t`Lindeberg’s version allows different distributions, as long as no single term makes up a visible share of the total variance. Links that fade quickly are allowed too. What breaks it is one dominant term, a shared factor, or an infinite variance.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Trades have mean ₹2 and deviation ₹50, independent. How likely is a loss over $400$ trades?`,
      ],
      work: [t`Mean $800$, deviation $50\times20=1000$. $N(-0.8)=21\%$.`],
    },
    {
      ask: [
        t`An old trick makes a normal by adding $12$ uniforms on $[0,1]$ and subtracting $6$. Why $12$? Where does it fail?`,
      ],
      work: [
        t`Each has variance $\tfrac1{12}$, so the sum has variance $1$. It can never go beyond $\pm6$, and its tails are thin long before that. Do not use it for risk.`,
      ],
    },
    {
      ask: [
        t`Prices multiply. What does the theorem say about the product of many independent factors near one?`,
      ],
      work: [
        t`The log is a sum, so it is close to normal, and the product close to lognormal. That is the argument behind the share price model in topic 2.6.`,
      ],
    },
    {
      ask: [
        t`Use the theorem on Poisson($n$) variables to find $\lim_{n\to\infty}e^{-n}\sum_{k=0}^n\tfrac{n^k}{k!}$.`,
      ],
      work: [
        t`It is $P(\text{Poisson}(n)\le n)$. A Poisson($n$) is a sum of $n$ independent Poisson($1$), so this goes to $N(0)=\tfrac12$.`,
      ],
    },
    {
      ask: [t`$X_i=\pm2^i$ with equal chance. Does the standardised sum become normal?`],
      work: [
        t`No. The last term is larger than all earlier ones together. It has three quarters of the variance. The sum divided by $2^n$ is close to uniform.`,
      ],
    },
  ],
};

const quality: Section = {
  id: 'how-good',
  title: 'How good is the bell?',
  plain:
    'The theorem speaks about infinity. You have fifty trades, or a year of days. In the middle the bell is good very soon. In the tails, where risk lives, it can be wrong for longer than you will be trading.',
  sources: [
    { id: 'pishro-nik', at: '7.1.2' },
    { id: 'manjunath', at: 'ch. 6' },
  ],
  blocks: [
    {
      kind: 'result',
      title: 'Berry and Esseen',
      lines: [
        t`If $\E|X-\mu|^3$ is finite, then for every $x$`,
        {
          tex: t`\big|P(Z_n\le x)-N(x)\big|\le\frac C{\sqrt n}\cdot\frac{\E|X-\mu|^3}{\sigma^3},\qquad C<0.48`,
        },
        t`The error falls like $\tfrac1{\sqrt n}$, and it is larger for lopsided variables.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: half a step',
      ask: [t`A fair coin is tossed $100$ times. Find the chance of $60$ or more heads.`],
      work: [
        t`Exact: $${f(100 * atLeast(100, 0.5, 60))}\%$. Bell, from $60$: $1-N(2)=${f(100 * N(-2))}\%$. Counts come in whole steps and the bar of $60$ starts at $59.5$. From there: $1-N(1.9)=${f(100 * N(-1.9))}\%$. Always go half a step.`,
      ],
    },
    { kind: 'widget', id: 'steps' },
    { kind: 'head', title: 'The tail arrives last' },
    {
      kind: 'derive',
      id: 'late-tail',
      title: 'Selling insurance',
      steps: [
        {
          say: t`You gain $1$ with chance $0.99$ and lose $99$ with chance $0.01$. It is a fair bet. Find the variance.`,
          tex: t`\sigma^2=0.99(1)+0.01(99)^2=99`,
        },
        {
          say: t`After $n=50$ bets the deviation is $\sqrt{4950}\approx70$. When do you lose more than $3$ deviations, $211$?`,
          tex: t`100B-50>211\;\Rightarrow\;B\ge3`,
          ask: {
            prompt: t`With $B$ disasters your loss is $99B-(50-B)=100B-50$. Which $B$ gives more than $211$?`,
            options: [
              { tex: t`B\ge3` },
              { tex: t`B\ge2`, no: t`Two disasters cost $150$.` },
              { tex: t`B\ge1`, no: t`One disaster costs $50$, which is less than one deviation.` },
            ],
          },
        },
        {
          say: t`$B$ is binomial, close to Poisson($0.5$).`,
          tex: t`P(B\ge3)=${f(100 * insurerBeyond(50, 3), 1)}\%\quad\text{against }N(-3)=0.13\%`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The bell is wrong by a factor of $${f(insurerBeyond(50, 3) / N(-3), 0)}$. After $1000$ bets it is still wrong by a factor of $${f(insurerBeyond(1000, 3) / N(-3), 1)}$. Many trading strategies look like this one: selling options far from the price, lending, betting that a peg will hold.`,
      ],
    },
    { kind: 'widget', id: 'insurer' },
    {
      kind: 'care',
      title: 'What to remember',
      lines: [
        t`The theorem promises the middle of the curve. It says that $P(Z_n>x)$ is right for a fixed $x$ as $n$ grows, up to an error of order $\tfrac1{\sqrt n}$. If the chance you want is itself smaller than $\tfrac1{\sqrt n}$, the error can be larger than the answer.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Use Berry–Esseen for a fair coin. How large can the error be for $n=100$?`],
      work: [
        t`For $\pm\tfrac12$, $\E|X|^3/\sigma^3=1$, so at most $0.048$. In the last example the plain bell missed by $0.0056$ in the tail. In the middle, half of the central bar is $0.04$, so the bound is nearly reached.`,
      ],
    },
    {
      ask: [
        t`An airline sells $320$ tickets for $300$ seats. Each passenger comes with chance $0.92$. How likely is it that too many come?`,
      ],
      work: [
        t`Mean $294.4$, deviation $\sqrt{320(0.92)(0.08)}=4.85$. More than $300$: from $300.5$: $1-N(1.26)=10\%$.`,
      ],
    },
    {
      ask: [t`Skewness per trade is $-5$. What is the skewness of the total of $100$ trades?`],
      work: [t`$\tfrac{-5}{\sqrt{100}}=-0.5$, still clearly lopsided.`],
    },
    {
      ask: [
        t`Edgeworth’s correction for a skewness $\gamma$ of the sum is $P(Z\le x)\approx N(x)-\tfrac\gamma6(x^2-1)\varphi(x)$. With $\gamma=-0.5$ correct the chance of a loss beyond $3$ deviations.`,
      ],
      work: [
        t`$N(-3)=0.00135$, and $\tfrac{0.5}6(8)\varphi(3)=0.667\times0.00443=0.00295$. Total $0.0043$, three times the bell’s number.`,
      ],
    },
    {
      ask: [
        t`Daily returns have deviation $1\%$ and no skew. Someone uses the bell for the yearly return over $252$ days and also for the worst day of the year. Which use is safer?`,
      ],
      work: [
        t`The yearly return, which is a sum of many days. The worst day is not a sum at all, so the theorem says nothing about it. It depends entirely on the tail of one day.`,
      ],
    },
  ],
};

export const BELL: readonly Section[] = [clt, quality];
