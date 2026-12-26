/** 12.1 Measuring volatility, 12.2 implied volatility and 12.3 smiles and surfaces. */
import type { Section } from '../../course/types';

const t = String.raw;

const measure: Section = {
  id: 'measuring-volatility',
  title: 'You never see it, you only estimate it',
  plain:
    'A thermometer shows the temperature. Nothing shows volatility. You see one return a day and must guess how wild that day was. Look back too far and the guess is stale. Look back too little and it is noise.',
  sources: [
    { id: 'hull', at: 'ch. 23' },
    { id: 'tsay', at: 'ch. 3' },
    { id: 'ruppert', at: '14.3 to 14.10' },
    { id: 'natenberg', at: 'ch. 6' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Realised volatility',
      lines: [
        t`From $n$ daily log returns $r_i$. The mean of a day is tiny next to its spread, so it is left out:`,
        { tex: t`\hat\sigma^2=\frac{252}n\sum_{i=1}^nr_i^2` },
        t`For bell-shaped returns the error of $\hat\sigma$ is about $\tfrac{\sigma}{\sqrt{2n}}$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: how sure can you be?',
      ask: [
        t`One month of data, $21$ days, says $20\%$. What is the margin? And how many days would you need for $\pm1$ point?`,
      ],
      work: [
        t`$\tfrac{20}{\sqrt{42}}=3.1$ points, so anything from $14\%$ to $26\%$ is plausible. For one point: $\sqrt{2n}=20$ gives $n=200$ days. By then the volatility itself has moved on. That is the whole problem of this topic.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`You can use more of each day. With the day’s high $H$ and low $L$, the estimate $\tfrac{(\ln H/L)^2}{4\ln2}$ of the day’s variance is about five times as precise as the squared return. With returns every five minutes it gets better still. But not with every tick: the price jumps between bid and offer, and that is not volatility.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Two memories',
      lines: [
        t`EWMA, the fading memory: $\;v_{t+1}=\lambda v_t+(1-\lambda)r_t^2$. News loses half its weight after $\tfrac{\ln\frac12}{\ln\lambda}$ days.`,
        t`GARCH(1,1), a fading memory with a home: $\;v_{t+1}=\omega+\alpha r_t^2+\beta v_t$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'garch',
      title: 'What GARCH knows about tomorrow, and about next month',
      steps: [
        {
          say: t`Take the mean on both sides. In the long run the variance has one mean $V$, and $\E r_t^2=V$ too.`,
          tex: t`V=\omega+\alpha V+\beta V`,
        },
        {
          say: 'Solve for it.',
          tex: t`V=\frac{\omega}{1-\alpha-\beta}`,
          ask: {
            prompt: t`EWMA is GARCH with $\omega=0$ and $\alpha+\beta=1$. What is its long-run level?`,
            options: [
              { tex: t`\text{It has none}` },
              { tex: t`0`, no: t`The formula gives $\tfrac00$, not $0$.` },
              { tex: t`1`, no: t`The formula gives $\tfrac00$. There is nothing to return to.` },
            ],
          },
        },
        {
          say: t`Subtract $V$. Given today, $\E r_{t+1}^2=v_{t+1}$, so the gap shrinks by the same factor each day.`,
          tex: t`\E_t[v_{t+k+1}]-V=(\alpha+\beta)^k\,(v_{t+1}-V)`,
        },
        {
          say: t`An option of $n$ days cares about the mean over its life. Add up the powers.`,
          tex: t`\bar v_n=V+\frac{1-(\alpha+\beta)^n}{n\,(1-\alpha-\beta)}\,(v_{t+1}-V)`,
          why: t`So after a shock short options become much dearer and long ones a little. The model gives a term structure of volatility for free.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: after a wild day',
      ask: [
        t`$\omega=2\cdot10^{-6}$, $\alpha=0.08$, $\beta=0.9$. The variance for tomorrow is $4\cdot10^{-4}$, a daily move of $2\%$. Find the long-run volatility, the forecast ten days later and the volatility for a $20$-day option.`,
      ],
      work: [
        t`$V=\tfrac{2\cdot10^{-6}}{0.02}=10^{-4}$: $1\%$ a day or $15.9\%$ a year. Ten days on: $10^{-4}(1+3\cdot0.98^{10})=3.45\cdot10^{-4}$, or $1.86\%$ a day. Over $20$ days the mean is $3.49\cdot10^{-4}$, or $29.7\%$ a year. Half of the shock is gone after $\tfrac{\ln\frac12}{\ln0.98}=34$ days.`,
      ],
    },
    {
      kind: 'result',
      title: 'Three facts about real returns, and one short formula',
      lines: [
        t`Returns are hardly correlated. Their squares are, for weeks. And big days come far more often than a bell curve allows. GARCH has all three, although each day by itself is a bell:`,
        {
          tex: t`\begin{aligned}\operatorname{corr}(r_t,r_{t+k})&=0\\\operatorname{corr}(r_t^2,r_{t+k}^2)&=\rho_1(\alpha+\beta)^{k-1}\\\text{kurtosis}&=3\,\frac{1-(\alpha+\beta)^2}{1-(\alpha+\beta)^2-2\alpha^2}>3\end{aligned}`,
        },
      ],
    },
    { kind: 'widget', id: 'garch' },
    {
      kind: 'derive',
      id: 'likelihood',
      title: 'Where do the three numbers come from?',
      steps: [
        {
          say: t`Given the past, $r_t$ is normal with variance $v_t$. Write down how likely the data are.`,
          tex: t`L=\prod_t\frac1{\sqrt{2\pi v_t}}\,e^{-r_t^2/2v_t}`,
        },
        {
          say: 'Take the logarithm and drop constants.',
          tex: t`\ell=-\frac12\sum_t\Big[\ln v_t+\frac{r_t^2}{v_t}\Big]`,
        },
        {
          say: t`Choose $\omega,\alpha,\beta$ to make it largest, by computer. Test the idea with one constant $v$.`,
          tex: t`-\frac nv+\frac{\sum r_t^2}{v^2}=0`,
          ask: {
            prompt: 'Which estimate is that?',
            options: [
              { tex: t`v=\tfrac1n\textstyle\sum r_t^2` },
              { tex: t`v=\textstyle\sum r_t^2`, no: t`Solve for $v$: divide by $n$.` },
              { tex: t`v=\tfrac1n\textstyle\sum|r_t|`, no: 'The data enter through squares.' },
            ],
          },
          why: 'So the plain estimate from the top is the maximum-likelihood one if volatility never changes.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, one number for the risk report',
      ask: [
        t`You use EWMA with $\lambda=0.94$. Your estimate is $1\%$ a day. Today the market fell $4\%$. What is the new estimate, and what would a window of $100$ days say?`,
      ],
      work: [
        t`EWMA: $0.94(1)+0.06(16)=1.90$, so $1.38\%$. The window: $\tfrac{99+16}{100}=1.15$, so $1.07\%$. The window hardly moves now, and it will drop suddenly in $100$ days, on a day when nothing happens. Half the memory of the EWMA is $11$ days.`,
      ],
    },
    {
      kind: 'care',
      title: 'Shares fall and shake at the same time',
      lines: [
        t`In GARCH a rise of $3\%$ and a fall of $3\%$ do the same. In share markets a fall adds much more volatility. Models with a sign, such as EGARCH or GJR, add a term for bad days. You will see the same fact again as the skew of the smile.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`A share moves $1.5\%$ on a typical day. What is its yearly volatility, about?`],
      work: [t`$1.5\cdot\sqrt{252}=23.8\%$.`],
    },
    {
      ask: [t`Find the kurtosis for $\alpha=0.08$, $\beta=0.9$.`],
      work: [t`$3\cdot\tfrac{0.0396}{0.0396-0.0128}=4.43$.`],
    },
    {
      ask: [t`Show that $\operatorname{Cov}(r_t,r_{t+1})=0$ in GARCH.`],
      work: [
        t`$r_{t+1}=\sqrt{v_{t+1}}\,Z$ with $Z$ fresh and of mean $0$. $\E[r_tr_{t+1}]=\E[r_t\sqrt{v_{t+1}}]\,\E Z=0$.`,
      ],
    },
    {
      ask: [t`On one day the high is $103$ and the low $100$. Estimate the volatility of the day.`],
      work: [
        t`$\ln1.03=0.02956$. $\tfrac{0.000874}{2.773}=0.000315$, so $1.78\%$, or $28\%$ a year.`,
      ],
    },
    {
      ask: [t`When does the fourth moment of GARCH fail to exist?`],
      work: [
        t`When $(\alpha+\beta)^2+2\alpha^2\ge1$. For $\alpha=0.15$, $\beta=0.84$: $0.980+0.045>1$. Then the sample kurtosis never settles, however long your data.`,
      ],
    },
  ],
};

const implied: Section = {
  id: 'implied-volatility',
  title: 'Run the formula backwards',
  plain:
    'Every input of Black–Scholes can be looked up except one. But the price is there to see. So ask which volatility makes the formula give that price. There is no formula for the answer, and yet four steps of arithmetic find it to ten digits.',
  sources: [
    { id: 'hull', at: '15.11' },
    { id: 'oosterlee', at: '4.1' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Implied volatility',
      lines: [
        t`The number $\sigma_{\text{imp}}$ with $C_{BS}(S,K,r,T,\sigma_{\text{imp}})=C_{\text{market}}$.`,
        t`Traders quote in it, as people compare flats by price per square foot. It says which option is dear, whatever its strike and date.`,
      ],
    },
    {
      kind: 'result',
      title: 'There is exactly one',
      lines: [
        t`Vega is positive, so the price rises with $\sigma$ all the way. It starts at $\max(S-Ke^{-rT},0)$ for $\sigma=0$ and ends at $S$ for $\sigma\to\infty$. So each price between these bounds has one volatility. A price outside has none, and is free money by topic 9.8.`,
        t`A put and a call with the same strike and date have the same one. Parity ties their prices together with no volatility in it.`,
      ],
    },
    {
      kind: 'derive',
      id: 'newton',
      title: 'Newton’s method',
      steps: [
        {
          say: t`You are at $\sigma_n$ and the price is off. Replace the curve by its tangent, whose slope is vega.`,
          tex: t`C(\sigma)\approx C(\sigma_n)+\text{Vega}(\sigma_n)\,(\sigma-\sigma_n)`,
        },
        {
          say: 'Go to where the tangent hits the market price.',
          tex: t`\sigma_{n+1}=\sigma_n-\frac{C(\sigma_n)-C_{\text{market}}}{\text{Vega}(\sigma_n)}`,
          ask: {
            prompt: 'When is this step dangerous?',
            options: [
              { tex: t`\text{When vega is almost zero}` },
              {
                tex: t`\text{When the error is large}`,
                no: 'A large error is fine if the curve is nearly straight.',
              },
              {
                tex: t`\text{When }\sigma_n\text{ is close to the answer}`,
                no: 'That is where it works best.',
              },
            ],
          },
        },
        {
          say: t`How fast is it? Expand once more around the answer $\sigma^*$, with error $e_n=\sigma_n-\sigma^*$.`,
          tex: t`e_{n+1}\approx\frac{C''}{2C'}\,e_n^2`,
          why: t`From $0=C(\sigma^*)-C_m\approx (C_n-C_m)-C'_ne_n+\tfrac12C''e_n^2$, divide by $C'_n$. The error is squared at each step, so the number of right digits doubles.`,
        },
        {
          say: t`Start where vega is largest. From there the curve bends the right way, and Newton can never overshoot.`,
          tex: t`\sigma_0=\sqrt{\frac{2\,|\ln(S/K)+rT|}T}`,
          why: t`The second slope is $C''=\text{Vega}\cdot\tfrac{d_1d_2}\sigma$. It changes sign where $d_1d_2=0$, and that is this $\sigma_0$.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: by hand, at the money',
      ask: [t`$S=K=100$, $r=0$, three months. The call costs $5$. Find the volatility.`],
      work: [
        t`A first guess: at the money $C\approx0.4\,S\sigma\sqrt T=20\sigma$, so $\sigma\approx25\%$. At $25.07\%$ the formula gives $4.9967$, and vega is $19.9$. Newton: $0.2507+\tfrac{0.0033}{19.9}=0.25083$. Done: $25.08\%$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a bad start and a good one',
      ask: [t`Now $K=110$ and the call costs $2$. Start Newton at $5\%$, and at the safe start.`],
      work: [
        t`At $5\%$ the option is worth almost nothing and so is vega. The first step goes to $13{,}700\%$, and the next one far below zero. The safe start is $\sqrt{8\ln1.1}=87.3\%$. Then come $29.3\%$, $27.04\%$, $27.0003\%$ and $27.00\%$. The digits double, as promised.`,
      ],
    },
    { kind: 'widget', id: 'newton' },
    {
      kind: 'example',
      title: 'Example: on the desk, which one is dear?',
      ask: [
        t`Share at $100$, rates zero, three months. The $100$ call costs $5$ and the $110$ call costs $2$. Your own forecast of volatility is $24\%$. Which one do you sell?`,
      ],
      work: [
        t`$25.1\%$ against $27.0\%$. The $110$ call is dearer although it costs less. At $24\%$ it is worth $1.53$, so you sell it $0.47$ too high, and the other one only $0.22$. Before you act, ask why. If the gap is there every day, it is the smile of the next topic, and it pays for a risk.`,
      ],
    },
    {
      kind: 'care',
      title: 'Not a forecast, not quite',
      lines: [
        t`Implied volatility is a price. It holds a forecast, a reward for those who sell insurance, and whatever the model leaves out. On average it stands above the volatility that follows. Deep in or out of the money vega is so small that a price rounded to one paisa moves the volatility by whole points. Do not trust it there.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Derive $C\approx0.4\,S\sigma\sqrt T$ at the money with $r=0$.`],
      work: [
        t`$C=S\big[2N(\tfrac{\sigma\sqrt T}2)-1\big]\approx S\cdot2\cdot\tfrac{\sigma\sqrt T}2\cdot\tfrac1{\sqrt{2\pi}}$, and $\tfrac1{\sqrt{2\pi}}=0.399$.`,
      ],
    },
    {
      ask: [
        t`$S=200$, $r=0$, one month. The straddle at $200$ costs $12$. Which volatility is that?`,
      ],
      work: [
        t`Each half costs $6=0.4\cdot200\cdot\sigma\cdot0.2887$. $\sigma=26\%$. A quick rule: straddle $\approx0.8\,S\sigma\sqrt T$.`,
      ],
    },
    {
      ask: [t`Show that vega has the slope $\text{Vega}\cdot\tfrac{d_1d_2}\sigma$ in $\sigma$.`],
      hint: t`$\text{Vega}=S\sqrt T\,n(d_1)$, and $n'(x)=-x\,n(x)$.`,
      work: [
        t`$\partial_\sigma d_1=-\tfrac{d_2}\sigma$. So $\partial_\sigma n(d_1)=-d_1n(d_1)\cdot\big(-\tfrac{d_2}\sigma\big)$.`,
      ],
    },
    {
      ask: [
        t`You halve the interval $[0,200\%]$ again and again instead. How many steps for an error below $0.01$ points?`,
      ],
      work: [
        t`$\tfrac{200}{2^n}<0.01$ gives $n=15$. Slower than Newton, but it cannot fail. Good code tries Newton and falls back on halving.`,
      ],
    },
    {
      ask: [t`A one-year call with $S=100$, $K=80$, $r=5\%$ is quoted at $23$. Which volatility?`],
      work: [
        t`None. The lower bound is $100-80e^{-0.05}=23.90$. Buy the call, sell the share, and lend: at least $0.90$ for free. Or, more likely, the quote is old or a dividend is due.`,
      ],
    },
  ],
};

const smiles: Section = {
  id: 'smiles-and-surfaces',
  title: 'The market does not believe in one volatility',
  plain:
    'If Black–Scholes were true, all options on one share would imply the same volatility. They do not. Strikes far below are dear, since many people want protection from a crash. The curve they form is the smile, and it tells you what the market really thinks can happen.',
  sources: [
    { id: 'hull', at: 'ch. 20' },
    { id: 'natenberg', at: 'ch. 24' },
    { id: 'oosterlee', at: '4.2, 4.3.2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Smile, skew, surface',
      lines: [
        t`The smile is $\sigma_{\text{imp}}$ as a function of the strike, for one expiry. If it mostly falls, as for shares, it is called a skew. All expiries together form the surface $\sigma_{\text{imp}}(K,T)$.`,
        t`Often it is easier to work with $k=\ln\tfrac KF$ and the total variance $w(k,T)=\sigma_{\text{imp}}^2T$.`,
      ],
    },
    {
      kind: 'table',
      head: ['Strike', '80', '90', '100', '110', '120'],
      rows: [
        ['Implied volatility', '30.3%', '24.8%', '20.2%', '18.5%', '18.9%'],
        ['Price of the cheap side', '0.42', '1.29', '4.03', '0.76', '0.10'],
      ],
    },
    {
      kind: 'text',
      lines: [
        t`This made-up smile is for three months, with the forward at $100$. We use it in the rest of this part. Why does it lean? A falling firm has more debt for its size and shakes more. Fear feeds itself. And since October 1987 nobody sells crash insurance cheaply. In currencies both ends rise, because either side can crash.`,
      ],
    },
    {
      kind: 'derive',
      id: 'digital',
      title: 'A smile changes chances',
      steps: [
        {
          say: t`A digital pays $1$ if $S_T>K$. Build it from two calls close to each other.`,
          tex: t`D=\lim_{h\to0}\frac{C(K)-C(K+h)}h=-\frac{dC}{dK}`,
        },
        {
          say: t`The market price is $C_{BS}(K,\sigma(K))$. The strike sits in two places.`,
          tex: t`D=-\frac{\partial C_{BS}}{\partial K}-\frac{\partial C_{BS}}{\partial\sigma}\,\sigma'(K)`,
          ask: {
            prompt: 'With zero rates, what is that?',
            options: [
              { tex: t`N(d_2)-\text{Vega}\cdot\sigma'(K)` },
              {
                tex: t`N(d_2)`,
                no: t`That forgets that a neighbouring strike has another volatility.`,
              },
              {
                tex: t`N(d_1)-\text{Vega}\cdot\sigma'(K)`,
                no: t`The slope in $K$ is $-N(d_2)$. $N(d_1)$ is the slope in $S$.`,
              },
            ],
          },
        },
        {
          say: t`For a share $\sigma'(K)<0$.`,
          tex: t`D>N(d_2)`,
          why: 'The skew makes it more likely to end a little above the strike, and pays for it with a longer tail below. The mean stays at the forward.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: the price of a digital',
      ask: [t`Price the digital with strike $95$ in the table’s market. There $\sigma=22.3\%$.`],
      work: [
        t`With that volatility alone $N(d_2)=0.657$. The correction is large: vega is $17.5$ and the slope is $-0.0047$ per rupee of strike. $0.657+0.082=0.740$. Who forgets the slope sells it $8$ paise in the rupee too cheap.`,
      ],
    },
    {
      kind: 'result',
      title: 'Two rules against free money',
      lines: [
        t`Butterflies cost at least nothing: $C_{KK}\ge0$. The smile must give a density that is never negative.`,
        t`Calendars cost at least nothing: $w(k,T)$ must not fall as $T$ grows, for fixed $k$.`,
        t`And far out the total variance may grow at most like $2|k|$, or the prices of far options would not go to zero.`,
      ],
    },
    { kind: 'widget', id: 'smile' },
    {
      kind: 'example',
      title: 'Example: a surface with a hole',
      ask: [
        t`At the money one month trades at $30\%$ and two months at $20\%$. Rates are zero. Is that allowed?`,
      ],
      work: [
        t`$w_1=\tfrac{0.09}{12}=0.0075$ and $w_2=\tfrac{0.04}6=0.0067$. The variance falls: not allowed. In prices: the one-month call costs $3.45$ and the two-month call $3.26$. Buy the long one, sell the short one. $30\%$ and $22\%$ would be fine: $w_2=0.0081$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a hedge with a skew',
      ask: [
        t`Your call at $100$ has delta $0.52$ and vega $0.20$ per point. On days when the share rises $1$, its implied volatility falls by about $0.4$ points. How many shares keep you flat on an average day?`,
      ],
      work: [
        t`$0.52-0.20\cdot0.4=0.44$. If you sell $0.52$, you are in truth betting on a fall. This is the minimum-variance delta in Hull’s chapter 20. The number $0.4$ is a regression slope, so check that it is stable.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`So is Black–Scholes useless? No, but its role has changed. It is not used to say what an option should cost. It is used as a language: a smooth way to go from the quoted strikes to all the others. For plain options almost any model will do that. For exotic ones the model matters, and that is where the next topic starts.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`In the table’s market, what does the butterfly $90/100/110$ cost, in calls? Rates are zero.`,
      ],
      work: [t`The $90$ call is $1.29+10=11.29$ by parity. $11.29-8.06+0.76=3.99>0$. Fine.`],
    },
    {
      ask: [
        t`Which volatility does the market expect between month one ($16\%$) and month three ($20\%$)?`,
      ],
      work: [
        t`$\sqrt{\tfrac{0.04\cdot3-0.0256\cdot1}2}=\sqrt{0.0472}=21.7\%$. Variances add, volatilities do not.`,
      ],
    },
    {
      ask: [
        t`Results are due before expiry, and the share will jump $10\%$ up or down. What does the smile look like?`,
      ],
      work: [
        t`The density has two humps. Options at the middle are dear, those on the outside cheap: a frown. After the results the volatility collapses.`,
      ],
    },
    {
      ask: [
        t`The $100$ call trades at $22\%$ and the $100$ put at $20\%$, same date. What do you do?`,
      ],
      work: [
        t`Sell the call, buy the put, buy the share: free money by parity. If it stays there, your forward is wrong. Perhaps you forgot a dividend or the cost of borrowing the share.`,
      ],
    },
    {
      ask: [t`Why can no smile grow faster than $w=2|k|$ on the left side?`],
      hint: t`Look at $d_2=-\tfrac k{\sqrt w}-\tfrac{\sqrt w}2$ for $k<0$.`,
      work: [
        t`With $w=c|k|$: $d_2=\sqrt{|k|}\big(\tfrac1{\sqrt c}-\tfrac{\sqrt c}2\big)$. The chance to end above a strike near zero is about $N(d_2)$ and must go to one. For $c>2$ the bracket is negative, and it would go to zero.`,
      ],
    },
  ],
};

export const MEASURE = [measure];
export const IMPLIED = [implied];
export const SMILES = [smiles];
