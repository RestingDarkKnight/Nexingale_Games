/** 14.4 Value at risk and expected shortfall, 14.5 inside a VaR number, 14.10 capital. */
import type { Section } from '../../course/types';

const t = String.raw;

const varEs: Section = {
  id: 'value-at-risk',
  title: 'How bad is a bad day?',
  plain:
    'Value at risk answers: which loss will we not pass on 99 days out of 100? Expected shortfall asks the better question: and on the other day, how much do we lose on average? Both are easy to compute and easy to fool yourself with, so we also learn to test them.',
  sources: [
    { id: 'hull', at: 'ch. 22' },
    { id: 'ruppert', at: 'ch. 19' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'VaR and ES',
      lines: [
        t`$L$ is the loss over a fixed time, positive when you lose. For a level $p$, say $99\%$:`,
        {
          tex: t`P(L>\text{VaR}_p)=1-p,\qquad \text{ES}_p=\E\big[L\mid L>\text{VaR}_p\big]`,
        },
        t`VaR is a quantile. ES is the mean of what lies beyond it. Always say the time and the level: “one day, $99\%$”.`,
      ],
    },
    {
      kind: 'derive',
      id: 'normal',
      title: 'If losses are normal',
      steps: [
        {
          say: t`$L=\sigma Z$ with a mean of zero, which is fine for one day. $z_p$ is the $p$-quantile of $Z$.`,
          tex: t`\text{VaR}_p=\sigma\,z_p,\qquad z_{0.99}=2.326`,
        },
        {
          say: t`For ES take the mean over the tail.`,
          tex: t`\text{ES}_p=\frac{\sigma}{1-p}\int_{z_p}^\infty z\,\varphi(z)\,dz`,
        },
        {
          say: t`Use $\varphi'(z)=-z\varphi(z)$.`,
          tex: t`\text{ES}_p=\sigma\,\frac{\varphi(z_p)}{1-p}`,
          ask: {
            prompt: t`For $99\%$ this is…`,
            options: [
              { tex: t`2.67\,\sigma` },
              { tex: t`2.33\,\sigma`, no: 'That is VaR. The mean beyond it must be larger.' },
              { tex: t`4.65\,\sigma`, no: 'Normal tails die fast. ES sits just behind VaR.' },
            ],
          },
          why: t`$\varphi(2.326)=0.02665$, divided by $0.01$. At $97.5\%$ ES is $2.34\sigma$, almost the same as VaR at $99\%$. That is why regulators could swap one for the other.`,
        },
        {
          say: t`For $n$ independent days the volatility grows with the square root.`,
          tex: t`\text{VaR}(n\text{ days})=\sqrt n\;\text{VaR}(1\text{ day})`,
          why: t`Only for independent days with equal volatility. After a shock volatility stays high, topic 12.6, and the rule is too kind.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: one position',
      ask: [
        t`₹20 crore in a share with $1.5\%$ volatility per day. Find VaR for one and ten days at $99\%$, and ES.`,
      ],
      work: [
        t`$\sigma=$ ₹30 lakh. One day: $2.326\cdot30=$ ₹69.8 lakh. Ten days: $\sqrt{10}\cdot69.8=$ ₹2.21 crore. One-day ES: $2.665\cdot30=$ ₹80 lakh.`,
      ],
    },
    {
      kind: 'result',
      title: 'Three ways to get the losses',
      lines: [
        t`Formula: assume a distribution, as above. Fast, and wrong in the tail.`,
        t`History: take the last $500$ days of market moves, apply each to today’s portfolio, and sort. VaR at $99\%$ is the fifth worst loss, ES the mean of the five. No assumption about shape, but the past is all you know.`,
        t`Simulation: draw many scenarios from a model and revalue. It handles options, and it is only as good as the model.`,
      ],
    },
    { kind: 'widget', id: 'tail' },
    {
      kind: 'example',
      title: 'Example: fat tails hide at 95%',
      ask: [
        t`Two portfolios have the same volatility $\sigma$. One is normal, the other has a Student $t$ with $4$ degrees of freedom. Compare VaR at $95\%$ and $99\%$, and ES at $99\%$.`,
      ],
      work: [
        t`At $95\%$: $1.64\sigma$ against $1.51\sigma$. The fat-tailed one looks safer! At $99\%$: $2.33\sigma$ against $2.65\sigma$. ES: $2.67\sigma$ against $3.69\sigma$. Fat tails put more days near zero and more days far out. Look far enough out, or you will reward the wrong portfolio.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: VaR punishes a good idea',
      ask: [
        t`Two bonds default independently, each with chance $4\%$, and then lose ₹100. Compute VaR at $95\%$ for one bond, and for both together. Then ES.`,
      ],
      work: [
        t`One bond: with $96\%$ no loss, so VaR is $0$. Two bonds: some loss with chance $1-0.96^2=7.84\%$, more than $5\%$, so VaR is ₹100. Spreading the risk raised the number.`,
        t`ES: for one, $\tfrac{0.04\cdot100}{0.05}=$ ₹80, so ₹160 for two alone. Together: $\tfrac{0.0016\cdot200+0.0484\cdot100}{0.05}=$ ₹103. ES sees the benefit. It never punishes mixing: this is called being coherent.`,
      ],
    },
    {
      kind: 'derive',
      id: 'backtest',
      title: 'Is the number honest? Count the misses',
      steps: [
        {
          say: t`Over $n$ days count the days with a loss beyond VaR. If the model is right and days are independent, the count $X$ is binomial.`,
          tex: t`X\sim\text{Bin}(n,\,1-p),\qquad \E X=250\cdot0.01=2.5`,
        },
        {
          say: t`How often would a right model still have five or more misses in a year?`,
          tex: t`P(X\ge5)=10.8\%`,
          ask: {
            prompt: 'And ten or more?',
            options: [
              { tex: t`0.025\%` },
              { tex: t`5\%`, no: 'Much less. The binomial tail falls quickly.' },
              { tex: t`1\%`, no: 'Still forty times too large.' },
            ],
          },
          why: t`This is behind the traffic light of the Basel rules: up to $4$ misses is green, $5$ to $9$ yellow with a higher capital charge, $10$ or more is red.`,
        },
        {
          say: t`Kupiec’s test compares how well two rates explain $x$ misses: the promised $q=1-p$ and the seen $\hat q=\tfrac xn$.`,
          tex: t`\Lambda=2\ln\frac{\hat q^{\,x}(1-\hat q)^{n-x}}{q^{\,x}(1-q)^{n-x}}`,
          why: t`If the model is right, $\Lambda$ is about $\chi^2$ with one degree of freedom, so above $3.84$ is suspicious. In $250$ days: $6$ misses give $3.56$ and pass, $7$ give $5.50$ and fail.`,
        },
      ],
    },
    { kind: 'widget', id: 'backtest' },
    {
      kind: 'example',
      title: 'Example: on the desk, a quiet model',
      ask: [
        t`Your VaR had $3$ misses in $250$ days. All three were in one week in March. Is all well?`,
      ],
      work: [
        t`The count is fine. The timing is not. Misses in a row mean that your volatility reacts too slowly. Independent misses would almost never bunch like this. So also test whether a miss makes another miss next day more likely, and give recent days more weight.`,
      ],
    },
    {
      kind: 'care',
      title: 'What the number does not say',
      lines: [
        t`VaR is not the worst case. It is the entry to the bad cases. A trader with a VaR limit can sell far-out options: nothing shows on $99$ days, and on the last day it is ruin. So add stress tests: what if October 1987, September 2008 or March 2020 came again tomorrow, on this portfolio?`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Two positions have daily volatility ₹30 lakh and ₹20 lakh and correlation $0.25$. Find the $99\%$ VaR of each and of both.`,
      ],
      work: [
        t`$69.8$ and $46.5$ lakh. Together $\sqrt{900+400+300}=40$, so $93.1$ lakh. Mixing saves $23.2$ lakh.`,
      ],
    },
    {
      ask: [
        t`You use $1000$ days of history. Which loss is VaR at $99\%$, and which is it at $99.9\%$? What is wrong with the second?`,
      ],
      work: [
        t`The $10$th worst and the worst. One single day decides the second. Topic 14.5 fits a curve to the tail instead.`,
      ],
    },
    {
      ask: [
        t`Daily losses have a tail $P(L>x)=\tfrac{c}{x^3}$. Find $\tfrac{\text{ES}}{\text{VaR}}$.`,
      ],
      hint: 'Mean beyond v of a Pareto law with exponent a is v times a/(a−1).',
      work: [
        t`$\tfrac{3}{2}=1.5$. For normal losses at $99\%$ it is $1.15$ and goes to $1$ further out. The ratio tells you how fat a tail is.`,
      ],
    },
    {
      ask: [
        t`In truth your $99\%$ VaR is passed on $3\%$ of days. How likely are five or more misses in $250$ days, so that you notice?`,
      ],
      work: [t`$87\%$. If the true rate is $2\%$, only $56\%$. Small faults take years to see.`],
    },
    {
      ask: [t`Why is a back-test of ES harder than one of VaR?`],
      work: [
        t`VaR is tested by yes or no on each day. ES is a mean over the few days beyond, two or three a year, and they are wild. You need many more years for the same certainty.`,
      ],
    },
  ],
};

const inside: Section = {
  id: 'inside-var',
  title: 'Who causes the number, and what lies beyond',
  plain:
    'One number for a whole bank is of little use until you can say which desk causes it. Euler gives a fair way to split it. Then we repair VaR for options, whose losses bend, and for the far tail, where there are no data.',
  sources: [
    { id: 'hull', at: '22.4 to 22.9' },
    { id: 'tsay', at: '7.5 to 7.7' },
    { id: 'tasche', at: 'sections 2 to 4' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'euler',
      title: 'Split the risk without a remainder',
      steps: [
        {
          say: t`Let $\varrho(u)$ be the risk when desk $i$ runs the size $u_i$. Double all sizes and the risk doubles.`,
          tex: t`\varrho(hu)=h\,\varrho(u)`,
        },
        {
          say: t`Take the derivative in $h$ at $h=1$.`,
          tex: t`\sum_iu_i\,\frac{\partial\varrho}{\partial u_i}=\varrho(u)`,
          why: t`This is Euler’s theorem. The slope $\tfrac{\partial\varrho}{\partial u_i}$ is the marginal risk. Size times slope is the component of desk $i$. They add up to the whole, with nothing left over.`,
        },
        {
          say: t`For the volatility of a sum $X=\sum u_iX_i$:`,
          tex: t`u_i\frac{\partial\sigma}{\partial u_i}=\frac{\operatorname{Cov}(u_iX_i,X)}{\sigma(X)}`,
          ask: {
            prompt: 'When is a component negative?',
            options: [
              { tex: t`\text{If the desk is a hedge}` },
              {
                tex: t`\text{If the desk lost money}`,
                no: 'The sign comes from covariance, not from last year’s profit.',
              },
              { tex: t`\text{Never}`, no: 'Covariance with the rest can be negative.' },
            ],
          },
        },
        {
          say: t`For VaR and ES the slope is a mean over the bad days.`,
          tex: t`\text{ES}_i=\E\big[L_i\mid L>\text{VaR}\big]`,
          why: t`So take the bad days of the simulation and ask how much each desk lost on them. That is all. For VaR use the days with $L$ close to VaR; it is much noisier.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: two desks',
      ask: [
        t`Volatility per day ₹30 lakh and ₹20 lakh, correlation $0.25$. Split the $99\%$ VaR of ₹93.1 lakh.`,
      ],
      work: [
        t`Total volatility $40$. Desk 1: $\tfrac{900+150}{40}=26.25$. Desk 2: $\tfrac{400+150}{40}=13.75$. Times $2.326$: ₹61.1 lakh and ₹32.0 lakh. Alone they had $69.8$ and $46.5$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'delta-gamma',
      title: 'Options bend the loss',
      steps: [
        {
          say: t`The share moves by $x$, normal with volatility $s$ in rupees. The book changes by`,
          tex: t`\Delta V\approx\delta x+\tfrac12\gamma x^2`,
        },
        {
          say: t`Its first moments follow from $\E x^2=s^2$ and $\E x^4=3s^4$. With $a=\delta s$ and $b=\tfrac12\gamma s^2$:`,
          tex: t`\text{mean }b,\quad \text{variance }a^2+2b^2,\quad \text{skew }\frac{6a^2b+8b^3}{(a^2+2b^2)^{3/2}}`,
        },
        {
          say: t`Which sign has the skew of profits if you are short gamma?`,
          tex: t`\gamma<0\;\Rightarrow\;b<0`,
          ask: {
            prompt: 'So the tail is long on the side of…',
            options: [
              { tex: t`\text{losses}` },
              {
                tex: t`\text{gains}`,
                no: 'Short gamma loses on large moves either way. That is the long side.',
              },
              { tex: t`\text{neither}`, no: t`Only if $\gamma=0$.` },
            ],
          },
        },
        {
          say: t`Cornish and Fisher bend the normal quantile $z$ by the skew $\xi$.`,
          tex: t`w=z+\tfrac16(z^2-1)\,\xi`,
          why: t`Then VaR is $-(\text{mean}+w\cdot\text{volatility})$ with $z=-2.326$. A quick repair. For large options books simulate and revalue in full.`,
        },
      ],
    },
    { kind: 'widget', id: 'bend' },
    {
      kind: 'example',
      title: 'Example: a hedged book is not a safe book',
      ask: [
        t`A share moves ₹2 a day. Your book has $\delta=50$ and $\gamma=-4$. Then compare a book with $\delta=0$, $\gamma=-1$.`,
      ],
      work: [
        t`First book. Straight line: $2.326\cdot100=$ ₹233. The truth with the bend: ₹276. Cornish–Fisher says ₹277. With $\gamma=+4$ it would be ₹189.`,
        t`Second book. The straight line says zero. In truth you lose $\tfrac12x^2$, beyond $\tfrac12(2\cdot2.576)^2=$ ₹13.3 on one day in a hundred. A delta-neutral book has a VaR.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a bond',
      ask: [
        t`₹50 crore in bonds with modified duration $6$. Yields move $6$ basis points a day. VaR at $99\%$?`,
      ],
      work: [
        t`$\Delta P=-D\,P\,\Delta y$, so the volatility is $6\cdot50\cdot0.0006=$ ₹18 lakh and VaR ₹41.9 lakh. For a book with many dates use three factors, level, slope and bend from topic 14.3, one duration for each.`,
      ],
    },
    {
      kind: 'derive',
      id: 'extreme',
      title: 'Beyond the data: extreme values',
      steps: [
        {
          say: t`Choose a high level $u$. For a very wide class of distributions the excess beyond $u$ follows one family, the generalised Pareto law.`,
          tex: t`P(L-u>y\mid L>u)\approx\Big(1+\frac{\xi y}{\beta}\Big)^{-1/\xi}`,
          why: t`It does for tails what the bell curve does for sums. $\xi>0$ means a power tail with exponent $\tfrac1\xi$, and $\xi=0$ the exponential $e^{-y/\beta}$. Daily share returns have $\xi$ around $0.2$ to $0.4$.`,
        },
        {
          say: t`$\zeta$ is the part of the days beyond $u$. Set the chance equal to $1-p$ and solve.`,
          tex: t`\text{VaR}_p=u+\frac\beta\xi\bigg[\Big(\frac{\zeta}{1-p}\Big)^{\xi}-1\bigg]`,
        },
        {
          say: t`Above any level the excess is Pareto again, so ES comes for free.`,
          tex: t`\text{ES}_p=\frac{\text{VaR}_p+\beta-\xi u}{1-\xi}`,
          ask: {
            prompt: t`What happens for $\xi\ge1$?`,
            options: [
              { tex: t`\text{The mean is infinite}` },
              {
                tex: t`\text{ES is below VaR}`,
                no: 'Never. The formula just stops being valid.',
              },
              { tex: t`\text{Losses have a cap}`, no: t`A cap comes with $\xi<0$.` },
            ],
          },
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: read the far tail',
      ask: [
        t`On $5\%$ of days the loss is beyond $2\%$. A fit gives $\xi=0.3$ and $\beta=0.8\%$. Find VaR at $99\%$ and $99.9\%$, and ES.`,
      ],
      work: [
        t`$99\%$: $2+\tfrac{0.8}{0.3}(5^{0.3}-1)=3.66\%$, with ES $\tfrac{3.66+0.8-0.6}{0.7}=5.51\%$. $99.9\%$: $7.96\%$, with ES $11.65\%$. From one day in a hundred to one in a thousand the loss more than doubles. For a normal law it grows by a third.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, who pays for the hedge?',
      ask: [
        t`Desk C is a hedge for the others, with component VaR of minus ₹10 lakh. The head of risk wants to close it, as it earns nothing. Your reply?`,
      ],
      work: [
        t`Closing it raises the total by about ₹10 lakh or more, since the slope is only valid for small changes. If a lakh of capital costs the bank $15\%$ a year, the desk earns that much by existing. The Euler split gives the hedge its due. Splitting by stand-alone risk would have charged it.`,
      ],
    },
    {
      kind: 'care',
      title: 'Three soft spots',
      lines: [
        t`Marginal numbers hold for small changes. The choice of $u$ matters: too low and the law does not hold, too high and few points are left. So plot $\xi$ against $u$ and look for a flat stretch. And returns come in storms: fit the tail to returns divided by their current volatility, then scale back.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Three desks with volatility $10$ each and no correlation. What is the component volatility of each?`,
      ],
      work: [t`Total $\sqrt{300}=17.3$. Each $\tfrac{100}{17.3}=5.77$. A third, by symmetry.`],
    },
    {
      ask: [t`Is the variance fit for the Euler split? Show what goes wrong.`],
      work: [
        t`Double the sizes and it grows fourfold. So $\sum u_i\partial_i\sigma^2=2\sigma^2$: the parts add up to twice the whole. Divide by $2$, or use the volatility.`,
      ],
    },
    {
      ask: [
        t`A book has $\delta=0$, $\gamma=+2$. The share moves ₹3 a day. What is the loss at $99\%$ from the delta-gamma formula, and what is missing?`,
      ],
      work: [
        t`No loss: $\tfrac12\cdot2\cdot x^2\ge0$. Missing is theta, the daily price of being long gamma, and a fall in volatility.`,
      ],
    },
    {
      ask: [
        t`$\xi=0.25$, $\beta=1$, $u=3$, and $4\%$ of days lie beyond. Compute VaR at $99.75\%$.`,
      ],
      work: [t`$\tfrac{0.04}{0.0025}=16$ and $16^{0.25}=2$. So $3+\tfrac1{0.25}(2-1)=7$.`],
    },
    {
      ask: [
        t`On the ten worst of $1000$ simulated days desk 1 lost ₹4 crore in total, and all desks together ₹10 crore. Give the component ES at $99\%$ of desk 1.`,
      ],
      work: [t`₹40 lakh of ₹1 crore. It causes $40\%$ of the shortfall.`],
    },
  ],
};

const capital: Section = {
  id: 'risk-capital',
  title: 'Errors, rules, and the price of safety',
  plain:
    'Not every loss comes from the market. People make mistakes, steal, or press the wrong key. Banks must keep money aside for this too. That money is costly, so each deal has to earn its share. We build the yearly loss, learn the rules in brief, and compute a return on risk.',
  sources: [
    { id: 'tasche', at: 'section 2' },
    { id: 'hull', at: 'ch. 22 and 37' },
    { id: 'aldridge', at: 'ch. 17' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Economic capital',
      lines: [
        t`The own money needed so that a loss within one year is survived with a very high chance, often $99.9\%$. Expected losses belong in the price. Capital covers the unexpected part: $\text{capital}=\text{VaR}-\E L$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'compound',
      title: 'A year of accidents',
      steps: [
        {
          say: t`Accidents come as a Poisson process, on average $\lambda$ a year. Each costs $X$, often lognormal: many small ones, few huge ones.`,
          tex: t`S=X_1+\dots+X_N,\qquad N\sim\text{Poisson}(\lambda)`,
        },
        {
          say: 'The mean is easy.',
          tex: t`\E S=\lambda\,\E X`,
          ask: {
            prompt: 'And the variance?',
            options: [
              { tex: t`\lambda\,\E X^2` },
              {
                tex: t`\lambda\operatorname{Var} X`,
                no: t`That treats $N$ as fixed. The number of accidents shakes too.`,
              },
              {
                tex: t`\lambda^2\operatorname{Var} X`,
                no: 'Variances of independent parts add once each.',
              },
            ],
          },
          why: t`$\operatorname{Var} S=\E N\operatorname{Var} X+\operatorname{Var} N\,(\E X)^2=\lambda\E X^2$, by the rule for conditional variance in topic 3.2.`,
        },
        {
          say: t`Far out, for heavy tails, one accident does it all: the sum is large because one term is.`,
          tex: t`P(S>x)\approx\lambda\,P(X>x)`,
        },
        {
          say: t`So the $99.9\%$ year is, up to the mean, one single loss with a tiny chance.`,
          tex: t`S_{99.9\%}\approx F_X^{-1}\Big(1-\frac{0.001}\lambda\Big)+\E S`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: ten accidents a year',
      ask: [
        t`$\lambda=10$. An accident costs ₹10 lakh in the middle, lognormal with spread $2$. What does an average year cost, and the one in a thousand?`,
      ],
      work: [
        t`$\E X=0.1\,e^{2}=$ ₹0.74 crore, so ₹7.4 crore a year. For the bad year we need the loss with chance $\tfrac{0.001}{10}$: $z=3.72$, and $0.1e^{7.44}=$ ₹170 crore. Plus the mean: ₹177 crore. A simulation of 20000 years gives ₹178 crore. The median year costs only ₹4 crore: most years teach you nothing about the danger.`,
      ],
    },
    { kind: 'widget', id: 'accidents' },
    { kind: 'head', title: 'The Basel rules on one page' },
    {
      kind: 'text',
      lines: [
        t`Regulators of most countries agree on common rules for bank capital. They have been tightened after each crisis.`,
      ],
    },
    {
      kind: 'table',
      head: ['Step', 'What it brought'],
      rows: [
        ['Basel I, 1988', 'Hold 8% capital against loans weighted by risk'],
        ['Basel II', 'Own models allowed; operational risk; supervision; disclosure'],
        ['Basel II.5', 'After 2008: more for trading books, with a stressed VaR'],
        ['Basel III', 'More and better capital, a leverage limit, liquidity rules'],
        ['Last step, “Basel IV”', 'Shortfall at 97.5% for trading; less freedom for own models'],
      ],
    },
    {
      kind: 'definition',
      term: 'RAROC',
      lines: [
        t`Risk-adjusted return on capital:`,
        {
          tex: t`\text{RAROC}=\frac{\text{income}-\text{costs}-\text{expected loss}}{\text{economic capital}}`,
        },
        t`A deal is good if this beats the return the owners want.`,
      ],
    },
    {
      kind: 'derive',
      id: 'grow',
      title: 'Which desk should grow?',
      steps: [
        {
          say: t`The bank earns $m(u)=\sum u_im_i$ on the risk $\varrho(u)$. Grow desk $i$ a little. When does the ratio rise?`,
          tex: t`\frac{\partial}{\partial u_i}\frac{m}{\varrho}=\frac{m_i\,\varrho-m\,\partial_i\varrho}{\varrho^2}>0`,
        },
        {
          say: 'Turn it round.',
          tex: t`\frac{m_i}{\partial_i\varrho}>\frac m\varrho`,
          ask: {
            prompt: 'In words: grow the desk if…',
            options: [
              { tex: t`\text{RAROC above the bank’s}` },
              { tex: t`\text{it earns the most}`, no: 'Earnings without risk say nothing.' },
              {
                tex: t`\text{its own risk is small}`,
                no: 'What counts is its risk inside the whole, against what it earns.',
              },
            ],
          },
          why: t`Here its capital must be the Euler component. Tasche shows that no other split gives the right signal in every case.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the wrong yardstick',
      ask: [
        t`The two desks from topic 14.5 have components $26.25$ and $13.75$ and earn $8$ and $7$. Who should grow?`,
      ],
      work: [
        t`The bank: $\tfrac{15}{40}=37.5\%$. Desk 1: $\tfrac8{26.25}=30\%$. Desk 2: $\tfrac7{13.75}=51\%$. Desk 2 should grow, though it earns less.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, price a loan',
      ask: [
        t`A loan of ₹100 crore needs ₹5 crore of capital. Running it costs $0.8\%$, expected loss is $1.2\%$, and owners want $15\%$. Which margin over your own funding do you need?`,
      ],
      work: [
        t`$0.8+1.2+0.15\cdot5=2.75\%$. If the client offers $2.5\%$, RAROC is $\tfrac{0.5}{5}=10\%$. You may still say yes for other business, but now you know what the friendship costs: ₹25 lakh a year.`,
      ],
    },
    { kind: 'head', title: 'Controls that cost little' },
    {
      kind: 'text',
      lines: [
        t`Limits on order size and price that the machine checks before the order leaves. A switch that cancels all and stops. Two people for each change of a system. Trading and booking apart. Holidays that must be taken, so that someone else sees the books. Compliance also means: no trading on inside knowledge, no orders you mean to cancel, and records of all you did.`,
      ],
    },
    {
      kind: 'care',
      title: 'A thousand-year number from ten years',
      lines: [
        t`Raise the spread from $1.5$ to $2$ in the example, and the bad year goes from ₹31 to ₹178 crore. No bank has data that can tell these two apart. The regulators gave up on own models for operational risk for this reason, and use a formula based on income and past losses. Use the model to compare and to think, not to believe.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Accidents: four a year, each costs ₹5 lakh or ₹50 lakh with chance $0.9$ and $0.1$. Find the mean and volatility of a year.`,
      ],
      work: [
        t`$\E X=9.5$ lakh, so ₹38 lakh. $\E X^2=22.5+250=272.5$, so $\sqrt{4\cdot272.5}=$ ₹33 lakh.`,
      ],
    },
    {
      ask: [t`Why should expected losses be in the price and not in the capital?`],
      work: [
        t`They come every year on average. That is a cost, like rent. Capital is for the surprise.`,
      ],
    },
    {
      ask: [
        t`A trade earns ₹2 crore and needs ₹10 crore of capital. Another earns ₹1 crore and needs ₹3 crore. Owners want $12\%$. Which adds more value?`,
      ],
      work: [
        t`$2-1.2=0.8$ against $1-0.36=0.64$ crore. The first adds more, though its RAROC of $20\%$ is below $33\%$. A ratio is right when capital is scarce, the difference when it is not.`,
      ],
    },
    {
      ask: [
        t`Capital must be $8\%$ of weighted loans. A home loan has weight $35\%$, a company loan $100\%$. How much of each does ₹8 crore carry?`,
      ],
      work: [
        t`₹100 crore of company loans or ₹286 crore of home loans. Rules steer lending. If a weight is too low for the true risk, banks pile in. This is part of the story of 2008.`,
      ],
    },
    {
      ask: [
        t`Two offices each have a bad-year loss of ₹100 crore at $99.9\%$. Is ₹200 crore right for both?`,
      ],
      work: [
        t`Only if both disasters come in the same year. If they are independent and heavy-tailed, one big loss decides, and the sum is far less than ₹200 crore, though more than ₹100 crore.`,
      ],
    },
  ],
};

export const VAR_ES = [varEs];
export const INSIDE = [inside];
export const CAPITAL = [capital];
