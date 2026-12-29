/** 8.1 Brownian motion and 8.2 quadratic variation. */
import type { Section } from '../../course/types';

const t = String.raw;

const motion: Section = {
  id: 'brownian-motion',
  title: 'A walk with infinitely small steps',
  plain:
    'Toss a coin faster and faster, and make each step smaller to match. In the limit you get a path that is continuous everywhere and smooth nowhere. It is the raw material of almost every price model.',
  sources: [
    { id: 'shreve-2', at: '3.2, 3.3' },
    { id: 'pishro-nik', at: '11.4' },
    { id: 'evans', at: 'ch. 3' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'scaling',
      title: 'How small must the steps be?',
      steps: [
        {
          say: t`Take $n$ steps per unit of time, each $\pm h$ with equal chance. After time $t$ there have been $nt$ steps.`,
          tex: t`\operatorname{Var}=nt\,h^2`,
        },
        {
          say: t`Let $n\to\infty$. For a limit that is neither frozen nor infinite, the variance must stay put. Ask for variance $t$.`,
          tex: t`h=\frac1{\sqrt n}`,
          ask: {
            prompt: t`Which $h$ makes $nth^2=t$?`,
            options: [
              { tex: t`h=\tfrac1{\sqrt n}` },
              {
                tex: t`h=\tfrac1n`,
                no: t`Then the variance is $\tfrac tn\to0$: the walk freezes.`,
              },
              { tex: t`h=1`, no: 'Then the variance explodes.' },
            ],
          },
        },
        {
          say: 'Now use the central limit theorem on the sum of nt small steps.',
          tex: t`W_t=\lim_{n\to\infty}\frac{X_1+\dots+X_{nt}}{\sqrt n}\;\sim\;N(0,t)`,
          why: t`The same holds for each stretch of time, and stretches that do not overlap use different coins, so they are independent. The shape of the single step is forgotten: any step with mean $0$ and variance $1$ gives the same limit.`,
        },
      ],
    },
    {
      kind: 'definition',
      term: 'Brownian motion',
      lines: [
        t`$W_0=0$, the paths are continuous, and for $s<t$ the change $W_t-W_s$ is $N(0,t-s)$ and independent of everything up to time $s$.`,
      ],
    },
    { kind: 'widget', id: 'zoom' },
    {
      kind: 'result',
      title: 'What follows at once',
      lines: [
        t`$\operatorname{Cov}(W_s,W_t)=\min(s,t)$, since $W_t=W_s+(\text{something independent})$.`,
        t`$W_t$ and $W_t^2-t$ are martingales, and so is $e^{\theta W_t-\theta^2t/2}$ for every $\theta$.`,
        t`Scaling: $\tfrac1cW_{c^2t}$ is again a Brownian motion. Zoom in on time $100$ times and on height $10$ times, and it looks the same.`,
        t`The path has no slope anywhere: over a time $h$ it moves by about $\sqrt h$, and $\tfrac{\sqrt h}h\to\infty$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: two times, one path',
      ask: [
        t`Find the correlation of $W_1$ and $W_4$, and the forecast of $W_1$ if you are told that $W_4=3$.`,
      ],
      work: [
        t`$\rho=\tfrac{1}{\sqrt{1\cdot4}}=\tfrac12$. Forecast: $\tfrac{\operatorname{Cov}}{\operatorname{Var} W_4}\cdot3=\tfrac14\times3=0.75$. On average the path goes to its end in a straight line. A path tied down at both ends is called a Brownian bridge.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, scaling risk',
      ask: [
        t`A position loses more than ₹10 lakh on one day in a hundred. If its value moves like $\sigma W$, what is the same number for ten days?`,
      ],
      work: [
        t`$\sqrt{10}\times10=31.6$, so about ₹32 lakh. This is the square-root rule. It assumes independent days of equal size: with trends, calm and wild spells, or jumps it is wrong.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find $P(W_4>2)$ and $\E[W_4^2]$.`],
      work: [t`$W_4$ has deviation $2$, so $P=1-N(1)=15.9\%$. The second is $4$.`],
    },
    {
      ask: [t`Find the variance of $W_1+W_2+W_3$.`],
      work: [
        t`It is $3(W_1)+2(W_2-W_1)+(W_3-W_2)$ with independent parts: $9+4+1=14$. The average of three fixings has variance $\tfrac{14}9$, much less than $3$: an average is calmer than its last value.`,
      ],
    },
    {
      ask: [t`Is $W_t^3$ a martingale? If not, what must you subtract?`],
      work: [t`With $D=W_t-W_s$: $\E_s[(W_s+D)^3]=W_s^3+3W_s(t-s)$. So no, but $W_t^3-3tW_t$ is.`],
    },
    {
      ask: [t`Show that $e^{\theta W_t-\theta^2t/2}$ is a martingale.`],
      work: [
        t`$\E_s[e^{\theta D}]=e^{\theta^2(t-s)/2}$. Multiply by $e^{\theta W_s-\theta^2t/2}$ to get $e^{\theta W_s-\theta^2s/2}$.`,
      ],
    },
    {
      ask: [
        t`Two Brownian motions have correlation $\rho$. How do you build them from two independent ones, and what is the variance of the difference at time $t$?`,
      ],
      work: [t`$W$ and $\rho W+\sqrt{1-\rho^2}\,B$. The difference has variance $2(1-\rho)t$.`],
    },
  ],
};

const maximum: Section = {
  id: 'running-maximum',
  title: 'The highest point, and when a level is hit',
  plain:
    'Barrier options, stop orders and default models all ask the same thing: does the path touch a line, and when? Folding the path at the line answers it in one step.',
  sources: [{ id: 'shreve-2', at: '3.6, 3.7' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Running maximum, first passage time',
      lines: [
        t`$M_t=\max_{s\le t}W_s$ and $\tau_a=\min\{t:W_t=a\}$. They hold the same information: $\{\tau_a\le t\}=\{M_t\ge a\}$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'reflect',
      title: 'Reflection',
      steps: [
        {
          say: t`Let $a>0$. Split the paths that touch $a$ by where they end.`,
          tex: t`P(\tau_a\le t)=P(\tau_a\le t,W_t>a)+P(\tau_a\le t,W_t<a)`,
        },
        {
          say: t`From $\tau_a$ on, the path starts afresh from $a$, and up and down are alike. So both parts are equal.`,
          tex: t`=2\,P(\tau_a\le t,W_t>a)`,
        },
        {
          say: t`If a path ends above $a$, it has certainly touched $a$.`,
          tex: t`P(\tau_a\le t)=2\,P(W_t>a)=2\Big(1-N\big(\tfrac a{\sqrt t}\big)\Big)`,
          ask: {
            prompt: t`Which condition can be dropped from $P(\tau_a\le t,W_t>a)$?`,
            options: [
              { tex: t`\tau_a\le t` },
              { tex: t`W_t>a`, no: t`A path can touch $a$ and end below.` },
              {
                tex: t`\text{Neither}`,
                no: 'The path is continuous. It cannot get above without touching.',
              },
            ],
          },
        },
        {
          say: t`So $M_t$ has the same law as $|W_t|$. Differentiate in $t$ to get the density of the time.`,
          tex: t`f_{\tau_a}(t)=\frac{a}{t\sqrt{2\pi t}}\,e^{-a^2/2t}`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Let $t\to\infty$: $P(\tau_a<\infty)=2(1-N(0))=1$. Every level is reached. But the density falls only like $t^{-3/2}$, so $\E\tau_a=\infty$. “It will come back” is true, and useless without a time limit.`,
      ],
    },
    {
      kind: 'result',
      title: 'With drift',
      lines: [
        t`For $X_t=\mu t+\sigma W_t$ and $a>0$`,
        {
          tex: t`P\Big(\max_{s\le t}X_s\ge a\Big)=N\!\Big(\tfrac{\mu t-a}{\sigma\sqrt t}\Big)+e^{2\mu a/\sigma^2}N\!\Big(\tfrac{-a-\mu t}{\sigma\sqrt t}\Big)`,
        },
        t`For $\mu<0$ and $t\to\infty$ this is $e^{-2|\mu|a/\sigma^2}$: the highest point ever reached is exponential. We prove the formula with Girsanov’s theorem in topic 8.6.`,
      ],
    },
    { kind: 'widget', id: 'touch' },
    {
      kind: 'example',
      title: 'Example: on the desk, will the stop be hit?',
      ask: [
        t`A share has volatility $20\%$. Ignore drift. What is the chance that it falls by $10\%$ at some time in the next three months? And that it is $10\%$ down at the end?`,
      ],
      work: [
        t`In logs $a=|\ln0.9|=0.105$ and $\sigma\sqrt t=0.1$. Ending there: $1-N(1.054)=14.6\%$. Touching: twice that, $29\%$. A stop is hit twice as often as the end of the period suggests.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the largest loss from a peak',
      ask: [
        t`A strategy earns $\mu=10\%$ a year with $\sigma=10\%$. How likely is it that its result ever falls $20\%$ below its start?`,
      ],
      work: [
        t`By the formula with signs swapped, $e^{-2\mu a/\sigma^2}=e^{-2(0.1)(0.2)/0.01}=e^{-4}=1.8\%$. With half the edge it is $e^{-2}=13.5\%$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find $P(M_1\ge1)$ and the median of $M_1$.`],
      work: [t`$2(1-N(1))=31.7\%$. The median solves $N(m)=0.75$: $m=0.674$.`],
    },
    {
      ask: [t`Find $\E M_t$.`],
      work: [t`$\E|W_t|=\sqrt{\tfrac{2t}\pi}\approx0.8\sqrt t$.`],
    },
    {
      ask: [t`In what time does $W$ reach the level $1$ with chance one half?`],
      work: [
        t`$2(1-N(\tfrac1{\sqrt t}))=\tfrac12$, so $\tfrac1{\sqrt t}=0.674$ and $t=2.2$. For $90\%$ you need $\tfrac1{\sqrt t}=0.126$: $t=63$.`,
      ],
    },
    {
      ask: [t`Use the martingale $e^{\theta W_t-\theta^2t/2}$ to find $\E e^{-\lambda\tau_a}$.`],
      work: [
        t`Stop at $\tau_a$: it stays between $0$ and $e^{\theta a}$, so $1=e^{\theta a}\E e^{-\theta^2\tau_a/2}$. With $\theta=\sqrt{2\lambda}$ the answer is $e^{-a\sqrt{2\lambda}}$.`,
      ],
    },
    {
      ask: [
        t`A digital pays ₹1 at expiry if the price ever touches a level. Rates are zero, there is little drift. What is it worth against a digital that pays if the price ends beyond the level?`,
      ],
      work: [t`About twice as much, by reflection. Traders use it as a rule of thumb.`],
    },
  ],
};

const variation: Section = {
  id: 'quadratic-variation',
  title: 'The square that does not vanish',
  plain:
    'Add up the squares of ever smaller moves. For any smooth path the sum goes to zero. For a Brownian path it goes to the time that has passed. That one number is the reason why finance needs its own calculus.',
  sources: [{ id: 'shreve-2', at: '3.4' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Quadratic variation',
      lines: [
        t`Cut $[0,T]$ into $n$ parts and let the parts shrink:`,
        { tex: t`[X]_T=\lim_{n\to\infty}\sum_{i=1}^n\big(X_{t_i}-X_{t_{i-1}}\big)^2` },
      ],
    },
    {
      kind: 'derive',
      id: 'qv',
      title: 'For a smooth path, and for a Brownian one',
      steps: [
        {
          say: t`Smooth path with slope at most $c$: each move is at most $c\,\tfrac Tn$.`,
          tex: t`\sum(\Delta X)^2\le n\cdot\frac{c^2T^2}{n^2}=\frac{c^2T^2}n\to0`,
        },
        {
          say: t`Brownian path: each $(\Delta W)^2$ has mean $\tfrac Tn$, so the sum has mean $T$. Its variance uses $\operatorname{Var}(Z^2)=2$.`,
          tex: t`\operatorname{Var}\sum(\Delta W)^2=n\cdot2\Big(\frac Tn\Big)^2=\frac{2T^2}n`,
          ask: {
            prompt: t`What is $\operatorname{Var}\big((\Delta W)^2\big)$ if $\Delta W=\sqrt{T/n}\,Z$?`,
            options: [
              { tex: t`2\,(T/n)^2` },
              { tex: t`T/n`, no: t`That is the mean of $(\Delta W)^2$.` },
              { tex: t`2\,T/n`, no: t`The factor $T/n$ comes out of a variance squared.` },
            ],
          },
        },
        {
          say: 'The mean stays, the variance goes to zero. The random sum becomes a fixed number.',
          tex: t`[W]_T=T,\qquad\text{in short}\quad(dW)^2=dt`,
        },
        {
          say: t`The path length is infinite: if $\sum|\Delta W|$ stayed finite, this would go to zero.`,
          tex: t`\sum(\Delta W)^2\le\max|\Delta W|\cdot\sum|\Delta W|`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'The multiplication table',
      lines: [
        { tex: t`dW\,dW=dt,\qquad dW\,dt=0,\qquad dt\,dt=0` },
        t`For two Brownian motions with correlation $\rho$, $dW\,dB=\rho\,dt$.`,
      ],
    },
    { kind: 'widget', id: 'refine' },
    {
      kind: 'example',
      title: 'Example: the drift hides, the volatility does not',
      ask: [
        t`Log price $X_t=\mu t+\sigma W_t$ is watched $n$ times a day for a year. How well do you learn $\sigma^2$ and $\mu$?`,
      ],
      work: [
        t`$\sum(\Delta X)^2\to\sigma^2T$, with a relative error of $\sqrt{\tfrac2N}$ for $N$ looks. More looks, less error. The estimate of $\mu$ is $\tfrac{X_T-X_0}T$: only the ends count, and its error is $\tfrac{\sigma}{\sqrt T}$ however often you look. With $\sigma=20\%$ and $25$ years the error is still $4\%$ a year.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a jump',
      ask: [t`The price also jumps once, by $J$. What is the quadratic variation?`],
      work: [
        t`$\sigma^2T+J^2$. The square of the jump never gets smaller with finer steps. Comparing this with a sum of products of neighbours, $|\Delta X_i||\Delta X_{i+1}|$, where a single jump fades out, is a test for jumps.`,
      ],
    },
    {
      kind: 'care',
      title: 'On real data the limit breaks',
      lines: [
        t`Trades bounce between bid and ask. Each look adds the square of that bounce, so with looks every second the sum explodes instead of settling. People use five-minute returns, or methods that remove the noise. The curve of the estimate against the time step is called a signature plot.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find the quadratic variation over $[0,T]$ of $3W_t+5t$.`],
      work: [t`$9T$. The drift does not count.`],
    },
    {
      ask: [
        t`You use $n=250$ daily returns. What is the relative error of the estimated variance, and of the volatility?`,
      ],
      work: [t`$\sqrt{2/250}=8.9\%$, and half of that, $4.5\%$, for the volatility.`],
    },
    {
      ask: [t`Find the limit of $\sum|\Delta W|^3$.`],
      work: [t`Each term is about $n^{-3/2}$, and there are $n$: zero.`],
    },
    {
      ask: [t`Show that $\sum\Delta W\,\Delta B\to\rho T$, using squares only.`],
      work: [
        t`$xy=\tfrac14[(x+y)^2-(x-y)^2]$. $W+B$ has variance $2(1+\rho)$ per unit time and $W-B$ has $2(1-\rho)$. The difference over four is $\rho$.`,
      ],
    },
    {
      ask: [
        t`Every price is seen with an independent error of variance $\eta^2$. What do $n$ looks give on average?`,
      ],
      work: [
        t`$\sigma^2T+2n\eta^2$. With $\sigma^2T=10^{-4}$ a day and $\eta=0.01\%$, $n=5000$ looks double it.`,
      ],
    },
  ],
};

export const BROWNIAN: readonly Section[] = [motion, maximum];
export const VARIATION: readonly Section[] = [variation];
