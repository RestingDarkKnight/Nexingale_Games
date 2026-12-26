/** 8.3 The Itô integral and 8.4 Itô's formula. */
import type { Section } from '../../course/types';

const t = String.raw;

const integral: Section = {
  id: 'ito-integral',
  title: 'The profit of a strategy',
  plain:
    'Hold a number of shares, change it when you like, and add up what you earn. Make the steps finer, and the total becomes an Itô integral. One rule makes it work: you choose your position before the price moves, never after.',
  sources: [
    { id: 'shreve-2', at: '4.2, 4.3' },
    { id: 'evans', at: 'ch. 4' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Itô integral',
      lines: [
        t`For a position $H$ that is held constant between the times $t_i$ and is chosen with what is known at $t_i$,`,
        { tex: t`\int_0^TH\,dW=\sum_iH_{t_i}\big(W_{t_{i+1}}-W_{t_i}\big)` },
        t`For a general adapted $H$ with $\E\int_0^TH_t^2\,dt$ finite, take the limit of such sums.`,
      ],
    },
    {
      kind: 'derive',
      id: 'isometry',
      title: 'Mean zero, and a variance you can calculate',
      steps: [
        {
          say: t`Write $H_i$ for $H_{t_i}$ and $D_i$ for the next move. $H_i$ is known at $t_i$, and $D_i$ is not.`,
          tex: t`\E[H_iD_i]=\E\big[H_i\,\E[D_i\mid\mathcal F_{t_i}]\big]=0`,
        },
        {
          say: t`So the integral has mean $0$, and it is a martingale in $T$. Now square the sum. For $i<j$, everything but $D_j$ is known at $t_j$.`,
          tex: t`\E[H_iD_iH_jD_j]=0`,
          ask: {
            prompt: 'Why is this zero?',
            options: [
              { tex: t`\E[D_j\mid\mathcal F_{t_j}]=0` },
              {
                tex: t`H_i\text{ and }H_j\text{ are independent}`,
                no: 'The positions may depend on each other as they like.',
              },
              { tex: t`D_i=0`, no: t`Only its mean is zero.` },
            ],
          },
        },
        {
          say: t`Only the squares are left, with $\E[D_i^2\mid\mathcal F_{t_i}]=t_{i+1}-t_i$.`,
          tex: t`\E\Big[\Big(\int_0^TH\,dW\Big)^2\Big]=\E\int_0^TH_t^2\,dt`,
          why: t`This is the Itô isometry. It also makes the definition work: if simple positions $H^n$ get close to $H$, the integrals get close to each other, and have a limit.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'wdw',
      title: 'The first integral: W against itself',
      steps: [
        {
          say: t`Split each term with $a(b-a)=\tfrac12\big[b^2-a^2-(b-a)^2\big]$, $a=W_{t_i}$ and $b=W_{t_{i+1}}$.`,
          tex: t`\sum W_{t_i}\Delta W_i=\tfrac12\sum\big(W_{t_{i+1}}^2-W_{t_i}^2\big)-\tfrac12\sum(\Delta W_i)^2`,
        },
        {
          say: 'The first sum collapses. The second goes to the quadratic variation.',
          tex: t`\int_0^TW\,dW=\tfrac12W_T^2-\tfrac12T`,
          ask: {
            prompt: t`What does $\sum(\Delta W_i)^2$ go to?`,
            options: [
              { tex: t`T` },
              { tex: t`0`, no: 'That holds for smooth paths, where the school rule is right.' },
              { tex: t`W_T^2`, no: t`That is $(\sum\Delta W)^2$, not the sum of squares.` },
            ],
          },
        },
        {
          say: t`School calculus would give $\tfrac12W_T^2$, with mean $\tfrac T2$. A fair game cannot have that. The extra $-\tfrac T2$ sets it right.`,
          tex: t`\E\big[\tfrac12W_T^2-\tfrac12T\big]=0`,
        },
      ],
    },
    { kind: 'widget', id: 'sums' },
    {
      kind: 'care',
      title: 'It matters where you look',
      lines: [
        t`With $W$ taken at the right end of each step the sum goes to $\tfrac12W_T^2+\tfrac12T$: a strategy that knows the next price earns $T$ more, without risk. With the average of both ends you get $\tfrac12W_T^2$, the Stratonovich integral. It keeps the school rules, but it looks half a step ahead, so it is not a trading profit.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a fixed plan',
      ask: [t`You hold $H_t=2t$ units over $[0,3]$. What is the law of $\int_0^3H\,dW$?`],
      work: [
        t`If $H$ is not random, the integral is a sum of independent normals: normal with mean $0$ and variance $\int_0^34t^2\,dt=36$. Deviation $6$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, buying what goes up',
      ask: [t`You always hold $H_t=W_t$ units, more after a rise. Describe your profit at $T=1$.`],
      work: [
        t`It is $\tfrac12(W_1^2-1)$. The worst case is $-\tfrac12$, the best has no limit, and the mean is $0$. You lose if $|W_1|<1$, which is $68\%$ of the time. Trend following is like owning an option: many small losses, a few large gains. The variance is $\int_0^1t\,dt=\tfrac12$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find the variance of $\int_0^TW_t\,dW_t$ in two ways.`],
      work: [
        t`Isometry: $\int_0^Tt\,dt=\tfrac{T^2}2$. Direct: $\tfrac14\operatorname{Var}(W_T^2)=\tfrac14\cdot2T^2$.`,
      ],
    },
    {
      ask: [t`Find $\operatorname{Var}\int_0^1e^{-t}\,dW_t$.`],
      work: [t`$\int_0^1e^{-2t}\,dt=\tfrac{1-e^{-2}}2=0.432$.`],
    },
    {
      ask: [
        t`You hold $1$ unit if $W_t>0$ and none otherwise. Find mean and variance of the profit at $T$.`,
      ],
      work: [t`Mean $0$, variance $\E\int\mathbf1_{W_t>0}\,dt=\tfrac T2$.`],
    },
    {
      ask: [t`Find the covariance of $\int_0^1t\,dW$ and $W_1$.`],
      work: [t`$\int_0^1t\cdot1\,dt=\tfrac12$. The isometry holds for products too.`],
    },
    {
      ask: [
        t`Doubling after each loss seems to win $1$ for sure by time $1$. Which condition does it break?`,
      ],
      work: [
        t`$\E\int H^2\,dt=\infty$. Without that condition the integral may fail to be a martingale. In practice: a credit limit.`,
      ],
    },
  ],
};

const formula: Section = {
  id: 'itos-formula',
  title: 'The chain rule, with one more term',
  plain:
    'If you know how a price moves, how does a function of the price move? In school you multiply by the slope. Here the curve adds a term of its own, because the square of a move does not vanish. That term is what gamma and time decay fight over.',
  sources: [
    { id: 'shreve-2', at: '4.4' },
    { id: 'hull', at: 'ch. 14' },
    { id: 'evans', at: 'ch. 4' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'ito-proof',
      title: 'Itô’s formula from Taylor',
      steps: [
        {
          say: t`Cut $[0,T]$ into small steps and use Taylor on each one. Then add up all the steps.`,
          tex: t`\Delta f=f'(W_{t_i})\,\Delta W_i+\tfrac12f''(W_{t_i})(\Delta W_i)^2+\cdots`,
        },
        {
          say: 'The first sum is an Itô sum already, with the position chosen at the left end.',
          tex: t`\sum f'(W_{t_i})\Delta W_i\to\int_0^Tf'(W)\,dW`,
        },
        {
          say: t`In the second, replace $(\Delta W_i)^2$ by $\Delta t$. The error has mean zero and a variance that vanishes, as for the quadratic variation.`,
          tex: t`\tfrac12\sum f''(W_{t_i})(\Delta W_i)^2\to\tfrac12\int_0^Tf''(W)\,dt`,
          ask: {
            prompt: 'What does the second sum become?',
            options: [
              { tex: t`\tfrac12\int f''(W)\,dt` },
              { tex: t`0`, no: 'It would be zero for a smooth path only.' },
              {
                tex: t`\tfrac12\int f''(W)\,dW`,
                no: t`$(\Delta W)^2$ turns into $\Delta t$, not $\Delta W$.`,
              },
            ],
          },
        },
        {
          say: t`The third terms hold $|\Delta W|^3$, and their sum goes to zero. So`,
          tex: t`df(W)=f'(W)\,dW+\tfrac12f''(W)\,dt`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Itô’s formula, for an Itô process',
      lines: [
        t`Let $dX=\mu\,dt+\sigma\,dW$, where $\mu$ and $\sigma$ may change with time and chance. For smooth $f(t,x)$`,
        { tex: t`df=f_t\,dt+f_x\,dX+\tfrac12f_{xx}\,(dX)^2,\qquad(dX)^2=\sigma^2\,dt` },
        t`Product rule: $d(XY)=X\,dY+Y\,dX+dX\,dY$.`,
      ],
    },
    { kind: 'head', title: 'Ten worked examples' },
    {
      kind: 'example',
      title: 'Examples 1 to 3: powers and exponentials',
      ask: [t`Find $d(W^2)$, $d(W^3)$ and $d(e^{W})$.`],
      work: [
        t`1. $f=x^2$: $d(W^2)=2W\,dW+dt$. This is the integral of the last section.`,
        t`2. $f=x^3$: $d(W^3)=3W^2\,dW+3W\,dt$. So $\E W^3=3\int\E W\,dt=0$.`,
        t`3. $f=e^x$: $d(e^W)=e^W\,dW+\tfrac12e^W\,dt$. So $m(t)=\E e^{W_t}$ solves $m'=\tfrac12m$, and $m=e^{t/2}$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Examples 4 and 5: the share price',
      ask: [t`Let $dS=\mu S\,dt+\sigma S\,dW$. Find $d(\ln S)$ and $d(S^2)$.`],
      work: [
        t`4. $f_x=\tfrac1S$, $f_{xx}=-\tfrac1{S^2}$ and $(dS)^2=\sigma^2S^2\,dt$: $d(\ln S)=(\mu-\tfrac12\sigma^2)\,dt+\sigma\,dW$. Now everything is constant, so $S_T=S_0e^{(\mu-\sigma^2/2)T+\sigma W_T}$.`,
        t`5. $d(S^2)=(2\mu+\sigma^2)S^2\,dt+2\sigma S^2\,dW$. The square of a share is again a share of the same type, with twice the volatility.`,
      ],
    },
    {
      kind: 'example',
      title: 'Examples 6 and 7: products and ratios',
      ask: [
        t`Find $d(e^{-rt}S)$. A second share $Y$ has $dY=\nu Y\,dt+\eta Y\,dB$ with $dW\,dB=\rho\,dt$. Find $d(S/Y)$.`,
      ],
      work: [
        t`6. $e^{-rt}$ has no $dW$ part, so $d(e^{-rt}S)=e^{-rt}S\,[(\mu-r)\,dt+\sigma\,dW]$. It is a martingale only if $\mu=r$.`,
        t`7. By examples 4 and 5, $d(\tfrac1Y)=\tfrac1Y[(\eta^2-\nu)\,dt-\eta\,dB]$. With the product rule the ratio $Q=\tfrac SY$ has`,
        { tex: t`\frac{dQ}Q=(\mu-\nu+\eta^2-\rho\sigma\eta)\,dt+\sigma\,dW-\eta\,dB` },
      ],
    },
    {
      kind: 'example',
      title: 'Examples 8 and 9: time inside the function',
      ask: [
        t`Find $d(tW)$ and use it to find the law of $\int_0^TW\,dt$. Then find $d(e^{at}X)$ for $dX=-aX\,dt+\sigma\,dW$.`,
      ],
      work: [
        t`8. $d(tW)=W\,dt+t\,dW$, so $\int_0^TW\,dt=TW_T-\int_0^Tt\,dW=\int_0^T(T-t)\,dW$. Normal, with variance $\int_0^T(T-t)^2dt=\tfrac{T^3}3$. The average $\tfrac1T\int W\,dt$ has variance $\tfrac T3$: an Asian option sees about $58\%$ of the volatility.`,
        t`9. $d(e^{at}X)=ae^{at}X\,dt+e^{at}dX=\sigma e^{at}\,dW$. The drift is gone, and you can integrate. This solves the next topic’s equation.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example 10: on the desk, a hedged option',
      ask: [
        t`You own an option $V(t,S)$ and are short $V_S$ shares. How does your position move over $dt$ (rates zero)?`,
      ],
      work: [
        t`$dV-V_S\,dS=V_t\,dt+\tfrac12V_{SS}(dS)^2$. If you paid for volatility $\sigma_0$, then $V_t=-\tfrac12\sigma_0^2S^2V_{SS}$. If the real one is $\sigma$, you earn`,
        { tex: t`\tfrac12S^2\Gamma\,(\sigma^2-\sigma_0^2)\,dt` },
        t`No $dW$ is left. This line is the business of a volatility desk.`,
      ],
    },
    { kind: 'widget', id: 'curve' },
  ],
  problems: [
    {
      ask: [t`Find $d(\sin W)$ and from it $\E\cos W_t$ (by the same method for the cosine).`],
      work: [
        t`$d(\sin W)=\cos W\,dW-\tfrac12\sin W\,dt$. For $\cos$: $m'=-\tfrac12m$, so $\E\cos W_t=e^{-t/2}$.`,
      ],
    },
    {
      ask: [t`For which $c$ is $e^{ct}\cosh(\theta W_t)$ a martingale?`],
      work: [t`The $dt$ part is $(c+\tfrac12\theta^2)f$. So $c=-\tfrac{\theta^2}2$.`],
    },
    {
      ask: [t`$dS=\mu S\,dt+\sigma S\,dW$. Find $d(\sqrt S)$.`],
      work: [t`$\sqrt S\,\big[(\tfrac\mu2-\tfrac{\sigma^2}8)\,dt+\tfrac\sigma2\,dW\big]$.`],
    },
    {
      ask: [t`Find $\E W_t^4$ with Itô’s formula.`],
      work: [t`$d(W^4)=4W^3\,dW+6W^2\,dt$, so $\E W_t^4=6\int_0^ts\,ds=3t^2$.`],
    },
    {
      ask: [
        t`Two shares have the same volatility $\sigma$ and correlation $\rho$. What is the volatility of their ratio?`,
      ],
      work: [
        t`$\sigma\sqrt{2(1-\rho)}$ from example 7. With $\rho=0.8$ it is $0.63\sigma$. This is what prices an option to exchange one for the other.`,
      ],
    },
  ],
};

export const INTEGRAL: readonly Section[] = [integral];
export const FORMULA: readonly Section[] = [formula];
