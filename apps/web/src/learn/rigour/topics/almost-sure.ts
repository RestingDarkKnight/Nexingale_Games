/** 7.5 Almost-sure results: what happens on every path. */
import type { Section } from '../../course/types';

const t = String.raw;

const always: Section = {
  id: 'zero-one',
  title: 'Never, or for sure',
  plain:
    'Will it happen infinitely often? For independent events the answer is never “maybe”. It is no, with probability one, or yes, with probability one. A sum of small chances decides which.',
  sources: [{ id: 'manjunath', at: 'ch. 3, sections 3 and 4' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Infinitely often',
      lines: [
        t`“$A_n$ infinitely often” means that for every $m$ some $A_n$ with $n\ge m$ happens:`,
        { tex: t`\{A_n\text{ i.o.}\}=\bigcap_{m\ge1}\bigcup_{n\ge m}A_n` },
      ],
    },
    {
      kind: 'derive',
      id: 'borel-cantelli',
      title: 'Both Borel–Cantelli lemmas',
      steps: [
        {
          say: t`First lemma: suppose $\sum P(A_n)$ is finite. “Infinitely often” lies inside $\bigcup_{n\ge m}A_n$ for every $m$. Use the union bound.`,
          tex: t`P(A_n\text{ i.o.})\le\sum_{n\ge m}P(A_n)\;\xrightarrow{m\to\infty}\;0`,
          ask: {
            prompt: 'Why does the right side go to zero?',
            options: [
              { tex: t`\text{It is the tail of a finite sum}` },
              {
                tex: t`P(A_n)\to0`,
                no: t`That alone is not enough. $\sum\tfrac1n$ has terms that go to zero and infinite tails.`,
              },
              {
                tex: t`\text{The }A_n\text{ are independent}`,
                no: 'Independence is not needed for this half.',
              },
            ],
          },
        },
        {
          say: t`Second lemma: the $A_n$ are independent and $\sum P(A_n)=\infty$. The chance that none happens from $m$ to $M$ is a product. Use $1-x\le e^{-x}$.`,
          tex: t`\prod_{n=m}^M\big(1-P(A_n)\big)\le e^{-\sum_{n=m}^MP(A_n)}`,
        },
        {
          say: t`As $M\to\infty$ the exponent goes to $-\infty$. So for each $m$, some later $A_n$ happens for sure. All $m$ at once is a countable “and” of sure events.`,
          tex: t`P(A_n\text{ i.o.})=1`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the longest run of heads',
      ask: [t`Toss a fair coin $n$ times. How long is the longest run of heads, for large $n$?`],
      work: [
        t`A run of $k$ starts at a given toss with chance $2^{-k}$. If $k=(1+\varepsilon)\log_2n$ the chances $n^{-1-\varepsilon}$ have a finite sum: it happens only finitely often. For $\varepsilon<0$ cut the tosses into separate blocks and use the second lemma: it happens again and again. So the longest run is about $\log_2n$.`,
        t`In $250$ days expect a run of about $8$. A trader with seven good days in a row has shown nothing.`,
      ],
    },
    {
      kind: 'result',
      title: 'Kolmogorov’s zero-one law',
      lines: [
        t`Let $X_1,X_2,\dots$ be independent. An event that does not change when you alter finitely many of them (a tail event) has probability $0$ or $1$.`,
        t`Examples: “$\sum X_n$ converges”, “the average has a limit”, “$X_n>n$ infinitely often”. The reason: such an event is independent of the first $n$ variables for every $n$, so in the end it is independent of itself, and $P(A)=P(A)^2$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a random series',
      ask: [t`Does $\pm1\pm\tfrac12\pm\tfrac13\pm\tfrac14\cdots$ converge, with random signs?`],
      work: [
        t`By the zero-one law, surely or surely not. The variances $\tfrac1{n^2}$ have a finite sum, and Kolmogorov proved that this is enough: it converges with probability one. With all signs plus it does not.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A system fails on day $n$ with chance $\tfrac1{n^{1.1}}$. Will failures stop? With $\tfrac1{n\ln n}$ and independent days?`,
      ],
      work: [t`Yes, the sum is finite. In the second case $\sum\tfrac1{n\ln n}=\infty$, so never.`],
    },
    {
      ask: [
        t`A monkey types letters at random for ever. Show that it types “MARTINGALE” infinitely often.`,
      ],
      work: [
        t`Cut the text into blocks of $10$ letters. Each spells it with chance $26^{-10}>0$, independently, and the sum is infinite.`,
      ],
    },
    {
      ask: [
        t`$X_1,X_2,\dots$ are independent exponential with rate one. For which $c$ is $X_n>c\ln n$ infinitely often?`,
      ],
      work: [
        t`$P=n^{-c}$: for $c\le1$. So $\limsup\tfrac{X_n}{\ln n}=1$: records grow like the log.`,
      ],
    },
    {
      ask: [
        t`All $A_n$ are the same event $A$ with $P(A)=\tfrac12$. The sum of chances is infinite. Is “i.o.” sure?`,
      ],
      work: [
        t`No, its chance is $\tfrac12$. The events are not independent, and the second lemma needs that. One shared cause can break every argument of this kind.`,
      ],
    },
    {
      ask: [t`Is “$\max_n X_n>5$” a tail event?`],
      work: [
        t`No: changing $X_1$ alone can change it. Its chance can be anything between $0$ and $1$.`,
      ],
    },
  ],
};

const logarithm: Section = {
  id: 'iterated-logarithm',
  title: 'How far a walk really strays',
  plain:
    'At any one time, a random walk is within two standard errors 95% of the time. But if you watch for ever, it breaks that limit again and again. The exact edge is known, and it has a lesson for everyone who watches a backtest day by day.',
  sources: [{ id: 'manjunath', at: 'ch. 7' }],
  blocks: [
    {
      kind: 'result',
      title: 'The law of the iterated logarithm',
      lines: [
        t`Let $S_n$ be a sum of $n$ independent copies with mean $0$ and variance $1$. Then almost surely`,
        {
          tex: t`\limsup_{n\to\infty}\frac{S_n}{\sqrt{2n\ln\ln n}}=1,\qquad\liminf_{n\to\infty}\frac{S_n}{\sqrt{2n\ln\ln n}}=-1`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'lil-idea',
      title: 'Why ln ln?',
      steps: [
        {
          say: t`Look only at the times $n_k=q^k$ with $q>1$ slightly. Between them the walk cannot change its scale by much. At one such time $S_n/\sqrt n$ is about normal.`,
          tex: t`P\big(S_n>x\sqrt n\big)\approx e^{-x^2/2}`,
        },
        {
          say: t`Try the edge $x=\sqrt{2c\ln\ln n}$.`,
          tex: t`e^{-c\ln\ln n}=(\ln n)^{-c}`,
        },
        {
          say: t`At $n=q^k$ we have $\ln n=k\ln q$.`,
          tex: t`(\ln n_k)^{-c}=\text{const}\cdot k^{-c}`,
          ask: {
            prompt: t`For which $c$ is $\sum_kk^{-c}$ finite?`,
            options: [
              { tex: t`c>1` },
              { tex: t`c>\tfrac12`, no: t`$\sum\tfrac1k$ is already infinite.` },
              { tex: t`c>0`, no: t`$\sum\tfrac1{\sqrt k}$ is infinite.` },
            ],
          },
        },
        {
          say: t`By Borel–Cantelli the edge is crossed finitely often for $c>1$ and, with some more care, infinitely often for $c<1$. So $c=1$ is the border.`,
          tex: t`\sqrt{2n\ln\ln n}`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`$\ln\ln n$ grows absurdly slowly. For $n$ of a billion it is $3.0$, so the edge is at $2.5\sqrt n$. Three laws, three scales: $\tfrac{S_n}n\to0$ (large numbers), $\tfrac{S_n}{\sqrt n}$ is normal (central limit), and $\tfrac{S_n}{\sqrt{2n\ln\ln n}}$ fills the whole interval $[-1,1]$.`,
      ],
    },
    { kind: 'widget', id: 'lil' },
    {
      kind: 'care',
      title: 'Peeking at a test',
      lines: [
        t`A test with limit $1.96$ is wrong $5\%$ of the time if you look once, at a time fixed beforehand. If you look after every trade and stop when it is “significant”, the law says that you will always get there, edge or no edge. With a look after each toss from the 20th to the 1000th, a fair coin is already called biased in more than four runs out of ten.`,
        'Repairs: fix the sample size first; or spend the 5% over a planned number of looks; or use a boundary that grows with n, as sequential tests do.',
      ],
    },
    { kind: 'widget', id: 'peek' },
  ],
  problems: [
    {
      ask: [
        t`Find the edge $\sqrt{2n\ln\ln n}$ for $n=10^6$, and compare it with two standard deviations.`,
      ],
      work: [t`$\ln\ln10^6=\ln13.8=2.63$, so $\sqrt{5.25}\times1000=2292$ against $2000$.`],
    },
    {
      ask: [
        t`Does the law contradict the statement that $\tfrac{S_n}{\sqrt n}$ is beyond $\pm3$ only $0.3\%$ of the time?`,
      ],
      work: [
        t`No. At any fixed $n$ the chance is $0.3\%$. Over all $n$ up to infinity it does happen, infinitely often, but ever more rarely on the clock.`,
      ],
    },
    {
      ask: [
        t`A strategy without edge has daily $\sigma=1\%$. Roughly how large is the best cumulative result that it shows at some time in $2500$ days?`,
      ],
      work: [
        t`The maximum of a walk has mean about $\sqrt{\tfrac{2n}\pi}=40$ steps, so $+40\%$. With a well-chosen end date it looks like skill.`,
      ],
    },
    {
      ask: [
        t`You look at a test five times, equally spaced, with a limit of $1.96$ each time. The chance of a false alarm is $14\%$. Which limit would a union bound use?`,
      ],
      work: [
        t`$1\%$ for each look: $2.58$. The exact one (Pocock) is $2.41$, since the looks overlap.`,
      ],
    },
    {
      ask: [
        t`What does the zero-one law say about $\limsup\tfrac{S_n}{\sqrt n}$, and what is its value?`,
      ],
      work: [
        t`It does not depend on any finite number of terms, so it is a constant. As $\sqrt{2\ln\ln n}\to\infty$, the constant is infinity: every fixed multiple of $\sqrt n$ is broken.`,
      ],
    },
  ],
};

export const ALMOST_SURE: readonly Section[] = [always, logarithm];
