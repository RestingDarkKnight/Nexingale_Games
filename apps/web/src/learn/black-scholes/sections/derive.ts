/** Part 1, Derive: from the contract to the formula, with every line of the working. */
import type { Section } from '../../course/types';
import { EX, N, callAt, heatByAdding, heatCoords, solve } from '../maths';

const t = String.raw;
const f = (x: number, d = 4) => x.toFixed(d).replace('-', '−');
/** The same inside maths, where a plain hyphen already prints as a minus. */
const m = (x: number, d = 4) => x.toFixed(d);

const P = solve(EX);
const PV = EX.k * Math.exp(-EX.r * EX.t);
const HEAT = heatCoords(EX);
const U = heatByAdding(HEAT.x, HEAT.tau, HEAT.c);
const HALF = solve({ ...EX, t: 0.5, s: 105 });
const WORKED = { s: 210, k: 200, r: 0.08, vol: 0.25, t: 0.25 };
const W = solve(WORKED);

const question: Section = {
  id: 'question',
  title: 'What we are solving',
  plain:
    'A call option lets you buy a share later at a price fixed today. We want its fair price now. Before any clever model, plain logic already traps that price in a band. Black–Scholes picks the one point inside it.',
  sources: [
    { id: 'hull', at: '11.3, 11.4, 15.6' },
    { id: 'oosterlee', at: '3.1.1' },
    { id: 'black-scholes' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'European call option',
      lines: [
        t`The right, but not the duty, to buy one share at the strike price $K$ on the expiry date $T$, and only on that date. If the share ends at $S_T$, the holder receives`,
        { tex: t`\max(S_T-K,\;0).` },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Write $C(S,t)$ for the price of the call when the share is at $S$ and the date is $t$. We know $C$ on the last day. The whole problem is to carry that knowledge back to today.`,
        t`One example runs through every section, so you can check each line with a calculator: a share at ₹100, a strike of ₹100, one year to go, an interest rate of 5% and a volatility of 20%. In symbols, $S=K=100$, $T-t=1$, $r=0.05$, $\sigma=0.2$.`,
      ],
    },
    { kind: 'head', title: 'What we assume' },
    {
      kind: 'text',
      lines: ['Every result later leans on these seven. Part 3 breaks three of them on purpose.'],
    },
    {
      kind: 'table',
      head: ['Assumption', 'Where we use it', 'Broken in'],
      rows: [
        [
          t`The share moves smoothly, with constant volatility $\sigma$`,
          'Sections 2 and 3',
          '11 and 12',
        ],
        ['You can trade at every instant', 'Section 4', '13'],
        ['Trading is free, in any amount', 'Section 4', '13'],
        ['You can sell shares you do not own', 'Section 4', ''],
        [t`You can lend and borrow at one constant rate $r$`, 'Section 4', ''],
        ['The share pays no dividend before expiry', 'Section 4', 'Problem 4.2'],
        ['Nobody can make a sure profit from nothing', 'Everywhere', ''],
      ],
    },
    { kind: 'head', title: 'The band, with no model at all' },
    {
      kind: 'text',
      lines: [
        t`Only the last assumption is needed here. If two baskets are certain to be worth the same on a future date, they must cost the same today. If one is certain to be worth at least as much, it must cost at least as much.`,
      ],
    },
    {
      kind: 'derive',
      id: 'parity',
      title: 'Put–call parity, and the lower edge of the band',
      steps: [
        {
          say: t`Basket A holds one call and $Ke^{-r(T-t)}$ in the bank. By expiry the bank money has grown to $K$.`,
          tex: t`A_T=\max(S_T-K,0)+K`,
        },
        {
          say: 'Simplify what basket A is worth at expiry.',
          tex: t`A_T=\max(S_T,\,K)`,
          ask: {
            prompt: 'What is basket A worth at expiry?',
            options: [
              { tex: t`\max(S_T,\,K)` },
              {
                tex: t`\max(S_T-K,\,K)`,
                no: t`Add $K$ to both entries of the maximum, not just one: $\max(a,b)+K=\max(a+K,\,b+K)$.`,
              },
              {
                tex: t`S_T`,
                no: t`Only true when the call is used. If $S_T<K$ you keep the cash, which is $K$.`,
              },
            ],
          },
        },
        {
          say: t`Basket B holds one put, which pays $\max(K-S_T,0)$, and one share.`,
          tex: t`B_T=\max(K-S_T,0)+S_T=\max(K,\,S_T)`,
        },
        {
          say: 'The baskets match in every future, so they cost the same today. This is put–call parity.',
          tex: t`C+Ke^{-r(T-t)}=P+S`,
          why: t`If A were cheaper you would buy A, sell B and keep the difference. At expiry the two cancel exactly, whatever $S_T$ is. That is a sure profit from nothing, which we assumed away.`,
        },
        {
          say: 'A put can never be worth less than zero, which gives the lower edge. The upper edge is the share itself, because owning the share beats the right to buy it.',
          tex: t`\max\!\left(S-Ke^{-r(T-t)},\,0\right)\;\le\;C\;\le\;S`,
        },
      ],
    },
    { kind: 'widget', id: 'bounds' },
    {
      kind: 'text',
      lines: [
        t`For our example the band runs from $100-100e^{-0.05}=${m(EX.s - PV, 2)}$ to $100$. That is far too wide to trade on. To narrow it to a single number we must say how the share moves.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A share costs ₹50. A call struck at ₹45 with six months left costs ₹4.50. The interest rate is 6%. Is there a sure profit?`,
      ],
      hint: 'Compare the price with the lower edge of the band.',
      work: [
        { tex: t`S-Ke^{-r(T-t)}=50-45e^{-0.03}=${m(50 - 45 * Math.exp(-0.03), 2)}` },
        t`The call costs less than ₹${f(50 - 45 * Math.exp(-0.03), 2)}, so yes. Sell the share for ₹50, buy the call for ₹4.50 and bank ₹45.50. In six months the bank holds $45.50\,e^{0.03}=${m(45.5 * Math.exp(0.03), 2)}$.`,
        t`You must hand back one share. With the call it never costs you more than ₹45. So you keep at least ₹${f(45.5 * Math.exp(0.03) - 45, 2)}, and more if the share ends below ₹45.`,
      ],
    },
    {
      ask: [
        t`Our example call turns out to be worth ₹${f(P.call, 2)}. Without any new model, what is the matching put worth?`,
      ],
      work: [
        { tex: t`P=C-S+Ke^{-r(T-t)}=${m(P.call, 2)}-100+${m(PV, 2)}=${m(P.put, 2)}` },
        'Once you can price calls, puts are free. That is why we only solve for the call.',
      ],
    },
    {
      ask: [
        t`Show that the call price can never fall as the strike falls: if $K_1<K_2$ then $C(K_1)\ge C(K_2)$. Then show the difference is at most $(K_2-K_1)e^{-r(T-t)}$.`,
      ],
      hint: 'Look at the payoff of buying one call and selling the other.',
      work: [
        t`Buy the $K_1$ call and sell the $K_2$ call. At expiry this pays`,
        {
          tex: t`\max(S_T-K_1,0)-\max(S_T-K_2,0)=\begin{cases}0&S_T\le K_1\\S_T-K_1&K_1<S_T<K_2\\K_2-K_1&S_T\ge K_2\end{cases}`,
        },
        t`It is never negative, so it cannot cost less than zero. It never pays more than $K_2-K_1$, so it cannot cost more than that amount discounted to today.`,
      ],
    },
  ],
};

const movement: Section = {
  id: 'movement',
  title: 'How the price moves',
  plain:
    'In a tiny moment, a share drifts a little and shakes a lot. Shakes grow with the square root of time. That one fact makes the squares of the shakes add up to something certain, and the whole of option pricing hangs on it.',
  sources: [
    { id: 'hull', at: '14.2, 14.3' },
    { id: 'oosterlee', at: '1.2.1, 2.1' },
    { id: 'manjunath', at: 'ch. 5, section 1; ch. 6, section 2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Brownian motion',
      lines: [
        t`A random path $W_t$ that starts at $0$, never jumps, and whose moves over separate stretches of time are independent. Over a stretch of length $\Delta t$ the move is normal with mean $0$ and variance $\Delta t$:`,
        { tex: t`\Delta W=\sqrt{\Delta t}\;Z,\qquad Z\sim\mathcal N(0,1).` },
      ],
    },
    {
      kind: 'definition',
      term: 'Geometric Brownian motion',
      lines: [
        t`The share’s percentage change, not its rupee change, is what behaves the same at every price level:`,
        {
          tex: t`\frac{\d S}{S}=\mu\,\d t+\sigma\,\d W\qquad\Longleftrightarrow\qquad \d S=\mu S\,\d t+\sigma S\,\d W.`,
        },
        t`$\mu$ is the average growth rate. $\sigma$ is the volatility.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: how big is one day?',
      ask: [
        t`Our share has $\sigma=0.2$ and say $\mu=0.1$. Compare the drift and the shake over one trading day, $\Delta t=1/252$.`,
      ],
      work: [
        {
          tex: t`\mu\,\Delta t=\tfrac{0.1}{252}=${m((0.1 / 252) * 100, 3)}\%,\qquad \sigma\sqrt{\Delta t}=\tfrac{0.2}{\sqrt{252}}=${m((0.2 / Math.sqrt(252)) * 100, 2)}\%`,
        },
        t`The shake is about ${f(0.2 / Math.sqrt(252) / (0.1 / 252), 0)} times bigger. Over short times $\sqrt{\Delta t}$ is much larger than $\Delta t$, so noise drowns the trend.`,
      ],
    },
    { kind: 'head', title: 'The square that stops being random' },
    {
      kind: 'text',
      lines: [
        t`In ordinary calculus a small change squared is thrown away. Here it cannot be. Cut the time from $0$ to $t$ into $n$ equal steps, square each move and add them up.`,
      ],
    },
    {
      kind: 'derive',
      id: 'squares',
      title: t`Why (dW)² = dt`,
      steps: [
        {
          say: t`Each step has length $t/n$. Add up the squared moves.`,
          tex: t`Q_n=\sum_{i=1}^{n}(\Delta W_i)^2=\frac tn\sum_{i=1}^{n}Z_i^2`,
        },
        {
          say: t`Take the average. The mean of $Z^2$ is the variance of $Z$, which is $1$.`,
          tex: t`\E[Q_n]=\frac tn\cdot n\cdot 1=t`,
          ask: {
            prompt: t`What is the average of $Q_n$?`,
            options: [
              { tex: 't' },
              {
                tex: '0',
                no: t`That is the average of the moves. Their squares are never negative, so they cannot average to zero.`,
              },
              { tex: t`\frac tn`, no: t`That is one step. There are $n$ of them.` },
            ],
          },
        },
        {
          say: t`Now the variance. For a standard normal, $\E[Z^4]=3$, so $\mathrm{Var}(Z^2)=3-1=2$.`,
          tex: t`\mathrm{Var}(Q_n)=\frac{t^2}{n^2}\cdot n\cdot 2=\frac{2t^2}{n}`,
          why: t`$\mathrm{Var}(Z^2)=\E[Z^4]-(\E[Z^2])^2$. Integrating by parts gives $\E[Z^4]=3\,\E[Z^2]=3$. The steps are independent, so their variances add. Pulling $t/n$ out of a variance squares it.`,
          ask: {
            prompt: t`$\mathrm{Var}(Z^2)=2$. What is the variance of $Q_n$?`,
            options: [
              { tex: t`\frac{2t^2}{n}` },
              {
                tex: t`2t^2n`,
                no: t`The factor $t/n$ comes out of the variance squared, as $t^2/n^2$.`,
              },
              {
                tex: t`\frac{2t}{n}`,
                no: t`Constants come out of a variance squared, so $t$ should appear as $t^2$.`,
              },
            ],
          },
        },
        {
          say: t`Let the steps shrink. The average stays at $t$ and the variance goes to zero, so $Q_n$ settles on $t$ itself.`,
          tex: t`Q_n\;\longrightarrow\;t\qquad(n\to\infty)`,
        },
        {
          say: 'In shorthand, for one tiny step:',
          tex: t`(\d W)^2=\d t,\qquad \d W\,\d t=0,\qquad (\d t)^2=0`,
          why: t`$\d W\,\d t$ has size $(\d t)^{3/2}$. Adding up $1/\d t$ of them leaves something of size $\sqrt{\d t}$, which vanishes. $(\d t)^2$ vanishes even faster.`,
        },
      ],
    },
    { kind: 'widget', id: 'squares' },
    {
      kind: 'text',
      lines: [
        t`The sum of squares closes in on $1$ on every path. The sum of plain sizes grows without limit, like $\sqrt{2n/\pi}$. The path is infinitely long, yet its squared length is certain. A smooth curve is the other way round.`,
      ],
    },
    {
      kind: 'care',
      title: 'What we took on trust',
      lines: [
        t`$(\d W)^2=\d t$ is shorthand for the limit above, not a statement about one step. A single squared move is still random. We proved that $Q_n$ gets close to $t$ on average (its mean squared miss goes to zero), and that is enough for everything here.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Show that $\E[Z^4]=3$ for a standard normal $Z$.`],
      hint: t`Write $z^4\varphi(z)=z^3\cdot z\varphi(z)$ and use $\varphi'(z)=-z\varphi(z)$.`,
      work: [
        {
          tex: t`\int z^3\cdot z\varphi(z)\,\d z=\Big[-z^3\varphi(z)\Big]_{-\infty}^{\infty}+3\int z^2\varphi(z)\,\d z=0+3\cdot1=3`,
        },
        t`The bracket is zero because $\varphi$ falls faster than any power grows.`,
      ],
    },
    {
      ask: [
        t`How many steps do you need before $Q_n$ is usually within 1% of $t$? Take “usually” as one standard deviation.`,
      ],
      work: [
        { tex: t`\frac{\sqrt{2t^2/n}}{t}=\sqrt{\frac2n}=0.01\;\Rightarrow\;n=20{,}000` },
        'This is why volatility measured from a few weeks of daily prices is so noisy. With 20 days the same sum gives a miss of about 32%.',
      ],
    },
    {
      ask: [
        t`Find the limit of $\sum W_{t_{i}}\,(W_{t_{i+1}}-W_{t_i})$, the simplest stochastic integral $\int_0^t W\,\d W$.`,
      ],
      hint: t`Use $a(b-a)=\tfrac12(b^2-a^2)-\tfrac12(b-a)^2$.`,
      work: [
        {
          tex: t`\sum W_{t_i}\Delta W_i=\tfrac12\sum\left(W_{t_{i+1}}^2-W_{t_i}^2\right)-\tfrac12\sum(\Delta W_i)^2=\tfrac12W_t^2-\tfrac12Q_n`,
        },
        { tex: t`\int_0^tW\,\d W=\tfrac12W_t^2-\tfrac12t` },
        t`Ordinary calculus would give $\tfrac12W_t^2$. The extra $-\tfrac12t$ is the square that refused to vanish.`,
      ],
    },
  ],
};

const ito: Section = {
  id: 'ito',
  title: 'Itô’s lemma',
  plain:
    'If you know how the share moves, how does something that depends on the share move? Ordinary calculus misses one term, the bend. Itô’s lemma puts it back.',
  sources: [
    { id: 'hull', at: '14.6, 14.7' },
    { id: 'oosterlee', at: '2.1.2, 2.1.3' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`Let $V(S,t)$ be any smooth function of the price and the date. Below, $V_t$, $V_S$ and $V_{SS}$ are its partial derivatives.`,
      ],
    },
    {
      kind: 'derive',
      id: 'ito',
      title: 'Itô’s lemma for a function of the share price',
      steps: [
        {
          say: 'Expand the change in V with Taylor’s series, keeping the second-order term in S.',
          tex: t`\d V=V_t\,\d t+V_S\,\d S+\tfrac12V_{SS}\,(\d S)^2+\cdots`,
        },
        {
          say: t`Square $\d S=\mu S\,\d t+\sigma S\,\d W$ with the rules from section 2. Only one product survives.`,
          tex: t`(\d S)^2=\sigma^2S^2\,(\d W)^2=\sigma^2S^2\,\d t`,
          ask: {
            prompt: t`What is $(\d S)^2$?`,
            options: [
              { tex: t`\sigma^2S^2\,\d t` },
              {
                tex: t`\sigma S\,\d t`,
                no: t`Square the whole coefficient of $\d W$, not just $\d W$.`,
              },
              {
                tex: t`(\mu^2+\sigma^2)S^2\,\d t`,
                no: t`The drift part squared carries $(\d t)^2$, which is zero.`,
              },
              {
                tex: '0',
                no: t`True for smooth curves. Here $(\d W)^2=\d t$, which is not negligible.`,
              },
            ],
          },
        },
        {
          say: t`Put both into the expansion and collect the $\d t$ terms. The dropped terms all carry $(\d t)^{3/2}$ or smaller.`,
          tex: t`\d V=\left(V_t+\mu SV_S+\tfrac12\sigma^2S^2V_{SS}\right)\d t+\sigma SV_S\,\d W`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Itô’s lemma',
      lines: [
        {
          tex: t`\d V=\left(\pd Vt+\mu S\pd VS+\tfrac12\sigma^2S^2\pdd VS\right)\d t+\sigma S\pd VS\,\d W`,
        },
        t`The same $\d W$ drives the share and the option. That is what will let one cancel the other.`,
      ],
    },
    { kind: 'head', title: 'First use: where the share can end up' },
    {
      kind: 'derive',
      id: 'lognormal',
      title: t`Solving for the price at expiry`,
      steps: [
        {
          say: t`Try $V=\ln S$. Its derivatives are`,
          tex: t`V_t=0,\qquad V_S=\frac1S,\qquad V_{SS}=-\frac1{S^2}`,
        },
        {
          say: 'Put them into Itô’s lemma. Every S cancels.',
          tex: t`\d(\ln S)=\left(\mu-\tfrac12\sigma^2\right)\d t+\sigma\,\d W`,
          ask: {
            prompt: t`Apply Itô’s lemma to $\ln S$. What is $\d(\ln S)$?`,
            options: [
              { tex: t`\left(\mu-\tfrac12\sigma^2\right)\d t+\sigma\,\d W` },
              {
                tex: t`\mu\,\d t+\sigma\,\d W`,
                no: t`That is $\d S/S$. The logarithm bends, so it picks up $\tfrac12\sigma^2S^2V_{SS}$ as well.`,
              },
              {
                tex: t`\left(\mu+\tfrac12\sigma^2\right)\d t+\sigma\,\d W`,
                no: t`Check the sign of $V_{SS}$. The logarithm bends downwards.`,
              },
            ],
          },
        },
        {
          say: t`The right side no longer contains $S$, so add it up from today to expiry. Write $\theta=T-t$ for the time left.`,
          tex: t`\ln S_T=\ln S+\left(\mu-\tfrac12\sigma^2\right)\theta+\sigma\sqrt{\theta}\,Z`,
        },
        {
          say: 'Undo the logarithm.',
          tex: t`S_T=S\,\exp\!\left[\left(\mu-\tfrac12\sigma^2\right)\theta+\sigma\sqrt\theta\,Z\right],\quad Z\sim\mathcal N(0,1)`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`So $\ln S_T$ is normal and $S_T$ is called lognormal. It can never go below zero. The $-\tfrac12\sigma^2$ is not a loss of growth: the average of $S_T$ is still $Se^{\mu\theta}$. It is the typical path that grows more slowly.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: average against typical',
      ask: [
        t`Take $S=100$, $\mu=0.1$, $\sigma=0.4$ and ten years. Find the average and the middle outcome.`,
      ],
      work: [
        {
          tex: t`\E[S_T]=100e^{0.1\cdot10}=${m(100 * Math.E, 0)},\qquad \text{median}=100e^{(0.1-0.08)\cdot10}=${m(100 * Math.exp(0.2), 0)}`,
        },
        'Half of all futures end below the smaller number. A few enormous winners pull up the average.',
      ],
    },
    {
      kind: 'care',
      title: 'What we took on trust',
      lines: [
        t`A full proof has to show that the dropped terms really add up to nothing, and needs $V$ to have two continuous derivatives in $S$. The call’s payoff has a corner at $K$, so on the last day it fails that test. Before expiry the price is smooth, as section 6 will show, and that is where we use the lemma.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Apply Itô’s lemma to $V=S^2$. How fast does its average grow?`],
      work: [
        t`$V_t=0$, $V_S=2S$ and $V_{SS}=2$, so`,
        { tex: t`\d(S^2)=(2\mu+\sigma^2)S^2\,\d t+2\sigma S^2\,\d W` },
        t`The average grows at rate $2\mu+\sigma^2$, faster than the $2\mu$ you get by squaring the average.`,
      ],
    },
    {
      ask: [t`Check that $\E[S_T]=Se^{\mu\theta}$ from the formula for $S_T$.`],
      hint: t`$\E[e^{aZ}]=e^{a^2/2}$. Prove it by completing the square.`,
      work: [
        {
          tex: t`\E[e^{aZ}]=\int\frac{e^{az-z^2/2}}{\sqrt{2\pi}}\,\d z=e^{a^2/2}\int\frac{e^{-(z-a)^2/2}}{\sqrt{2\pi}}\,\d z=e^{a^2/2}`,
        },
        t`With $a=\sigma\sqrt\theta$,`,
        { tex: t`\E[S_T]=Se^{(\mu-\sigma^2/2)\theta}\,e^{\sigma^2\theta/2}=Se^{\mu\theta}` },
        'Remember this completed square. Section 7 uses it twice.',
      ],
    },
    {
      ask: [
        t`A forward contract to buy the share at $K$ is worth $V=S-Ke^{-r(T-t)}$. Find $\d V$.`,
      ],
      work: [
        t`$V_S=1$, $V_{SS}=0$ and $V_t=-rKe^{-r(T-t)}$. With no bend there is no Itô term:`,
        { tex: t`\d V=\left(\mu S-rKe^{-r(T-t)}\right)\d t+\sigma S\,\d W` },
        'Its random part equals the share’s own, so one share hedges it perfectly, for ever.',
      ],
    },
  ],
};

const hedge: Section = {
  id: 'hedge',
  title: 'The hedge',
  plain:
    'Hold the option and sell just the right number of shares. For a moment the portfolio has no risk at all. Something with no risk must earn the bank’s rate. That sentence, written in symbols, is the Black–Scholes equation.',
  sources: [
    { id: 'hull', at: '15.5, 15.6' },
    { id: 'oosterlee', at: '3.1.2' },
    { id: 'black-scholes' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'pde',
      title: 'From a hedge to an equation',
      steps: [
        {
          say: t`Hold one option worth $V(S,t)$ and sell $\Delta$ shares against it.`,
          tex: t`\Pi=V-\Delta S`,
        },
        {
          say: t`Hold $\Delta$ fixed over the next instant. Use Itô’s lemma for $\d V$ and the price model for $\d S$.`,
          tex: t`\begin{aligned}\d\Pi={}&\left(V_t+\mu SV_S+\tfrac12\sigma^2S^2V_{SS}-\Delta\,\mu S\right)\d t\\&+\sigma S\left(V_S-\Delta\right)\d W\end{aligned}`,
        },
        {
          say: t`All the risk sits in the $\d W$ term. Choose $\Delta$ to remove it.`,
          tex: t`\Delta=V_S=\pd VS`,
          ask: {
            prompt: t`Which $\Delta$ removes all the risk?`,
            options: [
              { tex: t`\Delta=\pd VS` },
              {
                tex: t`\Delta=\frac VS`,
                no: t`That makes the portfolio worth nothing. It does not stop it moving. Look at the bracket next to $\d W$.`,
              },
              {
                tex: t`\Delta=1`,
                no: t`One share per option is right only if $V_S=1$, when the option is certain to be used.`,
              },
              {
                tex: t`\Delta=\pdd VS`,
                no: t`That is how fast the hedge itself changes. The bracket next to $\d W$ has the first derivative.`,
              },
            ],
          },
        },
        {
          say: t`The same choice also removes $\mu$, because the two drift terms cancel.`,
          tex: t`\d\Pi=\left(V_t+\tfrac12\sigma^2S^2V_{SS}\right)\d t`,
          why: t`$\mu SV_S-\Delta\mu S=0$ once $\Delta=V_S$. Two people who disagree about where the share is going must still agree on the option’s price. This is the surprise at the heart of the result.`,
        },
        {
          say: t`Nothing in $\d\Pi$ is random now. A portfolio with no risk must earn the bank’s rate.`,
          tex: t`\d\Pi=r\,\Pi\,\d t=r\left(V-SV_S\right)\d t`,
          ask: {
            prompt: t`The portfolio has no risk. With no free money, what must $\d\Pi$ be?`,
            options: [
              { tex: t`r\,\Pi\,\d t` },
              {
                tex: '0',
                no: t`No risk is not no growth. The money tied up in $\Pi$ could be earning interest.`,
              },
              {
                tex: t`\mu\,\Pi\,\d t`,
                no: t`$\mu$ is the reward for holding the share’s risk. This portfolio has none.`,
              },
            ],
          },
        },
        {
          say: 'Set the two expressions equal and move everything to one side.',
          tex: t`V_t+\tfrac12\sigma^2S^2V_{SS}+rSV_S-rV=0`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'The Black–Scholes equation',
      lines: [
        { tex: t`\pd Vt+\tfrac12\sigma^2S^2\pdd VS+rS\pd VS-rV=0` },
        t`It holds for every contract whose value depends only on $S$ and $t$. The call enters only through its value on the last day, $V(S,T)=\max(S-K,0)$.`,
      ],
    },
    { kind: 'widget', id: 'delta' },
    {
      kind: 'text',
      lines: [
        t`The level line still bends upwards. That bend is $\tfrac12\sigma^2S^2V_{SS}$, a steady gain from movement in any direction. The option’s loss of value with time, $V_t$, pays for it. Read the equation again and that is what it says.`,
      ],
    },
    { kind: 'head', title: 'The careful version' },
    {
      kind: 'care',
      title: 'A gap in the argument above',
      lines: [
        t`We wrote $\d\Pi=\d V-\Delta\,\d S$ and treated $\Delta$ as fixed. But $\Delta=V_S$ changes at every instant. The product rule would add $S\,\d\Delta$ and more. Many textbooks pass over this. The repair is to follow the money instead.`,
      ],
    },
    {
      kind: 'derive',
      id: 'replicate',
      title: 'Copying the option with shares and cash',
      steps: [
        {
          say: t`Start with $X$ rupees. Hold $\Delta_t$ shares and keep the rest in the bank. No money is added or taken out.`,
          tex: t`\d X=\Delta\,\d S+r\,(X-\Delta S)\,\d t`,
          why: t`This is called self-financing. Changing $\Delta$ moves money between shares and the bank at the current price, so it creates no gain or loss by itself. That is exactly the point the first argument skipped.`,
        },
        {
          say: t`We want $X=V(S,t)$ at every moment. Match the random parts of $\d X$ and $\d V$.`,
          tex: t`\Delta\,\sigma S=\sigma SV_S\;\Rightarrow\;\Delta=V_S`,
        },
        {
          say: t`Match the $\d t$ parts, with $X=V$.`,
          tex: t`\mu SV_S+r(V-SV_S)=V_t+\mu SV_S+\tfrac12\sigma^2S^2V_{SS}`,
          ask: {
            prompt: t`With $\Delta=V_S$ and $X=V$, what is the $\d t$ part of $\d X$?`,
            options: [
              { tex: t`\mu SV_S+r\,(V-SV_S)` },
              {
                tex: t`\mu SV_S+rV`,
                no: t`Only the money left after buying the shares earns interest. You spent $SV_S$ on them.`,
              },
              {
                tex: t`r\,(V-SV_S)`,
                no: t`The shares you hold drift too. $\Delta\,\d S$ contributes $\Delta\mu S\,\d t$.`,
              },
            ],
          },
        },
        {
          say: t`$\mu SV_S$ appears on both sides and cancels. What is left is the same equation.`,
          tex: t`V_t+\tfrac12\sigma^2S^2V_{SS}+rSV_S-rV=0`,
        },
        {
          say: t`So if $V$ solves the equation and ends at the payoff, starting with $V(S,0)$ rupees and holding $V_S$ shares ends with exactly the payoff.`,
          tex: t`X_0=V(S_0,0)\;\Rightarrow\;X_T=\max(S_T-K,0)`,
          why: 'Any other price today gives a sure profit. If the option is dearer, sell it and run the copy. If it is cheaper, buy it and run the copy in reverse.',
        },
      ],
    },
  ],
  problems: [
    {
      ask: [t`Check that $V=S$ and $V=e^{rt}$ both solve the equation. Why must they?`],
      work: [
        t`For $V=S$: $0+0+rS\cdot1-rS=0$. For $V=e^{rt}$: $re^{rt}+0+0-re^{rt}=0$.`,
        'They are the share and the bank account. Both can be bought at their own price, so any correct pricing equation has to agree with them.',
      ],
    },
    {
      ask: [
        t`Suppose the share pays a steady dividend: $qS\,\d t$ on each share. How does the equation change?`,
      ],
      hint: 'If you are short shares, you pay the dividend.',
      work: [
        t`The hedged portfolio is short $V_S$ shares, so it also pays out $qSV_S\,\d t$:`,
        { tex: t`\d\Pi=\left(V_t+\tfrac12\sigma^2S^2V_{SS}-qSV_S\right)\d t=r(V-SV_S)\,\d t` },
        { tex: t`V_t+\tfrac12\sigma^2S^2V_{SS}+(r-q)SV_S-rV=0` },
        t`Only the growth rate of the share changes, from $r$ to $r-q$.`,
      ],
    },
    {
      ask: [t`Find every solution of the form $V=S^n$ that does not depend on time.`],
      work: [
        {
          tex: t`\tfrac12\sigma^2n(n-1)+rn-r=0\;\Rightarrow\;(n-1)\left(\tfrac12\sigma^2n+r\right)=0`,
        },
        t`So $n=1$, the share itself, or $n=-2r/\sigma^2$. With our numbers the second is $S^{${m((-2 * EX.r) / EX.vol ** 2, 1)}}$. It turns up when pricing options that never expire.`,
      ],
    },
  ],
};

const heat: Section = {
  id: 'heat',
  title: 'Into the heat equation',
  plain:
    'The equation looks hard because its coefficients change with the share price. Measure price in logarithms and time in units of volatility, and it turns into the equation for heat spreading along a metal rod. Physicists solved that one two hundred years ago.',
  sources: [
    { id: 'black-scholes', at: 'the pricing derivation' },
    { id: 'oosterlee', at: 'remark 3.2.1' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`There are three moves. Make the coefficients constant. Then clear the terms that are not wanted. Then see what the payoff has become. This is the part people skip with “it can be shown that”. Here it is in full.`,
      ],
    },
    {
      kind: 'derive',
      id: 'variables',
      title: 'Move 1: better units',
      steps: [
        {
          say: t`The coefficients $S$ and $S^2$ sit next to $\partial_S$ and $\partial_S^2$. A logarithm absorbs them. Time runs backwards from expiry, scaled by variance. Prices are measured in strikes.`,
          tex: t`x=\ln\frac SK,\qquad \tau=\tfrac12\sigma^2(T-t),\qquad C=K\,v(x,\tau)`,
          ask: {
            prompt: t`Which change of variable removes the $S$ from $S\,\partial_S$?`,
            options: [
              { tex: t`x=\ln(S/K)` },
              {
                tex: t`x=S/K`,
                no: t`That only rescales. $S\,\partial_S$ becomes $x\,\partial_x$, and the variable is still there.`,
              },
              {
                tex: t`x=S-K`,
                no: t`A shift leaves $\partial_S=\partial_x$, so the $S$ in front stays.`,
              },
            ],
          },
        },
        {
          say: t`Time derivative, by the chain rule with $\partial\tau/\partial t=-\tfrac12\sigma^2$:`,
          tex: t`C_t=-\tfrac12\sigma^2K\,v_\tau`,
        },
        {
          say: t`First price derivative, with $\partial x/\partial S=1/S$:`,
          tex: t`C_S=\frac KS\,v_x\;\Rightarrow\;S\,C_S=K\,v_x`,
        },
        {
          say: 'Second price derivative. The product rule leaves an extra first-derivative term.',
          tex: t`S^2C_{SS}=K\left(v_{xx}-v_x\right)`,
          why: t`Differentiate $C_S=KS^{-1}v_x$. The $S^{-1}$ gives $-KS^{-2}v_x$ and the $v_x$ gives $KS^{-1}\cdot S^{-1}v_{xx}$.`,
          ask: {
            prompt: t`Differentiate $C_S=\frac KS v_x$ once more. What is $S^2C_{SS}$?`,
            options: [
              { tex: t`K\left(v_{xx}-v_x\right)` },
              {
                tex: t`K\,v_{xx}`,
                no: t`The $\frac1S$ in front also depends on $S$. Use the product rule.`,
              },
              {
                tex: t`K\left(v_{xx}+v_x\right)`,
                no: t`The derivative of $\frac1S$ is $-\frac1{S^2}$. Check the sign.`,
              },
            ],
          },
        },
        {
          say: t`Put all three into the Black–Scholes equation and divide by $\tfrac12\sigma^2K$. One number remains, $k=2r/\sigma^2$.`,
          tex: t`v_\tau=v_{xx}+(k-1)\,v_x-k\,v`,
          why: t`$-\tfrac12\sigma^2v_\tau+\tfrac12\sigma^2(v_{xx}-v_x)+rv_x-rv=0$. Divide by $\tfrac12\sigma^2$ and solve for $v_\tau$. Note that $k$ is a plain number, nothing to do with the strike $K$.`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Constant coefficients at last. Five inputs have become one number, $k$, and two coordinates. For our example $k=${m(HEAT.c, 1)}$, $x=0$ and $\tau=${m(HEAT.tau, 2)}$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'clear',
      title: 'Move 2: clear the extra terms',
      steps: [
        {
          say: t`Pull out an exponential with two constants still to be chosen.`,
          tex: t`v(x,\tau)=e^{\alpha x+\beta\tau}\,u(x,\tau)`,
        },
        {
          say: t`Differentiate. The exponential is in every term, so cancel it.`,
          tex: t`\begin{aligned}\beta u+u_\tau={}&\alpha^2u+2\alpha u_x+u_{xx}\\&+(k-1)(\alpha u+u_x)-ku\end{aligned}`,
        },
        {
          say: t`Choose $\alpha$ so that the $u_x$ terms cancel.`,
          tex: t`2\alpha+(k-1)=0\;\Rightarrow\;\alpha=-\tfrac12(k-1)`,
          ask: {
            prompt: t`Which $\alpha$ removes every $u_x$?`,
            options: [
              { tex: t`\alpha=-\tfrac12(k-1)` },
              {
                tex: t`\alpha=-(k-1)`,
                no: t`There are two $\alpha u_x$ terms from the second derivative: $2\alpha+(k-1)=0$.`,
              },
              {
                tex: t`\alpha=\tfrac12(k-1)`,
                no: 'Right size, wrong sign. The two contributions must cancel.',
              },
            ],
          },
        },
        {
          say: t`Then choose $\beta$ so that the $u$ terms cancel.`,
          tex: t`\beta=\alpha^2+(k-1)\alpha-k=-\tfrac14(k+1)^2`,
          why: t`With $\alpha=-\tfrac12(k-1)$, $\alpha^2+(k-1)\alpha=-\tfrac14(k-1)^2$. And $\tfrac14(k-1)^2+k=\tfrac14(k+1)^2$.`,
        },
        {
          say: 'What is left is the heat equation.',
          tex: t`u_\tau=u_{xx}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'start',
      title: 'Move 3: the starting temperature',
      steps: [
        {
          say: t`Expiry is $\tau=0$. The payoff $\max(S-K,0)$ becomes`,
          tex: t`v(x,0)=\max(e^x-1,\,0)`,
          ask: {
            prompt: t`At $\tau=0$ the call is worth $\max(S-K,0)$. What is $v(x,0)$?`,
            options: [
              { tex: t`\max(e^x-1,\,0)` },
              {
                tex: t`\max(x,\,0)`,
                no: t`$x$ is the logarithm of $S/K$, so $S/K$ is $e^x$, not $x$.`,
              },
              { tex: t`\max(e^x-K,\,0)`, no: t`We divided by $K$: $C=Kv$, so $v=\max(S/K-1,0)$.` },
            ],
          },
        },
        {
          say: t`Divide by $e^{\alpha x}$, which means multiply by $e^{(k-1)x/2}$.`,
          tex: t`u_0(x)=\max\!\left(e^{\frac12(k+1)x}-e^{\frac12(k-1)x},\;0\right)`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'The same problem in new clothes',
      lines: [
        {
          tex: t`u_\tau=u_{xx},\qquad u(x,0)=\max\!\left(e^{\frac12(k+1)x}-e^{\frac12(k-1)x},\,0\right)`,
        },
        t`To go back: $C=K\,e^{-\frac12(k-1)x-\frac14(k+1)^2\tau}\,u(x,\tau)$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Our example has $r=0.05$, $\sigma=0.2$ and one year left. Two other options have $r=0.2$, $\sigma=0.4$ and three months left, also with $S=K$. How do their prices compare, in strikes?`,
      ],
      work: [
        { tex: t`k=\frac{2(0.2)}{0.16}=2.5,\qquad \tau=\tfrac12(0.16)(0.25)=0.02` },
        t`Same $k$, same $\tau$, same $x$. So $C/K$ is identical: ${f(callAt({ s: 100, k: 100, r: 0.2, vol: 0.4, t: 0.25 }) / 100, 4)} in both cases. The change of variables shows which options are secretly the same.`,
      ],
    },
    {
      ask: [
        t`Do Move 2 when the rate is zero. What are $k$, $\alpha$, $\beta$ and the starting curve?`,
      ],
      work: [
        {
          tex: t`k=0,\quad\alpha=\tfrac12,\quad\beta=-\tfrac14,\quad u_0=\max\left(e^{x/2}-e^{-x/2},0\right)=\max\left(2\sinh\tfrac x2,\,0\right)`,
        },
      ],
    },
    {
      ask: [
        t`Heat flows forward in time from a known start. The option has a known end. Which step dealt with that?`,
      ],
      work: [
        t`$\tau=\tfrac12\sigma^2(T-t)$ runs backwards from expiry, so the payoff becomes the starting temperature. Trying to run the heat equation the other way, from today’s price to a payoff, does not work: tiny errors grow without limit.`,
      ],
    },
  ],
};

const solveHeat: Section = {
  id: 'kernel',
  title: 'Solve the heat equation',
  plain:
    'Put one hot spot on a cold rod and the heat spreads as a bell curve. Any starting pattern is just many hot spots side by side, so the answer is many bells added up.',
  sources: [
    { id: 'oosterlee', at: '3.2.2' },
    { id: 'manjunath', at: 'ch. 6, section 2' },
  ],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`We could quote the bell. Instead we find it. The clue is that the heat equation looks the same if you stretch distance by $\lambda$ and time by $\lambda^2$. So look for a solution that depends on $x/\sqrt\tau$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'bell',
      title: 'Finding the bell',
      steps: [
        {
          say: t`Try this shape. The factor $1/\sqrt\tau$ keeps the total heat, the area under the curve, constant.`,
          tex: t`u=\frac1{\sqrt\tau}\,g(\xi),\qquad \xi=\frac x{\sqrt\tau}`,
          why: t`$\int u\,\d x=\int \tau^{-1/2}g(x/\sqrt\tau)\,\d x=\int g(\xi)\,\d\xi$, with no $\tau$ left.`,
        },
        {
          say: 'Differentiate in each variable.',
          tex: t`u_{xx}=\tau^{-3/2}g'',\qquad u_\tau=-\tfrac12\tau^{-3/2}\left(g+\xi g'\right)`,
        },
        {
          say: t`Set them equal. The powers of $\tau$ cancel, and the right side is a perfect derivative.`,
          tex: t`g''=-\tfrac12\left(g+\xi g'\right)=-\tfrac12(\xi g)'`,
          ask: {
            prompt: t`$g''=-\tfrac12(g+\xi g')$. Which neat form is the right side?`,
            options: [
              { tex: t`-\tfrac12(\xi g)'` },
              {
                tex: t`-\tfrac12(\xi g')'`,
                no: t`Expand it: $(\xi g')'=g'+\xi g''$. That is not what we have.`,
              },
              { tex: t`-\tfrac12\xi g`, no: 'Its derivative is needed, not the product itself.' },
            ],
          },
        },
        {
          say: t`Integrate once. The constant is zero because a bell and its slope vanish far away.`,
          tex: t`g'=-\tfrac12\xi g\;\Rightarrow\;g(\xi)=A\,e^{-\xi^2/4}`,
        },
        {
          say: t`Choose $A$ so that the total heat is $1$.`,
          tex: t`\int Ae^{-\xi^2/4}\,\d\xi=2\sqrt\pi\,A=1`,
        },
        {
          say: t`Move the hot spot from $0$ to $s$. This is the heat kernel.`,
          tex: t`G(x-s,\tau)=\frac1{2\sqrt{\pi\tau}}\,e^{-(x-s)^2/4\tau}`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`This is a normal density with mean $s$ and variance $2\tau$. At $\tau=0$ it is infinitely thin and tall. Now add up one bell for each point of the starting curve, weighted by its height.`,
      ],
    },
    {
      kind: 'result',
      title: 'Solution of the heat equation',
      lines: [
        {
          tex: t`u(x,\tau)=\frac1{2\sqrt{\pi\tau}}\int_{-\infty}^{\infty}u_0(s)\,e^{-(x-s)^2/4\tau}\,\d s`,
        },
        t`The value now is an average of the starting curve, with weights from a bell centred on $x$.`,
      ],
    },
    { kind: 'widget', id: 'heat' },
    {
      kind: 'example',
      title: 'Example: the answer before the formula',
      ask: [
        t`We could stop here and let a computer add up the bells. For our example $x=0$, $\tau=${m(HEAT.tau, 2)}$ and $k=${m(HEAT.c, 1)}$.`,
      ],
      work: [
        { tex: t`u(0,\,0.02)=${m(U, 6)}` },
        { tex: t`C=100\,e^{-\frac14(3.5)^2(0.02)}\,(${m(U, 6)})=${m(P.call, 4)}` },
        'Hold on to that number. No closed formula was used to get it. The next section has to reproduce it.',
      ],
    },
    {
      kind: 'care',
      title: 'What we took on trust',
      lines: [
        t`Our $u_0$ grows like $e^{\frac12(k+1)x}$, so why does the integral converge? Because $e^{-s^2/4\tau}$ falls much faster. The same condition rules out strange extra solutions that grow faster than $e^{ax^2}$. A call lies between $0$ and $S$, by section 1, so it is never one of those.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Check directly that $G=\frac1{2\sqrt{\pi\tau}}e^{-x^2/4\tau}$ solves $G_\tau=G_{xx}$.`,
      ],
      hint: t`Differentiate $\ln G$ first.`,
      work: [
        t`$\ln G=-\tfrac12\ln\tau-\frac{x^2}{4\tau}+\text{const}$, so`,
        {
          tex: t`G_\tau=\left(-\frac1{2\tau}+\frac{x^2}{4\tau^2}\right)G,\qquad G_x=-\frac x{2\tau}G`,
        },
        { tex: t`G_{xx}=\left(-\frac1{2\tau}+\frac{x^2}{4\tau^2}\right)G=G_\tau` },
      ],
    },
    {
      ask: [t`Show that $\int_{-\infty}^\infty e^{-y^2/2}\,\d y=\sqrt{2\pi}$.`],
      hint: 'Square it and switch to polar coordinates.',
      work: [
        {
          tex: t`I^2=\iint e^{-(x^2+y^2)/2}\,\d x\,\d y=\int_0^{2\pi}\!\!\int_0^\infty e^{-\rho^2/2}\rho\,\d\rho\,\d\phi=2\pi`,
        },
        t`The extra $\rho$ from polar coordinates is what makes the inner integral easy: it equals $1$.`,
      ],
    },
    {
      ask: [
        t`The payoff has a sharp corner. Why is the option price smooth at every moment before expiry?`,
      ],
      work: [
        t`For $\tau>0$ all the dependence on $x$ sits in the bell, which can be differentiated as often as you like, whatever $u_0$ looks like. Averaging removes corners. This is the smoothness Itô’s lemma needed in section 3.`,
      ],
    },
  ],
};

const integral: Section = {
  id: 'integral',
  title: 'Do the integral',
  plain:
    'All that is left is one integral with an exponential in it. Complete the square twice, undo the changes of variable, and the most famous formula in finance falls out.',
  sources: [{ id: 'black-scholes' }, { id: 'hull', at: '15.8, appendix to ch. 15' }],
  blocks: [
    {
      kind: 'definition',
      term: 'The normal distribution function',
      lines: [
        t`The chance that a standard normal falls below $z$:`,
        { tex: t`N(z)=\frac1{\sqrt{2\pi}}\int_{-\infty}^{z}e^{-y^2/2}\,\d y,\qquad N(-z)=1-N(z).` },
        'It has no simpler form. A “closed formula” in finance is allowed to contain it.',
      ],
    },
    {
      kind: 'derive',
      id: 'square',
      title: 'Two completed squares',
      steps: [
        {
          say: t`Measure from $x$ in units of the bell’s width: $s=x+y\sqrt{2\tau}$, so $\d s=\sqrt{2\tau}\,\d y$.`,
          tex: t`u=\frac1{\sqrt{2\pi}}\int_{-\infty}^{\infty}u_0\!\left(x+y\sqrt{2\tau}\right)e^{-y^2/2}\,\d y`,
        },
        {
          say: t`$u_0$ is zero for negative arguments, so the integral starts later.`,
          tex: t`x+y\sqrt{2\tau}>0\iff y>-\frac x{\sqrt{2\tau}}`,
          ask: {
            prompt: t`$u_0$ is zero when its argument is negative. Where does the integral really start?`,
            options: [
              { tex: t`y=-\frac{x}{\sqrt{2\tau}}` },
              { tex: t`y=0`, no: t`It is $x+y\sqrt{2\tau}$ that must be positive, not $y$.` },
              {
                tex: t`y=\frac{x}{\sqrt{2\tau}}`,
                no: t`Solve $x+y\sqrt{2\tau}=0$ again and watch the sign.`,
              },
            ],
          },
        },
        {
          say: 'The two exponentials in the payoff give two integrals of the same kind.',
          tex: t`u=I_1-I_2,\quad I_{1,2}=\frac1{\sqrt{2\pi}}\int_{-x/\sqrt{2\tau}}^{\infty}e^{\frac12(k\pm1)(x+y\sqrt{2\tau})-\frac12y^2}\,\d y`,
        },
        {
          say: t`In $I_1$, complete the square in $y$.`,
          tex: t`\begin{aligned}&\tfrac12(k+1)y\sqrt{2\tau}-\tfrac12y^2\\&\quad=-\tfrac12\left(y-\tfrac12(k+1)\sqrt{2\tau}\right)^2+\tfrac14(k+1)^2\tau\end{aligned}`,
          why: t`$ay-\tfrac12y^2=-\tfrac12(y-a)^2+\tfrac12a^2$ with $a=\tfrac12(k+1)\sqrt{2\tau}$. Then $\tfrac12a^2=\tfrac12\cdot\tfrac14(k+1)^2\cdot2\tau$.`,
          ask: {
            prompt: t`Write $a=\tfrac12(k+1)\sqrt{2\tau}$. What is $ay-\tfrac12y^2$ with the square completed?`,
            options: [
              { tex: t`-\tfrac12(y-a)^2+\tfrac12a^2` },
              {
                tex: t`-\tfrac12(y-a)^2-\tfrac12a^2`,
                no: t`Expand it: you get an extra $-a^2$. The leftover must be added back.`,
              },
              {
                tex: t`-\tfrac12(y+a)^2+\tfrac12a^2`,
                no: t`Expanding gives $-ay$. The sign inside the square is wrong.`,
              },
            ],
          },
        },
        {
          say: t`Shift $y$ by $a$. The rest is a normal probability, and by symmetry the area to the right of $-d_1$ is $N(d_1)$.`,
          tex: t`I_1=e^{\frac12(k+1)x+\frac14(k+1)^2\tau}\,N(d_1),\quad d_1=\frac x{\sqrt{2\tau}}+\tfrac12(k+1)\sqrt{2\tau}`,
        },
        {
          say: t`$I_2$ is the same with $k-1$ in place of $k+1$.`,
          tex: t`I_2=e^{\frac12(k-1)x+\frac14(k-1)^2\tau}\,N(d_2),\quad d_2=\frac x{\sqrt{2\tau}}+\tfrac12(k-1)\sqrt{2\tau}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'undo',
      title: 'Undo the disguise',
      steps: [
        {
          say: t`Multiply by $e^{\alpha x+\beta\tau}=e^{-\frac12(k-1)x-\frac14(k+1)^2\tau}$. For the first term, collect the exponents.`,
          tex: t`\tfrac12(k+1)x-\tfrac12(k-1)x=x,\qquad \tfrac14(k+1)^2\tau-\tfrac14(k+1)^2\tau=0`,
        },
        {
          say: 'For the second term, do the same.',
          tex: t`\tfrac12(k-1)x-\tfrac12(k-1)x=0,\qquad \tfrac14(k-1)^2\tau-\tfrac14(k+1)^2\tau=-k\tau`,
          ask: {
            prompt: t`What does $\tfrac14(k-1)^2\tau-\tfrac14(k+1)^2\tau$ simplify to?`,
            options: [
              { tex: t`-k\tau` },
              { tex: t`k\tau`, no: t`$(k+1)^2$ is the bigger square and it is subtracted.` },
              { tex: t`-\tfrac12\tau`, no: t`$(k-1)^2-(k+1)^2=-4k$. Divide by $4$.` },
            ],
          },
        },
        {
          say: 'So',
          tex: t`v=e^{x}N(d_1)-e^{-k\tau}N(d_2)`,
        },
        {
          say: t`Go back to rupees with $Ke^x=S$ and $k\tau=\frac{2r}{\sigma^2}\cdot\frac{\sigma^2(T-t)}2=r(T-t)$.`,
          tex: t`C=S\,N(d_1)-Ke^{-r(T-t)}N(d_2)`,
        },
        {
          say: t`And with $\sqrt{2\tau}=\sigma\sqrt{T-t}$:`,
          tex: t`d_{1,2}=\frac{\ln(S/K)+\left(r\pm\tfrac12\sigma^2\right)(T-t)}{\sigma\sqrt{T-t}}`,
          why: t`$\tfrac12(k+1)\sqrt{2\tau}=\tfrac12\left(\tfrac{2r}{\sigma^2}+1\right)\sigma\sqrt{T-t}=\frac{(r+\frac12\sigma^2)(T-t)}{\sigma\sqrt{T-t}}$. The other sign works the same way.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'The Black–Scholes formula',
      lines: [
        { tex: t`C(S,t)=S\,N(d_1)-Ke^{-r(T-t)}N(d_2)` },
        {
          tex: t`d_1=\frac{\ln(S/K)+(r+\frac12\sigma^2)(T-t)}{\sigma\sqrt{T-t}},\qquad d_2=d_1-\sigma\sqrt{T-t}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: our option, at last',
      ask: [t`$S=K=100$, $r=0.05$, $\sigma=0.2$, one year.`],
      work: [
        {
          tex: t`d_1=\frac{0+(0.05+0.02)\cdot1}{0.2}=${m(P.d1, 2)},\qquad d_2=0.35-0.2=${m(P.d2, 2)}`,
        },
        { tex: t`N(d_1)=${m(N(P.d1))},\qquad N(d_2)=${m(N(P.d2))}` },
        { tex: t`C=100(${m(N(P.d1))})-${m(PV, 4)}(${m(N(P.d2))})=${m(P.call, 4)}` },
        'The same number as adding up bells in section 6. You have just solved Black–Scholes.',
      ],
    },
    { kind: 'widget', id: 'formula' },
  ],
  problems: [
    {
      ask: [
        t`Price a three-month call with $S=210$, $K=200$, $r=0.08$, $\sigma=0.25$. Then price the put.`,
      ],
      work: [
        {
          tex: t`d_1=\frac{\ln(1.05)+(0.11125)(0.25)}{0.25\sqrt{0.25}}=${m(W.d1)},\qquad d_2=${m(W.d2)}`,
        },
        { tex: t`C=210(${m(N(W.d1))})-200e^{-0.02}(${m(N(W.d2))})=${m(W.call, 2)}` },
        { tex: t`P=C-S+Ke^{-r(T-t)}=${m(W.put, 2)}` },
      ],
    },
    {
      ask: [
        t`An interviewer asks for a price in your head: at the money, rate zero. Show that $C\approx0.4\,S\,\sigma\sqrt{T}$.`,
      ],
      hint: t`With $r=0$ and $S=K$, $d_1=-d_2=\tfrac12\sigma\sqrt T$, which is small.`,
      work: [
        {
          tex: t`C=S\left[N(d_1)-N(-d_1)\right]\approx S\cdot2d_1\,\varphi(0)=S\,\sigma\sqrt T\cdot\frac1{\sqrt{2\pi}}\approx0.4\,S\,\sigma\sqrt T`,
        },
        t`For $S=100$, $\sigma=0.2$, $T=1$ this gives ₹${f((100 * 0.2) / Math.sqrt(2 * Math.PI), 2)}. The exact price at zero rates is ₹${f(callAt({ ...EX, r: 0 }), 2)}.`,
      ],
    },
    {
      ask: [t`Derive the put formula without parity. Which steps change?`],
      work: [
        t`Only the starting curve: $u_0=\max(e^{\frac12(k-1)x}-e^{\frac12(k+1)x},0)$, which lives on $x<0$. The integrals now run from $-\infty$ up to $-x/\sqrt{2\tau}$, so each $N(d)$ becomes $N(-d)$ and the signs swap:`,
        { tex: t`P=Ke^{-r(T-t)}N(-d_2)-S\,N(-d_1)` },
        t`For our example this gives ₹${f(EX.k * Math.exp(-0.05) * N(-P.d2) - EX.s * N(-P.d1), 4)}, matching parity in section 1.`,
      ],
    },
    {
      ask: [t`Price an option that pays exactly ₹1 if $S_T>K$ and nothing otherwise.`],
      work: [
        t`The starting curve is $e^{\frac12(k-1)x}$ for $x>0$. That is $I_2$ alone, so`,
        { tex: t`V=e^{-r(T-t)}N(d_2)` },
        t`For our example it is worth ₹${f(Math.exp(-0.05) * N(P.d2), 4)}. So a call is $S\,N(d_1)$ worth of shares-if-exercised, minus $K$ of these.`,
      ],
    },
  ],
};

const verify: Section = {
  id: 'verify',
  title: 'Put it back and check',
  plain:
    'Anyone can copy a formula. Put yours back into the equation and see that it balances to zero. On the way you will find the hedge, and one small identity that makes everything else easy.',
  sources: [
    { id: 'hull', at: 'ch. 19' },
    { id: 'natenberg', at: 'ch. 18' },
    { id: 'oosterlee', at: '3.1.2' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'identity',
      title: 'The identity that does the work',
      steps: [
        {
          say: t`Write $\varphi(z)=\frac1{\sqrt{2\pi}}e^{-z^2/2}$ and $\theta=T-t$. Compare $\varphi$ at $d_1$ and $d_2$.`,
          tex: t`\frac{\varphi(d_2)}{\varphi(d_1)}=e^{\frac12(d_1^2-d_2^2)}=e^{\frac12(d_1-d_2)(d_1+d_2)}`,
        },
        {
          say: t`$d_1-d_2=\sigma\sqrt\theta$ and $d_1+d_2=2\,\frac{\ln(S/K)+r\theta}{\sigma\sqrt\theta}$, so`,
          tex: t`\frac{\varphi(d_2)}{\varphi(d_1)}=e^{\ln(S/K)+r\theta}=\frac SKe^{r\theta}`,
          ask: {
            prompt: t`Multiply $\tfrac12(d_1-d_2)(d_1+d_2)$ out. What is the ratio $\varphi(d_2)/\varphi(d_1)$?`,
            options: [
              { tex: t`\frac SKe^{r\theta}` },
              { tex: t`\frac KSe^{-r\theta}`, no: t`That is the ratio upside down.` },
              {
                tex: t`e^{\sigma^2\theta}`,
                no: t`$d_1+d_2$ contains $\ln(S/K)+r\theta$. The $\sigma\sqrt\theta$ cancels.`,
              },
            ],
          },
        },
        { say: 'Rearranged:', tex: t`S\,\varphi(d_1)=Ke^{-r\theta}\,\varphi(d_2)` },
      ],
    },
    {
      kind: 'derive',
      id: 'greeks',
      title: 'The slopes of the price',
      steps: [
        {
          say: t`Differentiate $C=SN(d_1)-Ke^{-r\theta}N(d_2)$ in $S$. Both $d$’s depend on $S$, with the same derivative.`,
          tex: t`C_S=N(d_1)+\left[S\varphi(d_1)-Ke^{-r\theta}\varphi(d_2)\right]\pd{d_1}S`,
        },
        {
          say: 'The bracket is zero by the identity. This is the number of shares in the hedge.',
          tex: t`\Delta=C_S=N(d_1)`,
          ask: {
            prompt: 'Use the identity. What is left?',
            options: [
              { tex: t`N(d_1)` },
              { tex: t`N(d_2)`, no: t`$N(d_2)$ is the coefficient of $K$, not of $S$.` },
              {
                tex: t`N(d_1)+\varphi(d_1)`,
                no: t`The bracket vanishes completely, because $S\varphi(d_1)=Ke^{-r\theta}\varphi(d_2)$.`,
              },
            ],
          },
        },
        {
          say: t`Differentiate again, with $\partial d_1/\partial S=1/(S\sigma\sqrt\theta)$.`,
          tex: t`\Gamma=C_{SS}=\frac{\varphi(d_1)}{S\sigma\sqrt\theta}`,
        },
        {
          say: t`In time, the identity again removes most terms. Only the difference between $d_1$ and $d_2$ survives.`,
          tex: t`C_t=-\frac{S\varphi(d_1)\sigma}{2\sqrt\theta}-rKe^{-r\theta}N(d_2)`,
          why: t`$C_t=S\varphi(d_1)\partial_td_1-Ke^{-r\theta}\varphi(d_2)\partial_td_2-rKe^{-r\theta}N(d_2)$. By the identity the first two make $S\varphi(d_1)\,\partial_t(d_1-d_2)=S\varphi(d_1)\,\partial_t(\sigma\sqrt{T-t})$.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'balance',
      title: 'The equation balances',
      steps: [
        {
          say: t`The bend term first.`,
          tex: t`\tfrac12\sigma^2S^2\,\Gamma=\frac{S\varphi(d_1)\sigma}{2\sqrt\theta}`,
          ask: {
            prompt: t`Put $\Gamma=\frac{\varphi(d_1)}{S\sigma\sqrt\theta}$ into $\tfrac12\sigma^2S^2\Gamma$.`,
            options: [
              { tex: t`\frac{S\varphi(d_1)\sigma}{2\sqrt\theta}` },
              { tex: t`\frac{\varphi(d_1)\sigma}{2S\sqrt\theta}`, no: t`$S^2/S=S$, on top.` },
              {
                tex: t`\frac{S\varphi(d_1)\sigma\sqrt\theta}{2}`,
                no: t`$\sqrt\theta$ stays underneath.`,
              },
            ],
          },
        },
        {
          say: t`It is exactly the first part of $C_t$ with the opposite sign. Together they leave`,
          tex: t`C_t+\tfrac12\sigma^2S^2\,\Gamma=-rKe^{-r\theta}N(d_2)`,
        },
        {
          say: 'And the last two terms of the equation are',
          tex: t`rS\,N(d_1)-rC=rKe^{-r\theta}N(d_2)`,
        },
        { say: 'They cancel.', tex: t`C_t+\tfrac12\sigma^2S^2C_{SS}+rSC_S-rC=0\quad\checkmark` },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Last, the final day. As $t\to T$, $d_1$ and $d_2$ both run to $+\infty$ if $S>K$ and to $-\infty$ if $S<K$. So $C\to S-K$ or $C\to0$, which is the payoff.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the numbers balance too',
      ask: ['Our option, term by term, in rupees per year.'],
      work: [
        {
          tex: t`\begin{aligned}C_t&=${m(P.theta)}\\\tfrac12\sigma^2S^2\Gamma&=${m(0.5 * 0.04 * 1e4 * P.gamma)}\\rS\Delta&=${m(5 * P.delta)}\\-rC&=${m(-0.05 * P.call)}\\\text{sum}&=${m(Math.abs(P.theta + 200 * P.gamma + 5 * P.delta - 0.05 * P.call))}\end{aligned}`,
        },
        t`To hedge one sold call you hold ${f(P.delta, 2)} shares today. If the share moves by ₹1, you change that by about ${f(P.gamma, 3)}.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Six months later the share is at ₹105. Find the call’s price and the number of shares in the hedge.`,
      ],
      work: [
        { tex: t`d_1=${m(HALF.d1)},\quad d_2=${m(HALF.d2)}` },
        { tex: t`C=105(${m(N(HALF.d1))})-100e^{-0.025}(${m(N(HALF.d2))})=${m(HALF.call, 2)}` },
        t`The hedge is ${f(HALF.delta, 2)} shares, up from ${f(P.delta, 2)}. You bought more as the price rose.`,
      ],
    },
    {
      ask: [t`Find the vega, $\partial C/\partial\sigma$, using the identity.`],
      work: [
        { tex: t`C_\sigma=S\varphi(d_1)\,\pd{}{\sigma}(d_1-d_2)=S\,\varphi(d_1)\sqrt\theta` },
        t`Always positive, so each price matches exactly one volatility. That is why implied volatility exists. For our example it is ${f(P.vega, 2)}, so one more point of volatility adds ₹${f(P.vega / 100, 2)}.`,
      ],
    },
    {
      ask: [
        t`Show that $\tfrac12\sigma^2S^2\Gamma=-C_t$ when the rate is zero, and say what it means.`,
      ],
      work: [
        t`Set $r=0$ in the equation. What a hedged owner gains from movement is exactly what the option loses to time. Neither side has an edge if the share moves with volatility $\sigma$. Section 12 asks what happens if it does not.`,
      ],
    },
  ],
};

export const DERIVE: readonly Section[] = [
  question,
  movement,
  ito,
  hedge,
  heat,
  solveHeat,
  integral,
  verify,
];
