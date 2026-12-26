/** 11.4 Costs and gaps, 11.5 hedging in incomplete markets and 11.6 who should hedge. */
import type { Section } from '../../course/types';

const t = String.raw;

const costs: Section = {
  id: 'costs-and-gaps',
  title: 'Two things the formula leaves out',
  plain:
    'Trading costs money, so you cannot adjust all the time. And prices jump, so sometimes you cannot adjust at all. Each of the two breaks the perfect hedge in its own way, and each needs its own answer.',
  sources: [
    { id: 'hull', at: '19.10, 19.11' },
    { id: 'leland' },
    { id: 'deep-hedging', at: 'sections 1, 3 and 5' },
  ],
  blocks: [
    {
      kind: 'derive',
      id: 'leland',
      title: 'Charge for the costs',
      steps: [
        {
          say: t`You pay $\kappa$ per rupee traded and adjust every $\delta t$. After a move $\delta S$ you trade about $\Gamma\,|\delta S|$ shares.`,
          tex: t`\text{Cost}\approx\kappa\,S\,\Gamma\,|\delta S|`,
        },
        {
          say: t`The mean of $|Z|$ for a bell curve is $\sqrt{2/\pi}$.`,
          tex: t`\E[\text{Cost}]=\kappa\,\Gamma S^2\sigma\sqrt{\frac{2\,\delta t}\pi}`,
          ask: {
            prompt: t`You adjust more and more often, $\delta t\to0$. What do all costs together do?`,
            options: [
              { tex: t`\text{They grow without limit}` },
              {
                tex: t`\text{They settle down}`,
                no: t`Each costs $\sqrt{\delta t}$, and there are $\tfrac T{\delta t}$ of them.`,
              },
              {
                tex: t`\text{They vanish}`,
                no: t`Each one does, but their number grows faster.`,
              },
            ],
          },
        },
        {
          say: t`Selling at a higher volatility $\hat\sigma$ earns $\tfrac12\Gamma S^2(\hat\sigma^2-\sigma^2)\,\delta t$, topic 11.3. Let that pay the cost.`,
          tex: t`\hat\sigma^2=\sigma^2\Big[1+\frac{2\kappa}\sigma\sqrt{\frac2{\pi\,\delta t}}\Big]`,
          why: t`Leland showed this in 1985. The gammas cancel, so one volatility serves for the whole life of a plain option. For a buyer the sign is minus. The gap between the two is a natural spread between bid and offer.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: what do costs add?',
      ask: [
        t`The one-year call at $10.45$, with $\sigma=20\%$. Trading costs $0.2\%$. Price it for weekly and for daily hedging.`,
      ],
      work: [
        t`Weekly: $\hat\sigma=21.1\%$ and the price is $10.87$. Daily: $22.4\%$ and $11.35$. Daily hedging halves the random error but costs half a rupee more. Buying the first $0.64$ shares costs another $0.13$ in both cases.`,
      ],
    },
    { kind: 'widget', id: 'costs' },
    {
      kind: 'derive',
      id: 'zone',
      title: 'Better: wait until it matters',
      steps: [
        {
          say: t`Do not trade by the clock. Let your holding differ from the ideal by up to $b$, and trade only at the edge.`,
          tex: t`|\text{held}-\Delta|\le b`,
        },
        {
          say: t`The ideal delta wanders like Brownian motion with speed $D=\Gamma\sigma S$. Kept inside a zone of width $2b$, it is pushed back by $\tfrac{D^2}{2b}$ shares a year. A share costs $c$ to trade.`,
          tex: t`\text{Cost per year}=\frac{cD^2}{2b}`,
          why: t`Apply Itô’s rule to $X^2$ while it is pushed at $\pm b$. The noise adds $D^2dt$, and each push $dL$ takes away $2b\,dL$. In the long run they balance.`,
        },
        {
          say: t`Inside the zone the miss is spread evenly, so its mean square is $\tfrac{b^2}3$. You dislike it with weight $\lambda$.`,
          tex: t`\min_b\;\frac{cD^2}{2b}+\frac{\lambda b^2}3`,
        },
        {
          say: t`Set the slope to zero.`,
          tex: t`b^3=\frac{3\,c\,D^2}{4\lambda}`,
          ask: {
            prompt: 'Costs become eight times as large. How does the zone change?',
            options: [
              { tex: t`\text{Twice as wide}` },
              { tex: t`\text{8 times as wide}`, no: 'Take the cube root.' },
              { tex: t`\text{No change}`, no: t`$c$ is in the formula.` },
            ],
          },
        },
        {
          say: 'And the total burden?',
          tex: t`\text{Cost}+\text{risk}\;\propto\;c^{2/3}`,
          why: t`At the best $b$, two thirds of the burden are costs and one third is risk. The power $\tfrac23$ was found by careful analysis in the 1990s. The Deep Hedging paper uses it as a test: its network, which knows no theory, finds the same power.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: how wide?',
      ask: [
        t`Same call: $\Gamma=0.0188$, $\sigma S=20$, cost $c=0.2$ per share. Your weight is $\lambda=20$. Find the zone.`,
      ],
      work: [
        t`$D=0.375$, so $b=\sqrt[3]{\tfrac{3(0.2)(0.141)}{80}}=0.10$. The ideal delta is $0.64$: do nothing while you hold between $0.54$ and $0.74$. That costs about $0.14$ a year.`,
      ],
    },
    { kind: 'head', title: 'Gaps' },
    {
      kind: 'result',
      title: 'A jump goes through the hedge',
      lines: [
        t`If the share jumps from $S$ to $S'$, the hedged seller loses at once`,
        { tex: t`C(S')-C(S)-\Delta\,(S'-S)\;\ge0` },
        t`The price is convex, so it lies above its tangent. It does not matter which way the jump goes, or how often you trade.`,
      ],
    },
    { kind: 'widget', id: 'gap' },
    {
      kind: 'example',
      title: 'Example: on the desk, bad news after the close',
      ask: [
        t`You sold calls at $100$ with one month left, hedged. The share opens $10\%$ lower. The premium was $2.51$ each. What now?`,
      ],
      work: [
        t`You lose $2.98$ for each option: more than the whole premium, in one night. For the one-year call it would have been $1.01$. Short options have more gamma, so gaps hurt them more. No amount of trading helps, because there was nothing to trade on the way. What helps is other options: buy a put at $90$ and a call at $110$, and the loss has a limit.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`With costs and jumps there is no perfect hedge, only a best one for a chosen aim. Deep Hedging says: choose the aim openly, such as the mean of the worst $5\%$ of results after costs. Then let a neural network choose the trades, and train it on simulated markets. Without costs it finds delta again. With costs it finds a zone like ours. Its weak spot is the simulator: it can only prepare for worlds it has seen. Part 15 builds one.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Compute $\hat\sigma$ for $\sigma=30\%$, $\kappa=0.1\%$ and daily hedging.`],
      work: [
        t`$\tfrac{0.002}{0.3}\sqrt{\tfrac{2\cdot252}\pi}=0.0844$. $\hat\sigma=30\%\cdot\sqrt{1.0844}=31.2\%$.`,
      ],
    },
    {
      ask: [
        t`At what cost does the buyer’s volatility reach zero, for $\sigma=20\%$ and daily hedging?`,
      ],
      work: [
        t`$\tfrac{2\kappa}{0.2}\cdot12.67=1$ gives $\kappa=0.79\%$. Beyond that, hedging daily makes no sense for a buyer, and the formula breaks down.`,
      ],
    },
    {
      ask: [t`A hedged seller of a call sees a jump of $j$, small. Estimate the loss.`],
      work: [
        t`$\tfrac12\Gamma S^2j^2$. For the one-year call and $-10\%$: $\tfrac12(0.01876)(100)=0.94$. The exact number is $1.01$.`,
      ],
    },
    {
      ask: [
        t`Jumps of $\pm10\%$ come twice a year. How much should the seller of the one-year call add to the price, on average and roughly?`,
      ],
      work: [
        t`About $2\times0.94=1.9$ before discounting. That is as much as five points of volatility. Jumps are one reason why options sell above what past volatility suggests.`,
      ],
    },
    {
      ask: [t`Show that at the best zone the costs are twice the risk term.`],
      work: [
        t`$b^3=\tfrac{3cD^2}{4\lambda}$ gives $\tfrac{\lambda b^2}3=\tfrac{cD^2}{4b}$, half of $\tfrac{cD^2}{2b}$.`,
      ],
    },
  ],
};

const incomplete: Section = {
  id: 'incomplete-markets',
  title: 'When no hedge is perfect, and no model is sure',
  plain:
    'Pensions depend on how long people live, and nobody sells a future on that. Then you can only make the miss small. A second worry: your model may be wrong. Robust hedging plans for the worst model you still think possible.',
  sources: [
    { id: 'incomplete', at: 'sections 1 to 3' },
    { id: 'dolinsky-soner', at: 'section 1' },
    { id: 'min-max', at: 'sections 1 and 2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Incomplete market',
      lines: [
        t`A market where some payoffs $H$ cannot be copied by trading. By topic 10.5 there is then more than one risk-neutral measure, and only a range of prices without free money.`,
      ],
    },
    {
      kind: 'result',
      title: 'Way 1: make the mean squared miss small',
      lines: [
        t`Hold $h$ shares and cash $a$ to come as near as possible to $H$:`,
        {
          tex: t`\min_{a,h}\E\big[(H-a-h\,\Delta S)^2\big]\;\Rightarrow\;h=\frac{\operatorname{Cov}(H,\Delta S)}{\operatorname{Var}(\Delta S)}`,
        },
        t`This is the ratio of topic 11.2 again. In a complete market it is delta, and the miss is zero.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: three futures',
      ask: [
        t`A share at $100$ goes to $120$, $100$ or $80$, one third each. You sold a call with strike $100$. Rates are zero. Hedge it.`,
      ],
      work: [
        t`$H$ is $20$, $0$, $0$. $\operatorname{Cov}=\tfrac{400}3$ and $\operatorname{Var}=\tfrac{800}3$, so $h=0.5$ and $a=6.67$. The misses are $3.33$, $-6.67$, $3.33$, with standard deviation $4.7$. Without a hedge it is $9.4$.`,
        t`To be safe in every case you need $10$ and half a share: $20$, $10$, $0$. That is the top of the price range of topic 10.5. Safety costs $3.33$ more than the mean.`,
      ],
    },
    { kind: 'head', title: 'Way 2: assume the worst about the drift' },
    {
      kind: 'derive',
      id: 'robust',
      title: 'How much should an underfunded pension fund gamble?',
      steps: [
        {
          say: t`Your assets are short of the liability by $g>0$. On top of the hedge you can hold $x$ extra shares. Each gains $m$ on average, with standard deviation $s$.`,
          tex: t`\E\big[\text{miss}^2\big]=(g-xm)^2+x^2s^2`,
        },
        {
          say: t`Take the slope in $x$.`,
          tex: t`x^*=\frac{g\,m}{m^2+s^2}`,
          why: t`The more you are short, the more you gamble. It is not greed. Without risk you are sure to miss.`,
        },
        {
          say: t`But $m$ is a guess. You only trust $m\in[\underline m,\overline m]$. For your $x>0$, which $m$ is the worst?`,
          tex: t`\max_m\,(g-xm)^2=(g-x\underline m)^2`,
          ask: {
            prompt: 'So what does the careful fund do?',
            options: [
              { tex: t`x=\frac{g\,\underline m}{\underline m^2+s^2}` },
              {
                tex: t`x=\frac{g\,\overline m}{\overline m^2+s^2}`,
                no: 'That is the plan for the best case.',
              },
              {
                tex: t`x=0,\text{ always}`,
                no: t`Only if $\underline m\le0$.`,
              },
            ],
          },
        },
        {
          say: t`If even the sign of $m$ is in doubt, the answer is short.`,
          tex: t`\underline m\le0\;\Rightarrow\;x=0`,
          why: 'Shen, Pelsser and Schotman solve this over time, with an expected-shortfall aim and a risk nobody trades. They find the same: the robust fund takes less risk when it is short, and gains from that when returns were overestimated.',
        },
      ],
    },
    { kind: 'widget', id: 'robust' },
    {
      kind: 'example',
      title: 'Example: naive against robust',
      ask: [
        t`$g=10$, $s=20$. You estimate $m=8$, but it could be as low as $3$. Compare the two plans in both worlds.`,
      ],
      work: [
        t`Naive: $x=\tfrac{80}{464}=0.172$. Robust: $x=\tfrac{30}{409}=0.073$. If $m=8$, the mean squared misses are $86.2$ and $90.8$. If $m=3$, they are $101.8$ and $97.8$. In the good world the robust plan gives up a little. In the bad world the naive one is worse than doing nothing, which costs $100$.`,
      ],
    },
    { kind: 'head', title: 'Way 3: trust only prices' },
    {
      kind: 'text',
      lines: [
        t`Forget the model. You can see the prices of calls, and by the butterflies of topic 9.9 they give the chances of each end price under the fair odds. They do not say how the share gets there. Among all martingales with these ends, which one makes your contract most expensive? This is martingale optimal transport: move the mass of today’s chances to tomorrow’s, without any free money on the way, at the greatest cost.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: solve one by hand',
      ask: [
        t`Rates are zero and the share is at $100$. Option prices say: at date 1 it is $90$ or $110$, one half each. At date 2 it is $80$, $100$, $120$ with chances $0.3$, $0.4$, $0.3$. What can a lookback be worth that pays the highest price less $100$?`,
      ],
      work: [
        t`Let $z$ be the chance to go from $90$ to $120$. Then no free money forces $\tfrac12+z$ to $80$ and $\tfrac12-2z$ to $100$. Let $w$ be the chance to go from $110$ to $80$: in the same way $\tfrac12+w$ to $120$. The end chances force $z+w=0.1$. One number is still free.`,
        t`The contract pays $20$ if the end is $120$, and else $10$ if the share was at $110$. Its value is $\tfrac12\big[20z+10(\tfrac12-w)+20(\tfrac12+w)\big]=8+5z$. So it is worth between $8$ and $8.5$, whatever the model.`,
      ],
    },
    { kind: 'widget', id: 'transport' },
    {
      kind: 'result',
      title: 'The other side: a hedge without a model',
      lines: [
        t`The highest price over all martingales is the lowest cost of a hedge that never fails. In the example that is $8.5$: buy a call with strike $100$ for $6$. Also buy, for $2.5$, a claim that pays $5$ if the share is at $110$ at date 1. If it is, sell half a share.`,
        t`Check the path $110\to100$: call $0$, claim $5$, short half a share $+5$. Together $10$, just what you owe. Dolinsky and Soner prove this duality in continuous time. Banerjee, Iyer and Jain compute such hedges from a finite list of option prices.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, model risk in one number',
      ask: [
        t`Your model prices that lookback at $8.2$. A client offers $8.7$. Another offers $8.4$. What do you say?`,
      ],
      work: [
        t`$8.7$: sell and buy the hedge for $8.5$. You earn $0.2$ for sure, and it does not matter whether your model is right. $8.4$: that is a good price only if you believe your model. The range $8$ to $8.5$ tells you how much of the price is model.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Check the super-hedge on the paths $90\to120$, $110\to80$ and $110\to120$.`],
      work: [
        t`$90\to120$: call $20$, owed $20$. $110\to80$: $5+15=20$, owed $10$, so $10$ is left. $110\to120$: $20+5-5=20$, owed $20$.`,
      ],
    },
    {
      ask: [t`Which model gives the top price $8.5$? Describe it.`],
      work: [
        t`$z=0.1$, $w=0$: from $110$ the share never falls to $80$, but from $90$ it can shoot up to $120$. The lookback likes late jumps from below. The super-hedge has something left only on the path $110\to80$, which this model never takes.`,
      ],
    },
    {
      ask: [t`In the three-future example the real chances are $0.5$, $0.3$, $0.2$. Find $h$.`],
      work: [
        t`$\E\Delta S=6$, $\E H=10$, $\E[H\Delta S]=200$, $\E\Delta S^2=280$. $h=\tfrac{200-60}{280-36}=0.574$. Here the real chances matter: there is no copy whose price could replace them.`,
      ],
    },
    {
      ask: [t`Your fund is over-funded: $g<0$. What does the formula say, and what would you do?`],
      work: [
        t`$x^*<0$: it sells shares to get rid of the surplus, because squaring punishes good misses too. That is silly, and the reason why the paper punishes only shortfalls.`,
      ],
    },
    {
      ask: [
        t`A pension liability is $L=1000+2S+\varepsilon$, where $\varepsilon$ is about long lives and independent of $S$. What is the best hedge, and what stays?`,
      ],
      work: [
        t`$2$ shares and $1000$ in cash. $\varepsilon$ stays completely. Only more members, a buffer, or an insurer can help with it.`,
      ],
    },
  ],
};

const who: Section = {
  id: 'who-should-hedge',
  title: 'Risk of what, for whom?',
  plain:
    'A farmer whose income falls exactly when everything in the shops gets cheaper has little to fear. Selling the crop ahead would create a risk that was not there. A good hedge steadies what your money can buy, not the money itself.',
  sources: [
    { id: 'state-dependent', at: 'pp. 441 to 451' },
    { id: 'hull', at: '3.2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'State-dependent preferences',
      lines: [
        t`The same rupee can be worth more to you in one state of the world than in another. So your utility is $U(y)$ in the high state and $V(y)$ in the low state, two different functions of wealth $y$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'farmer',
      title: 'How much of the crop should be sold ahead?',
      steps: [
        {
          say: t`The crop sells for $p_H$ or $p_L$, with chance one half each. You sell the share $n$ of it ahead at $F$.`,
          tex: t`y_H=p_H-n(p_H-F),\qquad y_L=p_L+n(F-p_L)`,
        },
        {
          say: t`Take the slope of $\tfrac12U(y_H)+\tfrac12V(y_L)$ in $n$ and set it to zero.`,
          tex: t`(p_H-F)\,U'(y_H)=(F-p_L)\,V'(y_L)`,
        },
        {
          say: t`Say the future is fair, $F=\tfrac12(p_H+p_L)$.`,
          tex: t`U'(y_H)=V'(y_L)`,
          ask: {
            prompt: t`If $U$ and $V$ are the same function, what follows?`,
            options: [
              { tex: t`y_H=y_L,\text{ so }n=1` },
              { tex: t`n=0`, no: 'Then the two incomes differ, and so do the slopes.' },
              { tex: t`n=\tfrac12`, no: 'Half a hedge leaves half the gap in income.' },
            ],
          },
          why: t`$U'$ falls as wealth grows, so equal slopes mean equal wealth. This is the classic result: at a fair price insure fully. It needs the same utility in both states.`,
        },
        {
          say: t`Now let life cost $I_H$ and $I_L$. What you enjoy is $y/I$, with constant aversion $\gamma$.`,
          tex: t`U'(y_H)=I_H^{\gamma-1}y_H^{-\gamma},\qquad V'(y_L)=I_L^{\gamma-1}y_L^{-\gamma}`,
          why: t`$U(y)=\tfrac{(y/I)^{1-\gamma}}{1-\gamma}$. Differentiate: $\tfrac1I\,(y/I)^{-\gamma}$.`,
        },
        {
          say: 'Set them equal.',
          tex: t`\frac{y_H}{y_L}=\Big(\frac{I_H}{I_L}\Big)^{\frac{\gamma-1}\gamma}`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Hedge spending power, not money',
      lines: [
        t`If you fear risk very much, $\gamma\to\infty$, your income should follow the cost of living exactly. If life costs the same in both states, sell the whole crop. If the cost of living moves as much as your crop, sell nothing. In between, sell a part. For $\gamma=1$, the logarithm, the cost of living drops out and you sell it all.`,
      ],
    },
    { kind: 'widget', id: 'farmer' },
    {
      kind: 'example',
      title: 'Example: the farmer’s numbers',
      ask: [
        t`$p_H=120$, $p_L=80$, $F=100$, $\gamma=4$. In the high state life costs $1.5$ times as much. How much do you sell ahead?`,
      ],
      work: [
        t`$\tfrac{y_H}{y_L}=1.5^{3/4}=1.355$. Solve $120-20n=1.355\,(80+20n)$: $n=\tfrac{120-108.4}{47.1}=0.25$. Only a quarter. A full hedge would give $100$ in both states, but in the high state that buys a third less.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: life gets cheaper when the crop does well',
      ask: [t`Same farmer, but in the high state life costs only $0.8$ of the low state.`],
      work: [
        t`$0.8^{3/4}=0.846$ and $n=\tfrac{120-67.7}{36.9}=1.42$. Sell more than the crop! The low state is bad twice, with low income and high prices, so you want to be paid more there.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a future that is not fair',
      ask: [
        t`Life costs the same in both states. The future is at $98$, below the mean of $100$. Do you still sell it all?`,
      ],
      work: [
        t`No. Now $\tfrac{y_H}{y_L}=\big(\tfrac{22}{18}\big)^{1/\gamma}$. For $\gamma=4$ you sell $88\%$, for $\gamma=1$ only $50\%$. The missing part is a bet: you keep some risk because it is paid. So a hedge has three parts, one for income, one for the cost of living and one that is a bet. Keep them apart in your head.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, an exporter',
      ask: [
        t`A firm in Pune will receive 10 million dollars. It buys parts for 7 million dollars at the same time. The bank suggests selling all 10 million forward. What do you say?`,
      ],
      work: [
        t`Sell 3 million dollars. The costs are a hedge already. Selling $10$ would leave the firm short of 7 million dollars, a bet that the dollar falls. Then ask what the rivals do. If they all pay in dollars and prices follow, even the 3 million may be partly hedged by the market.`,
      ],
    },
    {
      kind: 'care',
      title: 'What the small model leaves out',
      lines: [
        t`Two states, one crop of known size, and a future that ends exactly at the spot price. A real harvest is uncertain, and it tends to be small when prices are high. That is another reason to sell less than the expected crop.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$p_H=120$, $p_L=80$, $F=100$, $\gamma=2$ and life costs $1.5$ times as much in the high state. Find $n$.`,
      ],
      work: [t`$\sqrt{1.5}=1.225$. $n=\tfrac{120-97.98}{20(2.225)}=0.495$. About half.`],
    },
    {
      ask: [
        t`Show that $n=0$ for $\gamma\to\infty$ when living costs move exactly with the crop price.`,
      ],
      work: [
        t`$\tfrac{y_H}{y_L}=\tfrac{I_H}{I_L}=\tfrac{p_H}{p_L}$, which holds without any trade.`,
      ],
    },
    {
      ask: [
        t`You work for a bank and own its shares through your pay. The bank offers you to buy more at a discount of $5\%$. Which question comes first?`,
      ],
      work: [
        t`In which state do these shares fall? In the one where you may also lose your job. A rupee is worth most to you then. If you may sell at once, take the discount and sell. Otherwise $5\%$ is little pay for that risk.`,
      ],
    },
    {
      ask: [t`Utility differs by a constant: $U(y)=V(y)+5$. How does the best hedge change?`],
      work: [
        t`Not at all. Only slopes enter. You may be happier in one state, but if an extra rupee is worth the same in both, you hedge as usual.`,
      ],
    },
    {
      ask: [t`Why might shareholders of a gold mine not want it to hedge the gold price?`],
      work: [
        t`Many bought it because they want gold risk, and they can remove it themselves. A mine should say clearly what it does. A good reason to hedge all the same: a mine close to its debt limit cannot invest when gold is low.`,
      ],
    },
  ],
};

export const COSTS = [costs];
export const INCOMPLETE = [incomplete];
export const WHO = [who];
