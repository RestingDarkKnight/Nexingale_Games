/** 10.1 One-step tree, 10.2 many-step tree and 10.3 from tree to Black-Scholes. */
import type { Section } from '../../course/types';

const t = String.raw;

const one: Section = {
  id: 'one-step',
  title: 'Two futures, one price',
  plain:
    'Suppose a share can only go to one of two prices. Then you can copy any option on it with shares and a loan. The copy has a price, so the option has the same one. Nobody needs to know how likely a rise is.',
  sources: [
    { id: 'shreve-1', at: '1.1' },
    { id: 'hull', at: '13.1, 13.2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'One-step tree',
      lines: [
        t`The share goes from $S$ to $uS$ or $dS$, with $d<u$. Cash grows by the factor $R$. The option will be worth $V_u$ or $V_d$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'copy',
      title: 'Copy the option',
      steps: [
        {
          say: t`Hold $\Delta$ shares and $B$ in cash. You want to match both ends.`,
          tex: t`\Delta uS+BR=V_u,\qquad\Delta dS+BR=V_d`,
        },
        {
          say: 'Subtract. The cash drops out.',
          tex: t`\Delta=\frac{V_u-V_d}{(u-d)S}`,
          ask: {
            prompt: 'What does this number say?',
            options: [
              { tex: t`\text{Option move over share move}` },
              { tex: t`\text{Chance of a rise}`, no: 'No chance has been used so far.' },
              { tex: t`\text{Price of the option}`, no: 'It is a number of shares.' },
            ],
          },
        },
        {
          say: t`Put it back to find $B$, and add up the cost $V=\Delta S+B$. Sort the terms by $V_u$ and $V_d$.`,
          tex: t`V=\frac1R\Big[\frac{R-d}{u-d}\,V_u+\frac{u-R}{u-d}\,V_d\Big]`,
        },
        {
          say: t`The two weights add up to one. Call the first $q$.`,
          tex: t`V=\frac{q\,V_u+(1-q)\,V_d}R,\qquad q=\frac{R-d}{u-d}`,
          why: t`It looks like a discounted mean. But $q$ is not anybody’s forecast. It is the chance of a rise that would make the share grow at the rate of cash: $quS+(1-q)dS=RS$.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'When is the tree free of free money?',
      lines: [
        t`Exactly when $d<R<u$, that is when $0<q<1$. If $R\ge u$, cash always beats the share: sell the share short and lend. If $R\le d$, borrow and buy.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a call by hand',
      ask: [
        t`$S=100$, $u=1.2$, $d=0.9$, $R=1.05$. Price a call with strike $105$, and write down the hedge.`,
      ],
      work: [
        t`$q=\tfrac{1.05-0.9}{0.3}=0.5$. The call pays $15$ or $0$, so $V=\tfrac{7.5}{1.05}=7.14$. $\Delta=\tfrac{15}{30}=0.5$: buy half a share for $50$ and borrow $42.86$.`,
        t`Check: up, $60-45=15$. Down, $45-45=0$. Right in both.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: but a rise is almost certain!',
      ask: [
        t`You are sure that the share rises with chance $90\%$. Then the call pays $13.5$ on average. Is $7.14$ not far too cheap?`,
      ],
      work: [
        t`Then the share is too cheap as well: its mean is $117$ for $100$. The call gives you nothing that half a share and a loan do not. If you like the call at $8$, buy the copy for $7.14$. Your view decides whether you want the position. It does not change its price.`,
      ],
    },
    { kind: 'widget', id: 'step' },
    {
      kind: 'example',
      title: 'Example: on the desk, a wrong quote',
      ask: [t`Someone pays $8$ for that call. What do you do, and what do you earn?`],
      work: [
        t`Sell it for $8$, buy the copy for $7.14$. At the end the copy pays exactly what you owe. $0.86$ stays with you, whatever the share does. In life the copy must be adjusted, trades cost money, and there are more than two futures. That is the rest of this part.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Price the put with strike $105$ in the same tree, directly and by parity.`],
      work: [
        t`It pays $0$ or $15$: $\tfrac{7.5}{1.05}=7.14$. Parity: $7.14-100+\tfrac{105}{1.05}=7.14$. The strike is at the forward, so both are equal.`,
      ],
    },
    {
      ask: [
        t`$S=50$, up $60$, down $40$, $R=1$. Find $q$, and the price of a digital that pays $1$ after a rise.`,
      ],
      work: [t`$q=\tfrac12$, price $0.5$. The hedge is $\Delta=\tfrac1{20}$ share.`],
    },
    {
      ask: [t`A share at $100$ goes to $104$ or $106$. $R=1.03$. Where is the free money?`],
      work: [t`$R<d$: borrow $100$, buy the share, and have at least $1$ over.`],
    },
    {
      ask: [
        t`Now three futures: $120$, $100$, $90$. Can you still copy the call with strike $105$?`,
      ],
      work: [
        t`Three equations, two unknowns: no. Only bounds are left. With a second option you can trade, you are back to three unknowns.`,
      ],
    },
    {
      ask: [
        t`What happens to $q$ if the real chance of a rise goes from $50\%$ to $90\%$ while $S$, $u$, $d$ and $R$ stay the same?`,
      ],
      work: [
        t`Nothing. In truth $S$ would jump when people learn this, and that would change the price.`,
      ],
    },
  ],
};

const many: Section = {
  id: 'many-steps',
  title: 'Work back from the end',
  plain:
    'A long tree is many small trees. Price the last step, then the one before, until you are at today. The same walk back handles payoffs that depend on the whole path, and early exercise.',
  sources: [
    { id: 'shreve-1', at: '1.2, 1.3 and ch. 3' },
    { id: 'hull', at: '13.3 to 13.5' },
  ],
  blocks: [
    {
      kind: 'example',
      title: 'Example: two steps',
      ask: [t`Use $S=100$, $u=1.2$, $d=0.9$, $R=1.05$ twice. Price the call with strike $105$.`],
      work: [
        t`End prices $144$, $108$, $81$ pay $39$, $3$, $0$. One step before: $\tfrac{0.5(39)+0.5(3)}{1.05}=20$ at $120$, and $\tfrac{1.5}{1.05}=1.43$ at $90$. Today: $\tfrac{0.5(20)+0.5(1.43)}{1.05}=10.20$.`,
        t`The hedge moves: today $\tfrac{20-1.43}{30}=0.62$ shares. After a rise $\tfrac{36}{36}=1$, after a fall $\tfrac3{27}=0.11$. You buy more when the share has risen and sell when it has fallen. No money is added on the way.`,
      ],
    },
    {
      kind: 'derive',
      id: 'direct',
      title: 'Straight to the end',
      steps: [
        {
          say: t`Each step takes a fair mean and divides by $R$. By the tower rule $n$ steps make one mean.`,
          tex: t`V_0=\frac1{R^n}\,\tilde{\E}[V_n]`,
        },
        {
          say: t`The number of rises is binomial with chance $q$.`,
          tex: t`V_0=\frac1{R^n}\sum_{i=0}^n\binom niq^i(1-q)^{n-i}\,g\big(u^id^{n-i}S\big)`,
          ask: {
            prompt: t`Check with $n=2$. What is the weight of the middle price?`,
            options: [
              { tex: t`2q(1-q)` },
              { tex: t`q(1-q)`, no: 'Two paths lead there: up-down and down-up.' },
              { tex: t`\tfrac13`, no: 'The three ends are not equally likely.' },
            ],
          },
        },
        {
          say: t`In the example: $\tfrac{0.25(39)+0.5(3)}{1.1025}=10.20$, as before.`,
          tex: t`\tilde{\E}[V_n\mid\mathcal F_m]=R^{\,n-m}\,V_m`,
          why: 'In words: under the fair odds, every discounted price is a martingale.',
        },
      ],
    },
    {
      kind: 'definition',
      term: 'State price',
      lines: [
        t`The price today of $1$ paid only if one particular path happens. For a path $\omega$ with $k$ rises it is $\psi(\omega)=\tfrac{q^k(1-q)^{n-k}}{R^n}$. Every claim is a sum: $V_0=\sum_\omega\psi(\omega)V(\omega)$.`,
      ],
    },
    { kind: 'widget', id: 'tree' },
    {
      kind: 'example',
      title: 'Example: a payoff that remembers',
      ask: [
        t`Same tree. A lookback pays, at the end, the highest price on the path less the last one. What is it worth?`,
      ],
      work: [
        t`Paths: UU $144-144=0$, UD $120-108=12$, DU $108-108=0$, DD $100-81=19$. Each state price is $\tfrac{0.25}{1.1025}=0.2268$. So $0.2268\times31=7.03$. UD and DU end at the same price and pay differently, so here you must follow paths, not nodes. With $n$ steps there are $2^n$ of them. Often it helps to add one number to the state: (price, highest so far).`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the right to stop early',
      ask: [t`Price the American put with strike $105$ in this tree.`],
      work: [
        t`At the end: $0$, $0$, $24$. At $90$, waiting is worth $\tfrac{12}{1.05}=11.43$, but using it now gives $15$. Take $15$. At $120$: $0$. Today: waiting is worth $\tfrac{7.5}{1.05}=7.14$, using it $5$. So it is worth $7.14$. The European put costs only $5.44$. One “max” at each node is all it takes.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Why is it enough to look one step ahead at each node? The value there already contains the best plan for the rest. This idea, solve the end first and work back, is called dynamic programming. You will meet it again in reinforcement learning, in part 15.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find the four state prices of the two-step tree, and their sum.`],
      work: [t`$0.2268$ each, sum $0.907=\tfrac1{1.05^2}$, the price of $1$ for sure.`],
    },
    {
      ask: [
        t`In the two-step tree price a call with strike $105$ that dies if the price is ever below $95$.`,
      ],
      work: [t`Only UU and UD survive: $0.2268\times(39+3)=9.52$.`],
    },
    {
      ask: [t`Verify that the two-step hedge pays for itself after a rise.`],
      work: [
        t`Start: $0.619$ shares and $10.20-61.90=-51.70$ in cash. After a rise: $74.29-54.29=20$, exactly the value there. Rebalance to $1$ share with a debt of $100$.`,
      ],
    },
    {
      ask: [t`Price $S_2^2$ paid at the second date.`],
      work: [t`$\tfrac{0.25(144^2)+0.5(108^2)+0.25(81^2)}{1.1025}=\tfrac{12656}{1.1025}=11479.6$.`],
    },
    {
      ask: [t`A tree has $50$ steps. How many nodes at the end, how many paths?`],
      work: [
        t`$51$ nodes and $2^{50}\approx10^{15}$ paths. That is why trees that recombine ($ud=du$) matter.`,
      ],
    },
  ],
};

const limit: Section = {
  id: 'tree-to-formula',
  title: 'From tree to Black–Scholes',
  plain:
    'Make the steps smaller and smaller. The jagged tree turns into Brownian motion, and its price settles down on the famous formula. This is the most elementary proof there is.',
  sources: [
    { id: 'hull', at: '13.7 to 13.9' },
    { id: 'shreve-2', at: '3.2.7' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'choose-u',
      title: 'How large must a step be?',
      steps: [
        {
          say: t`Cut $T$ into $n$ steps of length $h=\tfrac Tn$. The variance of the log price over one step should be $\sigma^2h$.`,
          tex: t`u=e^{\sigma\sqrt h},\qquad d=e^{-\sigma\sqrt h}`,
        },
        {
          say: t`Now $R=e^{rh}$. Expand $q=\tfrac{R-d}{u-d}$ for small $h$.`,
          tex: t`q\approx\frac12+\frac{(r-\tfrac12\sigma^2)\sqrt h}{2\sigma}`,
          ask: {
            prompt: t`The top is $e^{rh}-e^{-\sigma\sqrt h}$. What is it up to order $h$?`,
            options: [
              { tex: t`\sigma\sqrt h+(r-\tfrac12\sigma^2)h` },
              {
                tex: t`\sigma\sqrt h+rh`,
                no: t`The exponential has a term $\tfrac12\sigma^2h$ too.`,
              },
              { tex: t`rh`, no: t`$\sqrt h$ is much larger than $h$.` },
            ],
          },
        },
        {
          say: t`The mean of one log step under the fair odds is $(2q-1)\sigma\sqrt h$.`,
          tex: t`(2q-1)\,\sigma\sqrt h\approx\big(r-\tfrac12\sigma^2\big)h`,
        },
        {
          say: 'Add n steps. The central limit theorem gives a normal law.',
          tex: t`\ln\frac{S_T}{S_0}\;\to\;N\Big(\big(r-\tfrac12\sigma^2\big)T,\;\sigma^2T\Big)`,
        },
        {
          say: 'So the tree price goes to the discounted mean under this law, which is the Black–Scholes formula.',
          tex: t`V\to S_0N(d_1)-Ke^{-rT}N(d_2)`,
          why: t`For the put, which is bounded, this follows directly from convergence in law. For the call use parity.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: how fast?',
      ask: [
        t`$S=K=100$, $r=5\%$, $\sigma=20\%$, one year. The formula gives $10.45$. What do trees give?`,
      ],
      work: [
        t`$n=1$: $12.16$. $n=2$: $9.54$. $n=5$: $10.81$. $n=10$: $10.25$. $n=50$: $10.41$. $n=51$: $10.49$. Odd trees are too high, even ones too low, and the error falls like $\tfrac1n$. Average two neighbours, $50$ and $51$, and you get $10.45$.`,
      ],
    },
    { kind: 'widget', id: 'converge' },
    {
      kind: 'text',
      lines: [
        t`Why the zigzag? The payoff has a corner at $K$. In an even tree a node sits exactly on it, in an odd tree it lies between two nodes. Strikes that are not in the middle zigzag in a less regular way.`,
        t`The real drift $\mu$ never entered. If you build the tree with the real chance $p$, you find that $p$ changes the paths that you see, but not the hedge.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the equation is in the tree too',
      ask: ['Show that the one-step formula turns into the Black–Scholes equation.'],
      work: [
        t`$RV(t,S)=qV(t+h,uS)+(1-q)V(t+h,dS)$. Expand in $h$. The fair mean of the price move is $rSh$ and of its square $\sigma^2S^2h$. So $rVh=V_th+rSV_Sh+\tfrac12\sigma^2S^2V_{SS}h$. Divide by $h$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, dividends',
      ask: [t`An index pays $1.2\%$ a year. What changes in the tree?`],
      work: [
        t`The holder of the index also gets the dividends, so its price grows only at $r-q_{\text{div}}$ under fair odds. Use $q=\tfrac{e^{(r-0.012)h}-d}{u-d}$ and still discount with $e^{-rh}$. The same works for currencies, with the foreign rate.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find $u$, $d$ and $q$ for $\sigma=20\%$, $r=5\%$ and quarterly steps.`],
      work: [t`$u=e^{0.1}=1.105$, $d=0.905$, $q=\tfrac{e^{0.0125}-0.9048}{0.2003}=0.538$.`],
    },
    {
      ask: [t`For which step size does the tree break, with $q>1$?`],
      work: [
        t`If $e^{rh}>e^{\sigma\sqrt h}$, so $\sqrt h>\tfrac\sigma r$. With $\sigma=2\%$ and $r=10\%$: steps longer than $0.04$ years.`,
      ],
    },
    {
      ask: [
        t`Another tree takes $q=\tfrac12$ and $u,d=e^{(r-\sigma^2/2)h\pm\sigma\sqrt h}$. Does it have the same limit?`,
      ],
      work: [
        t`Yes. Mean and variance of each step are the same to first order, and only those matter.`,
      ],
    },
    {
      ask: [t`Trees with $n=100$ and $n=200$ give $10.431$ and $10.441$. Guess the limit.`],
      work: [
        t`The error is $\tfrac cn$, so the limit is $2(10.441)-10.431=10.451$. This trick is Richardson’s extrapolation.`,
      ],
    },
    {
      ask: [t`What does $N(d_2)$ correspond to in the tree?`],
      work: [t`The fair chance that enough rises happen to end above $K$.`],
    },
  ],
};

export const ONE: readonly Section[] = [one];
export const MANY: readonly Section[] = [many];
export const LIMIT: readonly Section[] = [limit];
