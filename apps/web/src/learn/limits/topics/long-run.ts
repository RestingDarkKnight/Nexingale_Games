/** 4.3 Law of large numbers: why an edge wins, and how slowly. */
import type { Section } from '../../course/types';
import { ahead, worth } from '../maths';

const t = String.raw;
const f = (x: number, d = 0) => x.toFixed(d);

const lln: Section = {
  id: 'large-numbers',
  title: 'The average settles',
  plain:
    'Repeat something many times, independently, and the average result settles at the mean. This is why probability has anything to do with the real world. It says nothing about luck evening out.',
  sources: [
    { id: 'pishro-nik', at: '7.1.1, 7.2.7' },
    { id: 'manjunath', at: 'ch. 5' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'weak-law',
      title: 'The weak law in three lines',
      steps: [
        {
          say: t`$X_1,\dots,X_n$ are independent with mean $\mu$ and variance $\sigma^2$. Find the variance of the average.`,
          tex: t`\operatorname{Var}(\bar X_n)=\frac{n\sigma^2}{n^2}=\frac{\sigma^2}n`,
          ask: {
            prompt: t`What is $\operatorname{Var}\left(\tfrac1n\sum X_i\right)$?`,
            options: [
              { tex: t`\sigma^2/n` },
              { tex: t`\sigma^2`, no: 'Averaging does help.' },
              {
                tex: t`\sigma^2/n^2`,
                no: t`The sum has variance $n\sigma^2$, and the $\tfrac1n$ comes out squared.`,
              },
            ],
          },
        },
        {
          say: 'Put it in Chebyshev.',
          tex: t`P(|\bar X_n-\mu|>\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2}`,
        },
        { say: t`Let $n\to\infty$.`, tex: t`\bar X_n\to\mu\quad\text{in probability}` },
      ],
    },
    {
      kind: 'result',
      title: 'The strong law',
      lines: [
        t`If $X_1,X_2,\dots$ are independent with the same distribution and $\E|X_1|$ is finite, then $\bar X_n\to\mu$ almost surely. No variance is needed.`,
        t`If $\E|X_1|$ is infinite, the averages do not settle at any number. The Cauchy of topic 3.5 is an example.`,
      ],
    },
    {
      kind: 'care',
      title: 'Luck does not even out',
      lines: [
        t`After $n$ fair coin tosses the share of heads is off by about $\tfrac1{2\sqrt n}$, which shrinks. The number of heads is off by about $\tfrac{\sqrt n}2$, which grows. A bad start is not paid back. It is diluted.`,
      ],
    },
    { kind: 'widget', id: 'diluted' },
    {
      kind: 'example',
      title: 'Example: averages as a calculator',
      ask: [
        t`You want $\theta=\int_0^1e^{x^2}dx$, which has no formula. Use random numbers. How good is the answer?`,
      ],
      work: [
        t`$\theta=\E[e^{U^2}]$ with $U$ even on $[0,1]$. Draw many $U_i$ and average $e^{U_i^2}$. The variance of one draw is about $0.225$, so with $n=10{,}000$ the error is about $\tfrac{0.474}{100}=0.005$. The answer is $1.4627$.`,
        t`To gain one more digit you need $100$ times as many draws. This is Monte Carlo, and topic 10.6 prices options with it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the histogram settles too',
      ask: [t`Why does a histogram of many independent draws look like the density?`],
      work: [
        t`For a fixed bar, let $X_i=1$ if draw $i$ lands in it. These are independent with mean $p=P(\text{bar})$. The law says that the share in the bar goes to $p$. The Glivenko–Cantelli theorem says that this holds for all points of the CDF at once.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`By Chebyshev, how many tosses of a fair coin make the share of heads lie within $0.01$ of $\tfrac12$ with chance at least $95\%$?`,
      ],
      work: [
        t`$\tfrac{0.25}{n(0.0001)}\le0.05$, so $n\ge50{,}000$. The true need is about $9600$, by the bell curve.`,
      ],
    },
    {
      ask: [
        t`After $100$ tosses there are $60$ heads. What do you expect after $1000$ tosses in total: the number of heads, and the share?`,
      ],
      work: [
        t`$60+450=510$, so $51\%$. The extra ten heads are still there. The share has moved towards one half because there is more to divide by.`,
      ],
    },
    {
      ask: [
        t`A wealth is multiplied each day by $1.5$ or $0.6$ with equal chance. Find its mean after $n$ days, and what the law of large numbers says about one path.`,
      ],
      work: [
        t`Mean $1.05^n$, growing. But $\tfrac1n\ln W_n\to\tfrac12\ln(1.5\times0.6)=\tfrac12\ln0.9=-0.053$. So almost every path goes to zero like $e^{-0.053n}$. The mean is carried by a few paths so lucky that you will never see one.`,
      ],
    },
    {
      ask: [
        t`Variables with mean $\mu$ and equal variance $\sigma^2$ have correlation $\rho>0$ for every pair. Does the average settle at $\mu$?`,
      ],
      work: [
        t`No. Its variance goes to $\rho\sigma^2$, not zero. Independence, or links that fade with distance, is what the law lives on.`,
      ],
    },
    {
      ask: [
        t`Estimate $\pi$ by throwing $n$ random points into a square and counting those inside the circle. What is the standard error for $n=1{,}000{,}000$?`,
      ],
      work: [
        t`The share has mean $\tfrac\pi4=0.785$ and one throw has variance $0.785\times0.215=0.169$. Error of $4\times$ the share: $4\sqrt{\tfrac{0.169}{10^6}}=0.0016$. A million throws for three digits.`,
      ],
    },
  ],
};

