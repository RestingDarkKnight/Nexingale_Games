/** 3.5 Generating functions: one function that holds every moment, and one that always exists. */
import type { Section } from '../../course/types';

const t = String.raw;

const mgf: Section = {
  id: 'moment-generating',
  title: 'One function for every moment',
  plain:
    'Pack a whole distribution into a single function. Its slopes at zero are the averages of X, X squared, X cubed and so on. Adding independent variables turns into multiplying their functions, which is far easier.',
  sources: [{ id: 'pishro-nik', at: '6.1.3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Moment generating function',
      lines: [
        { tex: t`M_X(s)=\E\big[e^{sX}\big]` },
        t`It is useful if it is finite for all $s$ in some interval around $0$. Then $M_X$ determines the distribution completely.`,
      ],
    },
    {
      kind: 'derive',
      id: 'moments',
      title: 'Why it makes moments',
      steps: [
        {
          say: 'Write the exponential as its series and take means term by term.',
          tex: t`M_X(s)=1+s\,\E X+\frac{s^2}{2!}\E[X^2]+\frac{s^3}{3!}\E[X^3]+\cdots`,
        },
        {
          say: t`Differentiate $k$ times and put $s=0$. Only one term is left.`,
          tex: t`M_X^{(k)}(0)=\E[X^k]`,
          ask: {
            prompt: t`What is $M_X''(0)$?`,
            options: [
              { tex: t`\E[X^2]` },
              {
                tex: t`\operatorname{Var}X`,
                no: t`That is the second derivative of $\ln M_X$ at zero. Here you get the plain second moment.`,
              },
              {
                tex: t`\tfrac12\E[X^2]`,
                no: t`The $2!$ cancels when you differentiate $s^2$ twice.`,
              },
            ],
          },
        },
        {
          say: t`If $X$ and $Y$ are independent, the mean of the product splits.`,
          tex: t`M_{X+Y}(s)=\E[e^{sX}e^{sY}]=M_X(s)\,M_Y(s)`,
        },
      ],
    },
    {
      kind: 'table',
      head: ['Distribution', t`$M(s)$`],
      rows: [
        [t`Bernoulli($p$)`, t`$1-p+pe^s$`],
        [t`Binomial($n,p$)`, t`$(1-p+pe^s)^n$`],
        [t`Poisson($\lambda$)`, t`$e^{\lambda(e^s-1)}$`],
        [t`Exponential($\lambda$)`, t`$\dfrac\lambda{\lambda-s}$ for $s<\lambda$`],
        [t`Normal($\mu,\sigma^2$)`, t`$e^{\mu s+\sigma^2s^2/2}$`],
      ],
    },
    {
      kind: 'example',
      title: 'Example: read off the sums',
      ask: [
        t`Show in one line that independent Poissons add to a Poisson, and independent normals to a normal.`,
      ],
      work: [
        { tex: t`e^{\lambda(e^s-1)}e^{\mu(e^s-1)}=e^{(\lambda+\mu)(e^s-1)}` },
        {
          tex: t`e^{\mu_1s+\sigma_1^2s^2/2}\,e^{\mu_2s+\sigma_2^2s^2/2}=e^{(\mu_1+\mu_2)s+(\sigma_1^2+\sigma_2^2)s^2/2}`,
        },
        'Each product is a function we recognise, and the function fixes the distribution. In topic 2.1 the same result would take a page of convolution.',
      ],
    },
    {
      kind: 'definition',
      term: 'Cumulants, skew and kurtosis',
      lines: [
        t`The derivatives of $\ln M_X$ at $0$ are the cumulants $\kappa_1=\mu$, $\kappa_2=\sigma^2$, $\kappa_3$, $\kappa_4,\dots$ For independent sums they all add. Skewness is $\kappa_3/\sigma^3$ and excess kurtosis is $\kappa_4/\sigma^4$. For a normal both are zero.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: how fast does the bell appear?',
      ask: [
        t`Daily returns are independent with excess kurtosis $6$. What is it for monthly returns, over $21$ days?`,
      ],
      work: [
        t`$\kappa_4$ grows like $n$ and $\sigma^4$ like $n^2$, so it falls to $\tfrac6{21}=0.29$. Skewness falls more slowly, like $\tfrac1{\sqrt n}$. In real data monthly returns stay further from a bell than this, because volatility comes in spells.`,
      ],
    },
    { kind: 'widget', id: 'cumulants' },
  ],
  problems: [
    {
      ask: [t`Find the mean and variance of an exponential from its generating function.`],
      work: [
        t`$\ln M=\ln\lambda-\ln(\lambda-s)$. First derivative $\tfrac1{\lambda-s}\to\tfrac1\lambda$. Second $\tfrac1{(\lambda-s)^2}\to\tfrac1{\lambda^2}$.`,
      ],
    },
    {
      ask: [t`Derive the generating function of a Poisson.`],
      work: [
        {
          tex: t`\sum_{k\ge0}e^{sk}e^{-\lambda}\frac{\lambda^k}{k!}=e^{-\lambda}e^{\lambda e^s}=e^{\lambda(e^s-1)}`,
        },
      ],
    },
    {
      ask: [t`Show that $(1-p+pe^s)^n$ with $p=\lambda/n$ tends to the Poisson one.`],
      work: [
        t`$\left(1+\tfrac{\lambda(e^s-1)}n\right)^n\to e^{\lambda(e^s-1)}$. The limit of topic 2.3 in one line.`,
      ],
    },
    {
      ask: [
        t`A share’s log return is $N(m,s^2)$. Use $M$ to write down $\E[S_T]$ and $\E[S_T^2]$.`,
      ],
      work: [
        t`$S_0M(1)=S_0e^{m+s^2/2}$ and $S_0^2M(2)=S_0^2e^{2m+2s^2}$. The lognormal has all its moments. Yet its own generating function is infinite for every $s>0$.`,
      ],
    },
    {
      ask: [t`$S=X_1+\dots+X_N$ with $N\sim$ Poisson($\lambda$), all independent. Find $M_S$.`],
      work: [
        t`Given $N$ it is $M_X(s)^N$. Average over $N$: $M_S(s)=e^{\lambda(M_X(s)-1)}$. This compound Poisson is the jump part of the models in topic 13.1.`,
      ],
    },
  ],
};

const characteristic: Section = {
  id: 'characteristic',
  title: 'The one that always exists',
  plain:
    'Fat tails break the last idea, because its averages become infinite. Use waves in place of exponentials and nothing ever blows up. This version also runs backwards: from the function you can compute any probability, and later any option price.',
  sources: [
    { id: 'pishro-nik', at: '6.1.4' },
    { id: 'manjunath', at: 'appendix' },
    { id: 'oosterlee', at: 'ch. 6' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Characteristic function',
      lines: [
        { tex: t`\phi_X(u)=\E\big[e^{iuX}\big]=\E[\cos uX]+i\,\E[\sin uX]` },
        t`Since $|e^{iuX}|=1$ it exists for every $X$ and every real $u$, and $|\phi_X(u)|\le1=\phi_X(0)$.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Read it as a question: wrap the line round a circle, once for every length $2\pi/u$, and put the distribution on it. $\phi_X(u)$ is the balance point. If the mass is spread evenly round the circle, the point is at the centre and $\phi=0$. If it is bunched up, the point is near the edge.`,
      ],
    },
    { kind: 'widget', id: 'wrap' },
    {
      kind: 'result',
      title: 'Rules',
      lines: [
        t`Independent sums multiply: $\phi_{X+Y}=\phi_X\phi_Y$. Scaling: $\phi_{aX+b}(u)=e^{iub}\phi_X(au)$. If $\E[X^2]$ is finite, $\phi_X(u)\approx1+iu\,\E X-\tfrac{u^2}2\E[X^2]$ for small $u$.`,
        t`Normal: $e^{i\mu u-\sigma^2u^2/2}$. Cauchy: $e^{-|u|}$. The sharp corner at $u=0$ is how a distribution without a mean shows itself.`,
      ],
    },
    {
      kind: 'derive',
      id: 'invert',
      title: 'Run it backwards',
      steps: [
        {
          say: t`Suppose $X$ takes whole numbers only. Then $\phi$ is a sum of waves.`,
          tex: t`\phi(u)=\sum_kp_k\,e^{iuk}`,
        },
        {
          say: t`To pick out $p_m$, multiply by $e^{-ium}$ and average over one turn. Every other wave averages to zero.`,
          tex: t`\frac1{2\pi}\int_{-\pi}^\pi e^{iu(k-m)}\,du=\begin{cases}1&k=m\\0&k\ne m\end{cases}`,
          ask: {
            prompt: t`What is the average of $e^{iun}$ over a full turn, for a whole number $n\ne0$?`,
            options: [
              { tex: t`0` },
              { tex: t`1`, no: t`Only for $n=0$, when the wave does not turn at all.` },
              {
                tex: t`\tfrac1n`,
                no: 'It goes round a whole number of times, so everything cancels.',
              },
            ],
          },
        },
        { say: 'So', tex: t`p_m=\frac1{2\pi}\int_{-\pi}^\pi e^{-ium}\,\phi(u)\,du` },
        {
          say: t`For a density the same idea works with the integral over the whole line.`,
          tex: t`f(x)=\frac1{2\pi}\int_{-\infty}^\infty e^{-iux}\,\phi(u)\,du`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Two things follow. Different distributions have different characteristic functions. And if $\phi_n(u)\to\phi(u)$ for every $u$, with $\phi$ continuous at zero, the distributions converge as well. That is the engine in the proof of the central limit theorem, topic 4.4.`,
        t`It also matters in practice. For many models beyond Black–Scholes nobody can write down the density of the price, but $\phi$ has a formula. Topic 13.3 gets option prices straight from it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: averaging does not help a Cauchy',
      ask: [t`$X_1,\dots,X_n$ are independent Cauchy. What is the distribution of their average?`],
      work: [
        { tex: t`\phi_{\bar X}(u)=\left(e^{-|u/n|}\right)^n=e^{-|u|}` },
        'Exactly the same Cauchy. The average of a million is no better than one. If your data are like this, a longer history is no help at all.',
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find $\phi$ for a fair $\pm1$ step and for the sum of $n$ of them.`],
      work: [t`$\tfrac12(e^{iu}+e^{-iu})=\cos u$, so $\cos^nu$.`],
    },
    {
      ask: [
        t`Use the inversion formula to find the chance that a walk of $2$ steps of $\pm1$ is back at $0$.`,
      ],
      work: [t`$\tfrac1{2\pi}\int_{-\pi}^\pi\cos^2u\,du=\tfrac12$. Correct.`],
    },
    {
      ask: [t`When is $\phi_X$ real for every $u$?`],
      work: [
        t`When $\E[\sin uX]=0$ for all $u$, which is the case exactly when $X$ and $-X$ have the same distribution.`,
      ],
    },
    {
      ask: [t`Find $\phi$ for a uniform on $[-1,1]$, and for the sum of two such.`],
      work: [
        t`$\tfrac12\int_{-1}^1\cos ux\,dx=\tfrac{\sin u}u$. The sum has $\left(\tfrac{\sin u}u\right)^2$, which belongs to the triangle density on $[-2,2]$.`,
      ],
    },
    {
      ask: [t`$X$ has mean $0$ and variance $1$. Show that $\phi_X(u/\sqrt n)^n\to e^{-u^2/2}$.`],
      work: [
        t`$\phi_X(u/\sqrt n)\approx1-\tfrac{u^2}{2n}$, and $\left(1-\tfrac{u^2}{2n}\right)^n\to e^{-u^2/2}$. You have just proved the central limit theorem, apart from some care with the error term.`,
      ],
    },
  ],
};

export const GENERATING: readonly Section[] = [mgf, characteristic];
