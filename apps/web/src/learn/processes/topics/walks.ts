/** 6.1 Random walks: where they end, when they first arrive, and how high they get. */
import type { Section } from '../../course/types';

const t = String.raw;

const walk: Section = {
  id: 'random-walk',
  title: 'The random walk',
  plain:
    'Toss a coin again and again. Step up on heads, down on tails. This simple walk is the first model of a price, and nearly everything about continuous prices can be seen in it with no more than counting.',
  sources: [
    { id: 'shreve-1', at: '5.1' },
    { id: 'pishro-nik', at: '11.4.1' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Symmetric random walk',
      lines: [
        t`$S_0=0$ and $S_n=X_1+\dots+X_n$, where the $X_i$ are independent and $\pm1$ with equal chance.`,
      ],
    },
    {
      kind: 'derive',
      id: 'walk-law',
      title: 'Where is it after n steps?',
      steps: [
        {
          say: t`With $u$ steps up and $n-u$ down it stands at $b=2u-n$. Solve for $u$.`,
          tex: t`u=\frac{n+b}2`,
        },
        {
          say: t`Count the orders in which these steps can come. Every path of $n$ steps has chance $2^{-n}$.`,
          tex: t`P(S_n=b)=\binom n{\frac{n+b}2}2^{-n}`,
          ask: {
            prompt: t`How many paths of $n$ steps end at $b$?`,
            options: [
              { tex: t`\binom n{(n+b)/2}` },
              { tex: t`\binom nb`, no: t`$b$ is a place, not a number of up steps.` },
              { tex: t`2^n`, no: 'That is the number of all paths.' },
            ],
          },
        },
        {
          say: 'Mean and variance need no counting.',
          tex: t`\E S_n=0,\qquad\operatorname{Var}S_n=n`,
        },
        {
          say: t`So a typical distance is $\sqrt n$. In four times the time it gets twice as far.`,
          tex: t`\frac{S_n}{\sqrt n}\to N(0,1)`,
        },
      ],
    },
    { kind: 'widget', id: 'walks' },
    {
      kind: 'result',
      title: 'It always comes back, but do not wait for it',
      lines: [
        t`The chance to be at zero after $2m$ steps is $\binom{2m}m4^{-m}\approx\tfrac1{\sqrt{\pi m}}$. These add up to infinity, so the walk returns to zero infinitely often, with probability one.`,
        t`Yet the mean time until the first return is infinite. In three or more dimensions the walk may never return at all: in three it does with chance of only $34\%$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: always ahead, or always behind',
      ask: [
        t`Two equal players toss a coin $10{,}000$ times. How likely is it that one of them is ahead at least $90\%$ of the time?`,
      ],
      work: [
        t`The share of time that a long fair walk spends above zero follows the arcsine law, $P(\text{share}\le x)=\tfrac2\pi\arcsin\sqrt x$.`,
        t`$P(\text{share}\le0.1)=\tfrac2\pi\arcsin(0.316)=0.205$. The same at the other end: $41\%$ in total. A balanced half and half is the least likely outcome. Long winning years are no proof of skill.`,
      ],
    },
    { kind: 'widget', id: 'arcsine' },
  ],
  problems: [
    {
      ask: [t`Find $P(S_{10}=2)$ and $P(S_{10}=3)$.`],
      work: [
        t`$\binom{10}6/1024=0.205$, and $0$: after an even number of steps the walk is at an even place.`,
      ],
    },
    {
      ask: [
        t`A price moves by plus or minus ₹0.05 each second, at random. How far does it typically get in $6$ hours?`,
      ],
      work: [t`$\sqrt{21{,}600}=147$ steps, about ₹7.35.`],
    },
    {
      ask: [t`Find $\operatorname{Cov}(S_m,S_n)$ for $m<n$.`],
      work: [
        t`$S_n=S_m+$ independent later steps, so the covariance is $\operatorname{Var}S_m=m$.`,
      ],
    },
    {
      ask: [
        t`Steps are up with chance $p=0.51$. After how many steps is the drift as large as the typical wandering?`,
      ],
      work: [t`$0.02n=\sqrt n$, so $n=2500$. Before that you see mostly noise.`],
    },
    {
      ask: [t`How many paths of $6$ steps start and end at zero and never go below it?`],
      work: [t`The Catalan number $\tfrac14\binom63=5$.`],
    },
  ],
};

const passage: Section = {
  id: 'first-passage',
  title: 'The mirror trick',
  plain:
    'When does a price first touch a level? How high does it get before the end? One idea answers both: from the moment a path touches the level, flip it like a mirror image. Flipped and unflipped paths are equally likely.',
  sources: [{ id: 'shreve-1', at: '5.2, 5.3' }],
  blocks: [
    {
      kind: 'derive',
      id: 'reflection',
      title: 'The reflection principle',
      steps: [
        {
          say: t`Take a level $a\ge1$ and an end point $b\le a$. Look at a path that touches $a$ and ends at $b$. Flip everything after the first touch.`,
          tex: t`b\;\longmapsto\;a+(a-b)=2a-b`,
          ask: {
            prompt: t`The path was $a-b$ below the level at the end. Where does the flipped one end?`,
            options: [
              { tex: t`2a-b` },
              { tex: t`-b`, no: t`The mirror is at $a$, not at zero.` },
              { tex: t`a+b`, no: t`It ends as far above $a$ as it was below.` },
            ],
          },
        },
        {
          say: t`Every path that ends at $2a-b\ge a$ must have touched $a$, so the flip pairs the two kinds of paths one to one.`,
          tex: t`P(M_n\ge a,\,S_n=b)=P(S_n=2a-b)`,
          why: t`$M_n=\max(S_0,\dots,S_n)$. Flipping twice gives the first path back.`,
        },
        {
          say: t`Add over all $b<a$, and add the paths that end at $a$ or above.`,
          tex: t`P(M_n\ge a)=2P(S_n>a)+P(S_n=a)`,
        },
        {
          say: 'For many small steps the last term vanishes.',
          tex: t`P(\text{touch }a)\approx2\,P(\text{end above }a)`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: touch or finish',
      ask: [
        t`An option pays if the price touches a barrier at any time. Another pays if the price is above it at the end. How do their chances compare for a fair walk?`,
      ],
      work: [
        t`Two to one. Half of all paths that touch the barrier end below it again. This is a rule of thumb on every barrier desk, and topic 13.4 makes it exact with drift.`,
      ],
    },
    { kind: 'widget', id: 'passage' },
    {
      kind: 'derive',
      id: 'passage-time',
      title: 'When does it first arrive?',
      steps: [
        {
          say: t`Let $T_a$ be the first time at $a$. To arrive at step $n$, the walk must stand at $a-1$ after $n-1$ steps without having touched $a$, and then step up.`,
          tex: t`\tfrac12P(S_{n-1}=a-1)-\tfrac12P(M_{n-1}\ge a,\,S_{n-1}=a-1)`,
        },
        {
          say: t`Use the mirror for the second term: $2a-(a-1)=a+1$.`,
          tex: t`P(T_a=n)=\tfrac12\big[P(S_{n-1}=a-1)-P(S_{n-1}=a+1)\big]`,
        },
        {
          say: 'Write out the binomials and simplify.',
          tex: t`P(T_a=n)=\frac an\,P(S_n=a)`,
        },
        {
          say: t`For large $n$ this falls like $n^{-3/2}$. So the mean is`,
          tex: t`\E[T_a]=\sum n\,P(T_a=n)=\infty`,
          ask: {
            prompt: t`Does $\sum n\cdot n^{-3/2}$ converge?`,
            options: [
              { tex: t`\text{No: }\sum n^{-1/2}=\infty` },
              { tex: t`\text{Yes}`, no: t`A power sum needs an exponent below $-1$.` },
              {
                tex: t`\text{Yes, to }a^2`,
                no: t`$a^2$ is the typical size, but the tail is too fat for a mean.`,
              },
            ],
          },
        },
      ],
    },
    {
      kind: 'care',
      title: '“It will come back”',
      lines: [
        t`A trader holds a losing position until it breaks even. In a fair market that happens with probability one. The time has an infinite mean, and the loss on the way has no bound. Certainty is worth nothing if you cannot stay that long.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find $P(M_4\ge2)$ by the formula, and check it by listing.`],
      work: [
        t`$2P(S_4=4)+P(S_4=2)=\tfrac2{16}+\tfrac4{16}=\tfrac38$. The six paths: UU and any two steps ($4$), UDUU, DUUU.`,
      ],
    },
    {
      ask: [t`Find $P(T_1=1)$, $P(T_1=3)$ and $P(T_1=5)$.`],
      work: [
        t`$\tfrac12$, $\tfrac13\cdot\tfrac38=\tfrac18$, $\tfrac15\cdot\tfrac{10}{32}=\tfrac1{16}$.`,
      ],
    },
    {
      ask: [
        t`Show that the chance that the walk has not returned to zero by step $2m$ equals $P(S_{2m}=0)$, for $m=2$.`,
      ],
      work: [
        t`$P(S_4=0)=\tfrac6{16}$. Paths of $4$ steps with no return: above zero UUUU, UUUD, UUDU, and the same below: $6$ of $16$.`,
      ],
    },
    {
      ask: [
        t`In a vote, A gets $60$ and B gets $40$. If the votes are counted in random order, what is the chance that A leads all the way?`,
      ],
      work: [
        t`The ballot theorem: $\tfrac{60-40}{100}=\tfrac15$. It is the formula for $T_a$ read backwards.`,
      ],
    },
    {
      ask: [
        t`A share has $\sigma=1\%$ a day and no drift. Estimate the chance that a stop at $-3\%$ is hit within $9$ days, and the chance that the price ends below it.`,
      ],
      work: [
        t`The end is $N(0,3\%^2)$: $P(\text{end below})=N(-1)=16\%$, so the stop is hit with about $32\%$.`,
      ],
    },
  ],
};

export const WALKS: readonly Section[] = [walk, passage];