const slow: Section = {
  id: 'slow-win',
  title: 'Why a casino wins slowly',
  plain:
    'A small edge, repeated, becomes almost certain. How many repeats it takes depends on one ratio, edge over risk, and it takes the square of what you would hope. And the repeats must really be separate bets.',
  sources: [
    { id: 'pishro-nik', at: '7.1.2' },
    { id: 'aldridge', at: 'ch. 5' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'ahead',
      title: 'The chance to be ahead',
      steps: [
        {
          say: t`Each bet has edge $e$ and standard deviation $s$. After $n$ independent bets:`,
          tex: t`\text{mean}=ne,\qquad\text{deviation}=s\sqrt n`,
          ask: {
            prompt: 'How do mean and deviation of the total grow?',
            options: [
              { tex: t`ne\text{ and }s\sqrt n` },
              {
                tex: t`ne\text{ and }sn`,
                no: 'Independent errors partly cancel, so deviations grow with the root.',
              },
              { tex: t`e\sqrt n\text{ and }sn`, no: 'Means simply add.' },
            ],
          },
        },
        {
          say: 'For large n the total is roughly normal (the next topic says why).',
          tex: t`P(\text{ahead})\approx N\!\left(\frac{ne}{s\sqrt n}\right)=N\!\left(\frac es\sqrt n\right)`,
        },
        {
          say: t`To be ahead with chance $95\%$ you need $\tfrac es\sqrt n=1.645$.`,
          tex: t`n=\left(\frac{1.645\,s}e\right)^2`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: one roulette table and a casino',
      ask: [
        t`A bet on red pays even money and wins with chance $\tfrac{18}{37}$. How sure is the house to be ahead after $100$ bets, and after $10{,}000$?`,
      ],
      work: [
        t`Edge $\tfrac1{37}=0.027$, deviation about $1$. After $100$: $N(0.27)=${f(100 * ahead(1 / 37, 1, 100))}\%$. After $10{,}000$: $N(2.7)=${f(100 * ahead(1 / 37, 1, 10000), 1)}\%$. One evening at one table is luck. A month in the whole building is not.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a market maker’s day',
      ask: [
        t`A market maker earns ₹1 per trade on average. The price moves against or for them, so one trade has a deviation of ₹20. How likely is a winning day with $100$, $1000$ and $10{,}000$ trades?`,
      ],
      work: [
        t`$N(0.5)=${f(100 * ahead(1, 20, 100))}\%$, $N(1.58)=${f(100 * ahead(1, 20, 1000))}\%$, $N(5)>99.9999\%$. This is why such firms want many small trades and not a few good ones, and why some report a losing day only once in years.`,
      ],
    },
    {
      kind: 'result',
      title: 'Sharpe ratio and years',
      lines: [
        t`With a yearly Sharpe ratio $S$ (mean over deviation), the chance to be ahead after $T$ years is $N(S\sqrt T)$.`,
        t`For $S=0.5$, a good share index, it takes $\left(\tfrac{1.645}{0.5}\right)^2\approx11$ years to be $95\%$ sure of a gain. For $S=2$ it takes eight months.`,
      ],
    },
    { kind: 'widget', id: 'house' },
    {
      kind: 'care',
      title: 'Are they really separate bets?',
      lines: [
        t`If every pair of bets has correlation $\rho$, $n$ of them reduce risk only as much as $\tfrac n{1+(n-1)\rho}$ separate ones. With $\rho=0.01$, a thousand bets are worth $${f(worth(1000, 0.01))}$, and no number of bets is worth more than $\tfrac1\rho=100$. In August 2007 many quant funds found that thousands of positions were one bet: other funds held the same ones and sold.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A coin lands heads with chance $0.51$. How many tosses until betting on heads is ahead with $95\%$ chance?`,
      ],
      work: [t`Edge $0.02$, deviation $1$: $\left(\tfrac{1.645}{0.02}\right)^2\approx6765$.`],
    },
    {
      ask: [
        t`You halve your trading cost, and the edge per trade doubles. How many fewer trades do you need to be equally sure?`,
      ],
      work: [
        t`A quarter. The number of trades goes with the inverse square of the edge, so costs matter more than they seem to.`,
      ],
    },
    {
      ask: [
        t`Strategy A has Sharpe $1$. Strategy B is a mix of four uncorrelated strategies, each with Sharpe $1$ and equal risk. What is its Sharpe ratio?`,
      ],
      work: [
        t`Mean $4$, deviation $\sqrt4=2$: Sharpe $2$. Four unrelated modest ideas equal one great one.`,
      ],
    },
    {
      ask: [
        t`A fund with a true Sharpe ratio of $1$ reports every month. How often does it have a losing month? A losing year?`,
      ],
      work: [
        t`Month: $N\left(-\tfrac1{\sqrt{12}}\right)=N(-0.289)=39\%$. Year: $N(-1)=16\%$. Looked at daily it loses on $47\%$ of days. The more often you look, the worse a good strategy feels.`,
      ],
    },
    {
      ask: [
        'A lottery player says: with enough tickets, the law of large numbers guarantees me the average. What average?',
      ],
      work: [
        t`The mean of a ticket, which is negative. The law works for the seller. Also, the mean is made of prizes so rare that a lifetime of tickets is far too short to see it.`,
      ],
    },
  ],
};

export const LONG_RUN: readonly Section[] = [lln, slow];
