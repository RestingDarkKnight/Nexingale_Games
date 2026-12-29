/** 10.7 Grids, 10.8 Monte Carlo pricing and 10.9 American options by simulation. */
import type { Section } from '../../course/types';

const t = String.raw;

const grids: Section = {
  id: 'grids',
  title: 'Solve the equation on a grid',
  plain:
    'Most options have no formula. But the equation is simple on a grid: at the end you know every price, and each step back is a little arithmetic. The art is to keep it from exploding.',
  sources: [{ id: 'hull', at: '21.8' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Finite differences',
      lines: [
        t`Take share prices $S_i=i\,\Delta S$ and times $\Delta t$ apart. Write $V_i$ for the value at a node and replace slopes by differences:`,
        {
          tex: t`V_S\approx\frac{V_{i+1}-V_{i-1}}{2\Delta S},\qquad V_{SS}\approx\frac{V_{i+1}-2V_i+V_{i-1}}{\Delta S^2}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'explicit',
      title: 'The explicit scheme is a tree',
      steps: [
        {
          say: t`Put the differences at the later time, where all values are known. Since $S_i=i\Delta S$, the $\Delta S$ cancels.`,
          tex: t`\tfrac12\sigma^2S_i^2V_{SS}\approx\tfrac12\sigma^2i^2\,(V_{i+1}-2V_i+V_{i-1})`,
        },
        {
          say: 'Solve for the value one step earlier.',
          tex: t`V_i^{\text{new}}=\alpha_iV_{i-1}+\beta_iV_i+\gamma_iV_{i+1}`,
        },
        {
          say: t`The weights are`,
          tex: t`\begin{aligned}\alpha_i&=\tfrac12\Delta t(\sigma^2i^2-ri)\\\beta_i&=1-\Delta t(\sigma^2i^2+r)\\\gamma_i&=\tfrac12\Delta t(\sigma^2i^2+ri)\end{aligned}`,
          ask: {
            prompt: t`What do $\alpha_i+\beta_i+\gamma_i$ add up to?`,
            options: [
              { tex: t`1-r\Delta t` },
              { tex: t`1`, no: 'There is also one step of discounting.' },
              { tex: t`0`, no: 'Then a payoff of one everywhere would be worth nothing.' },
            ],
          },
        },
        {
          say: t`So they are discounted chances: down, stay, up. A tree with three branches. If $\beta_i<0$, a “chance” is negative, and errors grow. We need`,
          tex: t`\Delta t\le\frac1{\sigma^2i_{\max}^2+r}`,
        },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`With $60$ cells up to $S=300$ and $\sigma=20\%$ this means $\Delta t\le\tfrac1{144}$ of a year. Double the cells, and you need four times as many steps.`,
      ],
    },
    {
      kind: 'derive',
      id: 'implicit',
      title: 'The implicit scheme, and the one in the middle',
      steps: [
        {
          say: t`Put the differences at the earlier time instead, where the values are unknown. Each node now ties three unknowns together.`,
          tex: t`-\alpha_iV^{\text{new}}_{i-1}+(2-\beta_i)V^{\text{new}}_i-\gamma_iV^{\text{new}}_{i+1}=V_i`,
        },
        {
          say: t`This is a system with three diagonals. One sweep down and one sweep up solve it, in time proportional to the number of nodes. How is a short wave changed by one step?`,
          tex: t`\text{explicit: }1-4\lambda\qquad\text{implicit: }\frac1{1+4\lambda}`,
          ask: {
            prompt: t`For which $\lambda>0$ is the implicit factor below one in size?`,
            options: [
              { tex: t`\text{all}` },
              { tex: t`\lambda<\tfrac12`, no: 'That is the limit for the explicit scheme.' },
              { tex: t`\text{none}`, no: t`$1+4\lambda$ is always above one.` },
            ],
          },
        },
        {
          say: 'So it never explodes. Its error is of first order in time. The average of both schemes, by Crank and Nicolson, is of second order.',
          tex: t`\frac{1-2\lambda}{1+2\lambda}`,
          why: t`For large $\lambda$ this factor is close to $-1$: short waves do not grow, but they do not die either, and flip sign at each step. Near a corner of the payoff you see ripples, above all in gamma. The usual cure is to start with two or four small implicit steps.`,
        },
      ],
    },
    { kind: 'widget', id: 'grid' },
    {
      kind: 'example',
      title: 'Example: one step by hand',
      ask: [
        t`$\Delta S=10$, $\sigma=20\%$, $r=5\%$, $\Delta t=\tfrac1{12}$, a call with strike $100$ at expiry. Find the value one step before at $S=100$.`,
      ],
      work: [
        t`$i=10$: $\sigma^2i^2=4$, $ri=0.5$. $\alpha=\tfrac{3.5}{24}=0.146$, $\beta=1-\tfrac{4.05}{12}=0.663$, $\gamma=\tfrac{4.5}{24}=0.1875$. Neighbours are $0,0,10$, so $V=1.875$. The formula gives $2.51$: this grid is far too coarse, and the corner sits right on a node.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: edges',
      ask: ['Which values do you set at the two ends of the grid?'],
      work: [
        t`Call: $0$ at $S=0$, and $S-Ke^{-r\tau}$ far out. Put: $Ke^{-r\tau}$ at $0$ and $0$ far out. Knock-out barrier: put the edge of the grid exactly on the barrier and set the rebate there. A barrier between two nodes is the most common reason for wrong barrier prices.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, an American put',
      ask: ['What do you change for early exercise?'],
      work: [
        t`After each step take $V_i=\max(V_i,K-S_i)$. That is all. The grid gives all share prices at once, so delta and gamma are read off from neighbours, without a second run. This is why desks use grids for anything with one or two risks and early exercise.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$\sigma=30\%$, $100$ cells. What is the largest stable explicit time step?`],
      work: [t`$\tfrac1{0.09\times10^4}=\tfrac1{900}$ of a year.`],
    },
    {
      ask: [t`Where is $\alpha_i<0$, and what does it mean?`],
      work: [
        t`For $\sigma^2i<r$: near $S=0$ the drift is stronger than the noise. One cures it with a one-sided difference for the slope, or by working in $\ln S$.`,
      ],
    },
    {
      ask: [t`Why is it useful to use $x=\ln S$?`],
      work: [
        t`The equation then has constant coefficients: $V_t+(r-\tfrac12\sigma^2)V_x+\tfrac12\sigma^2V_{xx}=rV$. One set of weights for all nodes.`,
      ],
    },
    {
      ask: [
        t`An explicit grid needs $1$ second. How long with half the $\Delta S$? And an implicit one with the same number of time steps?`,
      ],
      work: [t`Twice the nodes, four times the steps: $8$ seconds. Implicit: $2$ seconds.`],
    },
    {
      ask: [
        t`Halving $\Delta S$ and $\Delta t$ in Crank–Nicolson changes the price from $10.42$ to $10.443$. Estimate the limit.`,
      ],
      work: [t`Second order: the error falls by $4$. $10.443+\tfrac{0.023}3=10.451$.`],
    },
  ],
};

const monte: Section = {
  id: 'monte-carlo-pricing',
  title: 'Price by playing it out',
  plain:
    'When a payoff depends on the whole path or on many shares, play out thousands of futures and take the mean. It always works, it is never exact, and a few tricks make it a thousand times better.',
  sources: [
    { id: 'oosterlee', at: 'ch. 9' },
    { id: 'hull', at: '21.6, 21.7' },
  ],
  blocks: [
    {
      kind: 'result',
      title: 'The recipe',
      lines: [
        t`1. Simulate the path under the fair odds (drift $r$, not $\mu$).`,
        '2. Work out the payoff on each path and discount it.',
        t`3. Report the mean $\bar V$ and its standard error $\tfrac{s}{\sqrt N}$. A Monte Carlo price without its error is not a result.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: an average has no formula',
      ask: [
        t`An Asian call pays $(A-K)^+$, where $A$ is the mean of $12$ monthly prices. $S=K=100$, $r=5\%$, $\sigma=20\%$, one year. What is it worth?`,
      ],
      work: [
        t`A sum of lognormals has no simple law. For geometric Brownian motion we can simulate each month exactly, with no step error. $100{,}000$ paths give $6.16\pm0.05$. The plain call costs $10.45$: an average moves less than the last price, and its mean is lower.`,
      ],
    },
    {
      kind: 'derive',
      id: 'control',
      title: 'Correct with something you know',
      steps: [
        {
          say: t`The geometric mean $G=(S_1\cdots S_n)^{1/n}$ is lognormal, because the log of it is a sum of normals. So its call has a formula.`,
          tex: t`\ln G=\frac1n\sum_{i=1}^n\ln S_i\;\sim\;N(m,v)`,
        },
        {
          say: 'With n even steps the weights are 1, 2, … n, as each early move is in all later prices.',
          tex: t`v=\frac{\sigma^2T}{n^3}\sum_{i=1}^ni^2=\sigma^2T\,\frac{(n+1)(2n+1)}{6n^2}`,
          ask: {
            prompt: t`What is $v$ for very many fixings?`,
            options: [
              { tex: t`\tfrac13\sigma^2T` },
              { tex: t`\sigma^2T`, no: 'That is the variance of the last price.' },
              { tex: t`0`, no: 'All prices move together. The average does not settle down.' },
            ],
          },
        },
        {
          say: t`Simulate both payoffs on the same paths. Known price of the geometric one: $5.940$.`,
          tex: t`V^*=\bar V-b\,\big(\bar V_G-5.940\big),\qquad b=\frac{\operatorname{Cov}(V,V_G)}{\operatorname{Var}V_G}`,
        },
        {
          say: t`The two payoffs have a correlation of $0.9996$, so almost all noise goes.`,
          tex: t`\frac{\operatorname{Var}V^*}{\operatorname{Var}V}=1-\rho^2\approx\frac1{1200}`,
          why: 'One thousand paths now do the work of more than a million.',
        },
      ],
    },
    { kind: 'widget', id: 'asian' },
    {
      kind: 'text',
      lines: [
        t`Two errors live side by side. The random one falls like $\tfrac1{\sqrt N}$. The step error, or bias, comes from time steps and does not fall with more paths at all. With Euler steps it is of order $h$. For a total error $\varepsilon$ you need $h\sim\varepsilon$ and $N\sim\varepsilon^{-2}$, so the work grows like $\varepsilon^{-3}$: ten times better costs a thousand times more.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: barriers between the steps',
      ask: [
        'You price a knock-out option with daily steps, but the barrier is watched all the time. Which way is the price wrong?',
      ],
      work: [
        t`Too high. Paths that cross and come back between two looks are missed, and the error is only of order $\sqrt h$. Cure: between two points $x_1,x_2$ below the barrier $a$ (in logs), the path has touched it with chance $e^{-2(a-x_1)(a-x_2)/\sigma^2h}$, by reflection. Multiply each path by its chance to survive.`,
      ],
    },
    {
      kind: 'derive',
      id: 'greeks',
      title: 'Greeks from the same paths',
      steps: [
        {
          say: t`Bump: price at $S\pm\epsilon$ and take the difference. Use the same random numbers for both, or the noise is divided by $\epsilon$.`,
          tex: t`\Delta\approx\frac{V(S+\epsilon)-V(S-\epsilon)}{2\epsilon}`,
        },
        {
          say: 'Pathwise: differentiate the payoff. Good for calls, wrong for payoffs that jump (topic 7.2).',
          tex: t`\Delta=e^{-rT}\,\E\Big[\frac{S_T}{S_0}\mathbf1_{S_T>K}\Big]`,
        },
        {
          say: t`Likelihood ratio: leave the payoff alone and differentiate the density. With $Z$ the normal draw:`,
          tex: t`\Delta=e^{-rT}\,\E\Big[g(S_T)\,\frac{Z}{S_0\sigma\sqrt T}\Big]`,
          ask: {
            prompt: 'When is this the best choice?',
            options: [
              { tex: t`\text{When the payoff jumps}` },
              {
                tex: t`\text{When the payoff is smooth}`,
                no: 'Then the pathwise way has less noise.',
              },
              {
                tex: t`\text{When }T\text{ is tiny}`,
                no: t`The weight grows like $\tfrac1{\sqrt T}$.`,
              },
            ],
          },
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a basket',
      ask: ['An option on the worst of five shares. What do you need beyond five volatilities?'],
      work: [
        t`Ten correlations. Turn five independent normals into correlated ones with the Cholesky factor (topic 3.3), and simulate. A grid with $100$ points for each share would need $10^{10}$ nodes. The simulation needs the same number of paths as before, just five times the arithmetic.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$10{,}000$ paths give $8.20$ with $s=12$. Give the $95\%$ range. How many paths for an error of one paisa, at one standard error?`,
      ],
      work: [t`$\pm1.96\times0.12=\pm0.24$. $(12/0.01)^2=1.44$ million.`],
    },
    {
      ask: [t`What does put-call parity give as a control variate for a call?`],
      work: [
        t`The share itself: $\E[e^{-rT}S_T]=S_0$ is known. For deep calls it removes nearly all noise.`,
      ],
    },
    {
      ask: [
        t`Halving the step moves an Euler price from $7.10$ to $7.04$. Estimate the price without step error.`,
      ],
      work: [t`The bias is of order $h$: $2(7.04)-7.10=6.98$.`],
    },
    {
      ask: [
        t`Two logs $x_1=x_2$ lie $1\%$ below a barrier, $\sigma=20\%$, one day apart ($h=\tfrac1{252}$). With which chance was it touched in between?`,
      ],
      work: [t`$e^{-2(0.01)^2/(0.04/252)}=e^{-1.26}=28\%$.`],
    },
    {
      ask: [t`Derive the likelihood-ratio weight for vega in the case $r=0$.`],
      work: [
        t`The density of $x=\ln S_T$ is normal with mean $\ln S_0-\tfrac12\sigma^2T$ and variance $\sigma^2T$. The derivative of its log in $\sigma$ is $\tfrac{Z^2-1}\sigma-Z\sqrt T$.`,
      ],
    },
  ],
};

const regress: Section = {
  id: 'longstaff-schwartz',
  title: 'Early exercise by regression',
  plain:
    'Simulation goes forward, early exercise needs to look back. Longstaff and Schwartz found the bridge in 2001: at each date, fit a curve through what the paths got later, and use it to judge whether waiting is worth it.',
  sources: [{ id: 'hull', at: '27.8' }],
  blocks: [
    {
      kind: 'text',
      lines: [
        t`On one path you see the future, and that is the trap. If you exercise whenever it turns out to be best on that path, you use information that no trader has, and the price is much too high. You must use the mean over all futures from here. A new simulation from every point would be exact and hopeless: $1000$ paths from each of $1000$ points at each of $50$ dates.`,
      ],
    },
    {
      kind: 'derive',
      id: 'lsm',
      title: 'The method',
      steps: [
        {
          say: t`The value of waiting is a function of today’s price: a conditional mean.`,
          tex: t`w(s)=\tilde{\E}\big[\text{discounted later cash}\mid S_t=s\big]`,
        },
        {
          say: t`A conditional mean is the best forecast in mean square (topic 3.2). So find it by least squares over the paths, with a few simple functions.`,
          tex: t`w(s)\approx a_0+a_1s+a_2s^2`,
          ask: {
            prompt: 'Which paths should enter the fit?',
            options: [
              { tex: t`\text{Those in the money at }t` },
              {
                tex: t`\text{All}`,
                no: 'Out of the money there is no decision to make, and these points would bend the curve.',
              },
              {
                tex: t`\text{Those that end in the money}`,
                no: 'That would look into the future.',
              },
            ],
          },
        },
        {
          say: t`On each path: if the payoff now is above $w(s)$, stop and put the payoff there. If not, keep the later cash. Go back one date and repeat.`,
          tex: t`C\leftarrow\begin{cases}g(s)&g(s)>w(s)\\e^{-rh}C&\text{else}\end{cases}`,
        },
        {
          say: 'The fit is used only for the decision, never as the value. So errors in the fit do little harm: near the border both choices are worth almost the same.',
          tex: t`V_0=\text{mean of the discounted cash}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: eight paths by hand',
      ask: [
        t`A put with strike $100$ can be used at dates $1$ and $2$. One step discounts by $0.95$. Prices at the two dates on eight paths:`,
        t`$(95,89)$, $(92,88)$, $(104,96)$, $(84,86)$, $(97,93)$, $(88,87)$, $(108,112)$, $(94,99)$.`,
      ],
      work: [
        t`Six paths are in the money at date $1$. Their discounted later cash: $10.45$, $11.40$, $13.30$, $6.65$, $12.35$, $0.95$. A straight line through these points has slope $-0.605$, and gives the value of waiting:`,
        t`at $95$: $7.17$ against $5$ now, wait. At $92$: $8.98$ against $8$, wait. At $84$: $13.82$ against $16$, stop. At $97$: wait. At $88$: $11.40$ against $12$, stop. At $94$: $7.77$ against $6$, wait.`,
        t`Note the last path: waiting brings only $0.95$, but you could not know. Cash at date $1$: $10.45$, $11.40$, $3.80$, $16$, $6.65$, $12$, $0$, $0.95$. Its mean times $0.95$ is $7.27$. Without early use it is $6.99$.`,
      ],
    },
    { kind: 'widget', id: 'regress' },
    {
      kind: 'text',
      lines: [
        t`Is the answer too high or too low? The fitted rule is not the best one, so the price is a bit low. But the same paths were used to find the rule and to judge it, so it is a bit high. To be clean, fit the rule on one set of paths and price with another. Then you have a true lower limit. An upper limit comes from the dual problem (Rogers; Haugh and Kogan): give the holder full sight of the future, and take away a martingale as payment for it.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a callable note',
      ask: [
        'A note on the worst of three shares can be called back by the bank every quarter. Which inputs go into the fit?',
      ],
      work: [
        t`All that the decision may depend on: the level of the worst share, that of the second worst, perhaps their products. Six to ten functions are common. The bank holds the option here, so a poor rule gives a poor price for the bank, not a danger. If the client holds it, a poor rule means that you sell too cheap.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: how good is it?',
      ask: [
        t`The one-year put of topic 10.6 is worth $6.09$. What does regression give with $50$ dates and $1$, $s$, $s^2$?`,
      ],
      work: [
        t`With a few thousand paths, around $6.0$ to $6.1$, with a standard error of about $0.05$ to $0.1$. For one share a tree is faster and exact. The method earns its place from three risk factors up.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`What price do you get for the eight paths if you exercise with perfect foresight at date $1$ or $2$?`,
      ],
      work: [
        t`Take the larger of now and the discounted later cash: $10.45$, $11.40$, $3.80$, $16$, $6.65$, $12.35$, $0$, $6$. The mean is $8.33$, times $0.95$: $7.91$. Far too high.`,
      ],
    },
    {
      ask: [
        t`Fit a constant instead of a line in the example. What is the rule, and what is the price?`,
      ],
      work: [
        t`The constant is the mean, $9.18$. Stop if the payoff is above: at $84$ and $88$, the same as before. $7.27$.`,
      ],
    },
    {
      ask: [
        t`Why should you scale the price, for example by $K$, before fitting powers up to $s^5$?`,
      ],
      work: [t`$100^{10}$ and $1$ in one system of equations lose all digits.`],
    },
    {
      ask: [t`An American call without dividends is priced this way. What should the rule find?`],
      work: [t`Never stop early. Any early stop is an error of the fit, and lowers the price.`],
    },
    {
      ask: [t`Where else in this course have you met “value now or value of going on”?`],
      work: [
        t`In dynamic programming on the tree (topic 10.2). In part 15 the same fit of a value function to simulated results is called reinforcement learning.`,
      ],
    },
  ],
};

export const GRIDS: readonly Section[] = [grids];
export const MONTE: readonly Section[] = [monte];
export const REGRESS: readonly Section[] = [regress];
