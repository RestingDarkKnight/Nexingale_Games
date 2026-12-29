/** 14.6 Chance of default, 14.7 whole portfolios, 14.8 credit derivatives, 14.9 counterparties. */
import type { Section } from '../../course/types';

const t = String.raw;

const chance: Section = {
  id: 'default',
  title: 'Will they pay you back?',
  plain:
    'Three people can answer that. The rating agency looks at history. The bond market tells you with its prices. And Merton says: look at the shares, for the owners of a company hold a call on it. The three answers differ, and the reason is worth money.',
  sources: [
    { id: 'hull', at: '24.1 to 24.6' },
    { id: 'black-scholes', at: 'last section, on corporate liabilities' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Hazard rate, recovery',
      lines: [
        t`The hazard $\lambda_t$ is the default rate among those still alive: in a short time $dt$ a survivor defaults with chance $\lambda_t\,dt$. The recovery $R$ is what a bond is worth just after default, as a share of its face value.`,
      ],
    },
    {
      kind: 'derive',
      id: 'survive',
      title: 'From hazard to survival, and to the spread',
      steps: [
        {
          say: t`$Q(t)$ is the chance to be alive at $t$. In the next moment a part $\lambda\,dt$ of the survivors is lost.`,
          tex: t`Q'(t)=-\lambda_tQ(t)`,
        },
        {
          say: 'Solve it.',
          tex: t`Q(t)=e^{-\int_0^t\lambda_s\,ds}`,
          ask: {
            prompt: t`A steady $\lambda=3\%$. The chance of default within five years is…`,
            options: [
              { tex: t`1-e^{-0.15}=13.9\%` },
              { tex: t`15\%`, no: 'Close. But who defaulted in year one cannot do it again.' },
              { tex: t`3\%`, no: 'That is about one year.' },
            ],
          },
        },
        {
          say: t`A risky bond pays a yield $s$ above the safe one. Over a short time a buyer gains $s\,dt$ and loses the part $1-R$ with chance $\lambda\,dt$. Fair means`,
          tex: t`s\approx\lambda\,(1-R)`,
          why: t`The credit triangle: spread, hazard, recovery. Know two and you have the third. It is exact for a bond whose loss is a share of its value just before default.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: read a spread',
      ask: [
        t`A five-year bond yields $1.8\%$ more than a government bond. Recovery is $40\%$. What do the prices say about default?`,
      ],
      work: [t`$\lambda=\tfrac{1.8}{0.6}=3\%$ a year. Within five years: $13.9\%$.`],
    },
    {
      kind: 'derive',
      id: 'merton',
      title: 'Merton: shares are a call on the company',
      steps: [
        {
          say: t`A company is worth $V$ in total and must repay $D$ at $T$. If $V_T>D$ the owners pay and keep the rest. If not, they hand over the keys.`,
          tex: t`E_T=(V_T-D)^+,\qquad B_T=\min(V_T,\,D)`,
        },
        {
          say: t`Let $V$ move like a share in Black–Scholes.`,
          tex: t`E_0=V_0N(d_1)-De^{-rT}N(d_2)`,
          ask: {
            prompt: 'Then the fair chance of default is…',
            options: [
              { tex: t`N(-d_2)` },
              { tex: t`N(d_2)`, no: 'That is the chance that the call pays: survival.' },
              { tex: t`N(-d_1)`, no: t`That is under the odds with $V$ as unit, topic 13.6.` },
            ],
          },
          why: t`$d_2$ is called the distance to default: how many standard deviations lie between the company and its debt.`,
        },
        {
          say: t`$V$ and its volatility cannot be seen. But the share price and its volatility can. By Itô`,
          tex: t`\sigma_EE_0=N(d_1)\,\sigma_VV_0`,
          why: t`Two equations, two unknowns: solve by computer. The firm KMV did this for thousands of companies, and then replaced $N(-d_2)$ by the share of real companies at the same distance that did default.`,
        },
        {
          say: 'What do lenders own?',
          tex: t`B_0=De^{-rT}-P(V_0,D)`,
          why: t`A safe bond less a put. Lending is selling a put on the company. The spread is the premium.`,
        },
      ],
    },
    { kind: 'widget', id: 'firm' },
    {
      kind: 'example',
      title: 'Example: find the hidden company',
      ask: [
        t`Shares are worth ₹40 crore with volatility $60\%$. Debt of ₹80 crore is due in a year. $r=6\%$.`,
      ],
      work: [
        t`The two equations give $V=$ ₹115.2 crore and $\sigma_V=21.2\%$. Distance to default $1.9$, chance $2.9\%$. The debt is worth ₹75.2 crore. As a safe bond it would be ₹75.34 crore, so the spread is only $0.2\%$: if this company fails it will still be worth about $92\%$ of its debt.`,
      ],
    },
    {
      kind: 'result',
      title: 'Two sets of odds',
      lines: [
        t`Chances from bonds, swaps and Merton are risk-neutral: use them for prices. Chances from history are real: use them for planning and for capital. For good borrowers the first is many times the second. Part of the gap pays for poor liquidity. Most of it pays for a risk you cannot spread away: companies fail together, in bad times.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: ratings that move',
      ask: [
        t`In a toy market there are ratings A, B and default D. In a year A stays with $94\%$, falls to B with $5\%$, defaults with $1\%$. B rises with $8\%$, stays with $82\%$, defaults with $10\%$. What is the chance that A defaults within two years?`,
      ],
      work: [
        t`$0.01+0.94(0.01)+0.05(0.10)=2.44\%$, more than twice $1\%$. Good borrowers get worse with time, so their hazard rises. For the worst it falls: who survives the first year has often been repaired. Multiply the matrix by itself for longer times, topic 6.2.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, shares against debt',
      ask: [
        t`A company’s shares jump by $15\%$ on news that it doubles its borrowing to buy them back. What happened to its bonds?`,
      ],
      work: [
        t`They fell. $V$ did not grow, but the call of the owners and the put sold by the lenders are both worth more when debt grows. Money moved from lenders to owners. Bond contracts contain promises, covenants, to stop this. And some funds trade it: buy the bond, sell the shares.`,
      ],
    },
    {
      kind: 'care',
      title: 'Where Merton fails',
      lines: [
        t`With a smooth path and a month to go, a healthy company cannot default at all, so short spreads would be zero. In truth they are not: news jumps and books lie. That is why pricing uses a hazard rate, where default is always a surprise, and Merton is used to rank companies and to link shares with bonds.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Hazard is $1\%$ in year one, $2\%$ in year two, $3\%$ in year three. What is the chance to survive all three? What is the chance of default in year three?`,
      ],
      work: [t`$e^{-0.06}=94.2\%$. $Q(2)-Q(3)=e^{-0.03}-e^{-0.06}=0.9704-0.9418=2.87\%$.`],
    },
    {
      ask: [
        t`A one-year zero bond of a company costs $93$, a safe one $95$, both per $100$. Recovery is $40$, paid at the end. Find the fair chance of default.`,
      ],
      work: [t`$93=95\,(1-0.6q)$, so $q=\tfrac{2}{95\cdot0.6}=3.5\%$.`],
    },
    {
      ask: [
        t`Two bonds of one company with recovery $40\%$ and $10\%$. The first has a spread of $1.2\%$. And the second?`,
      ],
      work: [t`Same company, same hazard: $\tfrac{1.2}{0.6}=2\%$. So $2\%\cdot0.9=1.8\%$.`],
    },
    {
      ask: [t`Why do shares of a company close to failure behave so wildly?`],
      work: [
        t`$\sigma_E=N(d_1)\sigma_V\tfrac VE$. When $E$ is small against $V$ the leverage is huge. This also gives a smile in options on shares: when the price falls, volatility rises.`,
      ],
    },
    {
      ask: [
        t`A company is nearly bankrupt. The managers may choose a wild project with a slightly negative value. Why might owners like it?`,
      ],
      work: [
        t`They hold a call out of the money, and vega is positive. If it goes well they gain, if not the lenders pay. That is why lenders want a say when things go badly.`,
      ],
    },
  ],
};

const portfolio: Section = {
  id: 'credit-portfolio',
  title: 'One bad year for everybody',
  plain:
    'A bank with ten thousand loans loses a little each year. That is its business. The danger is the year in which many fail at once. In topic 3.6 we found the law for a very large pool. Now we turn it into the capital a bank must hold, and add downgrades and big names.',
  sources: [{ id: 'hull', at: '24.8, 24.9' }],
  blocks: [
    {
      kind: 'derive',
      id: 'worst',
      title: 'The loss of a bad year in one line',
      steps: [
        {
          say: t`Recall topic 3.6. In a year with economy $m$ the part of the loans that fails is`,
          tex: t`p(m)=N\Big(\frac{N^{-1}(p)-\sqrt\rho\,m}{\sqrt{1-\rho}}\Big)`,
        },
        {
          say: t`It falls when $m$ rises. So the $99.9\%$ worst year is simply the year with the $0.1\%$ worst economy.`,
          tex: t`m=-N^{-1}(0.999)=-3.09`,
          ask: {
            prompt: 'Why may we do that?',
            options: [
              { tex: t`p(m)\text{ moves one way only}` },
              {
                tex: t`p(m)\text{ is normal}`,
                no: 'It is far from normal, with a long tail. No matter: quantiles only need order.',
              },
              { tex: t`p(m)\text{ is linear}`, no: 'It is not, and we do not need it.' },
            ],
          },
          why: t`If $g$ only falls, the $q$-quantile of $g(M)$ is $g$ of the $(1-q)$-quantile of $M$.`,
        },
        {
          say: 'Put it in.',
          tex: t`p_{99.9}=N\Big(\frac{N^{-1}(p)+\sqrt\rho\,N^{-1}(0.999)}{\sqrt{1-\rho}}\Big)`,
        },
        {
          say: t`Capital covers the surprise only. $E$ is the exposure and $1-R$ the loss if default comes.`,
          tex: t`K=E\,(1-R)\,\big(p_{99.9}-p\big)`,
          why: t`This is the heart of the Basel formula for loans. The regulator sets $\rho$, and the bank may bring its own $p$.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: a pool of ₹1,000 crore',
      ask: [
        t`$p=2\%$, recovery $40\%$, $\rho=20\%$. Find the expected loss and the capital. Then with $\rho=5\%$.`,
      ],
      work: [
        t`$N^{-1}(0.02)=-2.054$. $p_{99.9}=N\big(\tfrac{-2.054+0.447\cdot3.09}{0.894}\big)=N(-0.751)=22.6\%$. Expected loss $0.6\cdot2\%$: ₹12 crore. Bad year $0.6\cdot22.6\%$: ₹136 crore. Capital ₹124 crore. With $\rho=5\%$ the bad year has $8.1\%$ of defaults and capital is ₹37 crore. Same loans, same average, a third of the capital.`,
      ],
    },
    { kind: 'widget', id: 'pool' },
    {
      kind: 'text',
      lines: [
        t`Default is only the end. Long before it a bond loses value because its rating falls. CreditMetrics, the method made public by J.P. Morgan in 1997, counts these moves too: draw a rating for each bond at the end of the year, with the right correlations, and value all bonds again.`,
      ],
    },
    {
      kind: 'derive',
      id: 'metrics',
      title: 'CreditMetrics: ratings from bell curves',
      steps: [
        {
          say: t`Give each borrower a hidden normal score. For a borrower rated A with chances $94\%$ stay, $5\%$ down to B, $1\%$ default, cut the bell so that the areas fit.`,
          tex: t`z_D=N^{-1}(0.01)=-2.33,\qquad z_B=N^{-1}(0.06)=-1.55`,
          ask: {
            prompt: t`A score of $-1.8$ means…`,
            options: [
              { tex: t`\text{a fall to B}` },
              { tex: t`\text{default}`, no: t`Default needs a score below $-2.33$.` },
              { tex: t`\text{no change}`, no: t`That needs a score above $-1.55$.` },
            ],
          },
        },
        {
          say: t`Let the scores of two borrowers have correlation $\rho$. It is taken from their shares or their industries.`,
          tex: t`X_i=\sqrt\rho\,M+\sqrt{1-\rho}\,\varepsilon_i`,
          why: t`The same copula as before, with more than two outcomes.`,
        },
        {
          say: t`Draw all scores, read the new ratings, look up the new values, add. Repeat a hundred thousand times.`,
          tex: t`\text{credit VaR}=q_{99.9}(\text{loss})-\text{mean}`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: one bond over a year',
      ask: [
        t`The bond is worth $100$ if it stays at A, $96$ at B, and $40$ in default. Find the mean and the volatility of its value.`,
      ],
      work: [
        t`$94+4.8+0.4=99.2$. Variance $0.94(0.8^2)+0.05(3.2^2)+0.01(59.2^2)=0.60+0.51+35.05=36.2$, so $6.0$. Almost all of it is the one per cent of default. A volatility of $6$ is misleading: you lose $0.8$ most years, and $59$ now and then.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: together, how often?',
      ask: [
        t`Two borrowers with $p=2\%$ each. How often do both fail in one year, if independent, and with $\rho=20\%$?`,
      ],
      work: [
        t`$0.04\%$ and $0.11\%$, nearly three times as often. As a correlation between the two events it is only $\tfrac{0.0011-0.0004}{0.02\cdot0.98}=3.6\%$. It looks like nothing, and with a correlation of zero a huge pool would need no capital, and with this one it needs ₹124 crore.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, one big name',
      ask: [
        t`Bank X has $1000$ loans of ₹1 crore. Bank Y has $900$ loans of ₹1 crore and one of ₹100 crore. All have $p=2\%$ and nothing is recovered. Compare.`,
      ],
      work: [
        t`Both expect to lose ₹20 crore. But Y loses ₹100 crore on one name with a chance of $2\%$, twenty times the $0.1\%$ of its capital rule. The large-pool formula sees no difference. A quick measure is the sum of squared shares: $\tfrac1{1000}$ for X, so it acts like $1000$ names. For Y $0.0009+0.01=0.0109$: like $92$ names.`,
      ],
    },
    {
      kind: 'care',
      title: 'What the formula leaves out',
      lines: [
        t`One factor for the whole world, though a farm and a software firm fear different things. Recovery fixed, though it falls in just the years with many defaults, as everyone sells the same houses. And a normal copula, which sees too few floods. All three errors point the same way: the true bad year is worse.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$p=1\%$, $\rho=12\%$, recovery $55\%$. Capital per ₹100 of loan?`],
      work: [
        t`$N^{-1}(0.01)=-2.326$. $\tfrac{-2.326+0.3464\cdot3.09}{0.938}=-1.339$, $N=9.0\%$. $0.45\,(9.03-1)=$ ₹3.6.`,
      ],
    },
    {
      ask: [t`What does $p_{99.9}$ become for $\rho\to0$ and $\rho\to1$?`],
      work: [
        t`$\rho=0$: $p$, no surprise. $\rho\to1$: all fail together, and with $p=2\%>0.1\%$ the bad year has $100\%$ defaults.`,
      ],
    },
    {
      ask: [
        t`A loan rises from $p=2\%$ to $4\%$ in a recession. What happens to the capital a bank needs, and to its wish to lend?`,
      ],
      work: [
        t`It grows just when own money is scarce. So banks lend less, and the recession gets worse. The later Basel rules add buffers that are built in good years and may be used in bad ones.`,
      ],
    },
    {
      ask: [
        t`$n$ equal independent loans with $p=2\%$. How large is the volatility of the loss share for $n=100$ and $n=10000$?`,
      ],
      work: [
        t`$\sqrt{\tfrac{0.02\cdot0.98}n}$: $1.4\%$ and $0.14\%$. Without a shared factor, size would make lending almost safe.`,
      ],
    },
    {
      ask: [
        t`Your rating cuts for B are: default below $-1.28$, up to A above $1.41$. Which chances are these?`,
      ],
      work: [t`$N(-1.28)=10\%$ default, $1-N(1.41)=8\%$ up, and $82\%$ stay.`],
    },
  ],
};

const derivatives: Section = {
  id: 'credit-derivatives',
  title: 'Insurance on a borrower, and slices of a pool',
  plain:
    'A credit default swap is insurance against a default: you pay a premium each quarter, and if the borrower fails you are made whole. Once risk can be traded like that, it can be pooled and cut into slices. The arithmetic is short. What it did in 2008 is not.',
  sources: [{ id: 'hull', at: 'ch. 8 and 25' }],
  blocks: [
    {
      kind: 'definition',
      term: 'Credit default swap, CDS',
      lines: [
        t`The buyer pays a yearly spread $s$ on the notional until the end or until default. On default the seller pays $1-R$ of the notional. No money for the bond itself changes hands.`,
      ],
    },
    {
      kind: 'derive',
      id: 'cds',
      title: 'The fair spread',
      steps: [
        {
          say: t`The premium is paid only while the borrower lives. $Q$ is survival, $D$ the discount factor.`,
          tex: t`\text{premium leg}=s\int_0^TD(t)\,Q(t)\,dt`,
        },
        {
          say: t`The payout comes at the moment of default, which has density $\lambda Q(t)$.`,
          tex: t`\text{payout leg}=(1-R)\int_0^TD(t)\,\lambda\,Q(t)\,dt`,
          ask: {
            prompt: t`With a steady hazard, which $s$ makes both equal?`,
            options: [
              { tex: t`s=\lambda(1-R)` },
              {
                tex: t`s=\lambda`,
                no: 'That would be fair if everything were lost.',
              },
              {
                tex: t`s=\lambda R`,
                no: 'The seller pays what is not recovered.',
              },
            ],
          },
          why: t`The integrals cancel. The triangle again, now exact, and rates play no role. With quarterly payments there is a tiny difference.`,
        },
        {
          say: t`If the hazard is not steady, take quotes for one, three, five years and solve for one piece after the other.`,
          tex: t`s_1\to\lambda_1,\quad s_3\to\lambda_2,\quad s_5\to\lambda_3`,
          why: t`Bootstrapping, as with zero rates in topic 9.3. The result is the market’s survival curve for this borrower.`,
        },
      ],
    },
    { kind: 'widget', id: 'cds' },
    {
      kind: 'example',
      title: 'Example: both legs',
      ask: [t`$\lambda=2\%$, $R=40\%$, $r=5\%$, five years, quarterly payments.`],
      work: [
        t`One unit of spread is worth $4.19$: five years, less discount and less death. The payout is worth $5.06\%$. So $s=\tfrac{5.06}{4.19}=1.21\%$. The triangle says $1.20\%$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a trade that moves',
      ask: [
        t`You sold protection on ₹100 crore for five years at $2\%$. A week later the spread is $3\%$. Nobody has defaulted. What did you lose?`,
      ],
      work: [
        t`To get out you buy protection at $3\%$ and pay $1\%$ a year until the end or default. At the new hazard a unit of spread is worth about $3.91$. So ₹3.9 crore today. This is what brought down sellers of protection: not defaults, but collateral calls on losses like this one.`,
      ],
    },
    {
      kind: 'result',
      title: 'Bond and swap must agree',
      lines: [
        t`A risky bond plus protection on it is nearly a safe bond. So the spread of the swap should be close to the spread of the bond. The difference is called the basis. In calm times a large basis draws arbitrage. In 2008 it stayed large for months, since those who could trade it had no cash. Topic 14.1 calls that funding risk.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Options exist here as well. The right to enter a CDS at a fixed spread is priced with Black’s formula from topic 13.9, with the spread as the underlying. If the borrower fails before the date, the usual contract simply dies. An index of $125$ names trades like a share index, and its slices trade too.`,
      ],
    },
    { kind: 'head', title: 'Securitisation: cutting a pool' },
    {
      kind: 'definition',
      term: 'Tranche',
      lines: [
        t`Take a pool of loans. A tranche from $a$ to $d$ pays for losses of the pool above $a$ and up to $d$. With pool loss $L$ it loses the share`,
        { tex: t`\frac{\min\big(\max(L-a,\,0),\;d-a\big)}{d-a}` },
        t`The first slice is called equity, the middle mezzanine, the last senior. On a pool of loans this is a CDO, a collateralised debt obligation.`,
      ],
    },
    { kind: 'widget', id: 'tranches' },
    {
      kind: 'example',
      title: 'Example: correlation is the product',
      ask: [
        t`Pool: hazard $2\%$, $60\%$ lost on default, five years. The whole pool should lose $5.7\%$. How do fair spreads of the slices depend on the correlation?`,
      ],
      work: [
        t`With $\rho=5\%$: slice $0$–$3\%$ needs $63\%$ a year, $3$–$7\%$ $13.7\%$, $7$–$15\%$ $1.1\%$, and above $15\%$ nothing. With $\rho=30\%$: $29.5\%$, $9.9\%$, $3.5\%$, $0.13\%$. The pool as a whole stays the same. Correlation takes risk from the first slice and gives it to the last. The owner of the equity slice is long correlation.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: slices of slices',
      ask: [
        t`Many pools of home loans are cut, and the slices from $4\%$ to $16\%$ of all pools go into a new pool. Its top slice, above $30\%$, is rated as safe. The home loans lose $10\%$, everywhere at once. Then $14\%$.`,
      ],
      work: [
        t`At $10\%$ each middle slice loses $\tfrac{10-4}{12}=50\%$. So the new pool loses $50\%$, and its “safe” top loses $\tfrac{50-30}{70}=29\%$. At $14\%$: $83\%$, and the top loses $76\%$. At $4\%$ it was still zero. If all pools fail together, a pool of middle slices is no pool at all. It is one bet.`,
      ],
    },
    {
      kind: 'care',
      title: 'Five things that went wrong',
      lines: [
        t`Lenders sold the loans on and stopped caring who borrowed. Default chances came from years of rising house prices. Everybody used one correlation from a normal copula. Ratings of slices were read like ratings of companies, though a thin slice loses all or nothing. And sellers of protection had not put enough money aside. Each fault has a formula in this part. None needed new mathematics to see.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`A CDS spread is $1.25\%$, recovery $40\%$. Give the hazard and the five-year default chance.`,
      ],
      work: [t`$2.08\%$, and $1-e^{-0.104}=9.9\%$.`],
    },
    {
      ask: [
        t`A binary CDS pays the full notional on default. Its spread is $2.0\%$ while the normal one is $1.3\%$. What do you learn?`,
      ],
      work: [
        t`$\lambda=2.0\%$ and $1-R=\tfrac{1.3}{2.0}=65\%$. So the market expects a recovery of $35\%$. Two contracts separate the two unknowns.`,
      ],
    },
    {
      ask: [
        t`You are wrong about recovery: you use $40\%$ and it is $20\%$. You value a CDS that you entered at the market spread long ago. Does it matter much?`,
      ],
      work: [
        t`Little. A lower recovery means a lower hazard for the same spread, and the two nearly cancel. It matters a lot for binary contracts, and when the borrower is close to default.`,
      ],
    },
    {
      ask: [t`Pool loss is $6\%$. What do slices $0$–$3\%$, $3$–$7\%$ and $7$–$15\%$ lose?`],
      work: [t`$100\%$, $75\%$, and $0$.`],
    },
    {
      ask: [t`Why is a senior slice called “a bet on the end of the world”?`],
      work: [
        t`It loses only if a flood of defaults comes. Its small spread pays for that alone. And in that state of the world money is worth most, and the seller of the protection may be gone as well.`,
      ],
    },
  ],
};

const counterparty: Section = {
  id: 'counterparty',
  title: 'What if the winner cannot collect?',
  plain:
    'You win a bet of ₹10 crore, and the other side is bankrupt. A derivative has this risk in both directions, and its size changes every day. Banks charge for it with a family of three-letter corrections: CVA, DVA, FVA and more.',
  sources: [
    { id: 'hull', at: 'ch. 9, 24.7' },
    { id: 'oosterlee', at: '12.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Exposure',
      lines: [
        t`If the deal is worth $V_t$ to you when the other side fails, you lose only if $V_t>0$. If it is negative you still owe the money. So the exposure is $V_t^+$, and the expected exposure is $\text{EE}(t)=\E[V_t^+]$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'cva',
      title: 'CVA in one sum',
      steps: [
        {
          say: t`Default at time $t$ costs you $(1-R)V_t^+$.`,
          tex: t`\text{loss}=(1-R)\,D(\tau)\,V_\tau^+`,
          why: t`$\tau$ is the time of default. If it comes after the end, nothing is lost.`,
        },
        {
          say: t`Cut time into pieces. In each one: the chance to default there, times the mean exposure, discounted.`,
          tex: t`\text{CVA}=(1-R)\sum_iD(t_i)\,\text{EE}(t_i)\,\big[Q(t_{i-1})-Q(t_i)\big]`,
          ask: {
            prompt: 'Which assumption has slipped in?',
            options: [
              { tex: t`\text{Default and value are independent}` },
              {
                tex: t`\text{Values are normal}`,
                no: 'Not used. Any way to compute the mean exposure will do.',
              },
              {
                tex: t`\text{Rates are zero}`,
                no: t`They are in $D$.`,
              },
            ],
          },
          why: t`If exposure is large exactly when the other side is weak, the sum is too small. This is called wrong-way risk.`,
        },
        {
          say: 'The true value of the deal is',
          tex: t`V_{\text{true}}=V_{\text{no default}}-\text{CVA}`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'swap',
      title: 'The hump of a swap',
      steps: [
        {
          say: t`A swap starts at zero. By time $t$ rates have moved by about $\sigma\sqrt t$. The value is that move times what is left, $T-t$.`,
          tex: t`V_t\approx\sigma\sqrt t\,(T-t)\,Z`,
        },
        {
          say: t`The mean of the positive part of a normal number is $\tfrac1{\sqrt{2\pi}}$ of its volatility.`,
          tex: t`\text{EE}(t)=\frac{\sigma}{\sqrt{2\pi}}\,\sqrt t\,(T-t)`,
        },
        {
          say: 'When is it largest?',
          tex: t`\frac{T-t}{2\sqrt t}=\sqrt t\;\Rightarrow\;t=\frac T3`,
          ask: {
            prompt: 'Why does it fall to zero at the end?',
            options: [
              { tex: t`\text{Few payments are left}` },
              {
                tex: t`\text{Rates calm down}`,
                no: 'They keep moving. But there is little left for them to act on.',
              },
              { tex: t`\text{The other side is safer}`, no: 'Exposure knows nothing of default.' },
            ],
          },
          why: t`A currency swap is different: the notional is exchanged at the end, so its exposure grows until the last day.`,
        },
      ],
    },
    { kind: 'widget', id: 'exposure' },
    {
      kind: 'example',
      title: 'Example: a five-year swap',
      ask: [
        t`Notional ₹100 crore, rates move $1\%$ a year, hazard of the client $3\%$, recovery $40\%$, $r=6\%$. Peak exposure and CVA? What does collateral change?`,
      ],
      work: [
        t`Peak after $1.67$ years: $0.399\cdot0.01\cdot1.29\cdot3.33=1.72\%$, ₹1.72 crore. The sum gives a CVA of ₹8.9 lakh, about two basis points a year. With daily collateral only the moves of the last ten trading days are open, the time to notice and close out. CVA falls to ₹1.5 lakh.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: an option',
      ask: [
        t`You bought a three-year option for ₹10 lakh from a bank with hazard $2.5\%$ and recovery $40\%$. What is it really worth?`,
      ],
      work: [
        t`An option is always worth something to you, so $\text{EE}$ discounted is just its price today at every date. $\text{CVA}=0.6\cdot10\cdot(1-e^{-0.075})=$ ₹0.43 lakh. It is worth ₹9.57 lakh.`,
      ],
    },
    {
      kind: 'table',
      head: ['Name', 'What it charges for'],
      rows: [
        ['CVA', 'The other side may fail'],
        ['DVA', 'You may fail: a gain for you, as you then pay less'],
        ['FVA', 'You fund the hedge at more than the safe rate'],
        ['MVA', 'You must borrow the initial margin for years'],
        ['KVA', 'The deal eats capital until it ends'],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`DVA is odd: when your own credit gets worse, your profit goes up. Without it, though, two banks would never agree on a price, as each would charge the other. FVA is disputed. Hull and White argue that a deal should be valued by its own risk and not by who pays for it. Traders reply that their treasury does send a bill. Both have a point: one speaks of value, the other of cost.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, netting',
      ask: [
        t`With one client you have three deals worth $+8$, $-5$ and $+1$ crore. The client fails. What do you claim with and without a netting agreement? You may add a deal with an expected exposure of its own of $2$. What is its CVA?`,
      ],
      work: [
        t`Without netting you claim $9$ and still owe $5$. With netting you claim $4$. So CVA belongs to the client and not to the deal. The new deal costs the change of CVA of the whole set. If it tends to go against the others, that change is negative, and you can offer the client a better price than any competitor.`,
      ],
    },
    {
      kind: 'care',
      title: 'Wrong way',
      lines: [
        t`You buy a put on a bank, from that bank. Or protection against a country from a bank in that country. The contract pays when the seller cannot. Independence in the CVA sum would call this a small cost. In truth such protection is nearly worthless. Right-way risk exists as well: an oil producer who sold you oil forward is strong just when you win.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Since 2008 standard swaps go through a clearing house that stands between the two sides. It takes margin twice: variation margin each day for the moves, and initial margin for the days needed to close out. The credit risk is almost gone. It has become a need for cash, on the very days when cash is rare.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`The value of a deal in a year is normal with mean $0$ and volatility ₹50 lakh. Expected exposure?`,
      ],
      work: [t`$0.399\cdot50=$ ₹19.9 lakh.`],
    },
    {
      ask: [
        t`Expected exposure is flat at ₹2 crore for four years, hazard $2\%$, recovery $40\%$, no interest. CVA?`,
      ],
      work: [t`$0.6\cdot2\cdot(1-e^{-0.08})=0.0923$: ₹9.2 lakh.`],
    },
    {
      ask: [t`Turn that CVA into a yearly charge on the exposure.`],
      work: [
        t`About $\lambda(1-R)=1.2\%$ of ₹2 crore: ₹2.4 lakh a year. The client’s CDS spread, once more.`,
      ],
    },
    {
      ask: [
        t`For a ten-year swap, when is the exposure largest, and how much larger than for five years?`,
      ],
      work: [t`At $3.33$ years. $\sqrt t(T-t)$ grows like $T^{3/2}$: $2^{1.5}=2.83$ times.`],
    },
    {
      ask: [t`Why does two-way daily collateral not bring CVA to zero?`],
      work: [
        t`The last payment before default never comes, disputes take days, and closing out takes more. The market moves in between, and just then it moves a lot.`,
      ],
    },
  ],
};

export const DEFAULT = [chance];
export const CREDIT_POOL = [portfolio];
export const CREDIT_DERIVATIVES = [derivatives];
export const COUNTERPARTY = [counterparty];
