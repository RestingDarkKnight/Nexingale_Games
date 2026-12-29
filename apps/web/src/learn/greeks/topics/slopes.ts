/** 11.1 The greeks, 11.2 hedging with futures and 11.3 delta hedging in practice. */
import type { Section } from '../../course/types';

const t = String.raw;

const greeks: Section = {
  id: 'the-greeks',
  title: 'Slopes of a price',
  plain:
    'The price of an option depends on the share, on time and on volatility. The greeks say how much it moves when one of them moves a little. They turn a book of a thousand options into five numbers.',
  sources: [
    { id: 'hull', at: '19.3 to 19.9' },
    { id: 'natenberg', at: 'ch. 7 and 9' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'The greeks',
      lines: [
        t`For a price $V(S,t,\sigma,r)$:`,
        {
          tex: t`\begin{aligned}\Delta&=\frac{\partial V}{\partial S}&\Gamma&=\frac{\partial^2V}{\partial S^2}&\Theta&=\frac{\partial V}{\partial t}\\ \text{Vega}&=\frac{\partial V}{\partial\sigma}&\text{Rho}&=\frac{\partial V}{\partial r}\end{aligned}`,
        },
        t`The greeks of a book are the sums of the greeks of its options. A share has $\Delta=1$ and nothing else.`,
      ],
    },
    {
      kind: 'derive',
      id: 'delta',
      title: 'Why is delta just the first number in the formula?',
      steps: [
        {
          say: t`Start from the call. Write $n$ for the bell curve and $K'=Ke^{-r\tau}$, with $\tau$ years to go.`,
          tex: t`C=S\,N(d_1)-K'N(d_2),\qquad d_2=d_1-\sigma\sqrt\tau`,
        },
        {
          say: t`$S$ sits in three places. Differentiate all of them.`,
          tex: t`\frac{\partial C}{\partial S}=N(d_1)+\big[S\,n(d_1)-K'n(d_2)\big]\frac1{S\sigma\sqrt\tau}`,
          why: t`$d_1$ and $d_2$ differ by a number without $S$, so both have the slope $\tfrac1{S\sigma\sqrt\tau}$.`,
        },
        {
          say: t`Compare the two bell curves. Use $d_2^2=d_1^2-2d_1\sigma\sqrt\tau+\sigma^2\tau$.`,
          tex: t`\frac{n(d_2)}{n(d_1)}=e^{d_1\sigma\sqrt\tau-\sigma^2\tau/2}=\frac S{K'}`,
          ask: {
            prompt: 'What does that do to the square bracket?',
            options: [
              { tex: t`\text{It is exactly zero}` },
              {
                tex: t`\text{It equals }S-K'`,
                no: t`Multiply out: $K'n(d_2)=S\,n(d_1)$, and the two terms cancel.`,
              },
              {
                tex: t`\text{It is one}`,
                no: t`Put $K'n(d_2)=S\,n(d_1)$ into the bracket.`,
              },
            ],
          },
        },
        {
          say: 'Only the first term is left.',
          tex: t`\Delta=N(d_1)`,
          why: t`There is a deeper reason. The holder uses the option exactly when it pays. At the border $S_T=K$ nothing is gained or lost by moving the border a little, so its movement does not count.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'others',
      title: 'The others follow at once',
      steps: [
        {
          say: t`Differentiate $N(d_1)$ once more.`,
          tex: t`\Gamma=\frac{n(d_1)}{S\sigma\sqrt\tau}`,
        },
        {
          say: t`For $\sigma$ the same cancellation works. What stays comes from $\partial d_1-\partial d_2=\sqrt\tau\,\partial\sigma$.`,
          tex: t`\text{Vega}=S\,n(d_1)\sqrt\tau`,
          ask: {
            prompt: 'How are vega and gamma related?',
            options: [
              { tex: t`\text{Vega}=\sigma\tau S^2\,\Gamma` },
              {
                tex: t`\text{Vega}=\sigma S\,\Gamma`,
                no: t`Divide the two formulas: $S\sqrt\tau\cdot S\sigma\sqrt\tau$.`,
              },
              {
                tex: t`\text{Vega}=\Gamma/\tau`,
                no: 'A longer life raises vega and lowers gamma. This has it the wrong way round.',
              },
            ],
          },
        },
        {
          say: t`Calendar time runs down $\tau$. Two terms stay: lost chances, and interest on the strike.`,
          tex: t`\Theta=-\frac{S\,n(d_1)\,\sigma}{2\sqrt\tau}-rK'N(d_2)`,
        },
        {
          say: 'And for the interest rate:',
          tex: t`\text{Rho}=\tau K'N(d_2)`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'They are not free of each other',
      lines: [
        t`Put the greeks into the Black–Scholes equation of topic 10.4:`,
        { tex: t`\Theta+\tfrac12\sigma^2S^2\,\Gamma+rS\Delta=rV` },
        t`With a hedge and small rates only two terms are left: $\Theta\approx-\tfrac12\sigma^2S^2\Gamma$. Gamma is good for you, and theta is the rent you pay for it. No option gives you one without the other.`,
      ],
    },
    { kind: 'widget', id: 'greeks' },
    {
      kind: 'example',
      title: 'Example: all five, by hand',
      ask: [t`$S=K=100$, $r=5\%$, $\sigma=20\%$, one year. Find the greeks of the call.`],
      work: [
        t`$d_1=0.35$, $d_2=0.15$, $n(d_1)=0.3752$. $\Delta=N(0.35)=0.637$. $\Gamma=\tfrac{0.3752}{20}=0.0188$. Vega $=37.5$ for a whole $100$ points of volatility, so $0.375$ for one point. $\Theta=-3.75-2.66=-6.41$ a year, or $-0.025$ for each of $252$ trading days. Rho $=53.2$, so $0.53$ for one point of interest.`,
        t`Check the equation: $-6.41+\tfrac12(0.04)(10000)(0.01876)+5(0.637)=0.52$, and $5\%$ of $10.45$ is $0.52$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a quick guess',
      ask: [
        t`The share jumps from $100$ to $103$ and volatility falls by one point, on the same day. What does the call do?`,
      ],
      work: [
        t`$\Delta\cdot3+\tfrac12\Gamma\cdot9-0.375-0.025=1.91+0.08-0.38-0.03=1.59$. This is a Taylor polynomial. The formula itself says $1.61$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, repair a book',
      ask: [
        t`Your book has delta $0$, gamma $-3000$ and vega $-8000$. Two options trade. A has gamma $0.5$, vega $2$, delta $0.6$. B has gamma $0.8$, vega $1.2$, delta $0.5$. Remove all three.`,
      ],
      work: [
        t`Solve $0.5a+0.8b=3000$ and $2a+1.2b=8000$. From the second $a=4000-0.6b$. Then $2000-0.3b+0.8b=3000$, so $b=2000$ and $a=2800$. The new delta is $1680+1000=2680$: sell $2680$ shares. The shares go last, because they change nothing but delta.`,
      ],
    },
    {
      kind: 'table',
      head: ['Bought option', 'Delta', 'Gamma', 'Theta', 'Vega'],
      rows: [
        ['Call', '+', '+', '−', '+'],
        ['Put', '−', '+', 'mostly −', '+'],
        ['Sold call', '−', '−', '+', '−'],
        ['Share', '+1', '0', '0', '0'],
      ],
    },
    {
      kind: 'care',
      title: 'Read them with care',
      lines: [
        t`Delta is not the chance to end in the money. Under the fair odds that chance is $N(d_2)$, here $0.56$ and not $0.64$. And vega asks what happens if a number moves that the formula takes as fixed. It is useful, but the model does not explain it.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Use parity to get delta, gamma and vega of the put from those of the call.`],
      work: [
        t`$P=C-S+K'$. So $\Delta_P=\Delta_C-1$, and gamma and vega are the same. In the example $\Delta_P=-0.363$.`,
      ],
    },
    {
      ask: [
        t`At the money, $\Gamma\approx\tfrac{0.4}{S\sigma\sqrt\tau}$. How does gamma change when the time left falls from one year to one week?`,
      ],
      work: [
        t`It grows by $\sqrt{52}\approx7$. In the example it goes from $0.019$ to about $0.14$. Options near the end react fast.`,
      ],
    },
    {
      ask: [
        t`Rates are zero. Your hedged book has theta $+500$ a day, and $S=100$, $\sigma=20\%$. Find its gamma.`,
      ],
      work: [
        t`$\Theta=500\cdot252=126000$ a year. $\Gamma=-\tfrac{126000}{\frac12(0.04)(10000)}=-630$. If you earn money by waiting, you are short gamma.`,
      ],
    },
    {
      ask: [t`Show that a European put deep in the money can have positive theta.`],
      work: [
        t`For $S\to0$ the put is worth $Ke^{-r\tau}$. That grows as $\tau$ falls: $\Theta\to rKe^{-r\tau}>0$. You wait for the strike, and waiting gets shorter. It is also the reason why American puts are used early.`,
      ],
    },
    {
      ask: [t`Where is vega largest, as a function of $S$?`],
      hint: t`Differentiate $\ln S-\tfrac12d_1^2$.`,
      work: [
        t`$\tfrac1S-\tfrac{d_1}{S\sigma\sqrt\tau}=0$ gives $d_1=\sigma\sqrt\tau$, so $d_2=0$. That is $S=K'e^{\sigma^2\tau/2}$, close to the forward strike.`,
      ],
    },
  ],
};

const futures: Section = {
  id: 'futures-hedge',
  title: 'The best ratio when the hedge does not quite fit',
  plain:
    'You own something risky and sell a future on something similar. The two move together, but not perfectly. How many should you sell? The answer is a regression slope, and the misfit that stays has a name: basis risk.',
  sources: [{ id: 'hull', at: 'ch. 3' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Basis',
      lines: [
        t`$b_t=S_t-F_t$, the spot price less the futures price. Own the asset, sell one future at $F_1$ and close at time 2. You receive`,
        { tex: t`S_2+(F_1-F_2)=F_1+b_2` },
        t`$F_1$ is known today. So the hedge swaps the risk of the price for the risk of the basis.`,
      ],
    },
    {
      kind: 'derive',
      id: 'ratio',
      title: 'The minimum-variance ratio',
      steps: [
        {
          say: t`Sell $h$ futures for each unit you own. This is your change in wealth.`,
          tex: t`X=\Delta S-h\,\Delta F`,
        },
        {
          say: 'Take the variance.',
          tex: t`\operatorname{Var}(X)=\sigma_S^2-2h\rho\,\sigma_S\sigma_F+h^2\sigma_F^2`,
        },
        {
          say: t`A parabola in $h$. Set its slope to zero.`,
          tex: t`h^*=\rho\,\frac{\sigma_S}{\sigma_F}=\frac{\operatorname{Cov}(\Delta S,\Delta F)}{\operatorname{Var}(\Delta F)}`,
          ask: {
            prompt: 'You have met this number before. As what?',
            options: [
              { tex: t`\text{The slope of a regression of }\Delta S\text{ on }\Delta F` },
              {
                tex: t`\text{The slope of }\Delta F\text{ on }\Delta S`,
                no: t`Then $\operatorname{Var}(\Delta S)$ would be in the denominator.`,
              },
              {
                tex: t`\text{The correlation}`,
                no: 'Only if both have the same standard deviation.',
              },
            ],
          },
        },
        {
          say: t`Put it back in.`,
          tex: t`\operatorname{sd}(X)=\sigma_S\sqrt{1-\rho^2}`,
          why: t`Risk falls slowly. With $\rho=0.8$ you still keep $60\%$ of the standard deviation. To keep only $10\%$ you need $\rho=0.995$.`,
        },
      ],
    },
    { kind: 'widget', id: 'ratio' },
    {
      kind: 'example',
      title: 'Example: jet fuel without a future',
      ask: [
        t`An airline will buy fuel. There is no future on jet fuel, so it uses diesel. Monthly changes have standard deviations of $5$ for jet fuel and $6$ for diesel, with correlation $0.9$. It needs $30$ lakh litres, and one contract is for $10000$ litres. How many contracts, and what is left?`,
      ],
      work: [
        t`$h^*=0.9\cdot\tfrac56=0.75$. Buy futures on $0.75\cdot30=22.5$ lakh litres: $225$ contracts. What stays is $\sqrt{1-0.81}=44\%$ of the risk. Hedging one for one would leave $\sqrt{25-54+36}=2.65$ of $5$, or $53\%$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, protect a share portfolio',
      ask: [
        t`You run ₹5 crore of shares with beta $1.2$ to an index. The index future stands at $25000$, and one contract covers $80$ times the index. You fear the next month but do not want to sell. What do you do?`,
      ],
      work: [
        t`One contract is worth $25000\cdot80$, that is ₹20 lakh. Sell $1.2\cdot\tfrac{500}{20}=30$ contracts. The index falls $10\%$: you expect to lose $12\%$ of ₹5 crore, that is ₹60 lakh, on the shares, and you gain $30\times$ ₹2 lakh $=$ ₹60 lakh on the futures. What stays is the part of your shares that has nothing to do with the index, for better or worse.`,
        t`To go down to beta $0.4$ only, sell $0.8\cdot25=20$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a long hedge with short contracts',
      ask: [
        t`You must deliver oil for ten years at a fixed price. Only futures of a few months trade well, so you buy those and roll them. The oil price falls by $20$. Are you hedged?`,
      ],
      work: [
        t`In value, roughly. In cash, no. The futures lose $20$ a barrel now, and you must pay margin now. The gain on the deliveries comes over ten years. Metallgesellschaft stood here in 1993. It closed the hedge at a huge loss. A hedge must survive the way to the end.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Should a firm hedge at all? A shareholder can spread risk without its help. Good reasons to hedge are the cost of a near-bankruptcy, taxes that rise with profit, and plans that need steady cash. One reason to pause: if all competitors pass on their costs and you do not, your hedge may add risk instead of removing it. Topic 11.6 makes this precise.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$\sigma_S=0.65$, $\sigma_F=0.81$, $\rho=0.8$. Find $h^*$ and the part of the variance that is removed.`,
      ],
      work: [t`$h^*=0.642$. The variance falls by $\rho^2=64\%$.`],
    },
    {
      ask: [
        t`Your hedge ratio is off by $10\%$, with $\rho=0.9$. How much variance does that add?`,
      ],
      work: [
        t`At $h=1.1h^*$ the variance is $\sigma_S^2(1-\rho^2+0.01\rho^2)$. That is $0.198$ instead of $0.19$: little. Near a minimum small mistakes are cheap.`,
      ],
    },
    {
      ask: [
        t`A farmer sells one-for-one at $F_1=2000$. At harvest $S=1850$ and $F=1870$. What does the farmer get?`,
      ],
      work: [t`$1850+2000-1870=1980$. The basis of $-20$ is the whole surprise.`],
    },
    {
      ask: [
        t`Gains on futures arrive every day and earn interest. The hedge lasts one year and $r=5\%$. Should you sell $1$ future for each unit?`,
      ],
      work: [
        t`A little less: $e^{-rT}=0.95$. Gains that come early grow until the end, so fewer contracts are enough. This is called tailing the hedge.`,
      ],
    },
    {
      ask: [t`Two futures are available, with changes $F$. Write down the best ratios.`],
      hint: 'It is a regression with two variables.',
      work: [
        t`$h=\Sigma_{FF}^{-1}\Sigma_{FS}$, the covariance matrix inverted times the covariances with $S$. These are the normal equations of least squares. What is left is uncorrelated with both futures.`,
      ],
    },
  ],
};

const practice: Section = {
  id: 'delta-hedging',
  title: 'What a hedged seller really earns',
  plain:
    'Sell an option, hold delta shares, adjust now and then. In theory nothing can happen to you. In practice you have made a bet: that the share will move less than the price you were paid.',
  sources: [
    { id: 'natenberg', at: 'ch. 8' },
    { id: 'hull', at: '19.4, 19.7' },
    { id: 'oosterlee', at: '3.3' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'profit',
      title: 'One day in the life of a hedge',
      steps: [
        {
          say: t`You sold the option at volatility $\sigma$ and hold $\Delta$ shares. Expand the option for a move $\delta S$ in time $\delta t$.`,
          tex: t`\delta V\approx\Delta\,\delta S+\tfrac12\Gamma\,\delta S^2+\Theta\,\delta t`,
        },
        {
          say: 'Your shares cancel the first term. Rates are zero to keep it short.',
          tex: t`\text{Profit}=-\tfrac12\Gamma\,\delta S^2-\Theta\,\delta t`,
        },
        {
          say: t`The equation says $\Theta=-\tfrac12\sigma^2S^2\Gamma$.`,
          tex: t`\text{Profit}=\tfrac12\Gamma S^2\Big[\sigma^2\delta t-\Big(\frac{\delta S}S\Big)^2\Big]`,
          ask: {
            prompt: 'How large a move makes the profit zero?',
            options: [
              { tex: t`\frac{\delta S}S=\sigma\sqrt{\delta t}` },
              {
                tex: t`\frac{\delta S}S=\sigma^2\delta t`,
                no: 'The move is squared in the bracket.',
              },
              { tex: t`\frac{\delta S}S=0`, no: 'Without any move you earn the full theta.' },
            ],
          },
        },
        {
          say: t`Add up the days. The share really moves with volatility $\sigma_r$.`,
          tex: t`\text{Total}\approx\int_0^T\tfrac12\Gamma_tS_t^2\,\big(\sigma^2-\sigma_r^2\big)\,dt`,
          why: t`This is the most useful formula for an option trader. The direction of the share is gone. What counts is realised against sold volatility, weighted by gamma. So it matters where the share is on its wild days: far from the strike they cost nothing.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the move that breaks even',
      ask: [t`You sold at $20\%$ volatility. How far may a share at $100$ move in a day?`],
      work: [
        t`$100\cdot\tfrac{0.2}{\sqrt{252}}=1.26$. If moves are bell-shaped, you win on about two days of three, and lose more on the third. A rule of thumb: divide the volatility by $16$ to get a day.`,
      ],
    },
    {
      kind: 'derive',
      id: 'error',
      title: 'How often should you adjust?',
      steps: [
        {
          say: t`Say you sold at the right volatility. On each of $n$ dates the move is $\delta S=\sigma S\sqrt{\delta t}\,Z$.`,
          tex: t`\text{Profit}_i=\tfrac12\Gamma S^2\sigma^2\,\delta t\,(1-Z_i^2)`,
        },
        {
          say: t`$1-Z^2$ has mean $0$ and variance $2$. The dates are independent, so variances add.`,
          tex: t`\operatorname{sd}\approx\tfrac12\Gamma S^2\sigma^2\,\delta t\,\sqrt{2n}=\frac{\text{const}}{\sqrt n}`,
          ask: {
            prompt: 'You want half the error. How often must you trade?',
            options: [
              { tex: t`4\text{ times as often}` },
              { tex: t`2\text{ times as often}`, no: t`The error falls with $\sqrt n$.` },
              { tex: t`16\text{ times as often}`, no: 'That would give a quarter.' },
            ],
          },
        },
        {
          say: t`Gamma changes on the way. Averaging its square for an option at the money gives a neat rule.`,
          tex: t`\operatorname{sd}\approx\sqrt{\frac\pi4}\;\frac{\sigma\cdot\text{Vega}}{\sqrt n}`,
          why: t`With zero rates and $S$ at the strike, $\E\big[\Gamma_t^2S_t^4\big]=\tfrac{S^2}{2\pi\sigma^2}\tfrac1{\sqrt{T^2-t^2}}$. Integrate over $t$: $\int_0^T\tfrac{dt}{\sqrt{T^2-t^2}}=\tfrac\pi2$. The $\tfrac\pi4$ comes from there.`,
        },
      ],
    },
    { kind: 'widget', id: 'books' },
    {
      kind: 'example',
      title: 'Example: check the rule',
      ask: [
        t`You sell the one-year call of topic 11.1 for $10.45$ and hedge once a week. How large is the typical error?`,
      ],
      work: [
        t`$0.886\cdot\tfrac{0.2\cdot37.5}{\sqrt{52}}=0.92$, about $9\%$ of the price. In $600$ simulated years we find $0.91$. Every trading day: $0.42$ by the rule, $0.46$ simulated.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, sold too cheap',
      ask: [
        t`You sold at $20\%$, and the share then moved with $25\%$. You hedged every week without a mistake. What did it cost?`,
      ],
      work: [
        t`About vega times five points: $0.375\cdot5=1.88$. The fair price at $25\%$ was $12.34$, so $1.89$ more. In the simulation the mean loss at the end of the year is $1.94$, and the interest for the year explains the difference. Your hedge worked. Your price was wrong.`,
      ],
    },
    {
      kind: 'care',
      title: 'Which volatility goes into the delta?',
      lines: [
        t`If you hedge with the volatility at which you sold, each day adds a gain or loss that depends on the path, as above. If you knew the true volatility and used it, the total would be known on the first day: the difference of the two prices. But the way there would be bumpy, because your option is marked at the market’s volatility. Nobody knows the true one. Desks mostly use the market’s, and adjust it for the smile, part 12.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`You bought an option at $16\%$ and hedge every day. The share moves exactly $1.5\%$ on each day, up or down. Do you win?`,
      ],
      work: [
        t`Break-even is $\tfrac{16}{\sqrt{252}}=1.01\%$ a day. You win each day: $1.5\%$ a day is a volatility of $23.8\%$.`,
      ],
    },
    {
      ask: [
        t`$S=100$, $\Gamma=0.04$ on $10000$ sold options, $\sigma=20\%$. The share moves $3$ in a day. What do you make?`,
      ],
      work: [
        t`$\tfrac12\cdot400\cdot\big(1.587-9\big)=-1483$. Here $\sigma^2S^2\delta t=\tfrac{400}{252}=1.587$.`,
      ],
    },
    {
      ask: [t`A seller hedges short gamma. After a rise, does the seller buy or sell shares?`],
      work: [
        t`Buys after a rise and sells after a fall. That is buying high and selling low, and the premium pays for it. If many sellers do it at once, they push the market further. In October 1987 programs that copied puts did the same.`,
      ],
    },
    {
      ask: [t`Show $\operatorname{Var}(Z^2)=2$.`],
      work: [t`$\E Z^4-(\E Z^2)^2=3-1=2$, the moments of a bell curve.`],
    },
    {
      ask: [
        t`Two sold calls have the same vega. One expires in a month, one in two years. Which one hurts more when the share is wild this week?`,
      ],
      work: [
        t`$\Gamma=\tfrac{\text{Vega}}{\sigma\tau S^2}$. The short one has $24$ times the gamma. The long one hurts more if the market’s idea of volatility changes.`,
      ],
    },
  ],
};

export const GREEK = [greeks];
export const FUTURES = [futures];
export const PRACTICE = [practice];
