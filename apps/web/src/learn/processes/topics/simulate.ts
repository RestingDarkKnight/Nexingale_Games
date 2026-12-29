/** 6.6 Making random numbers and 6.7 simulating prices. */
import type { Section } from '../../course/types';

const t = String.raw;

const numbers: Section = {
  id: 'random-numbers',
  title: 'Chance from a machine',
  plain:
    'A computer cannot toss a coin. It follows a rule that makes numbers which look random and are not. From even numbers between zero and one you can then make any distribution at all, in three standard ways.',
  sources: [{ id: 'pishro-nik', at: 'ch. 12, ch. 13' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Linear congruential generator',
      lines: [
        t`Choose whole numbers $a,c,m$ and a seed $x_0$. Then`,
        { tex: t`x_{n+1}=(ax_n+c)\bmod m,\qquad u_n=\frac{x_n}m` },
        t`The same seed gives the same numbers, which is a gift: you can repeat an experiment exactly.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a tiny one by hand',
      ask: [t`$a=5$, $c=3$, $m=16$, $x_0=7$. Write the first numbers. When does it repeat?`],
      work: [
        t`7, 6, 1, 8, 11, 10, 5, 12, 15, 14, 9, 0, 3, 2, 13, 4, 7 and so on. It visits all $16$ and starts again. This full period needs $c$ odd and $a-1$ divisible by $4$ when $m$ is a power of two (Hull and Dobell).`,
        t`After $m$ numbers at most, every such generator repeats. Good modern ones, such as PCG and the Mersenne twister, have periods from $2^{64}$ up to $2^{19937}$.`,
      ],
    },
    { kind: 'widget', id: 'lattice' },
    {
      kind: 'care',
      title: 'Bad numbers cost real money',
      lines: [
        t`RANDU ($a=65539$, $m=2^{31}$) was used for years. Each number obeys $x_{n+2}=6x_{n+1}-9x_n$ modulo $m$, so triples lie on just $15$ planes in a cube. Any simulation in three dimensions was wrong. Use a tested generator from a good library, and never one that you invented. For keys and passwords use a cryptographic one.`,
      ],
    },
    { kind: 'head', title: 'From even to anything' },
    {
      kind: 'result',
      title: 'The inverse method',
      lines: [
        t`If $U$ is even on $(0,1)$, then $F^{-1}(U)$ has CDF $F$ (topic 2.4). Example: $-\tfrac1\lambda\ln U$ is exponential.`,
      ],
    },
    {
      kind: 'derive',
      id: 'rejection',
      title: 'The rejection method',
      steps: [
        {
          say: t`You want density $f$, and can draw from $g$. Find $c$ with $f(x)\le c\,g(x)$ everywhere.`,
          tex: t`\text{Draw }Y\sim g,\ U\text{ even. Accept }Y\text{ if }U\le\frac{f(Y)}{c\,g(Y)}`,
        },
        {
          say: t`The chance to draw near $x$ and accept is`,
          tex: t`g(x)\,dx\cdot\frac{f(x)}{c\,g(x)}=\frac{f(x)}c\,dx`,
          ask: {
            prompt: t`What is left after $g$ cancels?`,
            options: [
              { tex: t`f(x)\,dx/c` },
              { tex: t`f(x)\,dx`, no: t`The factor $\tfrac1c$ stays.` },
              { tex: t`g(x)\,dx/c`, no: t`$g$ cancels, $f$ stays.` },
            ],
          },
        },
        {
          say: t`So accepted values follow $f$. Add over all $x$: the share accepted is $\tfrac1c$.`,
          tex: t`P(\text{accept})=\frac1c`,
        },
        {
          say: t`For a half normal from an exponential, the best $c$ is $\sqrt{2e/\pi}$.`,
          tex: t`\frac1c=\sqrt{\frac\pi{2e}}=76\%`,
          why: t`$\tfrac{f}{g}=\sqrt{\tfrac2\pi}\,e^{x-x^2/2}$ is largest at $x=1$.`,
        },
      ],
    },
    { kind: 'widget', id: 'reject' },
    {
      kind: 'derive',
      id: 'box-muller',
      title: 'Box and Muller: two normals from two evens',
      steps: [
        {
          say: t`Take two independent normals as a point in the plane. Their joint density depends only on the distance.`,
          tex: t`\frac1{2\pi}e^{-(x^2+y^2)/2}=\frac1{2\pi}e^{-r^2/2}`,
        },
        {
          say: t`So the angle is even on $[0,2\pi]$, and independent of $R$. The distance has`,
          tex: t`P(R>r)=\int_r^\infty se^{-s^2/2}ds=e^{-r^2/2}`,
        },
        {
          say: t`Invert that for $R$, and use a second even number for the angle.`,
          tex: t`X=\sqrt{-2\ln U_1}\cos(2\pi U_2),\quad Y=\sqrt{-2\ln U_1}\sin(2\pi U_2)`,
        },
      ],
    },
  ],
  problems: [
    {
      ask: [t`Make a Pareto variable with index $3$ from an even $U$.`],
      work: [t`$U^{-1/3}$.`],
    },
    {
      ask: [
        t`Draw a point evenly in a circle by rejection from a square. What share is accepted? What about a ball in $10$ dimensions?`,
      ],
      work: [
        t`$\tfrac\pi4=79\%$. In ten dimensions the ball fills $0.25\%$ of the cube. Rejection dies in high dimensions, which is why MCMC exists.`,
      ],
    },
    {
      ask: [
        t`Someone draws the radius evenly on $[0,1]$ and the angle evenly. Are the points even in the circle?`,
      ],
      work: [t`No, they crowd at the centre. The area within $r$ is $r^2$, so use $R=\sqrt U$.`],
    },
    {
      ask: [t`Run the generator $x\to3x\bmod7$ from $1$. What is its period?`],
      work: [
        t`$1,3,2,6,4,5,1$: six, the most possible when $c=0$ and $m=7$, since $0$ is never reached.`,
      ],
    },
    {
      ask: [t`How do you draw a Poisson($\lambda$) count from exponentials?`],
      work: [
        t`Add up exponential gaps with rate $\lambda$ until the sum passes $1$. The count is the number of gaps that fitted.`,
      ],
    },
  ],
};

const prices: Section = {
  id: 'simulating-prices',
  title: 'A thousand futures',
  plain:
    'Draw many possible futures of a price, compute what your contract pays in each, and take the average. This works for contracts and models where no formula does. The catch is how slowly the error falls.',
  sources: [
    { id: 'hull', at: '21.6' },
    { id: 'oosterlee', at: 'ch. 9' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'exact-step',
      title: 'One step of a price',
      steps: [
        {
          say: t`Under the pricing odds the log return over $\Delta t$ is normal (topics 2.6 and 10.4).`,
          tex: t`\ln\frac{S_{t+\Delta t}}{S_t}\sim N\big((r-\tfrac12\sigma^2)\Delta t,\ \sigma^2\Delta t\big)`,
        },
        {
          say: t`So with $Z\sim N(0,1)$ each step is exact, for a step of any length.`,
          tex: t`S_{t+\Delta t}=S_t\exp\!\big((r-\tfrac12\sigma^2)\Delta t+\sigma\sqrt{\Delta t}\,Z\big)`,
          ask: {
            prompt: t`Why $-\tfrac12\sigma^2$?`,
            options: [
              { tex: t`\text{So that }\E[S_{t+\Delta t}]=S_te^{r\Delta t}` },
              {
                tex: t`\text{Because prices tend to fall}`,
                no: t`The mean price grows at $r$. It is the median that grows more slowly.`,
              },
              {
                tex: t`\text{It is a rounding term}`,
                no: t`Leave it out and the mean is off by $e^{\sigma^2\Delta t/2}$.`,
              },
            ],
          },
        },
        {
          say: 'For models without an exact step, use the Euler step, with a small Δt.',
          tex: t`S_{t+\Delta t}\approx S_t+rS_t\Delta t+\sigma(S_t,t)\,S_t\sqrt{\Delta t}\,Z`,
        },
        {
          say: t`For several assets draw independent $\mathbf Z$ and use $L\mathbf Z$ with $LL^\top$ the correlation matrix (topic 3.4).`,
          tex: t`Z_2'=\rho Z_1+\sqrt{1-\rho^2}\,Z_2`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'The error of a Monte Carlo price',
      lines: [
        t`With $N$ independent payoffs whose discounted values have mean $\hat V$ and deviation $s$, the price is $\hat V$ with standard error $\tfrac s{\sqrt N}$. Always print both.`,
        t`Ten times the precision costs a hundred times the work. But the rate does not depend on the number of assets or dates. Grids and trees choke beyond three assets, and simulation does not.`,
      ],
    },
    { kind: 'widget', id: 'mc-call' },
    {
      kind: 'care',
      title: 'Two kinds of error',
      lines: [
        t`More paths cure the noise. They do not cure bias from coarse steps. If a contract dies when a barrier is touched, a daily simulation misses touches between the days, and more paths only give a surer wrong answer. Halve the step and see whether the price moves.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the price of an average',
      ask: [
        t`An Asian call pays $(\bar S-100)^+$, where $\bar S$ is the average of $12$ monthly prices. How do you price it, with $N=10{,}000$?`,
      ],
      work: [
        t`For each path draw $12$ normals, build the $12$ prices, average them, take the payoff and discount. With $S_0=100$, $r=5\%$, $\sigma=20\%$ and one year the answer is near $6.15$, with $s\approx8.5$, so an error of $0.085$. No simple formula exists for it. The plain call costs $10.45$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A run of $10{,}000$ paths gives $8.02$ with $s=12$. Give a $95\%$ interval. How many paths for an error of $0.01$?`,
      ],
      work: [t`$8.02\pm0.24$. $\left(\tfrac{12}{0.01}\right)^2=1.44$ million.`],
    },
    {
      ask: [
        t`How do you simulate only the final price of a path with constant $\sigma$, if the payoff depends on nothing else?`,
      ],
      work: [t`In a single step of length $T$. It is exact.`],
    },
    {
      ask: [
        t`How would you estimate delta by simulation? Why should both runs use the same random numbers?`,
      ],
      work: [
        t`Price at $S_0+h$ and $S_0-h$ and divide the difference by $2h$. With the same draws the noise of the two is nearly equal and cancels. With separate draws the noise is divided by a small $h$ and swamps the answer.`,
      ],
    },
    {
      ask: [
        t`A simulated share with $r=5\%$ gives an average final price of $104.1$ after one year from $100$, with an error of $0.2$. Is something wrong?`,
      ],
      work: [
        t`It should be $100e^{0.05}=105.13$. Five errors off: yes. A forgotten or doubled $\tfrac12\sigma^2$ is the usual cause. Always test your paths on something you know.`,
      ],
    },
    {
      ask: [
        t`Prices of $3$ assets with correlations $0.5$ each. Write the draws from independent $Z_1,Z_2,Z_3$.`,
      ],
      work: [t`$Z_1$; $0.5Z_1+0.866Z_2$; $0.5Z_1+0.289Z_2+0.816Z_3$.`],
    },
  ],
};

const variance: Section = {
  id: 'less-noise',
  title: 'More answer from fewer paths',
  plain:
    'Since the error falls so slowly, it pays to remove noise instead of adding paths. Two tricks do most of the work: use each draw together with its mirror image, and correct your answer by the error you make on something you know.',
  sources: [{ id: 'hull', at: '21.7' }],
  blocks: [
    {
      kind: 'result',
      title: 'Mirror draws',
      lines: [
        t`Use $Z$ and $-Z$, and average the two payoffs. If they have correlation $\rho$, the variance of the pair’s average is $\tfrac{s^2}2(1+\rho)$. For a payoff that rises with $Z$, $\rho<0$, so it beats two independent draws. For a payoff that is even in $Z$, such as a straddle, it does nothing good.`,
      ],
    },
    {
      kind: 'derive',
      id: 'control',
      title: 'Control variates',
      steps: [
        {
          say: t`You estimate $\E Y$. In the same paths you also see $X$, whose mean $\mu_X$ you know. Correct $Y$ by the miss on $X$.`,
          tex: t`Y_b=Y-b\,(X-\mu_X)`,
          ask: {
            prompt: t`What is $\E[Y_b]$?`,
            options: [
              { tex: t`\E Y\text{, for every }b` },
              { tex: t`\E Y-b\mu_X`, no: t`$X-\mu_X$ has mean zero.` },
              { tex: t`0`, no: t`Only the correction has mean zero.` },
            ],
          },
        },
        {
          say: t`Choose $b$ for the least variance. It is a regression slope.`,
          tex: t`b^*=\frac{\operatorname{Cov}(X,Y)}{\operatorname{Var}X}`,
        },
        {
          say: 'What is left is what the regression could not explain.',
          tex: t`\operatorname{Var}(Y_{b^*})=(1-\rho^2)\operatorname{Var}Y`,
        },
        {
          say: t`So $\rho=0.95$ is worth ten times as many paths.`,
          tex: t`\frac1{1-0.95^2}=10.3`,
        },
      ],
    },
    { kind: 'widget', id: 'tricks' },
    {
      kind: 'example',
      title: 'Example: price an average with an average',
      ask: [
        t`The Asian call on the usual (arithmetic) average has no formula. The one on the geometric average does. How do you use it?`,
      ],
      work: [
        t`On the same paths compute both payoffs. Their correlation is about $0.999$, so the variance falls by a factor of several hundred. A few thousand paths then give the price to a fraction of a paisa. This is the most famous control variate in finance.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Two more tools. Importance sampling draws more often from where the payoff is, and corrects with the likelihood ratio: for an option far from the money almost all plain paths pay nothing. Quasi-random numbers (Sobol) fill the space more evenly than chance would, and the error can fall nearly like $\tfrac1N$ in problems that are not too wild.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Payoffs from $Z$ and $-Z$ have correlation $-0.5$. How many plain draws is a pair worth?`,
      ],
      work: [
        t`Variance $\tfrac{s^2}2\cdot\tfrac12=\tfrac{s^2}4$: worth four plain draws, for the cost of two.`,
      ],
    },
    {
      ask: [t`For a deep in-the-money call, which control variate is nearly perfect?`],
      work: [
        t`The discounted share price, whose mean is $S_0$. The payoff is almost $S_T-K$, a straight line in it.`,
      ],
    },
    {
      ask: [
        t`Estimate $P(Z>4)$ with plain draws. How many for a relative error of $10\%$? How would you do better?`,
      ],
      work: [
        t`$p=3.17\times10^{-5}$, relative error $\tfrac1{\sqrt{Np}}=0.1$: $N=3.2$ million. Better: draw from $N(4,1)$ and weigh by $e^{-4x+8}$. A few hundred draws will do.`,
      ],
    },
    {
      ask: [
        t`In the control method, what happens if you use $b=1$ when $b^*=0.5$ and $\operatorname{Var}X=\operatorname{Var}Y$?`,
      ],
      work: [
        t`$\operatorname{Var}Y+\operatorname{Var}X-2\operatorname{Cov}=(1+1-1)\operatorname{Var}Y$: no gain at all, though the answer is still unbiased. Estimate $b$.`,
      ],
    },
    {
      ask: [
        t`Split $N$ draws of $U$ so that exactly $\tfrac N{10}$ fall in each tenth of $(0,1)$. Why can this not hurt?`,
      ],
      work: [
        t`This is stratified sampling. The variance is only that within the tenths. The part between them, by the law of total variance, is gone.`,
      ],
    },
  ],
};

export const NUMBERS: readonly Section[] = [numbers];
export const PRICES: readonly Section[] = [prices, variance];
