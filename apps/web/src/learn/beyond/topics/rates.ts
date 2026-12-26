/** 13.7 Short-rate models, 13.8 forward-rate models, 13.9 rate options and 13.10 SABR. */
import type { Section } from '../../course/types';

const t = String.raw;

const short: Section = {
  id: 'short-rate-models',
  title: 'One rate that moves them all',
  plain:
    'A share is one price. Interest rates are a whole curve that moves at once. The simplest idea: model only the rate for the next instant, and let every bond be the fair mean of what it leads to. Three famous models do this with one line each.',
  sources: [
    { id: 'hull', at: 'ch. 31 and 32' },
    { id: 'shreve-2', at: '10.2' },
    { id: 'oosterlee', at: '11.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Three short-rate models',
      lines: [
        {
          tex: t`\begin{aligned}\text{Vasicek}\quad dr&=a(b-r)\,dt+\sigma\,dW\\\text{CIR}\quad dr&=a(b-r)\,dt+\sigma\sqrt r\,dW\\\text{Hull–White}\quad dr&=(\theta(t)-ar)\,dt+\sigma\,dW\end{aligned}`,
        },
        t`All are under the fair odds. A bond that pays $1$ at $T$ costs`,
        { tex: t`P(t,T)=\tilde\E_t\Big[e^{-\int_t^Tr_s\,ds}\Big]` },
      ],
    },
    {
      kind: 'derive',
      id: 'vasicek',
      title: 'The bond price in Vasicek’s model',
      steps: [
        {
          say: t`$P(r,t)$ solves the pricing equation, by Feynman–Kac, topic 8.7.`,
          tex: t`P_t+a(b-r)P_r+\tfrac12\sigma^2P_{rr}=rP,\quad P(r,T)=1`,
        },
        {
          say: t`All terms are straight lines in $r$. So guess an exponential of a line, with $\tau=T-t$.`,
          tex: t`P=e^{A(\tau)-B(\tau)\,r}`,
        },
        {
          say: t`Put it in and collect what belongs to $r$.`,
          tex: t`B'=1-aB,\qquad B(0)=0`,
          ask: {
            prompt: t`What is $B$?`,
            options: [
              { tex: t`\frac{1-e^{-a\tau}}a` },
              { tex: t`\tau`, no: t`Only for $a=0$. With a pull back, long rates react less.` },
              { tex: t`e^{-a\tau}`, no: t`That starts at $1$, and it should start at $0$.` },
            ],
          },
        },
        {
          say: 'The rest is an integral.',
          tex: t`A=\Big(b-\frac{\sigma^2}{2a^2}\Big)(B-\tau)-\frac{\sigma^2B^2}{4a}`,
          why: t`$A'=-abB+\tfrac12\sigma^2B^2$. Integrate from $0$, using $\int B=\tfrac{\tau-B}a$ and $\int B^2=\tfrac{\tau-B}{a^2}-\tfrac{B^2}{2a}$.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'What the formula says',
      lines: [
        t`$B(\tau)$ is how much the bond reacts to the short rate: a duration, topic 9.2. It cannot grow beyond $\tfrac1a$. All yields move together, short ones more. For $\tau\to\infty$ the yield goes to $b-\tfrac{\sigma^2}{2a^2}$: a little below the mean of the rate, because a bond price is bent in $r$ and gains from movement.`,
      ],
    },
    { kind: 'widget', id: 'short' },
    {
      kind: 'example',
      title: 'Example: a curve from four numbers',
      ask: [
        t`$r_0=3\%$, $a=0.3$, $b=6\%$, $\sigma=1.2\%$. Find the price and yield of a five-year zero bond, and the shape of the curve.`,
      ],
      work: [
        t`$B=\tfrac{1-e^{-1.5}}{0.3}=2.590$. $A=0.0592(2.590-5)-\tfrac{0.000144\cdot6.707}{1.2}=-0.1435$. $\ln P=-0.1435-0.0777=-0.2212$, so $P=0.8016$ and the yield is $4.42\%$. The curve rises: $3.41\%$ for one year, $5.01\%$ for ten and $5.60\%$ for thirty.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: can the rate be negative?',
      ask: [t`Same numbers. What is the long-run chance of $r<0$ in Vasicek? And in CIR?`],
      work: [
        t`The long-run deviation is $\tfrac{\sigma}{\sqrt{2a}}=1.55\%$. Zero is $3.9$ of them away: hardly ever. With $b=2\%$ it would be $10\%$ of the time. CIR never goes below zero, since the noise dies there. Before 2014 that counted for CIR. Then rates in Europe did go below zero, and Vasicek and Hull–White had the last laugh.`,
      ],
    },
    {
      kind: 'derive',
      id: 'hull-white',
      title: 'Hull–White: hit today’s curve exactly',
      steps: [
        {
          say: t`Vasicek gives four numbers against a whole curve, so it never fits. Let the target move with time. Split off the random part:`,
          tex: t`r_t=x_t+\alpha(t),\qquad dx=-ax\,dt+\sigma\,dW`,
        },
        {
          say: t`$x$ is Vasicek with $b=0$, whose bonds you know. The function $\alpha$ only discounts.`,
          tex: t`P(0,T)=e^{-\int_0^T\alpha(s)ds}\,P_x(0,T)`,
        },
        {
          say: t`Take logarithms and differentiate in $T$. $f(0,T)$ is today’s forward rate.`,
          tex: t`\alpha(T)=f(0,T)+\frac{\sigma^2}{2a^2}\big(1-e^{-aT}\big)^2`,
          why: t`So the model is today’s forward curve plus a spring around it plus a small correction. Any curve can be fitted, and $a$ and $\sigma$ stay free to fit options.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, an option on a bond',
      ask: [
        t`The curve is flat at $6\%$ and $a=0.1$, $\sigma=1\%$. Price a call that ends in one year on a zero bond that ends in five, with the forward price as strike.`,
      ],
      work: [
        t`In one year the log bond price has deviation $\sigma B(4)\sqrt{\tfrac{1-e^{-0.2}}{0.2}}=0.01\cdot3.297\cdot0.952=3.14\%$. The bond is lognormal, so Black’s formula applies. At the money: $0.4\cdot0.7408\cdot0.0314=0.0093$. For a face value of ₹1 crore that is ₹93,000. Options on coupon bonds are then sums of such options, a trick of Jamshidian: all bonds in the sum fall together when $r$ rises.`,
      ],
    },
    {
      kind: 'care',
      title: 'What one factor cannot do',
      lines: [
        t`Here all rates move in step. A bet on the curve getting steeper is worth almost nothing in this model, and in life it is a busy market. For such contracts take two factors, or model the whole curve, topic 13.8.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`$a=0.05$ or $a=0.5$: how far does the ten-year yield move if the short rate jumps by $1\%$?`,
      ],
      work: [
        t`By $\tfrac{B(10)}{10}$. For $0.05$: $\tfrac{7.87}{10}=0.79\%$. For $0.5$: $\tfrac{1.987}{10}=0.20\%$.`,
      ],
    },
    {
      ask: [t`Write $r_T$ in Vasicek as a normal variable.`],
      work: [t`Mean $b+(r_0-b)e^{-aT}$, variance $\tfrac{\sigma^2}{2a}(1-e^{-2aT})$, topic 8.5.`],
    },
    {
      ask: [t`Why is the bond worth more if $\sigma$ rises, with $a$ and $b$ fixed?`],
      work: [
        t`$e^{-x}$ is bent upwards, so by Jensen $\tilde\E e^{-\int r}\ge e^{-\tilde\E\int r}$, and the gap grows with the variance.`,
      ],
    },
    {
      ask: [t`Rates follow $dr=\sigma\,dW$ from $r_0$. Price the bond.`],
      hint: t`$\int_0^TW\,dt$ has variance $\tfrac{T^3}3$.`,
      work: [
        t`$P=e^{-r_0T+\sigma^2T^3/6}$. For long $T$ it exceeds one. Without a pull back this model is only fit for short dates.`,
      ],
    },
    {
      ask: [
        t`Which of the three models can price an interest-rate option without disagreeing with the bond market?`,
      ],
      work: [
        t`Hull–White. The other two already misprice the underlying bonds a bit, and an option on a wrong price is wrong from the start.`,
      ],
    },
  ],
};

const forward: Section = {
  id: 'forward-rate-models',
  title: 'Move the whole curve',
  plain:
    'Start from the curve you see and let every point of it be random. You are free to choose how much each point shakes. But then you have no say in the drift: the absence of free money fixes it completely. That is the idea of Heath, Jarrow and Morton.',
  sources: [
    { id: 'shreve-2', at: '10.3, 10.4' },
    { id: 'hull', at: 'ch. 33' },
    { id: 'oosterlee', at: '11.2, 14.1, 14.2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Instantaneous forward rate',
      lines: [
        t`$f(t,T)$ is the rate you can fix at $t$ for borrowing over an instant at $T$:`,
        { tex: t`P(t,T)=e^{-\int_t^Tf(t,u)\,du},\qquad r_t=f(t,t)` },
        t`Heath, Jarrow and Morton let each one move: $df(t,T)=\alpha(t,T)\,dt+\sigma(t,T)\,dW_t$, with the same $W$ for all $T$.`,
      ],
    },
    {
      kind: 'derive',
      id: 'hjm',
      title: 'The drift is not yours to choose',
      steps: [
        {
          say: t`How does the log bond price move? The front end drops out as time passes.`,
          tex: t`d\ln P=\Big(r_t-\int_t^T\alpha\,du\Big)dt-\Sigma\,dW,\quad\Sigma=\int_t^T\sigma(t,u)\,du`,
        },
        {
          say: 'Itô adds half the variance.',
          tex: t`\frac{dP}P=\Big(r_t-\int_t^T\alpha\,du+\tfrac12\Sigma^2\Big)dt-\Sigma\,dW`,
          ask: {
            prompt: 'Under the fair odds, what must the drift be?',
            options: [
              { tex: t`r_t` },
              { tex: t`0`, no: 'A bond is a traded asset. It earns the short rate.' },
              {
                tex: t`f(t,T)`,
                no: 'Every traded asset earns the same short rate, whatever its date.',
              },
            ],
          },
        },
        {
          say: t`So for each $T$`,
          tex: t`\int_t^T\alpha(t,u)\,du=\tfrac12\Sigma(t,T)^2`,
        },
        {
          say: t`Differentiate in $T$.`,
          tex: t`\alpha(t,T)=\sigma(t,T)\int_t^T\sigma(t,u)\,du`,
          why: t`This is the whole theory in one line. Choose the volatilities, start from today’s curve, and every price follows. Every short-rate model without free money is a special case.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: two choices of volatility',
      ask: [
        t`Find the drift for $\sigma(t,T)=\sigma$ and for $\sigma(t,T)=\sigma e^{-a(T-t)}$. Which models are these? Put in $\sigma=1\%$, $a=0.1$ and five years to go.`,
      ],
      work: [
        t`Constant: $\alpha=\sigma^2(T-t)$, the Ho–Lee model. $0.0001\cdot5$ is $5$ basis points a year. Fading: $\alpha=\tfrac{\sigma^2}ae^{-a\tau}(1-e^{-a\tau})$, that is Hull–White. $2.4$ basis points a year. The numbers are small, but for long dates they decide.`,
      ],
    },
    { kind: 'widget', id: 'curve' },
    {
      kind: 'derive',
      id: 'lmm',
      title: 'The market model: rates you can trade',
      steps: [
        {
          say: t`Nobody quotes an instantaneous rate. Take dates $T_0<T_1<\dots$ with gap $\delta$ and the simple forward rate for each period.`,
          tex: t`L_i(t)=\frac1\delta\Big(\frac{P(t,T_i)}{P(t,T_{i+1})}-1\Big)`,
        },
        {
          say: t`$\delta L_iP(t,T_{i+1})$ is a difference of two bonds, so it is a traded price. Count it in units of $P(t,T_{i+1})$.`,
          tex: t`L_i\text{ is a martingale under the }T_{i+1}\text{-measure}`,
          ask: {
            prompt: t`If $L_i$ is also given a constant volatility, what is the price of a call on it?`,
            options: [
              { tex: t`\text{Black’s formula}` },
              {
                tex: t`\text{Unknown}`,
                no: 'A lognormal martingale with constant volatility: you know that one.',
              },
              {
                tex: t`\text{Bachelier’s formula}`,
                no: 'That needs normal moves, not lognormal ones.',
              },
            ],
          },
          why: 'So the model agrees with the way the market quotes caps, and that is where its name comes from.',
        },
        {
          say: t`But each rate has its own measure. To simulate all of them together, use one, say that of the last date. The others get a drift.`,
          tex: t`\frac{dL_i}{L_i}=-\sum_{j>i}\frac{\delta L_j}{1+\delta L_j}\,\rho_{ij}\sigma_i\sigma_j\,dt+\sigma_i\,dW_i`,
          why: t`Going from the $T_{j+1}$-measure to the $T_j$-measure changes the numéraire by the factor $1+\delta L_j$. Girsanov turns its volatility into a drift, topic 13.6.`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: how big is that drift?',
      ask: [
        t`Yearly periods, all rates at $6\%$, all volatilities $20\%$, correlation one. What drift does the first of ten rates get under the last measure?`,
      ],
      work: [
        t`Nine terms of $\tfrac{0.06}{1.06}\cdot0.04=0.00226$: together $-2.0\%$ a year, relative. Over five years that moves a rate of $6\%$ by about $0.6$ points. If you forget it, your prices contain free money.`,
      ],
    },
    {
      kind: 'result',
      title: 'Futures are not forwards',
      lines: [
        t`A future on a rate settles every day. Its seller gains when rates rise and can then invest the gains at high rates. So the future’s rate must be higher than the forward rate. In the Ho–Lee model the gap is`,
        { tex: t`\tfrac12\sigma^2T_1T_2` },
        t`For $\sigma=1.2\%$ and a quarter that starts in five years it is $19$ basis points, for one in a year less than one.`,
      ],
    },
    {
      kind: 'text',
      lines: [
        t`The old LIBOR rates have been replaced by rates built from overnight loans, such as SOFR in the United States. In India the MIFOR, which leaned on the dollar LIBOR, gave way to a modified MIFOR. The mathematics survives: a forward rate over a period is still a martingale under the measure of its payment date. Only the last stretch is new, since the rate now becomes known day by day during its period.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, which model for which deal?',
      ask: [
        t`Three deals: a cap, a Bermudan swaption, and a note that pays when the gap between the ten-year and the two-year rate is positive.`,
      ],
      work: [
        t`Cap: Black’s formula, no model needed. Bermudan: Hull–White on a tree, fitted to the European swaptions with the same end. Fast and good enough. The spread note: what counts is how the two rates move against each other, so one factor will not do. Take a market model with several factors, by simulation.`,
      ],
    },
  ],
  problems: [
    {
      ask: [
        t`Derive $f(t,T)=-\tfrac{\partial}{\partial T}\ln P(t,T)$ and find $f$ for $P=e^{-0.05T-0.001T^2}$.`,
      ],
      work: [t`Take the logarithm of the definition and differentiate. $f=5\%+0.2\%\cdot T$.`],
    },
    {
      ask: [t`Can the curve only move in parallel, $df=\sigma\,dW$ for all $T$, without a drift?`],
      work: [
        t`No. The drift must be $\sigma^2(T-t)$. Without it, long and short bonds against middle ones would earn money for sure from convexity: a barbell against a bullet, topic 9.2.`,
      ],
    },
    {
      ask: [t`$P(0,1)=0.95$ and $P(0,1.5)=0.92$. Find the simple forward rate for the half-year.`],
      work: [t`$\tfrac1{0.5}\big(\tfrac{0.95}{0.92}-1\big)=6.52\%$.`],
    },
    {
      ask: [t`What happens in the HJM drift if two independent noises move the curve?`],
      work: [t`They add up: $\alpha=\sum_k\sigma_k\int\sigma_k\,du$.`],
    },
    {
      ask: [
        t`Real curves move mostly in three ways. Which, and what does it mean for the choice of $\sigma_k(t,T)$?`,
      ],
      work: [
        t`Level, slope and bend, topic 14.3. The level alone explains some $80$ to $90\%$. So two or three functions $\sigma_k$, flat, tilted and humped, are enough for most work.`,
      ],
    },
  ],
};

const options: Section = {
  id: 'rate-options',
  title: 'Insurance against rates',
  plain:
    'A borrower fears high rates, a pension fund low ones. Caps, floors and swaptions insure them. Each one becomes easy with the right numéraire, and all of them use a formula from 1976 that looks just like Black–Scholes.',
  sources: [
    { id: 'hull', at: 'ch. 29 and 30' },
    { id: 'oosterlee', at: '12.2' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'Cap, floor, swaption',
      lines: [
        t`A caplet pays $\delta(L-K)^+$ at the end of a period with rate $L$. A cap is a row of caplets, so it limits what a borrower with a floating rate pays. A floorlet pays $\delta(K-L)^+$.`,
        t`A payer swaption is the right to enter a swap at date $T$ in which you pay the fixed rate $K$. A receiver swaption is the right to receive it.`,
      ],
    },
    {
      kind: 'derive',
      id: 'black',
      title: 'Black’s formula, twice',
      steps: [
        {
          say: t`Caplet for the period from $T_1$ to $T_2$. Take the bond that pays at $T_2$ as numéraire.`,
          tex: t`V=\delta\,P(0,T_2)\,\E^{T_2}\big[(L-K)^+\big]`,
        },
        {
          say: t`Under this measure the forward rate is a martingale. Say its logarithm has volatility $\sigma$ until $T_1$.`,
          tex: t`V=\delta\,P(0,T_2)\big[F\,N(d_1)-K\,N(d_2)\big]`,
          ask: {
            prompt: 'Which time belongs in the volatility, and which in the discount factor?',
            options: [
              { tex: t`T_1\text{ and }T_2` },
              {
                tex: t`T_2\text{ and }T_2`,
                no: t`The rate is fixed at $T_1$. After that nothing moves.`,
              },
              { tex: t`T_1\text{ and }T_1`, no: t`The money is paid at $T_2$ only.` },
            ],
          },
        },
        {
          say: t`Swaption: on date $T$ the swap is worth (swap rate $-K$) times the annuity $\mathcal A$. Take $\mathcal A$ as numéraire.`,
          tex: t`\frac{V}{\mathcal A(0)}=\E^{\mathcal A}\big[(S_T-K)^+\big]`,
          why: t`$\mathcal A(t)=\delta\sum P(t,T_i)$ is a portfolio of bonds, so it is allowed. The swap rate is a difference of two bonds over $\mathcal A$, hence a martingale here.`,
        },
        {
          say: 'The same formula again.',
          tex: t`V=\mathcal A(0)\big[S_0N(d_1)-K\,N(d_2)\big]`,
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: one caplet',
      ask: [
        t`A firm has a floating loan of ₹1 crore. The forward rate for the quarter that starts in a year is $6\%$. What does protection above $6.5\%$ cost, with $\sigma=20\%$ and $P(0,1.25)=0.93$?`,
      ],
      work: [
        t`$d_1=\tfrac{\ln(6/6.5)+0.02}{0.2}=-0.300$, $d_2=-0.500$. $6\cdot0.382-6.5\cdot0.3085=0.287\%$. Times $\tfrac14\cdot0.93$ and ₹1 crore: about ₹6,670.`,
      ],
    },
    { kind: 'widget', id: 'caplet' },
    {
      kind: 'result',
      title: 'Parity for rates',
      lines: [
        t`Cap $-$ floor $=$ swap in which you pay the fixed rate $K$. Payer $-$ receiver swaption $=$ the forward swap. At the forward rate both are worth the same.`,
        t`A collar, long a cap and short a floor, costs nothing if you pick the two strikes well. The borrower then pays a rate that stays in a band.`,
      ],
    },
    {
      kind: 'definition',
      term: 'Normal volatility',
      lines: [
        t`If the rate itself, not its logarithm, moves like a bell, you get Bachelier’s formula:`,
        { tex: t`(F-K)N(d)+\sigma_N\sqrt T\,n(d),\qquad d=\frac{F-K}{\sigma_N\sqrt T}` },
        t`$\sigma_N$ is quoted in basis points a year. It works for rates near and below zero, where Black fails. At the money $\sigma_N\approx\sigma F$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a swaption',
      ask: [
        t`Right to enter in two years into a five-year swap at $6\%$, paying fixed. The forward swap rate is $6.5\%$, volatility $25\%$, annuity $3.9$. What does it cost on ₹1 crore?`,
      ],
      work: [
        t`Black gives $1.149\%$. Times $3.9$: $4.48\%$, or ₹4.48 lakh. Of this $0.5\%\cdot3.9=1.95\%$ is what the right is worth if used at the forward, and the rest is time value.`,
      ],
    },
    {
      kind: 'derive',
      id: 'cms',
      title: 'A swap rate paid at the wrong time',
      steps: [
        {
          say: t`A constant-maturity swap pays the ten-year swap rate $S_T$ once, at $T$. Under the $T$-measure $S$ is not a martingale. What is? The bond with the coupon $S_0$, as a function $G$ of its yield.`,
          tex: t`\E^T[G(S_T)]=G(S_0)`,
        },
        {
          say: t`Expand around $S_0$.`,
          tex: t`0\approx G'\,\E[S_T-S_0]+\tfrac12G''\,\E[(S_T-S_0)^2]`,
        },
        {
          say: t`The last mean is about $\sigma^2S_0^2T$.`,
          tex: t`\E^T[S_T]\approx S_0-\tfrac12S_0^2\sigma^2T\,\frac{G''}{G'}`,
          ask: {
            prompt: 'Is the correction positive or negative?',
            options: [
              { tex: t`\text{Positive}` },
              {
                tex: t`\text{Negative}`,
                no: t`A bond price falls with its yield, $G'<0$, and it is bent upwards, $G''>0$.`,
              },
              { tex: t`\text{Zero}`, no: t`$G$ is bent, so it is not zero.` },
            ],
          },
          why: 'It is called the convexity adjustment. Whoever receives the rate as a single payment is better off than one who receives the swap, and must pay for it.',
        },
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, why is this quote so high?',
      ask: [
        t`The ten-year forward swap rate is $6\%$, volatility $20\%$. In five years you receive the ten-year rate once. Which rate do you put into the valuation?`,
      ],
      work: [
        t`For a ten-year bond at $6\%$ the ratio $-\tfrac{G''}{G'}$ is $9.5$. $\tfrac12(0.0036)(0.04)(5)(9.5)=0.34\%$: use $6.34\%$. For ten years ahead it is $0.68\%$. A desk that forgets this sells too cheap, on every single deal and always in the same direction. In truth the smile matters too, and the exact answer is a strip of swaptions with all strikes, as with variance swaps.`,
      ],
    },
    {
      kind: 'care',
      title: 'Two formulas that contradict each other',
      lines: [
        t`If forward rates are lognormal, swap rates are not, and the other way round. So the market uses two models that cannot both be true. In numbers the difference is tiny, and everyone lives with it.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`Show that a caplet is a put on a bond.`],
      work: [
        t`Discount the payoff to $T_1$: $\tfrac{\delta(L-K)^+}{1+\delta L}=\Big(1-\tfrac{1+\delta K}{1+\delta L}\Big)^+$. That is $(1+\delta K)$ puts with strike $\tfrac1{1+\delta K}$ on the bond to $T_2$.`,
      ],
    },
    {
      ask: [
        t`A cap at $7\%$ costs $1.2\%$ and a floor at $7\%$ costs $2.0\%$. What is the swap at $7\%$ worth to the one who pays fixed?`,
      ],
      work: [t`$1.2-2.0=-0.8\%$ of the amount.`],
    },
    {
      ask: [
        t`$F=K=5\%$, normal volatility $90$ basis points, one year, annuity $4$. Price the swaption.`,
      ],
      work: [t`$0.4\cdot0.9\%\cdot4=1.44\%$.`],
    },
    {
      ask: [
        t`Which one is dearer: a payer swaption on a five-year swap, or a cap for the same five years at the same strike?`,
      ],
      work: [
        t`The cap. It is a row of options that can be used one by one. The swaption is one option on the sum, and a sum of maxima is at least the maximum of the sum.`,
      ],
    },
    {
      ask: [t`Rates in a country stand at $-0.3\%$. Which quotes still make sense?`],
      work: [
        t`Normal volatilities. Or Black’s formula with a shift: use $F+3\%$ and $K+3\%$. Plain Black needs $\ln\tfrac FK$ and breaks down.`,
      ],
    },
  ],
};

const sabr: Section = {
  id: 'sabr',
  title: 'The smile in four letters',
  plain:
    'A rate desk quotes hundreds of options and wants one smooth smile for each date, with numbers a trader can feel. SABR gives that: one number for the level, one for the tilt, one for the bend, and one for how the smile moves when rates move.',
  sources: [
    { id: 'hull', at: '27.2' },
    { id: 'oosterlee', at: '4.3.3' },
  ],
  blocks: [
    {
      kind: 'definition',
      term: 'SABR',
      lines: [
        t`Stochastic alpha, beta, rho. For one forward rate under its own measure:`,
        {
          tex: t`dF=\alpha_tF^\beta\,dW_1,\quad d\alpha=\nu\,\alpha\,dW_2,\quad dW_1dW_2=\rho\,dt`,
        },
        t`$\beta=1$: moves in proportion. $\beta=0$: moves in absolute size. The volatility $\alpha$ has no home to return to, so use one set of numbers for each expiry.`,
      ],
    },
    {
      kind: 'derive',
      id: 'atm',
      title: 'Hagan’s formula, piece by piece',
      steps: [
        {
          say: t`Take no volatility of volatility first: $\nu=0$. This is a local-volatility model with $\sigma(F)=\alpha F^{\beta-1}$. Topic 12.4: implied is local at the middle.`,
          tex: t`\sigma_B(K)\approx\frac{\alpha}{(FK)^{(1-\beta)/2}}`,
        },
        {
          say: t`So at the money`,
          tex: t`\sigma_{\text{ATM}}\approx\frac\alpha{F^{1-\beta}}`,
          ask: {
            prompt: t`With $\beta=0.5$, the rate rises from $4\%$ to $6\%$. What does the Black volatility at the money do?`,
            options: [
              { tex: t`\text{Falls by a factor }\sqrt{4/6}` },
              { tex: t`\text{Stays}`, no: t`That is $\beta=1$.` },
              { tex: t`\text{Rises by }\sqrt{6/4}`, no: 'The rate stands in the denominator.' },
            ],
          },
          why: 'The curve of at-the-money volatilities as the rate moves is called the backbone.',
        },
        {
          say: t`Now let $\alpha$ move. Hagan and his co-authors expand for short times and find one more factor.`,
          tex: t`\frac z{\chi(z)},\quad z=\frac\nu\alpha(FK)^{\frac{1-\beta}2}\ln\frac FK`,
          why: t`$\chi(z)=\ln\tfrac{\sqrt{1-2\rho z+z^2}+z-\rho}{1-\rho}$. It is a distance: how far apart are two points if the ground itself shakes. For small $z$ it is about $1-\tfrac{\rho z}2+\tfrac{(2-3\rho^2)z^2}{12}$.`,
        },
        {
          say: t`Together, with a small correction for time:`,
          tex: t`\sigma_B(K)\approx\frac{\alpha}{(FK)^{(1-\beta)/2}}\cdot\frac z{\chi(z)}\cdot(1+c\,T)`,
          why: t`$c=\tfrac{(1-\beta)^2\alpha^2}{24(FK)^{1-\beta}}+\tfrac{\rho\beta\nu\alpha}{4(FK)^{(1-\beta)/2}}+\tfrac{(2-3\rho^2)\nu^2}{24}$. No integral, no simulation: a thousand strikes in a blink.`,
        },
      ],
    },
    {
      kind: 'result',
      title: 'Reading the smile',
      lines: [
        t`Near the money, with $x=\ln\tfrac KF$:`,
        {
          tex: t`\sigma_B\approx\sigma_{\text{ATM}}+\tfrac12\big[\rho\nu-(1-\beta)\sigma_{\text{ATM}}\big]x+\dots`,
        },
        t`Two things make a skew: $\rho$, and $\beta$ below one. From one smile alone you cannot tell them apart. So desks fix $\beta$, by habit or by looking at the backbone in history, and fit the other three.`,
      ],
    },
    { kind: 'widget', id: 'sabr' },
    {
      kind: 'example',
      title: 'Example: compute a smile',
      ask: [
        t`$F=5\%$, one year, $\alpha=0.05$, $\beta=0.5$, $\rho=-0.3$, $\nu=0.5$. Find the volatility at the money, at $3\%$ and at $8\%$.`,
      ],
      work: [
        t`At the money: $\tfrac{0.05}{\sqrt{0.05}}=22.36\%$, times $1.0143$ for the time term: $22.7\%$. At $3\%$: $31.9\%$. At $8\%$: $20.9\%$. A skew with a small smile on the right.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: on the desk, two traders, two hedges',
      ask: [
        t`Two traders fit the same smile, one with $\beta=0$ and one with $\beta=1$. All prices agree. Do their hedges?`,
      ],
      work: [
        t`No. If the rate rises, the first one says that the Black volatility at the money falls, the second says that it stays. So their deltas differ by vega times that change. Prices tell you today’s smile. The hedge needs tomorrow’s. Look at how your market has moved: for many rates a $\beta$ that keeps moves in basis points steady fits best.`,
      ],
    },
    {
      kind: 'care',
      title: 'Where the formula breaks',
      lines: [
        t`It is an expansion, not the model’s exact price. For low strikes and long dates it can imply a negative density: free money on paper. For ten years with the numbers above that happens below about $1.5\%$. Desks replace the tail, or solve the model’s equation on a grid. And for rates near or below zero they shift: $dF=\alpha(F+s)^\beta dW$.`,
      ],
    },
    {
      kind: 'example',
      title: 'Example: a quick fit by eye',
      ask: [
        t`$F=6\%$, $\beta=0.5$. The market shows $20\%$ at the money, $23\%$ at $5\%$ and $18\%$ at $7.2\%$. Find $\alpha$ and $\rho\nu$, roughly.`,
      ],
      work: [
        t`$\alpha\approx0.20\sqrt{0.06}=0.049$. The strikes lie at $x=\mp0.182$, so the slope is $\tfrac{0.18-0.23}{0.365}=-0.137$. Set $\tfrac12[\rho\nu-0.5\cdot0.2]=-0.137$: $\rho\nu=-0.17$. The bend, $23+18-40=1$ point, then gives $\nu$ and with it $\rho$.`,
      ],
    },
  ],
  problems: [
    {
      ask: [t`What is SABR with $\beta=1$ and $\nu=0$? With $\beta=0$ and $\nu=0$?`],
      work: [t`Black’s model, and Bachelier’s.`],
    },
    {
      ask: [
        t`$\sigma_{\text{ATM}}=25\%$ at $F=4\%$. What does the backbone say for $F=5\%$, for $\beta=0$, $0.5$ and $1$?`,
      ],
      work: [t`$25\cdot(0.8)^{1-\beta}$: $20\%$, $22.4\%$ and $25\%$.`],
    },
    {
      ask: [t`Show that $\alpha_t$ itself is lognormal, and find its mean.`],
      work: [
        t`$\alpha_t=\alpha_0e^{\nu W-\frac12\nu^2t}$, a martingale with mean $\alpha_0$. Its spread grows without limit, which is why long dates are a problem.`,
      ],
    },
    {
      ask: [
        t`For which $\rho$ is the smile near the money flat, with $\beta=0.5$, $\sigma_{\text{ATM}}=20\%$ and $\nu=0.4$?`,
      ],
      work: [t`$\rho\nu=0.5\cdot0.2$, so $\rho=0.25$.`],
    },
    {
      ask: [
        t`You have SABR numbers for one year and for two years, and need eighteen months. What do you do?`,
      ],
      work: [
        t`Interpolate the numbers, best with $\alpha$ through the total variance at the money. Then check that calendars cost at least nothing, topic 12.3. The model itself does not promise it, since each expiry was fitted alone.`,
      ],
    },
  ],
};

export const SHORT = [short];
export const FORWARD = [forward];
export const RATE_OPTIONS = [options];
export const SABR_TOPIC = [sabr];
