/** 14.1 Kinds of risk, 14.2 mean-variance portfolios, 14.3 factor models. */
import type { Section } from '../../course/types';

const t = String.raw;

const kinds: Section = {
  id: 'kinds-of-risk',
  title: 'Six ways to lose money',
  plain:
    'Most people think risk means that prices move. That is one kind. You can also lose because someone does not pay, because nobody wants to buy, because a computer fails, or because a contract is void. The big disasters mix several of them.',
  sources: [
    { id: 'aldridge', at: 'ch. 17' },
    { id: 'ruppert', at: '19.1' },
    { id: 'hull', at: 'ch. 37' },
  ],
  blocks: [
    {
      kind: 'table',
      head: ['Kind', 'What happens', 'How to limit it'],
      rows: [
        ['Market', 'Prices, rates or volatility move', 'Hedges, limits, topic 14.4'],
        ['Credit', 'Someone cannot pay you', 'Collateral, spreads, topic 14.6'],
        ['Market liquidity', 'You cannot sell without a big loss', 'Small size, longer horizon'],
        ['Funding', 'You run out of cash while being right', 'Cash reserve, less leverage'],
        ['Operational', 'Errors, fraud, broken systems', 'Separate duties, kill switch'],
        ['Legal and model', 'The contract or the formula is wrong', 'Review by someone else'],
      ],
    },
    {
      kind: 'definition',
      term: 'Leverage',
      lines: [
        t`Assets divided by own money: $\ell=\tfrac AE$. If the assets fall by the share $x$, your own money falls by $\ell x$. With $\ell=10$, a fall of $10\%$ ends you.`,
      ],
    },
    {
      kind: 'derive',
      id: 'forced-sale',
      title: 'Why a fall makes people sell',
      steps: [
        {
          say: t`A fund holds assets $A$ with own money $E$. Its lender allows leverage $\ell$ and no more, and the fund uses all of it.`,
          tex: t`A=\ell E`,
        },
        {
          say: t`Prices fall by $x$. Assets and own money lose the same amount in rupees.`,
          tex: t`A'=A(1-x),\qquad E'=E-xA=E(1-\ell x)`,
        },
        {
          say: t`To be back at $\ell$, how much must the fund sell?`,
          tex: t`A'-\ell E'=\ell E\,(1-x)-\ell E\,(1-\ell x)=A\,(\ell-1)\,x`,
          ask: {
            prompt: 'So how large is the sale, as a share of the assets?',
            options: [
              { tex: t`(\ell-1)\,x` },
              { tex: t`x`, no: 'That is only the fall itself. Own money fell much faster.' },
              {
                tex: t`\ell x`,
                no: 'Almost. But the assets have shrunk by themselves already by x.',
              },
            ],
          },
          why: t`With $\ell=10$ a fall of $5\%$ forces a sale of $45\%$ of the original assets.`,
        },
        {
          say: t`If selling a share $q$ of the assets pushes the price down by $kq$, the next fall is`,
          tex: t`x_2=k\,(\ell-1)\,x_1`,
          why: t`So each round multiplies the fall by about $k(\ell-1)$. Below $1$ the spiral dies out. Above $1$ it feeds itself until someone with cash steps in.`,
        },
      ],
    },
    { kind: 'widget', id: 'spiral' },
    {
      kind: 'example',
      title: 'Example: one fall, two funds',
      ask: [
        t`Fund A has ₹10 crore of its own and holds ₹100 crore. Fund B has ₹10 crore and holds ₹20 crore. Prices fall by $5\%$. What must each sell to be back at its old leverage?`,
      ],
      work: [
        t`A loses ₹5 crore. It has ₹5 crore left, so it may hold ₹50 crore, but it holds ₹95 crore: it sells ₹45 crore. B loses ₹1 crore, may hold ₹18 crore and holds ₹19 crore: it sells ₹1 crore.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: right, and broke',
      ask: [
        t`You sell a future at $100$ because you know a fair price of $90$. You have ₹15 of spare cash per unit. First the price goes to $118$, then to $90$. What do you earn?`,
      ],
      work: [
        t`Nothing. At $118$ you owe ₹18 of margin and have only ₹15. Your broker closes the position and you lose the lot. Being right at the end is worth nothing if you cannot reach the end. This is funding risk.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, name the risk',
      ask: [
        t`(a) A client goes bankrupt while owing you on a swap. (b) An order is sent with one zero too many. (c) You hold a small bond and the only bid is $6\%$ below fair value. (d) A court says the town was never allowed to trade swaps.`,
      ],
      work: [
        t`(a) Credit. (b) Operational. (c) Market liquidity. (d) Legal. The last one happened: in the late 1980s a London borough lost about 600 million dollars on interest rate swaps, and the courts declared the contracts void. The banks carried the loss. Hull tells the story in chapter 37.`,
      ],
    },
    {
      kind: 'care',
      title: 'They arrive together',
      lines: [
        t`In a crisis prices fall, so borrowers fail, so lenders ask for more collateral, so funds must sell, so markets dry up. Adding up six separate numbers misses exactly that. Ask of each position: what else would go wrong on the day this goes wrong?`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Leverage is $25$. Which fall wipes out the owners?`],
      work: [t`$\tfrac1{25}=4\%$.`],
    },
    {
      ask: [
        t`Leverage $8$, and selling the whole portfolio would push the price down by $20\%$, in proportion. Does a spiral grow or die out?`,
      ],
      work: [
        t`$k(\ell-1)=0.2\cdot7=1.4>1$. It grows. The fund is too large for its market at this leverage.`,
      ],
    },
    {
      ask: [t`In the same market, which leverage is just safe from a growing spiral?`],
      work: [t`$0.2(\ell-1)<1$, so $\ell<6$.`],
    },
    {
      ask: [
        t`A share trades 2 lakh units a day. You hold 10 lakh and do not want to be more than a fifth of the volume. How long does it take to leave? By how much does that raise a one-day risk number, if you hold the full position all the time?`,
      ],
      work: [
        t`$40000$ a day, so $25$ days. By the square root rule the risk is $\sqrt{25}=5$ times the one-day number. If you sell evenly it is less, by a factor of about $\tfrac1{\sqrt3}$: close to $3$ times.`,
      ],
    },
    {
      ask: [
        t`A trader books her own trades and also checks them. Which kind of risk is this, and what is the cure?`,
      ],
      work: [
        t`Operational. Separate the person who trades from the person who books and checks. Topic 14.13 shows what a missing wall costs.`,
      ],
    },
  ],
};

const meanVariance: Section = {
  id: 'mean-variance',
  title: 'The only free lunch',
  plain:
    'Mix two risky things that do not move in step, and the mixture is calmer than its parts. Markowitz turned that into a calculation: for each return you want there is one calmest portfolio. Add a bank account, and everybody should hold the same risky mix.',
  sources: [
    { id: 'markowitz', at: 'whole paper' },
    { id: 'ruppert', at: 'ch. 16 and 17' },
    { id: 'aldridge', at: 'ch. 14' },
    { id: 'shreve-1', at: '3.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Portfolio in two numbers',
      lines: [
        t`Weights $w$ add up to $1$. Mean returns $\mu$, covariance matrix $\Sigma$. Then`,
        { tex: t`\mu_p=w^\top\mu,\qquad \sigma_p^2=w^\top\Sigma\,w` },
        t`The efficient frontier is the set of portfolios with the highest mean for their risk.`,
      ],
    },
    {
      kind: 'derive',
      id: 'frontier',
      title: 'The calmest portfolio for a given return',
      steps: [
        {
          say: t`Make the variance small while the weights add up to $1$ and the mean is $m$. Two conditions, two multipliers.`,
          tex: t`L=\tfrac12w^\top\Sigma w-p\,(\mathbf 1^\top w-1)-q\,(\mu^\top w-m)`,
        },
        {
          say: t`Set the slope to zero.`,
          tex: t`\Sigma w=p\,\mathbf 1+q\,\mu\;\Rightarrow\; w=p\,\Sigma^{-1}\mathbf 1+q\,\Sigma^{-1}\mu`,
          ask: {
            prompt: t`Only $p$ and $q$ depend on $m$. What does that say?`,
            options: [
              { tex: t`\text{Two funds are enough}` },
              {
                tex: t`\text{All weights are equal}`,
                no: t`Only if $\Sigma$ and $\mu$ treat all shares alike.`,
              },
              {
                tex: t`\text{No weight is negative}`,
                no: 'Nothing here forbids it. Negative weights are common.',
              },
            ],
          },
          why: t`Every efficient portfolio is a mix of the same two, whatever the number of shares.`,
        },
        {
          say: t`Put $w$ into the conditions with $a=\mathbf 1^\top\Sigma^{-1}\mathbf 1$, $b=\mathbf 1^\top\Sigma^{-1}\mu$, $c=\mu^\top\Sigma^{-1}\mu$.`,
          tex: t`\sigma^2(m)=\frac{a\,m^2-2b\,m+c}{ac-b^2}`,
          why: t`A parabola in $m$. The lowest point is at $m=\tfrac ba$ with variance $\tfrac1a$: the calmest portfolio of all.`,
        },
      ],
    },
    { kind: 'widget', id: 'frontier' },
    {
      kind: 'derive',
      id: 'tangency',
      title: 'With a bank account: one risky mix for all',
      steps: [
        {
          say: t`Put the share $x$ of your money in a risky mix and the rest in the bank at rate $r$.`,
          tex: t`\mu=r+x(\mu_p-r),\quad \sigma=x\sigma_p\;\Rightarrow\;\mu=r+\frac{\mu_p-r}{\sigma_p}\,\sigma`,
          why: t`A straight line. Its slope is the Sharpe ratio. So you want the mix with the largest slope, whatever risk you like.`,
        },
        {
          say: t`The size of $w$ does not matter for the slope. Fix the mean over $r$ and make the variance small.`,
          tex: t`\Sigma w\;\propto\;\mu-r\mathbf 1`,
          ask: {
            prompt: 'So the best risky mix is…',
            options: [
              { tex: t`w\propto\Sigma^{-1}(\mu-r\mathbf 1)` },
              {
                tex: t`w\propto\mu-r\mathbf 1`,
                no: 'That ignores risk. A wild share would get the same as a calm one.',
              },
              {
                tex: t`w\propto\Sigma^{-1}\mathbf 1`,
                no: 'That is the calmest mix. It ignores the returns.',
              },
            ],
          },
        },
        {
          say: t`Read row $i$ of $\Sigma w=\lambda(\mu-r\mathbf 1)$. The left side is the covariance of share $i$ with the mix $M$.`,
          tex: t`\operatorname{Cov}(R_i,R_M)=\lambda(\mu_i-r),\qquad \operatorname{Var}(R_M)=\lambda(\mu_M-r)`,
        },
        {
          say: 'Divide the two.',
          tex: t`\mu_i-r=\beta_i\,(\mu_M-r),\qquad \beta_i=\frac{\operatorname{Cov}(R_i,R_M)}{\operatorname{Var}(R_M)}`,
          why: t`So far this is algebra: it holds for the best mix of any set of shares. The capital asset pricing model, CAPM, adds one claim: if everybody does this sum with the same numbers, the best mix is the whole market.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the best mix by hand',
      ask: [
        t`Two shares: means $10\%$ and $14\%$, volatilities $15\%$ and $25\%$, correlation $0.3$. The bank pays $6\%$.`,
      ],
      work: [
        t`$\Sigma$ has $0.0225$, $0.0625$ and off the diagonal $0.01125$. The excess means are $0.04$ and $0.08$. For two shares the inverse just swaps and changes signs:`,
        {
          tex: t`\begin{aligned}w_1&\propto0.04(0.0625)-0.08(0.01125)=0.0016\\ w_2&\propto0.08(0.0225)-0.04(0.01125)=0.00135\end{aligned}`,
        },
        t`So $54.2\%$ and $45.8\%$. Mean $11.8\%$, volatility $15.9\%$, Sharpe ratio $0.367$. Alone they have $0.267$ and $0.32$. That is the free lunch.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: check the line',
      ask: [t`What is the beta of share 1 to this mix, and does the line give its mean?`],
      work: [
        t`Covariance $0.542(0.0225)+0.458(0.01125)=0.01735$. Variance $0.159^2=0.0253$. $\beta=0.686$. Then $6\%+0.686\cdot5.83\%=10\%$. Exactly, as it must be.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, how sure are you of the mean?',
      ask: [
        t`Your forecast for share 1 moves from $10\%$ to $11\%$. Nothing else changes. What happens to the best mix? How well do you know a mean after ten years of data?`,
      ],
      work: [
        t`The mix jumps from $54/46$ to $64/36$. And the error of a mean after ten years is $\tfrac{15\%}{\sqrt{10}}=4.7\%$. So the input is known to about five points, while one point moves the answer by ten. The optimiser takes your errors for opportunities. DeMiguel, Garlappi and Uppal showed that simply giving each share the same weight is hard to beat out of sample.`,
      ],
    },
    {
      kind: 'care',
      title: 'What helps in practice',
      lines: [
        t`Forbid short positions, limit each weight, pull the covariances towards a simple pattern, and pull the means towards each other. The calmest portfolio needs no means at all, and covariances are much easier to measure. And CAPM as a claim about markets is weak: topic 14.3 needs more than one source of risk.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Two shares with volatility $20\%$ each, half and half. Give the volatility for correlation $1$, $0.5$, $0$ and $-1$.`,
      ],
      work: [t`$20\%\sqrt{\tfrac{1+\rho}2}$: $20\%$, $17.3\%$, $14.1\%$, $0$.`],
    },
    {
      ask: [
        t`$n$ shares with equal volatility $\sigma$ and correlation $\rho$, all with the same weight. What is left when $n$ grows?`,
      ],
      work: [
        t`$\sigma^2\big(\tfrac1n+\tfrac{n-1}n\rho\big)\to\rho\sigma^2$. With $\sigma=30\%$ and $\rho=0.25$ the floor is $15\%$. No number of shares takes you below it.`,
      ],
    },
    {
      ask: [
        t`A share has $\beta=1.3$. The bank pays $6.5\%$ and the market is expected to earn $12\%$. What does CAPM say?`,
      ],
      work: [t`$6.5+1.3\cdot5.5=13.65\%$.`],
    },
    {
      ask: [
        t`A share has volatility $60\%$ and no correlation with the market. What does CAPM say about its mean, and why is that not mad?`,
      ],
      work: [
        t`$\beta=0$, so it earns the bank rate. Its own risk vanishes in a large portfolio, so nobody has to be paid for it.`,
      ],
    },
    {
      ask: [t`You want volatility $10\%$ with the mix of the example. What do you hold?`],
      work: [
        t`$x=\tfrac{10}{15.9}=62.9\%$ in the mix and $37.1\%$ in the bank. Mean $6+0.367\cdot10=9.67\%$.`,
      ],
    },
  ],
};

const factors: Section = {
  id: 'factor-models',
  title: 'A few winds move many ships',
  plain:
    'Five hundred shares do not have five hundred separate stories. Most of what they do together comes from a handful of shared causes. Find those, and you can measure risk, hedge it, and see which returns are skill and which are only wind.',
  sources: [
    { id: 'ruppert', at: 'ch. 18' },
    { id: 'tsay', at: '8.8' },
    { id: 'hull', at: '22.9' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Factor model',
      lines: [
        { tex: t`R_i=\alpha_i+\beta_{i1}F_1+\dots+\beta_{ik}F_k+\varepsilon_i` },
        t`$F$ are the shared factors, $\beta$ the loadings, and $\varepsilon_i$ is noise of share $i$ alone, uncorrelated with everything else.`,
      ],
    },
    {
      kind: 'derive',
      id: 'covariance',
      title: 'Where correlation comes from',
      steps: [
        {
          say: t`One factor. Take two shares and work out their covariance.`,
          tex: t`\begin{aligned}\operatorname{Cov}(R_1,R_2)&=\operatorname{Cov}(\beta_1F+\varepsilon_1,\,\beta_2F+\varepsilon_2)\\&=\beta_1\beta_2\,\sigma_F^2\end{aligned}`,
          why: t`All other terms vanish, because the noises are uncorrelated with $F$ and with each other. Shares are correlated only through what they share.`,
        },
        {
          say: t`And the variance of one share?`,
          tex: t`\operatorname{Var}(R_1)=\beta_1^2\sigma_F^2+\sigma_{\varepsilon1}^2`,
          ask: {
            prompt: 'In a portfolio of very many shares, which part survives?',
            options: [
              { tex: t`\text{The factor part}` },
              {
                tex: t`\text{The noise part}`,
                no: t`With equal weights the noise has variance $\tfrac{\sigma_\varepsilon^2}n$. It dies out.`,
              },
              { tex: t`\text{Both}`, no: 'The noises are independent, so they average away.' },
            ],
          },
        },
        {
          say: t`With $k$ factors and $n$ shares, in matrices:`,
          tex: t`\Sigma=B\,\Sigma_F\,B^\top+D`,
          why: t`$D$ is diagonal. For $50$ shares a free $\Sigma$ has $1275$ numbers. With three factors you need $150+6+50=206$. Fewer numbers, smaller errors.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'apt',
      title: 'Arbitrage pricing: the mean must follow the loadings',
      steps: [
        {
          say: t`Hold a large portfolio with weights $w$, so that the noise is gone. Its return is`,
          tex: t`R_w=\sum w_i\mu_i+\Big(\sum w_i\beta_i\Big)F`,
          why: t`Here $F$ is a surprise with mean zero.`,
        },
        {
          say: t`Choose weights that add up to $1$ with $\sum w_i\beta_i=0$. No risk is left. So what must it earn?`,
          tex: t`\sum w_i\mu_i=r`,
          ask: {
            prompt: 'Why?',
            options: [
              { tex: t`\text{Else: a free profit}` },
              {
                tex: t`\text{People dislike risk}`,
                no: 'There is no risk left here. No taste is needed, only greed.',
              },
              { tex: t`\text{Markets are normal}`, no: 'No distribution was used at all.' },
            ],
          },
        },
        {
          say: t`This holds for every such $w$. The only way is a straight line.`,
          tex: t`\mu_i=r+\lambda\,\beta_i`,
          why: t`$\lambda$ is the pay per unit of the factor. With several factors: $\mu_i=r+\sum_j\lambda_j\beta_{ij}$. CAPM is the case of one factor, the market. But here we needed only no free lunch, and not that everybody optimises.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: find the free profit',
      ask: [
        t`One factor, and the bank pays $6\%$. Portfolio A has $\beta=0.8$ and mean $10\%$. Portfolio B has $\beta=1.6$ and mean $13\%$. Both are so broad that noise is gone.`,
      ],
      work: [
        t`Pay per unit of beta: $\tfrac{4}{0.8}=5\%$ and $\tfrac7{1.6}=4.4\%$. They do not agree. Hold $2$ of A and $-1$ of B: weights add to $1$, beta is $1.6-1.6=0$, and the return is $20-13=7\%$ for sure. Borrow at $6\%$ to do it and keep $1\%$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: two shares, one market',
      ask: [
        t`The market has volatility $15\%$. Share 1: $\beta=1.2$, own noise $25\%$. Share 2: $\beta=0.9$, own noise $20\%$. Find their volatilities and their correlation.`,
      ],
      work: [
        t`$\sqrt{0.0324+0.0625}=30.8\%$ and $\sqrt{0.0182+0.04}=24.1\%$. Covariance $1.2\cdot0.9\cdot0.0225=0.0243$. Correlation $\tfrac{0.0243}{0.308\cdot0.241}=0.33$. The market explains $34\%$ of the variance of share 1.`,
      ],
    },
    { kind: 'head', title: 'Where do factors come from?' },
    {
      kind: 'text',
      lines: [
        t`Three ways. Take known series, such as the market, oil or a surprise in inflation, and find $\beta$ by regression, topic 5.5. Or sort shares by size, cheapness or past winners, and take the return of the top group less that of the bottom group: this is what Fama and French did. Or let the data speak: principal components.`,
      ],
    },
    {
      kind: 'result',
      title: 'Principal components',
      lines: [
        t`Look for the direction $v$ of length one in which the data shake most: make $v^\top\Sigma v$ large. The answer is the eigenvector of $\Sigma$ with the largest eigenvalue, and that eigenvalue is the variance along it. The next component is the best direction at a right angle to the first, and so on.`,
      ],
    },
    { kind: 'widget', id: 'components' },
    {
      kind: 'example',
      title: 'Example: ten interest rates, three moves',
      ask: [
        t`Ten rates from three months to thirty years move $6$ basis points a day each. Neighbours are strongly linked. What do the components look like?`,
      ],
      work: [
        t`In the model behind the widget the first explains $85\%$ of the variance: all rates move the same way. The second explains $8\%$: short rates up, long rates down. The third $3\%$: the ends against the middle. Level, slope and bend, together $96\%$. Real curves give the same three shapes again and again. This is why a rates desk hedges three numbers and not ten.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, take the wind out',
      ask: [
        t`You like a share for its new product. You hold ₹10 crore. $\beta=1.3$, own noise $25\%$, market volatility $15\%$. How do you bet on the product only?`,
      ],
      work: [
        t`Sell index futures for $1.3\cdot10=$ ₹13 crore. Before: volatility $\sqrt{0.195^2+0.25^2}=31.7\%$. After: $25\%$. You now earn $\alpha$ plus noise. If you were right only because the market rose, this hedge would have shown it.`,
      ],
    },
    {
      kind: 'care',
      title: 'Hundreds of factors',
      lines: [
        t`People have searched thousands of series for factors that pay. Test a hundred useless ones at the $5\%$ level and about five look good, topic 5.4. Ask for a reason why someone would pay you for it, and for proof on data that were not used in the search. And loadings drift: a small growth company can become a large steady one.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`$100$ shares with own noise $30\%$, equal weights. How much noise is left?`],
      work: [t`$\tfrac{30\%}{\sqrt{100}}=3\%$.`],
    },
    {
      ask: [
        t`Two factors with pay $5\%$ and $2\%$, bank $6\%$. A fund has loadings $1.1$ and $0.6$ and earned $14\%$ a year. What is its alpha?`,
      ],
      work: [
        t`Fair pay is $6+5.5+1.2=12.7\%$. Alpha is $1.3\%$ a year. Before you praise the manager, ask for the error of that number.`,
      ],
    },
    {
      ask: [
        t`Two rates have volatility $1$ each and correlation $\rho$. Find the components and their shares.`,
      ],
      hint: 'By symmetry the directions are (1,1) and (1,−1).',
      work: [
        t`Eigenvalues $1+\rho$ and $1-\rho$. The first explains $\tfrac{1+\rho}2$. With $\rho=0.9$: $95\%$ for both together, $5\%$ for the difference.`,
      ],
    },
    {
      ask: [t`Why should you scale the data before looking for components in shares and bonds?`],
      work: [
        t`Shares shake much more than bonds, so the first component would just be “shares”. Divide each series by its volatility, or you find the units and not the structure.`,
      ],
    },
    {
      ask: [
        t`A pairs trader holds ₹1 crore of X with $\beta=1.5$. How much of Y with $\beta=1.2$ must he sell to be free of the market?`,
      ],
      work: [t`$\tfrac{1.5}{1.2}=$ ₹1.25 crore. Equal amounts of money would leave $0.3$ of beta.`],
    },
  ],
};

export const KINDS = [kinds];
export const MEAN_VARIANCE = [meanVariance];
export const FACTORS = [factors];
