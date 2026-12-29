/** 6.3 The Poisson process: things that arrive at random moments. */
import type { Section } from '../../course/types';

const t = String.raw;

const arrivals: Section = {
  id: 'poisson-process',
  title: 'Trades arriving at random',
  plain:
    'Trades, calls and defaults come at moments nobody can predict. The Poisson process is the model of pure chance in time: each instant is like every other, and none remembers the last one.',
  sources: [
    { id: 'pishro-nik', at: '11.1' },
    { id: 'cont-stoikov-talreja', at: 'section 2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Poisson process with rate λ',
      lines: [
        t`$N(t)$ counts the arrivals up to time $t$. $N(0)=0$. Counts over separate stretches of time are independent. The count over a stretch of length $\tau$ is Poisson with mean $\lambda\tau$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'gaps',
      title: 'Three pictures of one thing',
      steps: [
        {
          say: t`How long until the first arrival? It is later than $t$ exactly when the count up to $t$ is zero.`,
          tex: t`P(T_1>t)=P(N(t)=0)=e^{-\lambda t}`,
          ask: {
            prompt: t`Which event is the same as $T_1>t$?`,
            options: [
              { tex: t`N(t)=0` },
              { tex: t`N(t)=1`, no: t`Then the first has already come.` },
              { tex: t`N(t)\le1`, no: t`$N(t)=1$ means that it came before $t$.` },
            ],
          },
        },
        {
          say: 'By independence the clock starts afresh after each arrival. So the gaps are independent exponentials.',
          tex: t`T_1,\ T_2,\dots\sim\text{Exponential}(\lambda)`,
        },
        {
          say: t`The $k$-th arrival is a sum of $k$ gaps: a gamma variable, with mean $\tfrac k\lambda$.`,
          tex: t`P(\text{arrival }k\le t)=P(N(t)\ge k)`,
        },
        {
          say: t`Third picture: given that $n$ arrived in $[0,t]$, where are they?`,
          tex: t`\text{like }n\text{ independent even draws on }[0,t]`,
          why: t`For one arrival and $s<t$: $P(T_1\le s\mid N(t)=1)=\tfrac{\lambda se^{-\lambda s}\cdot e^{-\lambda(t-s)}}{\lambda te^{-\lambda t}}=\tfrac st$.`,
        },
      ],
    },
    { kind: 'widget', id: 'arrivals' },
    {
      kind: 'result',
      title: 'Merge and split',
      lines: [
        t`Two independent processes with rates $\lambda_1,\lambda_2$ merge into one with rate $\lambda_1+\lambda_2$. Each arrival is of the first kind with chance $\tfrac{\lambda_1}{\lambda_1+\lambda_2}$, independently.`,
        t`Mark each arrival with chance $p$. The marked and the unmarked form two independent processes with rates $p\lambda$ and $(1-p)\lambda$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: who comes first?',
      ask: [
        t`Market buys arrive at $3$ a second and sells at $2$. How likely is it that the next three trades are all buys? How long until the first sell?`,
      ],
      work: [
        t`$\left(\tfrac35\right)^3=21.6\%$. The first sell takes $\tfrac12$ s on average, whatever the buys do.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: why is the bus always late?',
      ask: [
        t`Buses come as a Poisson process, on average every $10$ minutes. You arrive at a random time. How long do you wait, and how long is the gap that you landed in?`,
      ],
      work: [
        t`Wait: $10$ minutes, by lack of memory. The gap also stretches back $10$ minutes on average: $20$ in total, twice the mean gap. You are more likely to land in a long gap. In the same way, a trade picked at random from a busy day tells you nothing about a typical minute.`,
      ],
    },
    {
      kind: 'care',
      title: 'Real trades come in bursts',
      lines: [
        t`If arrivals were Poisson, the count per minute would have variance equal to its mean. In real markets the variance is many times larger, since trades set off other trades. Two repairs: let $\lambda$ change with the time of day, and let each arrival raise the rate for a while (a Hawkes process, in topic 17.5). Always compare variance and mean before you use this model.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Calls come at $6$ an hour. Find the chance of none in $20$ minutes, and of at least two.`,
      ],
      work: [t`Mean $2$: $e^{-2}=13.5\%$ and $1-3e^{-2}=59.4\%$.`],
    },
    {
      ask: [
        t`Given $4$ trades in the last minute, how likely is it that all came in the last $15$ seconds?`,
      ],
      work: [t`$\left(\tfrac14\right)^4=0.39\%$. If you see that, something has happened.`],
    },
    {
      ask: [t`Find $\operatorname{Cov}(N(s),N(t))$ for $s<t$.`],
      work: [t`$N(t)=N(s)+$ an independent part, so $\operatorname{Var}N(s)=\lambda s$.`],
    },
    {
      ask: [
        t`Show that $N(t)-\lambda t$ has $\E[N(t)-\lambda t\mid\text{the past to }s]=N(s)-\lambda s$.`,
      ],
      work: [
        t`The new arrivals have mean $\lambda(t-s)$ and are independent of the past. Take $\lambda t$ away. It is a martingale, which topic 6.5 is about.`,
      ],
    },
    {
      ask: [
        t`Defaults come at a rate of $0.5$ a year. The premium income is ₹1 crore a year, and each default costs ₹1.5 crore. How likely is a losing year?`,
      ],
      work: [
        t`Loss if there is at least one default: $1-e^{-0.5}=39\%$, though the mean profit is ₹0.25 crore.`,
      ],
    },
  ],
};

export const ARRIVALS: readonly Section[] = [arrivals];
