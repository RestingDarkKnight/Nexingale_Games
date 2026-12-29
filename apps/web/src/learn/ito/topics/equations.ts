/** 8.5 Stochastic differential equations and 8.6 Girsanov's theorem. */
import type { Section } from '../../course/types';

const t = String.raw;

const sdes: Section = {
  id: 'sdes',
  title: 'Three equations that run finance',
  plain:
    'An equation with a random push describes how something moves over the next instant. Three of them do most of the work: one for shares, one for things that return to a mean, and one that also stays positive.',
  sources: [
    { id: 'evans', at: 'ch. 5' },
    { id: 'oosterlee', at: 'ch. 2' },
    { id: 'shreve-2', at: '4.4' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Stochastic differential equation',
      lines: [
        { tex: t`dX_t=\mu(t,X_t)\,dt+\sigma(t,X_t)\,dW_t,\qquad X_0=x` },
        t`It is short for $X_t=x+\int_0^t\mu\,ds+\int_0^t\sigma\,dW$. If $\mu$ and $\sigma$ have bounded slopes in $x$ and grow at most linearly, there is exactly one solution.`,
      ],
    },
    {
      kind: 'result',
      title: 'Geometric Brownian motion: shares',
      lines: [
        {
          tex: t`dS=\mu S\,dt+\sigma S\,dW\quad\Rightarrow\quad S_t=S_0\,e^{(\mu-\sigma^2/2)t+\sigma W_t}`,
        },
        t`Always positive. $\E S_t=S_0e^{\mu t}$, median $S_0e^{(\mu-\sigma^2/2)t}$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'ou',
      title: 'Ornstein–Uhlenbeck: a spring with noise',
      steps: [
        {
          say: t`The pull back to the mean $\theta$ grows with the distance.`,
          tex: t`dX=\kappa(\theta-X)\,dt+\sigma\,dW`,
        },
        {
          say: t`Let $Y=X-\theta$, so $dY=-\kappa Y\,dt+\sigma\,dW$. Multiply by the factor that removes the drift.`,
          tex: t`d\big(e^{\kappa t}Y\big)=\sigma e^{\kappa t}\,dW`,
          ask: {
            prompt: 'By what do you multiply?',
            options: [
              { tex: t`e^{\kappa t}` },
              { tex: t`e^{-\kappa t}`, no: t`Then the drift doubles to $-2\kappa$.` },
              { tex: t`\kappa t`, no: 'The product rule would leave terms over.' },
            ],
          },
        },
        {
          say: 'Integrate, and divide by the factor.',
          tex: t`X_t=\theta+(X_0-\theta)e^{-\kappa t}+\sigma\int_0^te^{-\kappa(t-s)}\,dW_s`,
        },
        {
          say: 'The integral is normal. Its variance comes from the isometry.',
          tex: t`\operatorname{Var} X_t=\sigma^2\int_0^te^{-2\kappa(t-s)}ds=\frac{\sigma^2}{2\kappa}\big(1-e^{-2\kappa t}\big)`,
        },
        {
          say: t`For large $t$ it settles down to a fixed law. Seen at steps of $\Delta t$ it is exactly the AR(1) process of topic 5.7 with $\phi=e^{-\kappa\Delta t}$.`,
          tex: t`X_\infty\sim N\Big(\theta,\frac{\sigma^2}{2\kappa}\Big),\qquad\text{half-life}=\frac{\ln2}\kappa`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'CIR: a spring that stays positive',
      lines: [
        { tex: t`dv=\kappa(\theta-v)\,dt+\xi\sqrt v\,dW` },
        t`Named after Cox, Ingersoll and Ross. The noise fades as $v$ nears zero. If $2\kappa\theta\ge\xi^2$ (the Feller condition), $v$ never reaches zero. The mean is the same as for Ornstein–Uhlenbeck, and the long-run variance is $\tfrac{\theta\xi^2}{2\kappa}$. The long-run law is a gamma law. It is the variance in Heston’s model, topic 13.2.`,
      ],
    },
    { kind: 'widget', id: 'three' },
    {
      kind: 'example',
      title: 'Example: on the desk, a spread that comes back',
      ask: [
        t`A spread between two shares follows Ornstein–Uhlenbeck with a half-life of $10$ days. Over one day it moves by about ₹1. It is now ₹5 above its mean. What do you expect in $20$ days, and with what uncertainty?`,
      ],
      work: [
        t`$\kappa=\tfrac{\ln2}{10}=0.0693$. Two half-lives: $5\times\tfrac14=1.25$. Variance: $\tfrac{1}{0.1386}(1-\tfrac1{16})=6.76$, deviation ₹2.60. Expected gain ₹3.75 against a deviation of ₹2.60. Good, if the spring is real. A fund learns that it was not when the spread keeps going.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: will the variance reach zero?',
      ask: [
        t`Fits to index options often give $\kappa=2$, $\theta=0.04$, $\xi=0.6$. Check the Feller condition.`,
      ],
      work: [
        t`$2\kappa\theta=0.16$ and $\xi^2=0.36$. It fails, so the variance does touch zero. A simulation must handle that, or it takes the root of a negative number.`,
      ],
    },
    {
      kind: 'derive',
      id: 'euler',
      title: 'When there is no formula: small steps',
      steps: [
        {
          say: 'Euler’s scheme treats the coefficients as constant over one step.',
          tex: t`X_{t+h}\approx X_t+\mu(X_t)\,h+\sigma(X_t)\sqrt h\,Z`,
        },
        {
          say: t`The largest thing left out is the change of $\sigma$ within the step. Milstein adds it.`,
          tex: t`+\tfrac12\sigma\sigma'(X_t)\,h\,(Z^2-1)`,
          why: t`$\int_t^{t+h}(W_s-W_t)\,dW_s=\tfrac12h(Z^2-1)$: the first integral again.`,
        },
        {
          say: t`A path from Euler is off by about $\sqrt h$, one from Milstein by about $h$. Prices, which are means, are off by about $h$ in both.`,
          tex: t`\text{path: }O(\sqrt h)\text{ and }O(h),\qquad\text{price: }O(h)`,
          ask: {
            prompt: 'You price a European option with Euler and halve the step. The bias is…',
            options: [
              { tex: t`\text{halved}` },
              {
                tex: t`\text{divided by }\sqrt2`,
                no: 'That is the error of single paths. A price is a mean.',
              },
              { tex: t`\text{unchanged}`, no: 'It goes to zero with the step.' },
            ],
          },
        },
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Interest follows Ornstein–Uhlenbeck with $\kappa=0.5$, $\theta=6\%$, $\sigma=1\%$. It is now $4\%$. Find mean and deviation in two years.`,
      ],
      work: [t`$6-2e^{-1}=5.26\%$. Variance $\tfrac{1}{1}(1-e^{-2})=0.865$, deviation $0.93\%$.`],
    },
    {
      ask: [
        t`With which chance is a rate from Ornstein–Uhlenbeck negative in the long run, if $\theta=2\%$, $\sigma=1\%$, $\kappa=0.25$?`,
      ],
      work: [t`Deviation $\tfrac{1}{\sqrt{0.5}}=1.41\%$, so $N(-1.41)=7.9\%$.`],
    },
    {
      ask: [t`Solve $dX=X\,dW$ and $dX=\tfrac12X\,dt+X\,dW$, both from $1$.`],
      work: [t`$e^{W_t-t/2}$ and $e^{W_t}$. Check with Itô.`],
    },
    {
      ask: [t`Find $\E v_t$ in the CIR model.`],
      work: [
        t`The $dW$ part has mean zero, so $m'=\kappa(\theta-m)$ and $m=\theta+(v_0-\theta)e^{-\kappa t}$.`,
      ],
    },
    {
      ask: [
        t`Euler for geometric Brownian motion multiplies by $1+\mu h+\sigma\sqrt hZ$. Can the price become negative? What would you do?`,
      ],
      work: [
        t`Yes, for a very negative $Z$. Simulate $\ln S$ instead: its coefficients are constant, so Euler is exact.`,
      ],
    },
  ],
};

const girsanov: Section = {
  id: 'girsanov',
  title: 'Girsanov: change the drift, keep the path',
  plain:
    'Reweight the paths and the drift changes, while the volatility stays. With the right weights every share grows at the interest rate, and every price is a mean. This is the theorem behind “risk-neutral”.',
  sources: [
    { id: 'shreve-2', at: '5.2' },
    { id: 'oosterlee', at: '7.2' },
  ],
  blocks: [
    {
      kind: 'result',
      title: 'Girsanov’s theorem',
      lines: [
        t`Let $\theta_t$ be adapted and`,
        { tex: t`Z_T=\exp\Big(-\int_0^T\theta\,dW-\tfrac12\int_0^T\theta^2\,dt\Big)` },
        t`If $\E Z_T=1$, then under $\tilde P(A)=\E[Z_T\mathbf1_A]$ the process $\tilde W_t=W_t+\int_0^t\theta\,ds$ is a Brownian motion.`,
        t`A condition that is enough: $\E\,e^{\frac12\int\theta^2dt}$ is finite (Novikov).`,
      ],
    },
    {
      kind: 'derive',
      id: 'girsanov-proof',
      title: 'Why it is true, for constant θ',
      steps: [
        {
          say: t`$Z_t=e^{-\theta W_t-\theta^2t/2}$ is a martingale with mean $1$. To know a law, it is enough to know $\tilde{\E}e^{u(\tilde W_t-\tilde W_s)}$, given what is known at $s$.`,
          tex: t`\tilde{\E}_s[Y]=\E_s\!\left[\frac{Z_t}{Z_s}\,Y\right]`,
        },
        {
          say: t`Put $D=W_t-W_s$ and $h=t-s$. Then $\tilde W_t-\tilde W_s=D+\theta h$.`,
          tex: t`\E\big[e^{-\theta D-\theta^2h/2}\,e^{u(D+\theta h)}\big]`,
        },
        {
          say: t`Use $\E e^{(u-\theta)D}=e^{(u-\theta)^2h/2}$ and collect the exponents.`,
          tex: t`\tfrac12(u-\theta)^2-\tfrac12\theta^2+u\theta=\tfrac12u^2`,
          ask: {
            prompt: 'What is left of the three terms?',
            options: [
              { tex: t`\tfrac12u^2` },
              {
                tex: t`\tfrac12u^2-u\theta`,
                no: t`The $-u\theta$ from the square cancels the $+u\theta$.`,
              },
              { tex: t`\tfrac12(u-\theta)^2`, no: 'The other two terms count too.' },
            ],
          },
        },
        {
          say: t`$e^{u^2h/2}$ is the law $N(0,h)$, and it does not depend on what is known at $s$: independent normal steps.`,
          tex: t`\tilde W\text{ is a Brownian motion under }\tilde P`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: from the real world to the pricing world',
      ask: [t`$dS=\mu S\,dt+\sigma S\,dW$. Which $\theta$ makes $e^{-rt}S$ a martingale?`],
      work: [
        t`Put $dW=d\tilde W-\theta\,dt$: $dS=(\mu-\sigma\theta)S\,dt+\sigma S\,d\tilde W$. We need $\mu-\sigma\theta=r$, so $\theta=\tfrac{\mu-r}\sigma$, the Sharpe ratio of the share. Under $\tilde P$, $dS=rS\,dt+\sigma S\,d\tilde W$.`,
        t`The real drift $\mu$ has gone. Two people who disagree about it still agree on the price of the option.`,
      ],
    },
    { kind: 'widget', id: 'weights' },
    {
      kind: 'derive',
      id: 'max-drift',
      title: 'The maximum of a walk with drift',
      steps: [
        {
          say: t`We want $P(\max_{s\le T}X_s\ge a)$ for $X_t=\mu t+W_t$. Under $\tilde P$ with $\theta=\mu$, $X$ has no drift. Go back with the weight $\tfrac1Z$, written with $X$:`,
          tex: t`\frac1{Z_T}=e^{\mu W_T+\mu^2T/2}=e^{\mu X_T-\mu^2T/2}`,
        },
        {
          say: t`Paths that touch $a$ and end at $x<a$ are, without drift, as likely as paths that end at $2a-x$.`,
          tex: t`P(\text{touch},X_T<a)=\int_{-\infty}^ae^{\mu x-\mu^2T/2}\,\frac{e^{-(2a-x)^2/2T}}{\sqrt{2\pi T}}\,dx`,
        },
        {
          say: t`Put $y=2a-x$ and complete the square: the integrand becomes a normal density with mean $-\mu T$ times a constant.`,
          tex: t`=e^{2\mu a}\,P\big(N(-\mu T,T)>a\big)=e^{2\mu a}\,N\!\Big(\frac{-a-\mu T}{\sqrt T}\Big)`,
          ask: {
            prompt: 'Which constant comes out?',
            options: [
              { tex: t`e^{2\mu a}` },
              { tex: t`e^{\mu a}`, no: t`$e^{\mu x}=e^{\mu(2a-y)}$.` },
              { tex: t`e^{-2\mu a}`, no: 'With an upward drift the chance to touch must rise.' },
            ],
          },
        },
        {
          say: t`Add the paths that end above $a$. This is the formula of topic 8.1, and the root of every barrier price in topic 13.4.`,
          tex: t`P=N\!\Big(\frac{\mu T-a}{\sqrt T}\Big)+e^{2\mu a}N\!\Big(\frac{-a-\mu T}{\sqrt T}\Big)`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: counting in shares',
      ask: [
        t`Use the share itself as the unit. What is its drift under that measure, and what is $N(d_1)$?`,
      ],
      work: [
        t`The weight is $\tfrac{S_T}{S_0e^{rT}}=e^{\sigma\tilde W_T-\sigma^2T/2}$, so $\theta=-\sigma$ and the drift becomes $r+\sigma^2$. Then $N(d_1)$ is the chance that the call ends in the money under this measure, and $N(d_2)$ the same with cash as the unit:`,
        { tex: t`C=S_0\,P^S(S_T>K)-Ke^{-rT}\,\tilde P(S_T>K)` },
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A share has $\mu=14\%$, $r=6\%$, $\sigma=25\%$. Find $\theta$, and the weight $Z_1$ of a year in which $W_1=1$.`,
      ],
      work: [t`$\theta=0.32$ and $Z=e^{-0.32-0.0512}=0.69$. A good year counts for less.`],
    },
    {
      ask: [t`Can Girsanov change the volatility from $20\%$ to $30\%$?`],
      work: [
        t`No. The quadratic variation is a property of the path, and equivalent measures agree on which paths are possible.`,
      ],
    },
    {
      ask: [
        t`Two shares are driven by the same $W$, with $\mu_1=10\%,\sigma_1=20\%$ and $\mu_2=12\%,\sigma_2=40\%$. Rates are $5\%$. Is there one $\theta$ for both?`,
      ],
      work: [
        t`$0.25$ against $0.175$: no. Then there is free money: buy two units’ worth of the first, sell one of the second. The noise cancels and $2(10)-12-5=3\%$ is left.`,
      ],
    },
    {
      ask: [t`Find $\E[W_T\,e^{\sigma W_T-\sigma^2T/2}]$ without an integral.`],
      work: [
        t`It is the mean of $W_T$ under the measure where $W$ has drift $\sigma$: $\sigma T$.`,
      ],
    },
    {
      ask: [
        t`In simulation you want $P(W_1>4)$. Which drift do you add, and what do you do with each path?`,
      ],
      work: [t`Add drift $4$: simulate $X=4+Z$. Average $e^{-4X+8}$ over the paths with $X>4$.`],
    },
  ],
};

export const EQUATIONS: readonly Section[] = [sdes];
export const GIRSANOV: readonly Section[] = [girsanov];
