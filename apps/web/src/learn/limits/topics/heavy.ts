/** 4.5 When the bell curve fails: power laws, and sums ruled by one term. */
import type { Section } from '../../course/types';
import { normalBeyond, studentBeyond, topShare } from '../maths';

const t = String.raw;
const f = (x: number, d = 2) => x.toFixed(d);
const years = (p: number) => 1 / (252 * p);
const span = (y: number) =>
  y < 1
    ? `${Math.round(y * 252)} days`
    : y < 10
      ? `${y.toFixed(1)} years`
      : y < 1e5
        ? `${Number(y.toPrecision(2)).toLocaleString('en-IN')} years`
        : `10^{${Math.floor(Math.log10(y))}}`;

const power: Section = {
  id: 'power-law',
  title: 'Tails that fade slowly',
  plain:
    'Heights have a typical size. Wealth, city sizes, trading volumes and market crashes do not. However large the last one was, one twice as large is only a few times rarer. That is a power law.',
  sources: [
    { id: 'ruppert', at: '5.5' },
    { id: 'power-laws', at: 'ch. 2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Power law and tail index',
      lines: [
        t`$X$ has a power-law tail with index $\alpha$ if $P(X>x)\approx Cx^{-\alpha}$ for large $x$. The pure case is the Pareto distribution, $P(X>x)=\left(\tfrac{x_0}x\right)^\alpha$ for $x\ge x_0$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'pareto-moments',
      title: 'Which averages exist?',
      steps: [
        {
          say: t`Take $x_0=1$. The density is minus the slope of the tail.`,
          tex: t`f(x)=\alpha x^{-\alpha-1},\qquad x\ge1`,
        },
        {
          say: t`Find the $k$-th moment.`,
          tex: t`\E[X^k]=\int_1^\infty\alpha x^{k-\alpha-1}dx=\frac\alpha{\alpha-k}\quad\text{if }k<\alpha`,
          ask: {
            prompt: t`When is $\int_1^\infty x^{k-\alpha-1}dx$ finite?`,
            options: [
              { tex: t`k<\alpha` },
              { tex: t`k>\alpha`, no: 'Then the integrand grows or falls too slowly.' },
              { tex: t`\text{always}`, no: t`$\int_1^\infty\tfrac{dx}x$ is already infinite.` },
            ],
          },
        },
        {
          say: t`So the index tells you what you may compute.`,
          tex: t`\alpha\le1:\text{ no mean}\qquad\alpha\le2:\text{ no variance}\qquad\alpha\le4:\text{ no kurtosis}`,
        },
        {
          say: t`Given that $X$ is above $u$, how large is it on average?`,
          tex: t`\E[X\mid X>u]=\frac\alpha{\alpha-1}\,u`,
          why: t`Given $X>u$, $X/u$ is again Pareto with index $\alpha$ from $1$. The picture looks the same at every scale. For $\alpha=3$, a loss that goes past your limit is on average $1.5$ times the limit, wherever you put it.`,
        },
      ],
    },
    {
      kind: 'table',
      head: ['A day worse or better than', 'Normal: once in', 'Student, 3: once in'],
      rows: [3, 4, 5, 7, 10].map((k) => [
        t`$${k}\sigma$`,
        k >= 7 ? t`$${span(years(normalBeyond(k)))}$ years` : span(years(normalBeyond(k))),
        span(years(studentBeyond(k))),
      ]),
    },
    {
      kind: 'text',
      lines: [
        t`On 19 October 1987 the Dow Jones index fell by $22.6\%$, more than $20\sigma$ of a usual day. Under a normal curve that would not happen once in the life of many universes. Studies of large sets of shares find $\alpha$ near $3$ for daily and shorter returns. So the variance exists, and the kurtosis probably does not: the measured one never settles.`,
      ],
    },
    { kind: 'widget', id: 'log-log' },
    {
      kind: 'example',
      title: 'Example: eighty and twenty',
      ask: [
        t`Wealth is Pareto with index $\alpha>1$. What share do the richest $p$ hold? When is it the famous $80$ to $20$?`,
      ],
      work: [
        t`The top $p$ starts at $u=p^{-1/\alpha}$. Their share is $\tfrac{p\cdot\frac\alpha{\alpha-1}u}{\frac\alpha{\alpha-1}}=p^{1-1/\alpha}$.`,
        t`$0.2^{1-1/\alpha}=0.8$ gives $\alpha=1.16$. Then the top $1\%$ hold $${f(100 * topShare(0.01, 1.1609), 0)}\%$. For $\alpha=3$ the top fifth hold $${f(100 * topShare(0.2, 3), 0)}\%$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Losses have a tail index of $3$. A loss above ₹10 lakh comes once a year. How often does one above ₹40 lakh come?`,
      ],
      work: [
        t`$4^{-3}=\tfrac1{64}$: once in $64$ years. An exponential tail would make it far rarer.`,
      ],
    },
    {
      ask: [t`Show that Student’s $t$ with $\nu$ degrees of freedom has tail index $\nu$.`],
      work: [
        t`Its density is proportional to $\left(1+\tfrac{x^2}\nu\right)^{-(\nu+1)/2}\approx Cx^{-\nu-1}$. Integrate: the tail goes like $x^{-\nu}$.`,
      ],
    },
    {
      ask: [
        t`$U$ is even on $(0,1)$. Show that $U^{-1/\alpha}$ is Pareto, and that $\ln X$ is exponential with rate $\alpha$.`,
      ],
      work: [t`$P(U^{-1/\alpha}>x)=P(U<x^{-\alpha})=x^{-\alpha}$. $P(\ln X>y)=e^{-\alpha y}$.`],
    },
    {
      ask: [
        t`Insurance claims are Pareto from ₹1 lakh with $\alpha=1.5$. Find the mean claim and the mean payout of a reinsurer who pays what exceeds ₹100 lakh.`,
      ],
      work: [
        t`Mean $\tfrac{1.5}{0.5}=3$ lakh. $\int_{100}^\infty x^{-1.5}dx=\tfrac{2}{\sqrt{100}}=0.2$ lakh. So $6.7\%$ of all claim money lies above $100$ times the smallest claim, in one claim out of a thousand.`,
      ],
    },
    {
      ask: [
        t`For two independent Pareto losses with the same index, show that $P(X_1+X_2>x)\approx2P(X_1>x)$ for large $x$. What does it mean?`,
      ],
      work: [
        t`A large total comes about because one of them alone is large: $P(\max>x)\approx2P(X_1>x)$, and both being moderately large is much rarer. In a heavy-tailed world, when things go very wrong, look for one cause. In a normal world, a large total is made of many moderately bad parts.`,
      ],
    },
  ],
};

const stable: Section = {
  id: 'stable',
  title: 'Sums ruled by one term',
  plain:
    'If the variance is infinite, adding does not lead to a bell. It leads to other shapes, called stable laws, where the largest term is a visible part of the total. To know which world you are in, you must measure the tail.',
  sources: [
    { id: 'manjunath', at: 'ch. 6, appendix' },
    { id: 'power-laws', at: 'ch. 2' },
    { id: 'ruppert', at: '5.5' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'stable-scale',
      title: 'How do sums grow?',
      steps: [
        {
          say: t`For $0<\alpha\le2$ there is a symmetric distribution with this characteristic function. $\alpha=2$ is a normal and $\alpha=1$ a Cauchy.`,
          tex: t`\phi(u)=e^{-|u|^\alpha}`,
        },
        {
          say: t`Add $n$ independent copies.`,
          tex: t`\phi_{S_n}(u)=e^{-n|u|^\alpha}=\phi\big(n^{1/\alpha}u\big)`,
          ask: {
            prompt: t`Write $e^{-n|u|^\alpha}$ as $\phi$ of something.`,
            options: [
              { tex: t`\phi(n^{1/\alpha}u)` },
              { tex: t`\phi(\sqrt n\,u)`, no: t`Only for $\alpha=2$.` },
              { tex: t`\phi(nu)`, no: t`Only for $\alpha=1$.` },
            ],
          },
        },
        {
          say: 'So the sum has the same shape as one term, only wider.',
          tex: t`S_n\;\overset d=\;n^{1/\alpha}X`,
        },
        {
          say: t`The average is $S_n/n$, and its width is`,
          tex: t`n^{1/\alpha-1}`,
          why: t`For $\alpha=2$ it falls like $\tfrac1{\sqrt n}$. For $\alpha=1.5$ only like $n^{-1/3}$: a thousand times the data for one digit. For $\alpha=1$ not at all.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'The general limit theorem',
      lines: [
        t`If $X$ has a power tail with index $\alpha<2$, sums of independent copies, suitably shifted and divided by $n^{1/\alpha}$, converge to a stable law of index $\alpha$, not to a normal.`,
        t`If $\alpha>2$ the variance is finite and the bell wins. But the far tail of the sum is still the power law of a single term, for every $n$.`,
      ],
    },
    { kind: 'widget', id: 'one-day' },
    {
      kind: 'text',
      lines: [
        t`Mandelbrot proposed stable laws for cotton prices in 1963, with $\alpha$ near $1.7$. Later work with much more data points to $\alpha$ near $3$: finite variance, fat tails. So volatility is a fair idea, but estimates of it are far noisier than the normal formulas say.`,
      ],
    },
    { kind: 'head', title: 'Measuring the tail' },
    {
      kind: 'derive',
      id: 'hill',
      title: 'Hill’s estimator',
      steps: [
        {
          say: t`Keep only the values above a high level $u$. If the tail is a power law, $Y=\ln(X/u)$ is exponential.`,
          tex: t`P(Y>y)=P(X>ue^y\mid X>u)=e^{-\alpha y}`,
        },
        {
          say: t`The mean of $Y$ is $\tfrac1\alpha$. Replace the mean by the average of the $k$ values you kept.`,
          tex: t`\hat\alpha=\left[\frac1k\sum_{i=1}^k\ln\frac{X_{(i)}}u\right]^{-1}`,
          ask: {
            prompt: t`The average of $Y$ is $\bar Y$. What is your estimate of $\alpha$?`,
            options: [
              { tex: t`1/\bar Y` },
              {
                tex: t`\bar Y`,
                no: t`An exponential with rate $\alpha$ has mean $\tfrac1\alpha$.`,
              },
              { tex: t`e^{-\bar Y}`, no: t`That is a chance, not a rate.` },
            ],
          },
        },
        {
          say: 'Its relative error comes from the k values alone.',
          tex: t`\mathrm{se}(\hat\alpha)\approx\frac\alpha{\sqrt k}`,
        },
      ],
    },
    { kind: 'widget', id: 'hill' },
    {
      kind: 'care',
      title: 'Choosing how many to keep',
      lines: [
        t`With a small $k$ the estimate jumps about. With a large $k$ you leave the tail and measure the middle. Plot $\hat\alpha$ against $k$ and look for a flat part. Ten years of days with $k=50$ gives $3\pm0.4$. You can tell a power law from a bell, but not $2.8$ from $3.2$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`The five largest losses, in %, are $9,6,5,4.5,4$, and the next is $u=3.5$. Estimate $\alpha$.`,
      ],
      work: [
        t`Logs of the ratios: $0.944,0.539,0.357,0.251,0.134$. Average $0.445$, so $\hat\alpha=2.2$, with an error of about $1$.`,
      ],
    },
    {
      ask: [
        t`Risk over ten days is often taken as $\sqrt{10}$ times that of one day. What factor holds for a stable law with $\alpha=1.7$? And for the far tail when $\alpha=3$?`,
      ],
      work: [
        t`$10^{1/1.7}=3.87$ against $3.16$. For $\alpha=3$ the variance scales with $\sqrt{10}$, but far out $P(S_{10}>x)\approx10\,P(X>x)$, so an extreme quantile scales with $10^{1/3}=2.15$. The square root of time is right in the middle and wrong in both kinds of tail.`,
      ],
    },
    {
      ask: [t`Is the sum of two independent stable variables with different $\alpha$ stable?`],
      work: [
        t`No: $e^{-|u|^\alpha-|u|^\beta}$ is not of the form. For large sums the one with the smaller index wins.`,
      ],
    },
    {
      ask: [
        t`You measure kurtosis on ever longer samples from a law with $\alpha=3$. What happens?`,
      ],
      work: [
        t`It keeps growing and jumps with each new record, because the true value is infinite. If your kurtosis comes mostly from one day, you are looking at this.`,
      ],
    },
    {
      ask: [
        t`A backtest has $2500$ days. One day makes up $40\%$ of the sum of squared returns. How likely is that for normal data?`,
      ],
      work: [
        t`Practically impossible. The largest of $2500$ squared normals is about $3.5^2=12$, or $0.5\%$ of the sum. For the $\sigma$ you report, ask what it would be without that day, and report both.`,
      ],
    },
  ],
};

export const HEAVY: readonly Section[] = [power, stable];
