/** 2.4 Continuous variables: densities, functions of them, and mixtures with lumps. */
import type { Section } from '../../course/types';

const t = String.raw;

const density: Section = {
  id: 'density',
  title: 'Densities',
  plain:
    'When a number can land anywhere on a line, no single value has a chance of its own. Draw a curve instead, and read chances as areas under it. The height of the curve says how crowded a place is, not how likely.',
  sources: [{ id: 'pishro-nik', at: '4.1.1, 4.1.2' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Density (PDF)',
      lines: [
        t`$X$ is continuous if there is a function $f\ge0$ with`,
        { tex: t`P(a\le X\le b)=\int_a^bf(x)\,dx,\qquad\int_{-\infty}^\infty f(x)\,dx=1` },
        t`The CDF is the area so far, $F(x)=\int_{-\infty}^xf(u)\,du$, and so $f(x)=F'(x)$ wherever $f$ is continuous.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`For a small width $h$, $P(x\le X\le x+h)\approx f(x)\,h$. So $f$ is chance per unit of length. It can be above $1$: spread evenly over $[0,\tfrac12]$, the density is $2$. And it has units. If $X$ is in rupees, $f$ is per rupee.`,
      ],
    },
    {
      kind: 'result',
      title: 'Sums become integrals',
      lines: [
        { tex: t`\E X=\int x\,f(x)\,dx,\qquad\E[g(X)]=\int g(x)\,f(x)\,dx` },
        t`Linearity, $\operatorname{Var}X=\E[X^2]-(\E X)^2$ and Jensen all hold as before.`,
      ],
    },
    {
      kind: 'derive',
      id: 'triangle',
      title: 'Work one through',
      steps: [
        {
          say: t`A dealer’s error $X$ lies in $[0,2]$ with density $f(x)=c(2-x)$. Small errors are the most common. First find $c$.`,
          tex: t`1=\int_0^2c(2-x)\,dx=2c\;\Rightarrow\;c=\tfrac12`,
        },
        {
          say: 'The mean.',
          tex: t`\E X=\int_0^2\tfrac12x(2-x)\,dx=\tfrac12\left(4-\tfrac83\right)=\tfrac23`,
          ask: {
            prompt: t`Which integral gives $\E X$?`,
            options: [
              { tex: t`\int_0^2x\cdot\tfrac12(2-x)\,dx` },
              {
                tex: t`\int_0^2\tfrac12(2-x)\,dx`,
                no: t`That is the total area, which is $1$. You forgot to weigh by $x$.`,
              },
              { tex: t`\tfrac12\int_0^2x\,dx`, no: t`That treats every value as equally common.` },
            ],
          },
        },
        {
          say: t`The CDF, for $0\le x\le2$.`,
          tex: t`F(x)=\int_0^x\tfrac12(2-u)\,du=x-\tfrac{x^2}4`,
        },
        {
          say: t`The median $m$ has half the area on each side.`,
          tex: t`m-\tfrac{m^2}4=\tfrac12\;\Rightarrow\;m=2-\sqrt2\approx0.586`,
          why: t`$m^2-4m+2=0$ has roots $2\pm\sqrt2$, and only the smaller lies in $[0,2]$. The median is below the mean because the long tail on the right pulls the mean up.`,
        },
      ],
    },
    {
      kind: 'definition',
      term: 'Quantile',
      lines: [
        t`The $q$-quantile is the value $x_q$ with $F(x_q)=q$. The median is $x_{0.5}$. Value at risk, in topic 14.4, is nothing more than a quantile of the loss.`,
      ],
    },
    { kind: 'widget', id: 'area' },
  ],
  problems: [
    {
      ask: [t`$f(x)=cx^2$ on $[0,3]$. Find $c$, $\E X$ and $P(X>2)$.`],
      work: [
        t`$9c=1$, so $c=\tfrac19$. $\E X=\tfrac19\cdot\tfrac{81}4=\tfrac94$. $P(X>2)=\tfrac{27-8}{27}=\tfrac{19}{27}$.`,
      ],
    },
    {
      ask: [t`$F(x)=1-\tfrac1{x^2}$ for $x\ge1$. Find the density, the mean and the variance.`],
      work: [
        t`$f(x)=2x^{-3}$. $\E X=\int_1^\infty2x^{-2}dx=2$. But $\E[X^2]=\int_1^\infty\tfrac2x\,dx=\infty$, so the variance is infinite.`,
        t`Such power laws describe large market moves better than a bell does. Part 4 takes them seriously.`,
      ],
    },
    {
      ask: [t`Show that for $X\ge0$, $\E X=\int_0^\infty P(X>x)\,dx$.`],
      work: [
        t`$X=\int_0^\infty\mathbf 1_{\{x<X\}}\,dx$, since the switch is on for a stretch of length $X$. Take means inside the integral.`,
      ],
    },
    {
      ask: [
        t`A loss has density $f(x)=\tfrac1{50}\left(1-\tfrac x{100}\right)$ on $[0,100]$. Find the $95\%$ quantile.`,
      ],
      work: [t`$P(X>x)=\left(1-\tfrac x{100}\right)^2=0.05$, so $x=100(1-\sqrt{0.05})=77.6$.`],
    },
    {
      ask: [
        t`Three numbers are drawn evenly from $[0,1]$. Find the density and the mean of the largest.`,
      ],
      work: [
        t`$F(m)=m^3$, so $f(m)=3m^2$ and the mean is $\int_0^13m^3dm=\tfrac34$. In general the largest of $n$ has mean $\tfrac n{n+1}$.`,
      ],
    },
  ],
};

const change: Section = {
  id: 'change-of-variable',
  title: 'Functions of a continuous variable',
  plain:
    'If you stretch the line, the curve gets lower there. If you squeeze it, higher. That is the whole rule for how a density changes. Run backwards, it turns plain random numbers into any distribution you like.',
  sources: [{ id: 'pishro-nik', at: '4.1.3' }],
  blocks: [
    {
      kind: 'derive',
      id: 'density-change',
      title: 'How a density changes',
      steps: [
        {
          say: t`Let $Y=g(X)$ with $g$ increasing, and let $h$ be its inverse. Start with the CDF. It is always the safe way.`,
          tex: t`F_Y(y)=P(g(X)\le y)=P(X\le h(y))=F_X(h(y))`,
        },
        {
          say: 'Differentiate with the chain rule.',
          tex: t`f_Y(y)=f_X(h(y))\,h'(y)`,
          ask: {
            prompt: t`Differentiate $F_X(h(y))$ in $y$.`,
            options: [
              { tex: t`f_X(h(y))\,h'(y)` },
              {
                tex: t`f_X(h(y))`,
                no: t`You need the inner derivative. Without it the area under $f_Y$ would not be $1$.`,
              },
              {
                tex: t`f_X(y)\,h'(y)`,
                no: t`$f_X$ must be read at the $x$ that leads to $y$, which is $h(y)$.`,
              },
            ],
          },
        },
        {
          say: t`If $g$ is decreasing the slope is negative and the inequality turns, so the size of the slope is what counts.`,
          tex: t`f_Y(y)=f_X(h(y))\,|h'(y)|`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Change of variable',
      lines: [
        { tex: t`f_Y(y)=\sum_{x:\,g(x)=y}\frac{f_X(x)}{|g'(x)|}` },
        t`Add over every $x$ that leads to $y$. A steep $g$ spreads the chance thinly and lowers the density.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the square',
      ask: [t`$X$ is even on $[-1,1]$, so $f_X=\tfrac12$. Find the density of $Y=X^2$.`],
      work: [
        t`Two values lead to $y$: $\pm\sqrt y$, each with slope of size $2\sqrt y$.`,
        { tex: t`f_Y(y)=2\cdot\frac{1/2}{2\sqrt y}=\frac1{2\sqrt y},\qquad0<y\le1` },
        t`It is endlessly high at $0$, where the square is flat, and still has area $1$.`,
      ],
    },
    { kind: 'head', title: 'Making random numbers' },
    {
      kind: 'derive',
      id: 'inverse',
      title: 'Feed uniforms through the inverse CDF',
      steps: [
        {
          say: t`A computer gives you $U$, even on $[0,1]$. Set $X=F^{-1}(U)$ for a CDF $F$ that is continuous and strictly increasing.`,
          tex: t`P(X\le x)=P(F^{-1}(U)\le x)`,
        },
        {
          say: t`Apply $F$ on both sides.`,
          tex: t`=P(U\le F(x))=F(x)`,
          ask: {
            prompt: t`What is $P(U\le u)$ for $U$ even on $[0,1]$?`,
            options: [
              { tex: t`u` },
              { tex: t`1-u`, no: t`That is $P(U>u)$.` },
              { tex: t`1`, no: t`That is the density. The area up to $u$ is $u$.` },
            ],
          },
        },
        {
          say: t`So $X$ has exactly the CDF you asked for. For a wait with $F(x)=1-e^{-\lambda x}$:`,
          tex: t`X=-\frac{\ln(1-U)}\lambda`,
        },
      ],
    },
    { kind: 'widget', id: 'inverse' },
    {
      kind: 'text',
      lines: [
        t`Read the other way, $F(X)$ is always even on $[0,1]$. That gives a test of a risk model. If you claim $F$ for tomorrow’s return, then day after day $F(\text{return})$ should be spread evenly. If it crowds near $0$ and $1$, your tails are too thin. And in topic 3.6 it lets us separate how variables behave from how they are tied together.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$X$ has density $f$. Find the density of $aX+b$ with $a\ne0$.`],
      work: [{ tex: t`f_Y(y)=\frac1{|a|}\,f\!\left(\frac{y-b}a\right)` }],
    },
    {
      ask: [t`$U$ is even on $[0,1]$. Find the density of $-\ln U$.`],
      work: [
        t`$P(-\ln U>y)=P(U<e^{-y})=e^{-y}$. The density is $e^{-y}$ for $y>0$, an exponential wait.`,
      ],
    },
    {
      ask: [t`Write down how to make numbers with $F(x)=1-x^{-2}$, $x\ge1$, from uniforms.`],
      work: [
        t`Solve $u=1-x^{-2}$: $x=(1-u)^{-1/2}$. Since $1-U$ is even too, $U^{-1/2}$ does the same.`,
      ],
    },
    {
      ask: [
        t`A share falls or rises with $R$ even on $[-0.1,0.1]$. A put pays $\max(-100R-5,0)$. Find the chance that it pays and its mean payoff.`,
      ],
      work: [
        t`It pays when $R<-0.05$, chance $\tfrac14$. The mean is $\int_{-0.1}^{-0.05}(-100r-5)\,5\,dr=\tfrac12\cdot5\cdot0.05\cdot5=0.625$. The payoff rises in a straight line from $0$ to $5$ over that quarter, so it averages $2.5$ there.`,
      ],
    },
    {
      ask: [
        t`An angle $\Theta$ is even on $\left(-\tfrac\pi2,\tfrac\pi2\right)$. Find the density of $\tan\Theta$. What is its mean?`,
      ],
      work: [
        t`$h(y)=\arctan y$ and $h'(y)=\tfrac1{1+y^2}$, so $f(y)=\dfrac1{\pi(1+y^2)}$, the Cauchy distribution. $\int|y|f(y)\,dy$ is infinite, so it has no mean. The average of a million of them is as wild as one alone.`,
      ],
    },
  ],
};

const mixed: Section = {
  id: 'mixed',
  title: 'Lumps and curves together',
  plain:
    'An option is worth nothing with some solid chance, and otherwise lands anywhere above. Such a variable has both a lump and a curve. The CDF handles both without a fuss.',
  sources: [{ id: 'pishro-nik', at: '4.3.1, 4.3.2' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Let $S$ be a share price with density $f$, and $C=\max(S-K,0)$. Then $P(C=0)=P(S\le K)$ is a real chance, a lump. Above zero $C$ has the density $f(K+c)$. It is neither discrete nor continuous.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Mixed variable',
      lines: [
        t`Its CDF has jumps at some points $a_i$, of height $p_i$, and in between it climbs with slope $f_c$. The jumps and the area add to one, and`,
        { tex: t`\E[g(X)]=\sum_ig(a_i)\,p_i+\int g(x)\,f_c(x)\,dx` },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a call on an even price',
      ask: [
        t`$S$ is even on $[80,120]$ and $K=105$. Describe $C=\max(S-105,0)$ and find its mean and its variance.`,
      ],
      work: [
        t`A lump at $0$ of $\tfrac{25}{40}=0.625$. Then density $\tfrac1{40}$ on $(0,15)$.`,
        { tex: t`\E C=\int_0^{15}\frac c{40}\,dc=\frac{225}{80}\approx2.81` },
        { tex: t`\E[C^2]=\frac{15^3}{120}=28.125,\qquad\operatorname{Var}C\approx20.2` },
        t`So $\sigma\approx4.5$, larger than the mean. Options are like that.`,
      ],
    },
    { kind: 'widget', id: 'payoff-lump' },
    { kind: 'head', title: 'Prices hidden in option prices' },
    {
      kind: 'derive',
      id: 'breeden',
      title: 'Read a density off the strikes',
      steps: [
        {
          say: t`Take the mean payoff as a function of the strike.`,
          tex: t`C(K)=\int_K^\infty(s-K)\,f(s)\,ds`,
        },
        {
          say: t`Differentiate in $K$. The payoff is zero at the lower limit, so only the inside changes.`,
          tex: t`C'(K)=-\int_K^\infty f(s)\,ds=-P(S>K)`,
          ask: {
            prompt: t`What is $C'(K)$?`,
            options: [
              { tex: t`-P(S>K)` },
              {
                tex: t`-f(K)`,
                no: t`The boundary term is $(K-K)f(K)=0$. What is left is the derivative of $s-K$ under the integral.`,
              },
              {
                tex: t`P(S>K)`,
                no: 'A higher strike makes a call worth less, so the slope is negative.',
              },
            ],
          },
        },
        {
          say: 'Differentiate again.',
          tex: t`C''(K)=f(K)`,
        },
        {
          say: 'So if you know call prices at every strike, the curve bends exactly as much as the density is high. Three neighbouring strikes give a good estimate.',
          tex: t`f(K)\approx\frac{C(K-h)-2C(K)+C(K+h)}{h^2}`,
          why: t`That top line is a trade: buy one call at $K-h$, sell two at $K$, buy one at $K+h$. It is called a butterfly, and it pays only if the price ends near $K$. Its price is, up to interest, the market’s chance for that.`,
        },
      ],
    },
    {
      kind: 'care',
      title: 'Whose chances?',
      lines: [
        t`These are the chances that make option prices come out as averages, called risk-neutral. They are not a forecast. Topic 10.5 explains the difference, and the interest factor we left out here.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A wait $T$ has $P(T>x)=e^{-x}$ but you leave after $2$ minutes. Describe $W=\min(T,2)$ and find its mean.`,
      ],
      work: [
        t`Density $e^{-x}$ on $(0,2)$ and a lump of $e^{-2}=0.135$ at $2$. Mean: $\int_0^2P(W>x)\,dx=1-e^{-2}=0.865$.`,
      ],
    },
    {
      ask: [
        t`An insurer pays nothing below a loss of $10$ and the excess above it. The loss is even on $[0,50]$. Find the mean payment, and the mean payment given that there is one.`,
      ],
      work: [t`$\int_0^{40}\tfrac x{50}dx=16$. Given a payment (chance $0.8$): $20$.`],
    },
    {
      ask: [
        t`Calls at strikes $95$, $100$ and $105$ cost $8.1$, $5.0$ and $2.8$. With no interest, estimate the density at $100$ and the chance of ending between $97.5$ and $102.5$.`,
      ],
      work: [t`$\dfrac{8.1-10+2.8}{25}=0.036$ per rupee. Times $5$: about $18\%$.`],
    },
    {
      ask: [t`Someone quotes calls at $95$, $100$, $105$ as $8$, $6$, $3.5$. What is wrong?`],
      work: [
        t`$8-12+3.5=-0.5$. The density would be negative. Sell two calls at $100$ and buy one on each side: you are paid $0.5$ now and can never lose. Convexity in the strike is not a matter of taste.`,
      ],
    },
    {
      ask: [
        t`$X$ is $0$ with chance $\tfrac12$, and otherwise even on $[0,1]$. Write its CDF and find its variance.`,
      ],
      work: [
        t`$F(x)=\tfrac12+\tfrac x2$ on $[0,1]$, with a jump of $\tfrac12$ at $0$. $\E X=\tfrac14$, $\E[X^2]=\tfrac16$, variance $\tfrac16-\tfrac1{16}=\tfrac5{48}\approx0.104$.`,
      ],
    },
  ],
};

export const CONTINUOUS: readonly Section[] = [density, change, mixed];
