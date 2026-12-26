/** 8.7 Feynman-Kac, 8.8 the heat equation and 8.9 the Kolmogorov equations. */
import type { Section } from '../../course/types';

const t = String.raw;

const feynman: Section = {
  id: 'feynman-kac',
  title: 'A mean is an equation',
  plain:
    'There are two ways to price an option: average over random paths, or solve an equation on a grid. Feynman and Kac showed that they are the same thing. You may pick whichever is easier.',
  sources: [
    { id: 'shreve-2', at: '6.4' },
    { id: 'evans', at: 'ch. 6' },
    { id: 'oosterlee', at: '3.2' },
  ],
  blocks: [
    {
      kind: 'result',
      title: 'The Feynman–Kac formula',
      lines: [
        t`Let $dX=\mu(X)\,dt+\sigma(X)\,dW$ and`,
        { tex: t`u(t,x)=\E\big[e^{-r(T-t)}g(X_T)\mid X_t=x\big]` },
        'Then u solves',
        { tex: t`u_t+\mu u_x+\tfrac12\sigma^2u_{xx}-ru=0,\qquad u(T,x)=g(x)` },
        'And a solution of the equation that does not grow too fast is this mean.',
      ],
    },
    {
      kind: 'derive',
      id: 'fk',
      title: 'Both directions with one idea',
      steps: [
        {
          say: t`The discounted value $M_t=e^{-rt}u(t,X_t)$ is a forecast of one fixed thing, $e^{-rT}g(X_T)$.`,
          tex: t`M_t=\E\big[e^{-rT}g(X_T)\mid\mathcal F_t\big]`,
        },
        {
          say: 'By the tower rule such a forecast is a martingale: it has no drift. Find its drift with Itô.',
          tex: t`e^{rt}dM=\big(u_t+\mu u_x+\tfrac12\sigma^2u_{xx}-ru\big)dt+\sigma u_x\,dW`,
          ask: {
            prompt: t`Where does $-ru$ come from?`,
            options: [
              { tex: t`\text{The slope of }e^{-rt}` },
              { tex: t`\text{The drift of }X`, no: t`That gives $\mu u_x$.` },
              { tex: t`(dX)^2`, no: t`That gives $\tfrac12\sigma^2u_{xx}$.` },
            ],
          },
        },
        {
          say: 'No drift means that the bracket is zero, everywhere. That is the equation.',
          tex: t`u_t+\mu u_x+\tfrac12\sigma^2u_{xx}=ru`,
        },
        {
          say: t`Backwards: if $u$ solves the equation, $M$ has no drift. So today’s value is the mean of the final one.`,
          tex: t`u(0,x)=M_0=\E M_T=\E\big[e^{-rT}g(X_T)\big]`,
          why: t`One must check that the $dW$ part is a true martingale. That is what “does not grow too fast” is for.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: solve an equation by averaging',
      ask: [t`Solve $u_t+\tfrac12u_{xx}=0$ with $u(T,x)=x^2$, then with $u(T,x)=e^{ax}$.`],
      work: [
        t`$u=\E[(x+W_{T-t})^2]=x^2+(T-t)$. And $\E e^{a(x+W_{T-t})}=e^{ax+a^2(T-t)/2}$. Check both by differentiating.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: Black–Scholes, once more',
      ask: [t`Which $\mu$, $\sigma$ and $g$ give the Black–Scholes equation?`],
      work: [
        t`$\mu(x)=rx$, $\sigma(x)=\sigma x$, $g=(x-K)^+$: $u_t+rxu_x+\tfrac12\sigma^2x^2u_{xx}=ru$. So the hedging argument (an equation) and the fair-odds argument (a mean) give the same price.`,
      ],
    },
    { kind: 'widget', id: 'two-ways' },
    {
      kind: 'example',
      title: 'Example: on the desk, how long until the stop?',
      ask: [
        t`A spread moves like $\sigma W$ from $x$ between a stop at $0$ and a target at $b$. Find the mean time $m(x)$ until one is hit.`,
      ],
      work: [
        t`A running cost of one per unit of time gives $\tfrac12\sigma^2m''=-1$ with $m(0)=m(b)=0$. So $m(x)=\tfrac{x(b-x)}{\sigma^2}$. With $\sigma=2$ a day and both limits $10$ away: $\tfrac{100}4=25$ days. It is the walk of topic 6.1, in the limit.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Which one to use? In one or two dimensions the grid is faster and gives all the greeks at once. It also handles early exercise. For a basket of ten shares a grid of $100$ points each way has $100^{10}$ nodes. Averaging does not care: its error is $\tfrac{c}{\sqrt N}$ in every dimension.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Solve $u_t+\tfrac12u_{xx}=0$, $u(T,x)=\mathbf1_{x>0}$.`],
      work: [t`$P(x+W_{T-t}>0)=N\big(\tfrac{x}{\sqrt{T-t}}\big)$.`],
    },
    {
      ask: [t`Solve $u_t+\mu u_x+\tfrac12\sigma^2u_{xx}=0$, $u(T,x)=x$.`],
      work: [t`$u=x+\mu(T-t)$.`],
    },
    {
      ask: [
        t`Write the equation for $\E\big[e^{-\int_t^TX\,ds}\big]$ when $X$ is an Ornstein–Uhlenbeck interest rate.`,
      ],
      work: [
        t`The rate is now $x$ itself: $u_t+\kappa(\theta-x)u_x+\tfrac12\sigma^2u_{xx}=xu$, $u(T,x)=1$. This is the bond price of Vasicek’s model, topic 13.7.`,
      ],
    },
    {
      ask: [
        t`Which equation has $V(x)=\E\int_0^\infty e^{-rs}f(X_s)\,ds$ as its solution (nothing depends on $t$)?`,
      ],
      work: [t`$\mu V'+\tfrac12\sigma^2V''-rV+f=0$. Market-making models have this form.`],
    },
    {
      ask: [t`Find the chance $p(x)$ that $dX=\mu\,dt+\sigma\,dW$ hits $b$ before $0$.`],
      work: [
        t`$p(X_t)$ is a martingale: $\mu p'+\tfrac12\sigma^2p''=0$, $p(0)=0$, $p(b)=1$. So $p=\tfrac{1-e^{-cx}}{1-e^{-cb}}$ with $c=\tfrac{2\mu}{\sigma^2}$.`,
      ],
    },
  ],
};

const heat: Section = {
  id: 'heat-equation',
  title: 'The heat equation, from scratch',
  plain:
    'Heat flows from hot to cold until all is even. Chance does the same. Behind every smooth option price there is a payoff with a corner, blurred by the heat equation.',
  sources: [
    { id: 'oosterlee', at: '3.2.2' },
    { id: 'hull', at: '21.8' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'heat-source',
      title: 'Where it comes from',
      steps: [
        {
          say: t`A crowd of walkers. $p(t,x)$ is the share at place $x$. In each time step $h$ everyone moves by $\pm\sqrt h$ with equal chance.`,
          tex: t`p(t+h,x)=\tfrac12p(t,x-\sqrt h)+\tfrac12p(t,x+\sqrt h)`,
        },
        {
          say: t`Expand the right side in $\sqrt h$. The first-order terms cancel.`,
          tex: t`p+h\,p_t\approx p+\tfrac12h\,p_{xx}`,
          ask: {
            prompt: 'What is left on the right?',
            options: [
              { tex: t`p+\tfrac12h\,p_{xx}` },
              { tex: t`p+\sqrt h\,p_x`, no: 'The left and right neighbours cancel here.' },
              {
                tex: t`p+h\,p_{xx}`,
                no: t`Taylor gives $\tfrac12h$ from each side, and each side has weight $\tfrac12$.`,
              },
            ],
          },
        },
        {
          say: t`Let $h\to0$.`,
          tex: t`p_t=\tfrac12p_{xx}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'heat-solve',
      title: 'Solving it with waves',
      steps: [
        {
          say: t`Try a wave whose height depends on time: $p=a(t)\cos(kx)$.`,
          tex: t`a'(t)=-\tfrac12k^2a(t)\;\Rightarrow\;a(t)=e^{-k^2t/2}`,
        },
        {
          say: 'So each wave dies on its own, and short waves die much faster. That is why corners vanish at once. All the warmth starts in one point: a sum of all waves with equal weight.',
          tex: t`p(t,x)=\frac1{2\pi}\int_{-\infty}^\infty e^{-k^2t/2}\cos(kx)\,dk`,
        },
        {
          say: t`This is an integral of a normal shape in $k$ with variance $\tfrac1t$. From $\E\cos(xZ)=e^{-x^2/2}$ (topic 8.4, problem 1):`,
          tex: t`p(t,x)=\frac1{\sqrt{2\pi t}}\,e^{-x^2/2t}`,
          ask: {
            prompt: 'You know this curve. It is…',
            options: [
              { tex: t`\text{the density of }W_t` },
              {
                tex: t`\text{the density of }W_t^2`,
                no: 'That one lives on the positive side only.',
              },
              {
                tex: t`\text{a density with variance }t^2`,
                no: t`The exponent is $-\tfrac{x^2}{2t}$, so the variance is $t$.`,
              },
            ],
          },
        },
        {
          say: t`Any start $g$ is a sum of point sources, and the equation is linear. Add up.`,
          tex: t`u(t,x)=\int g(y)\,\frac{e^{-(x-y)^2/2t}}{\sqrt{2\pi t}}\,dy=\E\,g(x+W_t)`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'What the solution tells you',
      lines: [
        'It is smooth at once, whatever the start was. It never goes above the highest or below the lowest starting value. A change anywhere is felt everywhere at once, but far away only very faintly.',
        t`You can run it forward, but not back. Backward, a wave grows by $e^{k^2t/2}$, and the smallest error in a short wave explodes.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a wall',
      ask: [t`Walkers start at $a>0$ and are removed when they reach $0$. Find the density.`],
      work: [
        t`Put a negative source at $-a$. By symmetry the two cancel at $0$ at all times:`,
        { tex: t`p(t,x)=\frac{e^{-(x-a)^2/2t}-e^{-(x+a)^2/2t}}{\sqrt{2\pi t}}` },
        t`This is the reflection principle again, and it prices a knock-out option without drift: the plain option from $a$, less the plain option from $-a$.`,
      ],
    },
    { kind: 'widget', id: 'grid' },
    {
      kind: 'example',
      title: 'Example: on the desk, a grid that explodes',
      ask: [
        t`Replace the equation by steps: $u^{new}_i=u_i+\lambda(u_{i-1}-2u_i+u_{i+1})$ with $\lambda=\tfrac{\Delta t}{2\Delta x^2}$. When is it stable?`,
      ],
      work: [
        t`Test the shortest wave, $u_i=(-1)^i$. It is multiplied by $1-4\lambda$ in each step. It stays bounded only if $\lambda\le\tfrac12$, so $\Delta t\le\Delta x^2$. Halve the space step and you need four times as many time steps. Implicit schemes, which solve for the new values together, have no such limit: topic 10.7.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a bar with cold ends',
      ask: [
        t`A bar from $0$ to $\pi$ is kept at zero at both ends and starts at $\sin x+\tfrac12\sin3x$. Find the temperature at time $t$.`,
      ],
      work: [
        t`Each sine dies at its own rate: $e^{-t/2}\sin x+\tfrac12e^{-9t/2}\sin3x$. After $t=1$ the second has shrunk to about one part in a hundred of the first. Prices with two barriers are sums like this.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Check that $\tfrac{1}{\sqrt t}e^{-x^2/2t}$ solves $p_t=\tfrac12p_{xx}$.`],
      work: [
        t`$p_t=p\,\big(\tfrac{x^2}{2t^2}-\tfrac1{2t}\big)$, $p_x=-\tfrac xtp$, $p_{xx}=p\,\big(\tfrac{x^2}{t^2}-\tfrac1t\big)$.`,
      ],
    },
    {
      ask: [t`Solve the heat equation with start $u(0,x)=|x|$. What is $u(t,0)$?`],
      work: [
        t`$\E|W_t|=\sqrt{\tfrac{2t}\pi}$. A corner fills up like $\sqrt t$: the value of an at-the-money straddle.`,
      ],
    },
    {
      ask: [t`A wave with $k=10$ and one with $k=1$ start equal. Compare them at $t=0.1$.`],
      work: [t`$e^{-5}=0.7\%$ against $e^{-0.05}=95\%$.`],
    },
    {
      ask: [t`A wall reflects walkers instead of removing them. Which image source do you use?`],
      work: [t`A positive one at $-a$. Then the slope at $0$ is zero: nobody passes.`],
    },
    {
      ask: [
        t`You use $\Delta x=0.1$. What is the largest stable time step for the simple scheme? How many steps for $T=1$?`,
      ],
      work: [t`$0.01$, so $100$. With $\Delta x=0.01$ you need $10{,}000$.`],
    },
  ],
};

const kolmogorov: Section = {
  id: 'kolmogorov',
  title: 'How a cloud of chances moves',
  plain:
    'One path is noise. But a million paths form a cloud, and the cloud moves by a law without any chance in it. One equation looks forward from today’s start. Another looks back from tomorrow’s target.',
  sources: [
    { id: 'shreve-2', at: 'ch. 6, exercises' },
    { id: 'oosterlee', at: '4.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Transition density',
      lines: [
        t`$p(t,x;\,T,y)$ is the density at $y$, at time $T$, of a process that is at $x$ at time $t$. The backward equation moves the start $(t,x)$, the forward one the end $(T,y)$.`,
      ],
    },
    {
      kind: 'result',
      title: 'The two Kolmogorov equations',
      lines: [
        t`For $dX=\mu(X)\,dt+\sigma(X)\,dW$:`,
        { tex: t`\text{backward:}\quad p_t+\mu(x)\,p_x+\tfrac12\sigma(x)^2\,p_{xx}=0` },
        {
          tex: t`\text{forward:}\quad p_T=-\big(\mu(y)\,p\big)_y+\tfrac12\big(\sigma(y)^2p\big)_{yy}`,
        },
        'The forward one is also called the Fokker–Planck equation.',
      ],
    },
    {
      kind: 'derive',
      id: 'fokker-planck',
      title: 'The forward equation',
      steps: [
        {
          say: t`Take any smooth test function $g$ that is zero far out. By Itô, the mean of $g(X_T)$ changes at the rate`,
          tex: t`\frac{d}{dT}\E\,g(X_T)=\E\big[\mu g'+\tfrac12\sigma^2g''\big]`,
        },
        {
          say: 'Write both sides with the density.',
          tex: t`\int g\,p_T\,dy=\int\big(\mu g'+\tfrac12\sigma^2g''\big)\,p\,dy`,
        },
        {
          say: t`Integrate by parts to free $g$: once for the first term, twice for the second. The edges give nothing.`,
          tex: t`=\int g\,\Big[-(\mu p)_y+\tfrac12(\sigma^2p)_{yy}\Big]dy`,
          ask: {
            prompt: 'Why do the signs differ?',
            options: [
              { tex: t`\text{Each integration by parts flips the sign}` },
              { tex: t`\mu\text{ is negative}`, no: t`$\mu$ can have any sign.` },
              { tex: t`g''\text{ is negative}`, no: t`$g$ is any test function.` },
            ],
          },
        },
        {
          say: t`This holds for every $g$, so the two factors of $g$ are equal.`,
          tex: t`p_T=-(\mu p)_y+\tfrac12(\sigma^2p)_{yy}`,
        },
      ],
    },
    { kind: 'widget', id: 'cloud' },
    {
      kind: 'example',
      title: 'Example: where a spring settles',
      ask: [
        t`Find the long-run density of $dX=-\kappa X\,dt+\sigma\,dW$ from the forward equation.`,
      ],
      work: [
        t`Nothing changes any more: $0=(\kappa yp)_y+\tfrac12\sigma^2p_{yy}$. Integrate once: $\kappa yp+\tfrac12\sigma^2p_y=0$, the flow is zero. So $\tfrac{p_y}p=-\tfrac{2\kappa y}{\sigma^2}$ and $p\propto e^{-\kappa y^2/\sigma^2}$: normal with variance $\tfrac{\sigma^2}{2\kappa}$, as in topic 8.5.`,
      ],
    },
    {
      kind: 'derive',
      id: 'dupire',
      title: 'On the desk: volatility from all option prices',
      steps: [
        {
          say: t`Rates are zero and $dS=\sigma(T,S)\,S\,dW$. Call prices for all strikes and expiries are known.`,
          tex: t`C(T,K)=\int_K^\infty(y-K)\,p(T,y)\,dy`,
        },
        {
          say: t`Differentiate twice in $K$: the market’s density.`,
          tex: t`C_{KK}=p(T,K)`,
          ask: {
            prompt: t`What is $C_K$?`,
            options: [
              { tex: t`-P(S_T>K)` },
              { tex: t`P(S_T>K)`, no: 'A higher strike makes a call cheaper.' },
              { tex: t`-p(T,K)`, no: 'That needs one more step.' },
            ],
          },
        },
        {
          say: 'Now differentiate in T and put in the forward equation.',
          tex: t`C_T=\int_K^\infty(y-K)\,\tfrac12\big(\sigma^2y^2p\big)_{yy}\,dy`,
        },
        {
          say: 'Integrate by parts twice. Only the value at K is left.',
          tex: t`C_T=\tfrac12\sigma(T,K)^2K^2\,C_{KK}`,
        },
        {
          say: 'Solve for the volatility. This is Dupire’s formula.',
          tex: t`\sigma(T,K)^2=\frac{2\,C_T}{K^2\,C_{KK}}`,
          why: t`One forward equation prices all strikes at once, where the backward one gives all starting prices for one strike. Topic 12.4 builds on it.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a local volatility by hand',
      ask: [
        t`Rates are zero. One-year calls with strikes $95$, $100$, $105$ cost $10.52$, $7.97$, $5.91$. The $100$ call for $1.1$ years costs $8.35$. Estimate $\sigma$ at $100$.`,
      ],
      work: [
        t`$C_{KK}\approx\tfrac{10.52-2(7.97)+5.91}{25}=0.0196$ and $C_T\approx\tfrac{0.38}{0.1}=3.8$. So $\sigma^2=\tfrac{2\times3.8}{10{,}000\times0.0196}=0.0388$ and $\sigma\approx19.7\%$ (the prices were made with $20\%$). Second differences amplify every rounding: a price off by one paisa in the middle moves the answer by almost half a point. Smooth the quotes first.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Check that $N(\mu T,\sigma^2T)$ solves the forward equation for constant $\mu$ and $\sigma$, using moments: what are the rates of change of mean and variance?`,
      ],
      work: [
        t`With $g=y$: $\tfrac{d}{dT}\E X=\mu$. With $g=y^2$: $\tfrac d{dT}\E X^2=2\mu\E X+\sigma^2$, so the variance grows at the rate $\sigma^2$.`,
      ],
    },
    {
      ask: [t`Find the long-run density of the CIR process.`],
      work: [
        t`Zero flow: $\kappa(\theta-y)p=\tfrac12\xi^2(yp)_y$. So $p\propto y^{2\kappa\theta/\xi^2-1}e^{-2\kappa y/\xi^2}$, a gamma density. It is finite at zero only if the Feller condition holds.`,
      ],
    },
    {
      ask: [t`Show that the forward equation keeps the total chance at one.`],
      work: [
        t`The right side is a derivative of something that is zero far out. Its integral is zero.`,
      ],
    },
    {
      ask: [t`Does a geometric Brownian motion have a long-run density?`],
      work: [t`No. $\ln S$ spreads for ever, and nothing pulls it back.`],
    },
    {
      ask: [t`Calls with strikes $90,100,110$ cost $14$, $9$, $3.5$. What does $C_{KK}$ say?`],
      work: [
        t`$\tfrac{14-18+3.5}{100}=-0.005<0$: a negative chance. Buy one $90$, sell two $100$, buy one $110$: you are paid $0.5$ to hold something that never loses.`,
      ],
    },
  ],
};

export const FEYNMAN: readonly Section[] = [feynman];
export const HEAT: readonly Section[] = [heat];
export const KOLMOGOROV: readonly Section[] = [kolmogorov];
