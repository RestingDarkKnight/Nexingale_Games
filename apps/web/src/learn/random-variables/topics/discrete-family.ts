/** 2.3 The discrete family: counting wins, waiting for one, and rare events. */
import type { Section } from '../../course/types';
import { add, binomial, poisson } from '../maths';

const t = String.raw;
const f = (x: number, d = 3) => x.toFixed(d);

const binom: Section = {
  id: 'binomial',
  title: 'Counting wins',
  plain:
    'One try that works or fails is the smallest random variable there is. Add up many independent copies and you get the binomial: how many wins in a fixed number of tries.',
  sources: [
    { id: 'pishro-nik', at: '3.1.5' },
    { id: 'deep-learning', at: '3.9' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Bernoulli and binomial',
      lines: [
        t`$X\sim\text{Bernoulli}(p)$ is $1$ with chance $p$ and $0$ with chance $1-p$. It is a single try.`,
        t`$X\sim\text{Binomial}(n,p)$ is the number of wins in $n$ independent tries:`,
        { tex: t`P(X=k)=\binom nkp^k(1-p)^{n-k},\qquad k=0,\dots,n` },
      ],
    },
    {
      kind: 'derive',
      id: 'binomial-mean',
      title: 'Mean and variance without any sums',
      steps: [
        {
          say: t`Write $X$ as a sum of its tries.`,
          tex: t`X=X_1+\cdots+X_n,\qquad X_i\sim\text{Bernoulli}(p)`,
        },
        { say: 'Means always add.', tex: t`\E X=np` },
        {
          say: 'The tries are independent, so variances add as well.',
          tex: t`\operatorname{Var}X=np(1-p)`,
          ask: {
            prompt: t`What is the variance of $X$?`,
            options: [
              { tex: t`np(1-p)` },
              {
                tex: t`n^2p(1-p)`,
                no: t`That is the variance of $nX_1$, one try with $n$ times the stake. Independent tries add.`,
              },
              { tex: t`np`, no: t`That is the mean. One try has variance $p-p^2$.` },
            ],
          },
          why: t`$\operatorname{Var}X_i=\E[X_i^2]-p^2=p-p^2$. Try to get this from the formula with binomial coefficients and you will see why we split it up.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Binomial',
      lines: [
        { tex: t`\E X=np,\qquad\operatorname{Var}X=np(1-p)` },
        t`Independent binomials with the same $p$ add up: $\text{Bin}(m,p)+\text{Bin}(n,p)=\text{Bin}(m+n,p)$. It is just more tries.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: is this trader any good?',
      ask: [
        t`A trader wins $60$ of $100$ trades that pay even money. How surprising is that if they have no skill?`,
      ],
      work: [
        t`With $p=\tfrac12$ the mean is $50$ and $\sigma=\sqrt{25}=5$. Sixty is two standard deviations above.`,
        {
          tex: t`P(X\ge60)=\sum_{k=60}^{100}\binom{100}k2^{-100}\approx${f(
            add(100, (k) => binomial(100, 0.5, k), 60),
            4,
          )}`,
        },
        'About 3 in 100. Suggestive for one trader you chose beforehand. Not at all for the best of fifty.',
      ],
    },
    { kind: 'widget', id: 'skill-or-luck' },
    {
      kind: 'definition',
      term: 'Hypergeometric',
      lines: [
        t`Draw $n$ from $N$ items of which $K$ are marked, without putting back. The number marked has`,
        { tex: t`P(X=k)=\frac{\binom Kk\binom{N-K}{n-k}}{\binom Nn},\qquad\E X=n\frac KN` },
        t`The mean is that of a binomial with $p=K/N$. The variance is smaller by the factor $\tfrac{N-n}{N-1}$, because each draw uses the pool up. Draw everything and there is no doubt left.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Each of $20$ orders is filled with chance $0.8$, independently. Find the mean and standard deviation of the number filled, and the chance that all are.`,
      ],
      work: [
        t`Mean $16$, $\sigma=\sqrt{20\times0.8\times0.2}=1.79$. All filled: $0.8^{20}=0.0115$.`,
      ],
    },
    {
      ask: [t`For $X\sim\text{Binomial}(n,p)$, find the most likely value.`],
      hint: t`Look at $P(X=k)/P(X=k-1)$.`,
      work: [
        t`The ratio is $\dfrac{(n-k+1)p}{k(1-p)}$, which is above $1$ as long as $k<(n+1)p$. So the peak is at the whole number just below $(n+1)p$. If $(n+1)p$ is whole, two values tie.`,
      ],
    },
    {
      ask: [
        'A team must win a best-of-seven series. It wins each game with chance 0.55. What is the chance it wins the series?',
      ],
      hint: 'Pretend that all seven games are always played.',
      work: [
        {
          tex: t`\sum_{k=4}^7\binom7k0.55^k\,0.45^{7-k}\approx${f(add(7, (k) => binomial(7, 0.55, k), 4))}`,
        },
      ],
    },
    {
      ask: ['Which is more likely: at least one 6 in 6 rolls, or at least two in 12?'],
      work: [
        t`$1-(5/6)^6=0.665$. For twelve: $1-(5/6)^{12}-12\cdot\tfrac16(5/6)^{11}=${f(1 - binomial(12, 1 / 6, 0) - binomial(12, 1 / 6, 1))}$. The first. Samuel Pepys asked Newton this in 1693.`,
      ],
    },
    {
      ask: [
        t`A pool of $50$ bonds has $5$ that will default. You hold $10$ of them, chosen at random. Find the mean number of defaults you hold and the chance of none.`,
      ],
      work: [
        t`Mean $10\times\tfrac5{50}=1$. None: $\dbinom{45}{10}\Big/\dbinom{50}{10}=\dfrac{40\cdot39\cdot38\cdot37\cdot36}{50\cdot49\cdot48\cdot47\cdot46}\approx${f((40 * 39 * 38 * 37 * 36) / (50 * 49 * 48 * 47 * 46))}$.`,
      ],
    },
  ],
};

const waiting: Section = {
  id: 'geometric',
  title: 'Waiting for one',
  plain:
    'Now fix the wins and count the tries. How long until the first success? The answer has no memory: if you have failed ten times, you are exactly where you began.',
  sources: [{ id: 'pishro-nik', at: '3.1.5' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Geometric',
      lines: [
        t`$X\sim\text{Geometric}(p)$ is the number of independent tries up to and including the first success:`,
        { tex: t`P(X=k)=(1-p)^{k-1}p,\qquad P(X>k)=(1-p)^k` },
        'Some books count only the failures before it. Always check which one is meant.',
      ],
    },
    {
      kind: 'derive',
      id: 'geometric-mean',
      title: 'The mean wait, by looking one step ahead',
      steps: [
        {
          say: t`Let $m=\E X$. You always use one try. With chance $1-p$ it fails, and you are back at the start.`,
          tex: t`m=1+(1-p)\,m`,
          ask: {
            prompt: t`Which equation does the mean wait $m$ solve?`,
            options: [
              { tex: t`m=1+(1-p)m` },
              {
                tex: t`m=p+(1-p)m`,
                no: t`The first try is spent whatever happens, so it counts $1$, not $p$. This equation gives $m=1$.`,
              },
              { tex: t`m=1+pm`, no: 'You start again after a failure, not after a success.' },
            ],
          },
        },
        { say: 'Solve.', tex: t`m=\frac1p` },
        {
          say: t`Do the same for $\E[X^2]$, using $\E[(1+X)^2]$ after a failure, to find the variance.`,
          tex: t`\operatorname{Var}X=\frac{1-p}{p^2}`,
          why: t`$\E[X^2]=p\cdot1+(1-p)\,\E[(1+X)^2]=1+(1-p)(2m+\E[X^2])$. So $p\,\E[X^2]=1+\tfrac{2(1-p)}p$, which gives $\E[X^2]=\tfrac{2-p}{p^2}$. Take away $\tfrac1{p^2}$.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'No memory',
      lines: [
        { tex: t`P(X>m+n\mid X>m)=\frac{(1-p)^{m+n}}{(1-p)^m}=P(X>n)` },
        'A win is never “due”. Believing that it is has a name, the gambler’s fallacy, and it has emptied many trading accounts.',
      ],
    },
    {
      kind: 'example',
      title: 'Example: a hundred-year flood',
      ask: [
        t`A crash of a certain size comes with chance $1\%$ a year, independently. How long until the next one on average? What is the chance of at least one in the next $30$ years? In the next $100$?`,
      ],
      work: [
        t`On average $100$ years. In $30$: $1-0.99^{30}=${f(1 - 0.99 ** 30, 2)}$. In $100$: $1-0.99^{100}=${f(1 - 0.99 ** 100, 2)}$.`,
        '“Once in a hundred years” does not mean that you are safe for a hundred years.',
      ],
    },
    { kind: 'widget', id: 'waiting' },
    {
      kind: 'definition',
      term: 'Negative binomial',
      lines: [
        t`The number of tries until win number $r$ has`,
        { tex: t`P(X=n)=\binom{n-1}{r-1}p^r(1-p)^{n-r},\qquad n\ge r` },
        t`The last try is a win, and the other $r-1$ wins sit anywhere before it. It is a sum of $r$ independent geometric waits, so its mean is $r/p$ and its variance $r(1-p)/p^2$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A quote is hit with chance $0.05$ each second. What is the chance that it lasts more than $20$ seconds? What is the mean wait?`,
      ],
      work: [
        t`$0.95^{20}=0.358$. Mean $20$ seconds. More than a third of quotes outlive the mean, and most do not: the median wait is $14$ seconds.`,
      ],
    },
    {
      ask: [
        'A couple has children until the first girl. What is the average number of children? What share of children are girls in a country where all do this?',
      ],
      work: [
        t`Two children on average, of which exactly one is a girl. So half. No stopping rule changes the share: each birth is a fair toss.`,
      ],
    },
    {
      ask: [
        'How many rolls of a die until the second 6, on average? What is the chance that it comes exactly on roll 5?',
      ],
      work: [t`$2\times6=12$. $\binom41(\tfrac16)^2(\tfrac56)^3=\tfrac{500}{7776}\approx0.064$.`],
    },
    {
      ask: [
        t`$X$ and $Y$ are independent geometric waits with chances $p$ and $q$. What is the distribution of the smaller?`,
      ],
      work: [
        t`Both must fail to go on: $P(\min>k)=[(1-p)(1-q)]^k$. It is geometric with success chance $p+q-pq$.`,
      ],
    },
    {
      ask: ['How many tosses of a fair coin until two heads in a row, on average?'],
      hint: 'Let a be the mean from nothing, and b the mean when the last toss was a head.',
      work: [
        t`$a=1+\tfrac12b+\tfrac12a$ and $b=1+\tfrac12\cdot0+\tfrac12a$. So $a=2+b$ and $b=1+\tfrac a2$, which gives $b=4$ and $a=6$.`,
        'For a head and then a tail the answer is only 4. A failed try for HT leaves you with a head, so you keep part of your progress.',
      ],
    },
  ],
};

const rare: Section = {
  id: 'poisson',
  title: 'Rare events',
  plain:
    'Many chances, each very small: defaults in a big pool, trades in a second, typing errors on a page. Only the average number matters, and the count follows one famous formula.',
  sources: [
    { id: 'pishro-nik', at: '3.1.5' },
    { id: 'trades-quotes', at: 'ch. 5' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'poisson-limit',
      title: 'From binomial to Poisson',
      steps: [
        {
          say: t`Cut a minute into $n$ tiny slices. Each holds an event with chance $\lambda/n$, so the mean count is $\lambda$ whatever $n$ is.`,
          tex: t`P(X=k)=\binom nk\left(\frac\lambda n\right)^k\left(1-\frac\lambda n\right)^{n-k}`,
        },
        {
          say: t`Take the pieces one at a time as $n\to\infty$. First the count of patterns.`,
          tex: t`\binom nk\frac1{n^k}=\frac{n(n-1)\cdots(n-k+1)}{k!\;n^k}\to\frac1{k!}`,
          ask: {
            prompt: t`What is the limit of $\dbinom nk\dfrac1{n^k}$?`,
            options: [
              { tex: t`\dfrac1{k!}` },
              {
                tex: t`1`,
                no: t`The top has $k$ factors, each about $n$. That leaves the $k!$ below.`,
              },
              { tex: t`0`, no: t`Top and bottom both grow like $n^k$.` },
            ],
          },
        },
        {
          say: 'Then the chance that nothing happens in all the other slices.',
          tex: t`\left(1-\frac\lambda n\right)^{n-k}\to e^{-\lambda}`,
          ask: {
            prompt: t`What is the limit of $\left(1-\frac\lambda n\right)^n$?`,
            options: [
              { tex: t`e^{-\lambda}` },
              { tex: t`1`, no: t`Each factor goes to $1$, but there are more and more of them.` },
              {
                tex: t`1-\lambda`,
                no: t`That is only the start of the series for $e^{-\lambda}$.`,
              },
            ],
          },
        },
        {
          say: 'Put the pieces together.',
          tex: t`P(X=k)=e^{-\lambda}\frac{\lambda^k}{k!}`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Poisson',
      lines: [
        t`$X\sim\text{Poisson}(\lambda)$ has $P(X=k)=e^{-\lambda}\lambda^k/k!$ for $k=0,1,2,\dots$, with`,
        { tex: t`\E X=\lambda,\qquad\operatorname{Var}X=\lambda` },
        t`Independent Poissons add: $\text{Poisson}(\lambda)+\text{Poisson}(\mu)=\text{Poisson}(\lambda+\mu)$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: defaults in a pool',
      ask: [
        t`A pool holds $200$ loans, each defaulting this year with chance $1.5\%$, independently. What is the chance of at most two defaults? Of seven or more?`,
      ],
      work: [
        t`$\lambda=3$. At most two: $e^{-3}(1+3+4.5)\approx${f(add(2, (k) => poisson(3, k)))}$. The exact binomial gives $${f(add(2, (k) => binomial(200, 0.015, k)))}$.`,
        t`Seven or more: $${f(1 - add(6, (k) => poisson(3, k)))}$. If real pools have seven or more far oftener, the loans are not independent. The count is a test of the assumption.`,
      ],
    },
    { kind: 'widget', id: 'rare' },
    {
      kind: 'care',
      title: 'Mean equals variance',
      lines: [
        t`This is a quick check. Count trades in many equal intervals. If the variance is much larger than the mean, the events come in clusters, and the Poisson is wrong. Real order flow fails this test badly, and topic 17.5 repairs it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: split a stream',
      ask: [
        t`Trades arrive as a Poisson count with mean $10$ a minute. Each is a buy with chance $0.6$, independently. What is the distribution of the number of buys?`,
      ],
      work: [
        t`Poisson with mean $6$. The sells are Poisson with mean $4$, and the two counts are independent. That last part surprises people: many buys tell you nothing about the number of sells, because the total is not fixed.`,
        t`To see it, put $n=b+s$ and multiply: $e^{-10}\dfrac{10^{n}}{n!}\cdot\dfrac{n!}{b!\,s!}0.6^b0.4^s=e^{-6}\dfrac{6^b}{b!}\cdot e^{-4}\dfrac{4^s}{s!}$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Trades come at $2$ a second on average. What is the chance of no trade in a second? Of none in three seconds?`,
      ],
      work: [t`$e^{-2}=0.135$. Three seconds have mean $6$: $e^{-6}=0.0025$.`],
    },
    {
      ask: [t`Show that the mean of a Poisson is $\lambda$, from the formula.`],
      work: [
        {
          tex: t`\sum_{k\ge1}k\,e^{-\lambda}\frac{\lambda^k}{k!}=\lambda e^{-\lambda}\sum_{k\ge1}\frac{\lambda^{k-1}}{(k-1)!}=\lambda e^{-\lambda}e^\lambda=\lambda`,
        },
      ],
    },
    {
      ask: [
        t`A desk makes one error in $500$ trades. It does $1000$ trades a day. What is the chance of a day without errors? How many clean days in a year of $250$?`,
      ],
      work: [t`$\lambda=2$, so $e^{-2}=0.135$, about $34$ days.`],
    },
    {
      ask: [
        t`Two hats: in the hat problem with many people, the number who get their own hat is close to Poisson(1). What is the chance that nobody does?`,
      ],
      work: [
        t`$e^{-1}\approx0.368$. The exact chance for $n$ people is $\sum_{k=0}^n(-1)^k/k!$, which is $0.3679$ already for $n=7$. The switches are only slightly dependent, and the Poisson does not mind.`,
      ],
    },
    {
      ask: [
        t`Counts of trades in $1$-second windows have mean $3$ and variance $12$. What do you conclude?`,
      ],
      work: [
        t`A Poisson would have variance $3$. Four times that means bursts: trades set off other trades, or the rate itself moves. Do not use the Poisson to judge how rare a busy second is.`,
      ],
    },
  ],
};

export const DISCRETE_FAMILY: readonly Section[] = [binom, waiting, rare];
