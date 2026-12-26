/** 12.4 Local volatility, 12.5 trading volatility, 12.6 regimes and 12.7 rough volatility. */
import type { Section } from '../../course/types';

const t = String.raw;

const local: Section = {
  id: 'local-volatility',
  title: 'One model that fits every quote',
  plain:
    'Let volatility depend on the price and the date, like terrain that is rough in some places and smooth in others. Then there is exactly one terrain that agrees with all option prices. It is a neat result, and its weakness is just as instructive.',
  sources: [
    { id: 'oosterlee', at: '4.3' },
    { id: 'hull', at: '27.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Local volatility model',
      lines: [
        { tex: t`dS=r\,S\,dt+\sigma(t,S)\,S\,dW` },
        t`Still one source of noise, so the market is complete and delta hedging works. Topic 8.9 found the terrain from the prices, for zero rates:`,
        { tex: t`\sigma(T,K)^2=\frac{2\,C_T}{K^2\,C_{KK}}` },
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Read it as a sentence. $C_T$ is the price of a calendar spread: what the next bit of time is worth. $C_{KK}$ is the price of a butterfly: the chance to be at $K$ then. Their ratio is the variance you expect, given that you are at $K$. The two rules of topic 12.3 say that both are positive, so the root exists.`,
      ],
    },
    {
      kind: 'derive',
      id: 'average',
      title: 'Implied volatility is an average of local volatility',
      steps: [
        {
          say: t`Take a short time and a local volatility $\sigma(S)$. Change the unit of distance so that the noise is the same everywhere.`,
          tex: t`Y=\int\frac{dS}{S\,\sigma(S)}\;\Rightarrow\;dY\approx dW`,
          why: t`By Itô $dY=\tfrac{dS}{S\sigma}+(\dots)dt=dW+(\dots)dt$. Over a short time the $dt$ part does not matter.`,
        },
        {
          say: t`To reach $K$ the noise must cover this distance.`,
          tex: t`\int_S^K\frac{dx}{x\,\sigma(x)}`,
        },
        {
          say: t`In Black–Scholes with one $\sigma_{\text{imp}}$ the distance is $\tfrac{\ln(K/S)}{\sigma_{\text{imp}}}$. The same price needs the same distance.`,
          tex: t`\frac1{\sigma_{\text{imp}}(K)}=\frac1{\ln\frac KS}\int_S^K\frac{dx}{x\,\sigma(x)}`,
          ask: {
            prompt: t`Say $\sigma(x)$ is a straight line near $S$. What is $\sigma_{\text{imp}}(K)$, about?`,
            options: [
              { tex: t`\text{Local vol halfway from }S\text{ to }K` },
              { tex: t`\text{Local vol at }K`, no: 'The path also crosses everything before $K$.' },
              { tex: t`\text{Local vol at }S`, no: 'Then there would be no smile.' },
            ],
          },
        },
        {
          say: 'So the skew of the local volatility is twice as steep.',
          tex: t`\sigma_{\text{imp}}'(K)\approx\tfrac12\,\sigma'(S)`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: from terrain to smile',
      ask: [
        t`Local volatility is $20\%$ at $100$ and falls by $0.4$ points for each rupee up. Guess the three-month implied volatilities at $90$ and $110$.`,
      ],
      work: [
        t`Halfway to $90$ is $95$, with $22\%$. Halfway to $110$ is $105$, with $18\%$. Solving Dupire’s equation on a grid gives $21.9\%$ and $17.9\%$.`,
      ],
    },
    { kind: 'widget', id: 'local' },
    {
      kind: 'example',
      title: 'Example: which way does the smile move?',
      ask: [
        t`Same terrain. The share jumps from $100$ to $105$ tonight. What does the model say about implied volatility at the money, and at the old strike $100$?`,
      ],
      work: [
        t`At the money: local volatility at $105$, so $18\%$. At strike $100$: halfway between $105$ and $100$, so $19\%$, where it was $20\%$. The whole curve slides down as the share rises. In real share markets the curve at a fixed strike moves less than that. So delta from this model is often too low.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a contract on tomorrow’s smile',
      ask: [
        t`A client wants a cliquet: each month for two years, the rise of that month, but never less than zero. Does it matter that your model fits all options of today?`,
      ],
      work: [
        t`Hardly. The value depends on one-month smiles that will hold in one or two years. A local-volatility surface flattens with time, so the model says that by then short options have almost no skew. The market has always had one. Traders lost money on this in the 2000s. Use a model where volatility has its own noise, topic 13.2, and compare several.`,
      ],
    },
    {
      kind: 'care',
      title: 'Fitting is not explaining',
      lines: [
        t`This model fits any clean surface exactly. That is no praise: it has as many free numbers as there are quotes. Fit it again next week and you get another terrain, although it was meant to hold for years. Judge a model by how it moves, and by the hedges it gives, not by how it fits.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Volatility depends on time only: $16\%$ in the first half-year and $24\%$ in the second. What is the one-year implied volatility?`,
      ],
      work: [t`$\sqrt{\tfrac{0.0256+0.0576}2}=20.4\%$, for all strikes. No smile.`],
    },
    {
      ask: [
        t`Show with Dupire’s formula: if all options imply one $\sigma$, the local volatility is $\sigma$.`,
      ],
      work: [
        t`$C_T=\tfrac{S\,n(d_1)\sigma}{2\sqrt T}$ and $C_{KK}=\tfrac{n(d_2)}{K\sigma\sqrt T}$. With $S\,n(d_1)=K\,n(d_2)$ the ratio $\tfrac{2C_T}{K^2C_{KK}}$ is $\sigma^2$.`,
      ],
    },
    {
      ask: [
        t`A three-month smile is $25\%$ at $90$ and $20\%$ at $100$. Roughly, what is the local volatility at $90$?`,
      ],
      work: [t`The slope doubles: $20+2\cdot5=30\%$.`],
    },
    {
      ask: [t`Is the share price a Markov process in this model? And its volatility?`],
      work: [
        t`The price is. The volatility is a function of price and date, so it has no life of its own. If the share stands still, volatility does too. In truth it moves anyway.`,
      ],
    },
    {
      ask: [t`Why do rounding errors in the quotes hurt so much here?`],
      work: [
        t`The formula divides by a second difference. An error $\varepsilon$ in one price becomes $\tfrac{2\varepsilon}{h^2}$. So fit a smooth curve such as the one in topic 12.3 first, and differentiate that.`,
      ],
    },
  ],
};

const trading: Section = {
  id: 'trading-volatility',
  title: 'Buy volatility itself',
  plain:
    'A straddle is a bet on movement, but only while the share stays near the strike. A variance swap pays for movement wherever it happens. It looks exotic, and yet you can build it from plain options and nothing else.',
  sources: [
    { id: 'hull', at: '26.16' },
    { id: 'natenberg', at: 'ch. 25' },
    { id: 'oosterlee', at: '4.2.2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Variance swap',
      lines: [
        t`At the end you receive $N\,(\sigma_{\text{realised}}^2-K_{\text{var}})$, for a number $K_{\text{var}}$ fixed today so that the swap costs nothing. The market quotes $\sqrt{K_{\text{var}}}$ in points, and a size per point of volatility, the vega notional. One variance point is worth that size divided by $2\sqrt{K_{\text{var}}}$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: what it pays',
      ask: [
        t`Strike $20$, vega notional ₹1 lakh. Volatility comes out at $30$, or at $10$. What do you get?`,
      ],
      work: [
        t`One variance point is worth ₹1,00,000 / 40 $=$ ₹2,500. At $30$: $(900-400)\times$ ₹2,500 $=$ ₹12.5 lakh. At $10$: $(100-400)\times$ ₹2,500 $=$ −₹7.5 lakh. A swap on volatility would pay $+10$ and $-10$. The square favours the buyer, and the buyer pays for it with a higher strike.`,
      ],
    },
    {
      kind: 'derive',
      id: 'log',
      title: 'Realised variance from one hedged payoff',
      steps: [
        {
          say: t`Take any continuous path with volatility $\sigma_t$, even a random one. Rates are zero. Itô for the logarithm:`,
          tex: t`d\ln S=\frac{dS}S-\tfrac12\sigma_t^2\,dt`,
        },
        {
          say: 'Solve for the variance and add up over the life.',
          tex: t`\int_0^T\sigma_t^2\,dt=2\Big[\int_0^T\frac{dS}S-\ln\frac{S_T}{S_0}\Big]`,
          ask: {
            prompt: t`What is $\int\tfrac{dS}S$, in terms of trading?`,
            options: [
              { tex: t`\text{The gain from always holding }\tfrac1S\text{ shares}` },
              {
                tex: t`\ln\tfrac{S_T}{S_0}`,
                no: 'Only for smooth paths. The difference between the two is the whole point.',
              },
              {
                tex: t`\text{The gain from holding one share}`,
                no: t`That would be $\int dS$.`,
              },
            ],
          },
        },
        {
          say: t`Holding $\tfrac1S$ shares means one rupee in the share at all times. It costs nothing on average. So take the fair mean.`,
          tex: t`K_{\text{var}}=-\frac2T\,\tilde{\E}\Big[\ln\frac{S_T}{S_0}\Big]`,
          why: t`A contract on the logarithm, hedged by a simple rule, pays exactly the variance. No model for $\sigma_t$ was used. The only assumption is that there are no jumps.`,
        },
      ],
    },
    {
      kind: 'derive',
      id: 'strip',
      title: 'The logarithm from plain options',
      steps: [
        {
          say: t`Any smooth payoff $g(S)$ is a line plus options at all strikes. The number at strike $K$ is the bend of $g$ there.`,
          tex: t`\begin{aligned}g(S)=\;&g(F)+g'(F)(S-F)\\&+\int_0^Fg''(K)(K-S)^+dK\\&+\int_F^\infty g''(K)(S-K)^+dK\end{aligned}`,
          why: t`Differentiate twice in $S$: each option has its bend at one point, so the integrals give back $g''$. Value and slope at $F$ fit as well.`,
        },
        {
          say: t`For $g=-\ln\tfrac SF$ the bend is`,
          tex: t`g''(K)=\frac1{K^2}`,
        },
        {
          say: t`The line costs nothing at the forward. Take prices of puts $P$ and calls $C$.`,
          tex: t`K_{\text{var}}=\frac2T\Big[\int_0^F\frac{P(K)}{K^2}dK+\int_F^\infty\frac{C(K)}{K^2}dK\Big]`,
          why: t`This is how volatility indices are made. India VIX does it with Nifty options for the next $30$ days, following the method of the American VIX.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: by hand, with five options',
      ask: [
        t`Use the table of topic 12.3: strikes $80$ to $120$, three months, out-of-the-money prices $0.42$, $1.29$, $4.03$, $0.76$, $0.10$. Find the variance strike.`,
      ],
      work: [
        t`$\tfrac P{K^2}$ in units of $10^{-5}$: $6.6$, $16.0$, $40.3$, $6.3$, $0.7$, together $69.9$. Times the gap $10$ and $\tfrac2T=8$: $0.0559$, so $23.6\%$. With all strikes it is $22.95\%$. Volatility at the money is only $20.2\%$: the puts of the skew make the swap dearer.`,
      ],
    },
    { kind: 'widget', id: 'strip' },
    {
      kind: 'result',
      title: 'Why the weight one over K squared?',
      lines: [
        t`Each option is sensitive to volatility only near its strike, and more so for high strikes: the total vega of a strip with equal numbers grows like $S^2$. Dividing by $K^2$ makes the strip equally sensitive wherever the share goes. So it is a clean bet on variance, and a straddle is not.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, are index options dear?',
      ask: [
        t`You sell one-month variance at $18$ each month, vega notional ₹1 lakh. In eleven months volatility is $14$. In the twelfth it is $60$. How did the year go?`,
      ],
      work: [
        t`One variance point is worth ₹2,778. Eleven times $(324-196)\times$ ₹2,778 $=$ ₹39 lakh. Then $(324-3600)\times$ ₹2,778 $=$ −₹91 lakh. A loss of ₹52 lakh in a year where you were right eleven times. This premium exists because most people do not want to stand there. Hence the caps on many such swaps.`,
      ],
    },
    {
      kind: 'care',
      title: 'Volatility is harder than its square',
      lines: [
        t`The square of volatility can be copied without a model. Volatility itself cannot. Its fair strike is lower, because the root of a mean is above the mean of the root: by about $\tfrac{\operatorname{Var}(V)}{8\,\bar V^{3/2}}$ for a variance $V$ with mean $\bar V$. And one jump of size $J$ adds an error of about $\tfrac13J^3$ to the copy. Topic 13.1 has more on jumps.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Show that the strip gives $K_{\text{var}}=\sigma^2$ in a Black–Scholes world.`],
      work: [t`$\tilde\E\ln\tfrac{S_T}{S_0}=-\tfrac12\sigma^2T$, times $-\tfrac2T$.`],
    },
    {
      ask: [
        t`Volatility will be $10\%$ or $30\%$, equally likely and independent of the share. Find the fair strikes of a variance swap and of a volatility swap.`,
      ],
      work: [t`$\sqrt{\tfrac{0.01+0.09}2}=22.4\%$ against $20\%$.`],
    },
    {
      ask: [
        t`A three-month variance swap at $24$ is one month old. That month realised $20$. The two-month strike is now $26$. What is it worth per variance point of notional, with zero rates?`,
      ],
      work: [t`Expected at the end: $\tfrac{400+2\cdot676}3=584$. Less $576$: $+8$ points.`],
    },
    {
      ask: [
        t`The one-month index is at $16$. The future on it for three months ahead stands at $19$. Is that free money for a seller?`,
      ],
      work: [
        t`No. You cannot buy the index and store it, so nothing ties the two together but opinion and fear. Volatility comes home: when it is low, the market expects it to rise.`,
      ],
    },
    {
      ask: [t`Replicate $S_T^2$ with rates at zero. Which options, and how many?`],
      work: [
        t`$g''=2$: two puts per unit of strike below $F$ and two calls above, plus $F^2$ in cash and the line $2F(S-F)$.`,
      ],
    },
  ],
};

const regimes: Section = {
  id: 'regime-switching',
  title: 'Two kinds of weather',
  plain:
    'Markets have calm months and stormy weeks, and little in between. Give the market two hidden moods that switch at random. You never see the mood, but each day’s return is a hint, and the hints add up.',
  sources: [
    { id: 'markov-switching', at: 'sections 1 and 2' },
    { id: 'tsay', at: '4.1' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Two-regime model',
      lines: [
        t`A hidden Markov chain is calm or stormy. It stays calm with chance $p$ and stormy with chance $q$ from day to day. The return of the day is $r_t=\sigma_{\text{mood}}Z_t$.`,
      ],
    },
    {
      kind: 'result',
      title: 'What the chain gives at once',
      lines: [
        t`From topic 6.2: a storm lasts $\tfrac1{1-q}$ days on average, and the long-run share of stormy days is`,
        { tex: t`\pi=\frac{1-p}{2-p-q}` },
        t`What you know today fades by the factor $p+q-1$ a day.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: fat tails from two bells',
      ask: [
        t`Moves of $1\%$ on calm and $3\%$ on stormy days, $p=0.98$, $q=0.9$. Find $\pi$, the overall daily volatility and the kurtosis.`,
      ],
      work: [
        t`$\pi=\tfrac{0.02}{0.12}=\tfrac16$. Calm spells last $50$ days, storms $10$. The variance is $\tfrac56+\tfrac96=2.33$, so $1.53\%$ a day. The kurtosis is $3\cdot\tfrac{\E v^2}{(\E v)^2}=3\cdot\tfrac{5/6+81/6}{5.44}=7.9$. Neither mood has fat tails. The mixture does.`,
      ],
    },
    {
      kind: 'derive',
      id: 'filter',
      title: 'Guess the mood from the returns',
      steps: [
        {
          say: t`Yesterday you believed in a storm with chance $b$. Before today’s news, let the chain take one step.`,
          tex: t`b'=b\,q+(1-b)(1-p)`,
        },
        {
          say: t`Now you see the return $r$. How likely was it in each mood?`,
          tex: t`f_s=\frac1{\sigma_s}n\Big(\frac r{\sigma_s}\Big),\qquad f_c=\frac1{\sigma_c}n\Big(\frac r{\sigma_c}\Big)`,
        },
        {
          say: 'Bayes, topic 1.5.',
          tex: t`b_{\text{new}}=\frac{b'f_s}{b'f_s+(1-b')f_c}`,
          ask: {
            prompt: 'A very quiet day comes. What does it do to your belief in a storm?',
            options: [
              { tex: t`\text{Lowers the odds, by at most }\sigma_s/\sigma_c` },
              {
                tex: t`\text{Nothing}`,
                no: 'Near zero the calm bell is higher, so the day speaks for calm.',
              },
              {
                tex: t`\text{Sets it to zero}`,
                no: 'Stormy markets have quiet days too.',
              },
            ],
          },
          why: 'So the filter is quick to fear and slow to trust. One large move is strong evidence for a storm. It takes many quiet days to be sure that it is over.',
        },
        {
          say: t`The same numbers judge the model. The chance of the day, given the past, is the denominator.`,
          tex: t`\ell=\sum_t\ln\big[b'_tf_s(r_t)+(1-b'_t)f_c(r_t)\big]`,
          why: t`Choose $p,q,\sigma_c,\sigma_s$ to make it largest. This is how the model is fitted, and it is due to Hamilton, 1989.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: one bad day, one quiet day',
      ask: [t`Your belief in a storm is $0.1$. Today brings $-3\%$, tomorrow $+0.5\%$.`],
      work: [
        t`$b'=0.09+0.018=0.108$. The bells: $f_s=\tfrac{0.242}3=0.0807$ and $f_c=0.0044$. So $b=\tfrac{0.00871}{0.00871+0.00395}=0.69$. Next day $b'=0.63$, $f_s=0.131$, $f_c=0.352$, and $b=0.38$. One day took you from $10\%$ to $69\%$. One quiet day does not bring you back.`,
      ],
    },
    { kind: 'widget', id: 'filter' },
    {
      kind: 'example',
      title: 'Example: on the desk, how much risk today?',
      ask: [
        t`You want a daily risk of ₹1 lakh. Use the numbers above. How large may the position be before the bad day, and after it?`,
      ],
      work: [
        t`Before: $b'=0.108$, variance $0.108\cdot9+0.892=1.86$, so $1.37\%$: ₹73 lakh. After: $b'=0.625$, variance $6.0$, so $2.45\%$: ₹41 lakh. Selling almost half after a fall is right for you. If everyone does it on the same day, it makes the storm worse. Part 16 comes back to this.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`Within a regime, volatility can have a life too. Behme (2025) lets a GARCH-like process in continuous time run inside each regime, and lets volatility jump when the regime changes. The model stays tractable: there are conditions for a long-run state, formulas for the moments, and for the correlations of returns and their squares. As it should be, returns stay uncorrelated and squares do not. It can produce both slow decay after a shock and a sudden change of weather, which GARCH alone cannot.`,
      ],
    },
    {
      kind: 'care',
      title: 'Moods are made, not found',
      lines: [
        t`Fit two regimes to any data and you get two regimes, also where there are none. Hindsight is generous as well: a chart that colours the past with all data is much cleaner than what you could have known each morning. Always judge a regime model by the filter, day by day.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Storms last $20$ days on average and make up $10\%$ of days. Find $p$ and $q$.`],
      work: [t`$q=0.95$. $\tfrac{1-p}{1-p+0.05}=0.1$ gives $1-p=0.0056$: calm lasts $180$ days.`],
    },
    {
      ask: [
        t`With the numbers of the example, for which size of a return is the evidence neutral, $f_s=f_c$?`,
      ],
      work: [
        t`$\ln\tfrac13=-\tfrac{r^2}2\big(1-\tfrac19\big)$, so $r^2=2.47$ and $r=1.57\%$. Larger moves speak for a storm.`,
      ],
    },
    {
      ask: [t`You are sure of a storm today. What is the chance of a storm in $10$ days?`],
      work: [t`$\pi+(1-\pi)(p+q-1)^{10}=\tfrac16+\tfrac56\cdot0.88^{10}=0.40$.`],
    },
    {
      ask: [t`Show that a mixture of bells with mean zero has kurtosis above $3$.`],
      work: [
        t`$\E r^4=3\,\E v^2\ge3(\E v)^2$, since $\operatorname{Var}(v)\ge0$. Equality holds only if $v$ is constant.`,
      ],
    },
    {
      ask: [
        t`Someone shows you a strategy that leaves the market in every storm and triples the return. What do you ask?`,
      ],
      work: [
        t`How were the storms found? If the model saw the whole history, it knew each crash before it came. Ask for the same test with beliefs from the filter only, parameters fitted on earlier data, and costs.`,
      ],
    },
  ],
};

const rough: Section = {
  id: 'rough-volatility',
  title: 'Rougher than random',
  plain:
    'Draw volatility over time and zoom in. It does not get smoother, and it looks even more jagged than a coin-tossing path. A single number, about 0.1, describes this at every scale. It also explains why smiles of short options are so steep.',
  sources: [
    { id: 'rough', at: 'sections 1 to 5' },
    { id: 'signatures', at: 'sections 1 and 3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Fractional Brownian motion',
      lines: [
        t`A process $W^H$ with bell-shaped steps, mean zero and`,
        { tex: t`\E\big[(W^H_t-W^H_s)^2\big]=|t-s|^{2H},\qquad0<H<1` },
        t`$H$ is the Hurst exponent. $H=\tfrac12$ is Brownian motion. Smaller is rougher, larger is smoother.`,
      ],
    },
    {
      kind: 'derive',
      id: 'memory',
      title: 'What does H do to the steps?',
      steps: [
        {
          say: t`Write the variance of two steps together in two ways.`,
          tex: t`2^{2H}=1+1+2\operatorname{Cov}(\text{step}_1,\text{step}_2)`,
        },
        {
          say: 'Solve for the covariance. Each step has variance one.',
          tex: t`\rho=2^{2H-1}-1`,
          ask: {
            prompt: t`For $H=0.1$ this is $-0.43$. What does that look like?`,
            options: [
              { tex: t`\text{Up is mostly followed by down}` },
              { tex: t`\text{Up is mostly followed by up}`, no: t`That is $H>\tfrac12$.` },
              { tex: t`\text{Steps do not know each other}`, no: t`That is $H=\tfrac12$.` },
            ],
          },
        },
        {
          say: t`Cut $[0,1]$ into $n$ steps and add up the squares.`,
          tex: t`n\cdot n^{-2H}=n^{1-2H}\to\infty\quad\big(H<\tfrac12\big)`,
          why: t`For Brownian motion this sum settles at one, topic 8.1. Here it explodes, so Itô’s calculus does not apply to $W^H$. That is fine as long as it is volatility and not a price: a price like this would give free money. The price itself stays an ordinary Itô process.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'How the paper found it',
      lines: [
        t`Take daily log volatility. For powers $q$ and lags $\Delta$, compute the mean size of the moves:`,
        {
          tex: t`m(q,\Delta)=\operatorname{mean}\,\big|\ln\sigma_{t+\Delta}-\ln\sigma_t\big|^q\;\approx\;c_q\,\Delta^{qH}`,
        },
        t`On logarithmic axes each $q$ gives a straight line, from one day to many weeks. The slopes are $qH$ with one $H$ near $0.1$, for index after index. And the moves of log volatility look like a bell.`,
      ],
    },
    { kind: 'widget', id: 'rough' },
    {
      kind: 'example',
      title: 'Example: read H off two numbers',
      ask: [
        t`Mean squared moves of log volatility are $0.090$ over one day and $0.147$ over nine days. Find $H$. What would Brownian motion give over nine days?`,
      ],
      work: [
        t`$9^{2H}=\tfrac{0.147}{0.090}=1.633$, so $2H=\tfrac{\ln1.633}{\ln9}=0.223$ and $H=0.11$. Brownian motion would give $0.81$. So volatility moves a lot from day to day and hardly more over two weeks.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: what it means for smiles',
      ask: [
        t`Near the money the skew $\big|\tfrac{\partial\sigma_{\text{imp}}}{\partial k}\big|$ behaves like $T^{H-1/2}$ when volatility is rough. How much steeper is one month than one year, for $H=0.1$?`,
      ],
      work: [
        t`$12^{0.4}=2.7$ times. Markets show just this kind of explosion for short dates. A model with one ordinary Brownian motion behind its volatility gives a skew that stays flat for short dates. It needs jumps or a second, faster factor to repair that. Roughness does it with one number.`,
      ],
    },
    {
      kind: 'result',
      title: 'A better forecast',
      lines: [
        t`For $H<\tfrac12$ the best guess of $x=\ln\sigma$ at time $\Delta$ ahead is a mean of the past, with weights`,
        { tex: t`\frac{\cos(H\pi)}\pi\,\Delta^{H+\frac12}\,\frac1{(s+\Delta)\,s^{H+\frac12}}` },
        t`for the value $s$ days ago. The weight falls quickly and then has a long tail. No number except $H$ must be fitted. In the paper this beats classic time-series models at one day and at a month.`,
      ],
    },
    { kind: 'head', title: 'Signatures: describe a path without a model' },
    {
      kind: 'definition',
      term: 'Signature',
      lines: [
        t`For a path $(X^1,X^2)$ that starts at zero, collect all repeated integrals:`,
        {
          tex: t`S^i=\int dX^i,\qquad S^{ij}=\int X^i\,dX^j,\qquad S^{ijk}=\int S^{ij}\,dX^k,\;\dots`,
        },
        t`Together they determine the path, up to stretches walked back and forth. And any reasonable quantity that depends on the path is close to a plain weighted sum of them.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: the order matters',
      ask: [
        t`Path A goes one step right, then one up. Path B goes one up, then one right. Find the first two levels.`,
      ],
      work: [
        t`Both have $S^1=S^2=1$. For A: while going up, $X^1=1$, so $S^{12}=1$ and $S^{21}=0$. For B it is the other way round. The first level sees where you end, the second in which order you went. $\tfrac12(S^{12}-S^{21})$ is the area between the path and the straight line home: $+\tfrac12$ and $-\tfrac12$.`,
      ],
    },
    { kind: 'widget', id: 'signature' },
    {
      kind: 'text',
      lines: [
        t`Alòs, Burés, de Santiago and Vives (2025) write volatility as a weighted sum of signature terms and choose the weights so that the model’s option prices match the market. When prices come from a Heston model, this works as well as formulas made for Heston. When they come from a rough model, those formulas no longer apply, and the signature still works. You give up a story about the parameters, and you get a method that needs none.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, a warning',
      ask: [
        t`You estimate daily volatility from few returns, so each estimate has an error of $15\%$. True log volatility is very smooth. What will your $H$ look like?`,
      ],
      work: [
        t`Low! The errors are independent from day to day, so they add the same $2\cdot0.15^2=0.045$ to the squared moves at each lag. That looks like $H\approx0$. Noise passes for roughness. The authors use precise estimates from many trades a day, and the steep skew of options is a second witness. The debate goes on.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Find $\rho=2^{2H-1}-1$ for $H=0.3$, $0.5$ and $0.8$.`],
      work: [t`$-0.24$, $0$ and $+0.52$.`],
    },
    {
      ask: [
        t`Zoom into $W^H$: how must you stretch height when you stretch time by $4$, for $H=0.1$?`,
      ],
      work: [
        t`By $4^{0.1}=1.15$. For Brownian motion by $2$. So a rough path zoomed in time looks almost as high as before.`,
      ],
    },
    {
      ask: [t`Show the shuffle rule $S^1S^2=S^{12}+S^{21}$ for smooth paths.`],
      work: [t`It is the product rule: $d(X^1X^2)=X^1dX^2+X^2dX^1$. Integrate from $0$.`],
    },
    {
      ask: [
        t`Path: right $2$, up $1$, left $2$, down $1$. Find $S^1$, $S^2$ and the area $\tfrac12(S^{12}-S^{21})$.`,
      ],
      work: [
        t`$S^1=S^2=0$: it is a loop. $S^{12}=2\cdot1+0=2$. $S^{21}=\int X^2dX^1=1\cdot(-2)=-2$. The area is $2$, the rectangle.`,
      ],
    },
    {
      ask: [t`The skew is $-0.6$ at one month and $-0.25$ at one year. Which $H$ fits?`],
      work: [t`$12^{1/2-H}=2.4$, so $\tfrac12-H=0.352$ and $H=0.15$.`],
    },
  ],
};

export const LOCAL = [local];
export const TRADING = [trading];
export const REGIMES = [regimes];
export const ROUGH = [rough];
