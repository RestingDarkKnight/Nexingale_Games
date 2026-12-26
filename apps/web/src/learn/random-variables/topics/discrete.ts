/** 2.1 Discrete variables: numbers that depend on chance, their chances, and functions of them. */
import type { Section } from '../../course/types';

const t = String.raw;

const pmf: Section = {
  id: 'pmf',
  title: 'Numbers that depend on chance',
  plain:
    'Most of the time you do not care which outcome happened, only about a number it leads to: a profit, a count, a price. A random variable is that number. List its possible values with their chances and you know everything about it.',
  sources: [{ id: 'pishro-nik', at: '3.1.1 to 3.1.3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Random variable',
      lines: [
        t`A random variable $X$ gives every outcome in $S$ a real number. We write capitals for the variable and small letters for the values it can take. $X=x$ is an event: the set of outcomes that give $x$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: three trades',
      ask: [
        t`You make three trades, each a win or a loss of $1$ with equal chance. Let $X$ be the total profit. What can it be, and how likely is each value?`,
      ],
      work: [
        t`Of the eight outcomes, one has three wins ($X=3$), three have two wins ($X=1$), three have one ($X=-1$) and one has none ($X=-3$).`,
        {
          tex: t`P(X=3)=\tfrac18,\quad P(X=1)=\tfrac38,\quad P(X=-1)=\tfrac38,\quad P(X=-3)=\tfrac18`,
        },
        'Eight outcomes became four numbers. That is the gain: a smaller world that still answers the question.',
      ],
    },
    {
      kind: 'definition',
      term: 'Discrete variable and its PMF',
      lines: [
        t`$X$ is discrete if its possible values can be listed. Its probability mass function (PMF) is $p_X(x)=P(X=x)$.`,
        { tex: t`p_X(x)\ge0,\qquad\sum_xp_X(x)=1,\qquad P(X\in A)=\sum_{x\in A}p_X(x)` },
      ],
    },
    { kind: 'head', title: 'Adding up as you go' },
    {
      kind: 'definition',
      term: 'Distribution function (CDF)',
      lines: [
        t`$F_X(x)=P(X\le x)$, for every real $x$. It climbs from $0$ to $1$ and never goes down. For a discrete $X$ it is a staircase, and the height of the step at $x$ is $p_X(x)$.`,
      ],
    },
    {
      kind: 'result',
      title: 'Working with the CDF',
      lines: [
        { tex: t`P(a<X\le b)=F_X(b)-F_X(a)` },
        t`Watch the ends. The value $a$ is left out and $b$ is counted. For whole numbers, $P(X=k)=F_X(k)-F_X(k-1)$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'max',
      title: 'The best of three quotes',
      steps: [
        {
          say: t`You ask three dealers. Each quote is a whole number from $1$ to $10$, equally likely and independent. You take the largest, $M$. Start with the CDF, not the PMF.`,
          tex: t`P(M\le m)=P(\text{all three}\le m)`,
          ask: {
            prompt: t`When is the largest of three quotes at most $m$?`,
            options: [
              { tex: t`\text{when all three are}\le m` },
              {
                tex: t`\text{when at least one is}\le m`,
                no: t`Then another could still be above $m$. That event describes the smallest.`,
              },
              {
                tex: t`\text{when exactly one equals }m`,
                no: t`That says nothing about the other two.`,
              },
            ],
          },
        },
        { say: 'Independent, so multiply.', tex: t`F_M(m)=\left(\frac m{10}\right)^3` },
        {
          say: 'Subtract neighbours to get the PMF.',
          tex: t`P(M=m)=\frac{m^3-(m-1)^3}{1000}`,
        },
        {
          say: t`The top value is the most likely. For $M=10$:`,
          tex: t`P(M=10)=\frac{1000-729}{1000}=0.271`,
          why: t`Check it another way. $M=10$ unless all three are below $10$, so it is $1-0.9^3$.`,
        },
      ],
    },
    { kind: 'widget', id: 'best-quote' },
  ],
  problems: [
    {
      ask: [t`$P(X=k)=c\,k$ for $k=1,2,3,4$. Find $c$, then $P(X\ge3)$.`],
      work: [t`$c(1+2+3+4)=1$, so $c=0.1$. $P(X\ge3)=0.3+0.4=0.7$.`],
    },
    {
      ask: [
        t`Two dice are rolled and $D$ is the difference between the larger and the smaller. Find its PMF.`,
      ],
      work: [
        t`$P(D=0)=\tfrac6{36}$. For $d\ge1$ there are $6-d$ pairs of faces, each in two orders: $P(D=d)=\tfrac{2(6-d)}{36}$. That gives $\tfrac{6,10,8,6,4,2}{36}$ for $d=0$ to $5$.`,
      ],
    },
    {
      ask: [
        t`$F_X(1)=0.2$, $F_X(2)=0.5$, $F_X(3)=0.9$, $F_X(4)=1$ for a variable on $\{1,2,3,4\}$. Find $P(X=3)$, $P(X>2)$ and $P(1<X\le3)$.`,
      ],
      work: [t`$0.9-0.5=0.4$. $1-0.5=0.5$. $0.9-0.2=0.7$.`],
    },
    {
      ask: [
        t`In the three quotes example you sell to the highest bidder. You now ask $n$ dealers. How many do you need for at least a $90\%$ chance to see a $10$?`,
      ],
      work: [t`$1-0.9^n\ge0.9$, so $n\ge\dfrac{\ln0.1}{\ln0.9}=21.9$. You need $22$.`],
    },
    {
      ask: [
        t`$X$ is the number of tosses of a fair coin until the first head. Find $P(X>k)$ without adding anything up, then $F_X(k)$.`,
      ],
      work: [t`$X>k$ means the first $k$ are tails: $2^{-k}$. So $F_X(k)=1-2^{-k}$.`],
    },
  ],
};

const functionsOf: Section = {
  id: 'functions',
  title: 'Functions, and several at once',
  plain:
    'Do something to a random number and you get another one. Its chances come from collecting every value that leads to the same result. With two independent numbers, multiply their chances and collect again.',
  sources: [{ id: 'pishro-nik', at: '3.1.4, 3.2.3' }],
  blocks: [
    {
      kind: 'result',
      title: 'A function of a discrete variable',
      lines: [
        t`If $Y=g(X)$ then`,
        { tex: t`p_Y(y)=\sum_{x:\,g(x)=y}p_X(x)` },
        t`Collect all the $x$ that end at the same $y$, and add their chances.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: an option pays off',
      ask: [
        t`A share ends at $90$, $95$, $100$, $105$ or $110$ with chances $0.1,0.2,0.4,0.2,0.1$. You own a call with strike $100$, which pays $\max(S-100,0)$. Find the distribution of the payoff.`,
      ],
      work: [
        t`$90$, $95$ and $100$ all lead to $0$: chance $0.7$. Then $5$ with chance $0.2$ and $10$ with $0.1$.`,
        'Several share prices, one payoff. The function is not one-to-one, and it need not be.',
      ],
    },
    {
      kind: 'definition',
      term: 'Independent random variables',
      lines: [
        t`Discrete $X$ and $Y$ are independent if for all $x$ and $y$`,
        { tex: t`P(X=x,\,Y=y)=P(X=x)\,P(Y=y)` },
        t`Then nothing you learn about $X$ changes the chances of $Y$, and functions $g(X)$ and $h(Y)$ are independent too.`,
      ],
    },
    { kind: 'head', title: 'Adding two of them' },
    {
      kind: 'derive',
      id: 'sum',
      title: 'The chances of a sum',
      steps: [
        {
          say: t`Let $Z=X+Y$ with $X$ and $Y$ independent. Split on the value of $X$.`,
          tex: t`P(Z=z)=\sum_xP(X=x,\;Y=z-x)`,
          ask: {
            prompt: t`If $X=x$ and the sum is $z$, what is $Y$?`,
            options: [
              { tex: t`z-x` },
              { tex: t`z`, no: t`Then the sum would be $x+z$.` },
              { tex: t`x-z`, no: t`Check with $x=2$, $z=5$: you need $3$, not $-3$.` },
            ],
          },
        },
        {
          say: 'Use independence.',
          tex: t`p_Z(z)=\sum_xp_X(x)\,p_Y(z-x)`,
        },
        {
          say: t`This is called a convolution. Try it on two dice with $z=5$: $x$ runs over $1,2,3,4$.`,
          tex: t`p_Z(5)=4\times\tfrac1{36}=\tfrac19`,
        },
      ],
    },
    { kind: 'widget', id: 'add-dice' },
    {
      kind: 'text',
      lines: [
        'Add more and more independent numbers and the shape settles into a bell, almost whatever you start from. Try the uneven die in the box above. Topic 4.4 explains why.',
      ],
    },
    {
      kind: 'care',
      title: 'Same distribution is not the same number',
      lines: [
        t`Toss a fair coin. Let $X=1$ on heads and $0$ on tails, and let $Y=1-X$. Both have the same PMF. Yet they are never equal. A distribution tells you the chances of the values, not how the variable is tied to others. $2X$ and $X+X'$, where $X'$ is an independent copy, are different things. The first is one bet at double size and the second is two bets.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$X$ is $-2,-1,0,1,2$ with chance $\tfrac15$ each. Find the PMF of $X^2$.`],
      work: [t`$P(X^2=0)=\tfrac15$, $P(X^2=1)=\tfrac25$, $P(X^2=4)=\tfrac25$.`],
    },
    {
      ask: [
        t`Two independent trades each make $+2$ with chance $0.5$, $0$ with chance $0.2$ and $-1$ with chance $0.3$. What is the chance that together they lose money?`,
      ],
      work: [t`The total is negative for $(-1,-1)$, $(-1,0)$ and $(0,-1)$: $0.09+0.06+0.06=0.21$.`],
    },
    {
      ask: [t`Roll two dice. Let $X$ be the smaller and $Y$ the larger. Are they independent?`],
      work: [
        t`No. $P(X=6)=\tfrac1{36}$ and $P(Y=1)=\tfrac1{36}$, but both at once is impossible. Whenever one variable limits the range of the other, they are dependent.`,
      ],
    },
    {
      ask: [
        t`$X$ and $Y$ are independent, each geometric: $P(X=k)=2^{-k}$ for $k\ge1$. Find $P(X=Y)$ and $P(X>Y)$.`,
      ],
      hint: t`$P(X=Y)=\sum_kP(X=k)P(Y=k)$.`,
      work: [t`$\sum_k4^{-k}=\tfrac13$. By symmetry the rest splits evenly, so $P(X>Y)=\tfrac13$.`],
    },
    {
      ask: [
        t`A position gains $S-K$ but the desk stops it out at $-3$ and takes profit at $+5$. Write the result as a function of $S$, and say how its PMF comes from that of $S$.`,
      ],
      work: [
        t`$g(S)=\min(\max(S-K,-3),5)$. Every $S\le K-3$ collects at $-3$, and every $S\ge K+5$ at $+5$. In between each value keeps its own chance. The tails turn into two lumps.`,
      ],
    },
  ],
};

export const DISCRETE: readonly Section[] = [pmf, functionsOf];
