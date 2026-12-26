/** 4.1 Probability bounds: what you can promise when you know almost nothing. */
import type { Section } from '../../course/types';
import { N, hoeffding, normalBeyond, studentBeyond } from '../maths';

const t = String.raw;
const f = (x: number, d = 2) => x.toFixed(d);

const markov: Section = {
  id: 'chebyshev',
  title: 'Promises from an average',
  plain:
    'Suppose you know only the average of something, or its average and spread, and not its shape. You can still promise that extreme values are rare. The promise is weak, but it holds in every market, on every day.',
  sources: [
    { id: 'pishro-nik', at: '6.2.1, 6.2.2' },
    { id: 'manjunath', at: 'ch. 3' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'markov',
      title: 'Markov, then Chebyshev',
      steps: [
        {
          say: t`Let $X\ge0$ and $a>0$. Compare $X$ with a cruder variable that is $a$ when $X\ge a$ and $0$ otherwise.`,
          tex: t`a\,\mathbf1_{X\ge a}\le X`,
        },
        {
          say: 'Take means. The mean of an indicator is a chance.',
          tex: t`P(X\ge a)\le\frac{\E X}a`,
          ask: {
            prompt: t`What do you get from $\E[a\,\mathbf1_{X\ge a}]\le\E X$?`,
            options: [
              { tex: t`P(X\ge a)\le\E X/a` },
              { tex: t`P(X\ge a)\le a\,\E X`, no: t`Divide by $a$, do not multiply.` },
              { tex: t`P(X\ge a)\ge\E X/a`, no: 'The inequality keeps its direction.' },
            ],
          },
        },
        {
          say: t`Now use this on $(X-\mu)^2$, which is never negative and has mean $\sigma^2$. Take $a=k^2\sigma^2$.`,
          tex: t`P\big(|X-\mu|\ge k\sigma\big)=P\big((X-\mu)^2\ge k^2\sigma^2\big)`,
        },
        {
          say: 'Markov does the rest.',
          tex: t`P\big(|X-\mu|\ge k\sigma\big)\le\frac{\sigma^2}{k^2\sigma^2}=\frac1{k^2}`,
        },
      ],
    },
    {
      kind: 'table',
      head: ['Move beyond', 'Chebyshev, at most', 'Normal', 'Fat tails (Student, 3)'],
      rows: [2, 3, 5].map((k) => [
        t`$${k}\sigma$`,
        t`$${f(100 / k ** 2, 1)}\%$`,
        t`$${normalBeyond(k) > 1e-4 ? f(100 * normalBeyond(k), 2) : '0.00006'}\%$`,
        t`$${f(100 * studentBeyond(k), 2)}\%$`,
      ]),
    },
    {
      kind: 'text',
      lines: [
        t`The bound is far from both, but it is on the right side of both. If someone tells you that a $5\sigma$ day happens once in seven thousand years, they have assumed a normal. If they say “at most one day in $25$”, they have assumed only that $\sigma$ exists.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a promise about a fund',
      ask: [
        t`A fund’s yearly return has mean $10\%$ and $\sigma=8\%$. Nothing else is known. Bound the chance of losing $14\%$ or more.`,
      ],
      work: [
        t`That is $24$ points, or $3\sigma$, below the mean. Chebyshev counts both sides: at most $\tfrac19=11\%$.`,
        t`For one side there is a sharper version, Cantelli’s: $P(X-\mu\le-k\sigma)\le\tfrac1{1+k^2}=10\%$.`,
      ],
    },
    {
      kind: 'result',
      title: 'The union bound',
      lines: [
        { tex: t`P(A_1\cup\dots\cup A_n)\le P(A_1)+\dots+P(A_n)` },
        t`No independence is needed. If each of $50$ limits is broken with chance $0.1\%$ a day, the chance that any is broken is at most $5\%$, however they are linked.`,
      ],
    },
    { kind: 'widget', id: 'promises' },
  ],
  problems: [
    {
      ask: [
        t`A server handles $200$ orders a second on average. Bound the chance that it gets $1000$ or more in some second.`,
      ],
      work: [
        t`Markov: $\tfrac{200}{1000}=0.2$. If you also know $\sigma=50$, that is $16\sigma$ away and Cantelli gives $\tfrac1{257}=0.4\%$. Each fact you add tightens the promise.`,
      ],
    },
    {
      ask: [t`Find a variable for which Chebyshev’s bound at $k=2$ is exact.`],
      work: [
        t`Put $\tfrac18$ on each of $\pm2$ and $\tfrac34$ on $0$. Then $\sigma^2=\tfrac14\cdot4=1$ and $P(|X|\ge2)=\tfrac14$. So the bound cannot be improved without knowing more.`,
      ],
    },
    {
      ask: [t`Prove Cantelli’s bound: with $\mu=0$, $P(X\ge a)\le\tfrac{\sigma^2}{\sigma^2+a^2}$.`],
      hint: t`Use Markov on $(X+c)^2$ and choose $c$.`,
      work: [
        t`For $c\ge0$: $P(X\ge a)\le P((X+c)^2\ge(a+c)^2)\le\tfrac{\sigma^2+c^2}{(a+c)^2}$. This is least at $c=\tfrac{\sigma^2}a$, which gives $\tfrac{\sigma^2}{\sigma^2+a^2}$.`,
      ],
    },
    {
      ask: [
        t`You run $20$ tests, each with a $5\%$ chance of a false alarm. Bound the chance of at least one. How strict must each test be to keep that below $5\%$?`,
      ],
      work: [
        t`The union bound gives $1$, which says nothing. (If independent: $1-0.95^{20}=64\%$.) Use $\tfrac{5\%}{20}=0.25\%$ each. This is Bonferroni’s rule, and topic 5.4 needs it.`,
      ],
    },
    {
      ask: [
        t`A price $S_T$ has mean $S_0$ and is never negative. Bound the chance that it doubles, and the chance that it goes up tenfold.`,
      ],
      work: [
        t`At most $\tfrac12$ and $\tfrac1{10}$. In a fair market nobody can offer you better than even odds of doubling your money.`,
      ],
    },
  ],
};

const jensen: Section = {
  id: 'jensen',
  title: 'Curves and sharper promises',
  plain:
    'A curved payoff makes uncertainty worth something. If the curve bends upwards, you gain from movement. If it bends downwards, movement costs you. With exponentials instead of squares, the same trick as before gives promises that shrink very fast.',
  sources: [{ id: 'pishro-nik', at: '6.2.3, 6.2.5' }],
  blocks: [
    {
      kind: 'derive',
      id: 'jensen',
      title: 'Jensen’s inequality',
      steps: [
        {
          say: t`Let $g$ be convex: it bends upwards and lies above each of its tangents. Take the tangent at $\mu=\E X$.`,
          tex: t`g(x)\ge g(\mu)+g'(\mu)(x-\mu)`,
        },
        {
          say: t`Put $X$ in place of $x$ and take means. The line contributes only its value at the centre.`,
          tex: t`\E[g(X)]\ge g(\E X)`,
          ask: {
            prompt: t`What is $\E[g'(\mu)(X-\mu)]$?`,
            options: [
              { tex: '0' },
              { tex: t`g'(\mu)\,\mu`, no: t`$\E[X-\mu]=\mu-\mu$.` },
              {
                tex: t`g'(\mu)\,\sigma`,
                no: t`$\sigma$ comes from the square of $X-\mu$, not from $X-\mu$.`,
              },
            ],
          },
        },
        {
          say: 'For small moves you can see the size of the gap from the next term of the series.',
          tex: t`\E[g(X)]-g(\mu)\approx\tfrac12g''(\mu)\,\sigma^2`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: three places where it earns or costs money',
      ask: [t`Apply Jensen to a call payoff, to compound growth and to volatility.`],
      work: [
        t`Call: $(S-K)^+$ is convex, so $\E[(S-K)^+]\ge(\E S-K)^+$. An option is worth more than its payoff at the average price. The gap $\tfrac12g''\sigma^2$ is gamma at work.`,
        t`Growth: $\ln$ is concave, so $\E\ln(1+R)\le\ln(1+\E R)$, by about $\tfrac{\sigma^2}2$. A fund with $\sigma=30\%$ loses about $4.5\%$ a year to its own bumps.`,
        t`Volatility: the root is concave, so the average volatility is below the root of the average variance. This is why a volatility swap has a lower strike than a variance swap.`,
      ],
    },
    { kind: 'widget', id: 'bend' },
    { kind: 'head', title: 'Exponential promises' },
    {
      kind: 'derive',
      id: 'chernoff',
      title: 'Chernoff’s bound',
      steps: [
        {
          say: t`For $s>0$, $X\ge a$ is the same as $e^{sX}\ge e^{sa}$. Use Markov on that.`,
          tex: t`P(X\ge a)\le e^{-sa}\,\E[e^{sX}]=e^{-sa}M_X(s)`,
        },
        {
          say: t`This holds for every $s>0$, so choose the best. For $X\sim N(0,1)$:`,
          tex: t`P(X\ge a)\le e^{-sa+s^2/2}`,
        },
        {
          say: 'Make the exponent as small as possible.',
          tex: t`s=a\;\Rightarrow\;P(X\ge a)\le e^{-a^2/2}`,
          ask: {
            prompt: t`Which $s$ makes $-sa+\tfrac{s^2}2$ smallest?`,
            options: [
              { tex: t`s=a` },
              { tex: t`s=a/2`, no: t`Set the derivative $-a+s$ to zero.` },
              { tex: t`s=0`, no: t`That gives the bound $1$, which says nothing.` },
            ],
          },
        },
      ],
    },
    {
      kind: 'result',
      title: 'Hoeffding’s inequality',
      lines: [
        t`If $X_1,\dots,X_n$ are independent and lie in $[0,1]$, then for the average`,
        { tex: t`P(\bar X-\E\bar X\ge\varepsilon)\le e^{-2n\varepsilon^2}` },
        t`No variance, no shape. Machine learning uses it to say how much a result on test data can be trusted.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: can a good strategy look bad?',
      ask: [
        t`A strategy truly wins $55\%$ of its trades. Bound the chance that it wins half or fewer of $1000$ independent trades.`,
      ],
      work: [
        t`$\varepsilon=0.05$: $e^{-2(1000)(0.0025)}=e^{-5}=${f(100 * hoeffding(1000, 0.05))}\%$. The normal approximation of topic 4.4 gives $${f(100 * N((-0.05 * Math.sqrt(1000)) / Math.sqrt(0.2475)))}\%$. After only $100$ trades the bound is $${f(100 * hoeffding(100, 0.05), 0)}\%$, so nothing can be promised.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Show that $\E[X^2]\ge(\E X)^2$ from Jensen. Which familiar fact is this?`],
      work: [t`$x^2$ is convex. The gap is the variance, which is never negative.`],
    },
    {
      ask: [
        t`A share is worth $80$ or $120$ with equal chance. Compare $\E[(S-100)^+]$ with $(\E S-100)^+$. Then use $70$ and $130$.`,
      ],
      work: [
        t`$10$ against $0$, then $15$ against $0$. A wider spread helps the owner of the option, with no change in the average price.`,
      ],
    },
    {
      ask: [
        t`An exchange rate $X$ (rupees per dollar) is $80$ or $100$ with equal chance. What are the mean of $X$ and of $1/X$? Why is this puzzling?`,
      ],
      work: [
        t`$\E X=90$, but $\E[1/X]=0.01125=\tfrac1{88.9}$. By Jensen $\E[1/X]>\tfrac1{\E X}$. If the forward is fair as a mean in rupees, it is not fair as a mean in dollars. This is Siegel’s paradox. Topic 7.5 clears it up: each currency has its own fair measure.`,
      ],
    },
    {
      ask: [
        t`How many independent trades do you need so that the measured win rate is within $2$ points of the truth with $95\%$ certainty, by Hoeffding?`,
      ],
      work: [
        t`$2e^{-2n(0.02)^2}\le0.05$ gives $n\ge\tfrac{\ln40}{0.0008}=4611$. The normal curve would ask for about $2400$. The price of assuming nothing is a factor of two.`,
      ],
    },
    {
      ask: [t`Find Chernoff’s bound for a Poisson($\lambda$) count to reach $a>\lambda$.`],
      work: [
        t`Minimise $-sa+\lambda(e^s-1)$: $e^s=\tfrac a\lambda$. So $P\le e^{-\lambda}\left(\tfrac{e\lambda}a\right)^a$. With $\lambda=5$, $a=15$: $0.0015$. The true value is $0.0002$.`,
      ],
    },
  ],
};

export const BOUNDS: readonly Section[] = [markov, jensen];
